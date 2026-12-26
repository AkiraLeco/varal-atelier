// Varal Atelier: servidor HTTP sem dependências (Node 18+).
// Serve o front-end de public/ e uma API JSON em /api.

const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const PRODUCTS = require('./data/products');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const ORDERS_FILE = path.join(__dirname, 'data', 'orders.json');
const SUBSCRIBERS_FILE = path.join(__dirname, 'data', 'subscribers.json');

const FREE_SHIPPING_FROM = 900;
const PIX_DISCOUNT = 0.05;
const MAX_INSTALLMENTS = 6;
const COUPONS = {
  BEMVINDA10: { label: '10% na primeira compra', firstOrderOnly: true, apply: (sub) => sub * 0.10 },
  ATELIER150: { label: 'R$ 150 em compras acima de R$ 1.500', min: 1500, apply: () => 150 }
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

// ---------- utilidades ----------

const round2 = (n) => Math.round(n * 100) / 100;

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': MIME['.json'],
    'Content-Length': Buffer.byteLength(data),
    'Cache-Control': 'no-store'
  });
  res.end(data);
}

function readBody(req, limit = 100_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('Corpo da requisição muito grande.'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        const data = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
        resolve(data && typeof data === 'object' ? data : {});
      } catch {
        reject(Object.assign(new Error('JSON inválido.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

async function readJsonFile(file, fallback) {
  try {
    return JSON.parse(await fsp.readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

// Grava em fila para que dois pedidos simultâneos não sobrescrevam um ao outro.
let writeQueue = Promise.resolve();
function appendToJsonFile(file, item) {
  writeQueue = writeQueue.then(async () => {
    const list = await readJsonFile(file, []);
    list.push(item);
    await fsp.writeFile(file, JSON.stringify(list, null, 2));
  });
  return writeQueue;
}

// ---------- regras da loja ----------

// Fotos opcionais: public/img/produtos/<id>.jpg (e <id>-2.jpg para o hover)
// e public/img/site/<nome>.jpg. Sem foto, o front usa a ilustração.
const IMG_EXTS = ['.webp', '.jpg', '.jpeg', '.png'];
const SITE_IMAGES = ['hero-1', 'hero-2', 'colecao-mulher', 'colecao-homem', 'colecao-unissex', 'atelie'];
function findImage(folder, name) {
  for (const ext of IMG_EXTS) {
    if (fs.existsSync(path.join(PUBLIC_DIR, 'img', folder, name + ext))) return `/img/${folder}/${name}${ext}`;
  }
  return null;
}

function publicProduct(p) {
  return {
    ...p,
    image: p.image || findImage('produtos', p.id),
    image2: findImage('produtos', p.id + '-2'),
    installments: MAX_INSTALLMENTS,
    pixPrice: round2(p.price * (1 - PIX_DISCOUNT))
  };
}

function listProducts(query) {
  const g = query.get('g');
  const category = query.get('categoria');
  const q = (query.get('q') || '').trim().toLowerCase();
  const sort = query.get('ordem') || 'relevancia';

  let list = PRODUCTS.filter((p) => !g || g === 'todos' || p.g === g);
  const categories = [...new Set(list.map((p) => p.category))];

  if (category && category !== 'Todas') list = list.filter((p) => p.category === category);
  if (q) {
    list = list.filter((p) =>
      [p.name, p.category, p.material, ...p.colors.map((c) => c[0])].join(' ').toLowerCase().includes(q)
    );
  }
  const sorters = {
    relevancia: (a, b) => b.rank - a.rank,
    novidades: (a, b) => Number(b.isNew) - Number(a.isNew) || b.rank - a.rank,
    'menor-preco': (a, b) => a.price - b.price,
    'maior-preco': (a, b) => b.price - a.price
  };
  list = [...list].sort(sorters[sort] || sorters.relevancia);
  return { products: list.map(publicProduct), categories };
}

function shippingFor(cep, subtotal) {
  if (subtotal >= FREE_SHIPPING_FROM) return { price: 0, days: '3 a 6 dias úteis' };
  const region = Number(String(cep)[0]);
  // Primeiro dígito do CEP indica a região: 0–3 Sudeste, 4–6 Nordeste/Norte, 7 Centro-Oeste, 8–9 Sul.
  if (region <= 3) return { price: 29.9, days: '2 a 4 dias úteis' };
  if (region <= 6) return { price: 49.9, days: '5 a 9 dias úteis' };
  if (region === 7) return { price: 39.9, days: '4 a 7 dias úteis' };
  return { price: 34.9, days: '3 a 6 dias úteis' };
}

// Recalcula tudo no servidor: o preço enviado pelo navegador nunca é usado.
function quote(items, couponCode, cep) {
  const errors = [];
  const lines = [];
  const list = Array.isArray(items) ? items : [];
  if (list.length > 50) errors.push('A sacola aceita até 50 itens diferentes.');
  for (const it of list.slice(0, 50)) {
    if (!it || typeof it !== 'object') { errors.push('Item inválido.'); continue; }
    const p = PRODUCTS.find((x) => x.id === it.id);
    const qty = Math.floor(Number(it.qty));
    if (!p) { errors.push(`Produto ${it.id} não existe.`); continue; }
    if (!p.sizes.includes(it.size) || p.soldOut.includes(it.size)) { errors.push(`${p.name}: tamanho ${it.size} indisponível.`); continue; }
    if (!(qty >= 1 && qty <= 10)) { errors.push(`${p.name}: quantidade inválida.`); continue; }
    const color = p.colors[Number(it.color)] ? Number(it.color) : 0;
    lines.push({ id: p.id, name: p.name, size: it.size, color: p.colors[color][0], qty, unit: p.price, total: round2(p.price * qty) });
  }
  const subtotal = round2(lines.reduce((a, l) => a + l.total, 0));

  let discount = 0;
  let coupon = null;
  const code = String(couponCode || '').trim().toUpperCase();
  if (code) {
    const c = Object.hasOwn(COUPONS, code) ? COUPONS[code] : null;
    if (!c) errors.push('Cupom inválido ou expirado.');
    else if (c.min && subtotal < c.min) errors.push(`O cupom ${code} vale para compras acima de R$ ${c.min.toLocaleString('pt-BR')}.`);
    else { discount = round2(Math.min(subtotal, c.apply(subtotal))); coupon = { code, label: c.label }; }
  }

  const base = round2(subtotal - discount);
  const cleanCep = String(cep || '').replace(/\D/g, '');
  const shipping = cleanCep.length === 8 ? shippingFor(cleanCep, base) : (base >= FREE_SHIPPING_FROM ? { price: 0, days: null } : null);
  const total = round2(base + (shipping ? shipping.price : 0));
  return {
    lines, subtotal, discount, coupon, shipping, total,
    pixTotal: round2(total * (1 - PIX_DISCOUNT)),
    freeShippingFrom: FREE_SHIPPING_FROM,
    missingForFreeShipping: round2(Math.max(0, FREE_SHIPPING_FROM - base)),
    errors
  };
}

function validateCustomer(c = {}) {
  const errs = [];
  if (!c.name || String(c.name).trim().length < 3) errs.push('Informe seu nome completo.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email || ''))) errs.push('Informe um e-mail válido.');
  if (String(c.cep || '').replace(/\D/g, '').length !== 8) errs.push('Informe um CEP com 8 dígitos.');
  if (!c.address || String(c.address).trim().length < 5) errs.push('Informe o endereço de entrega.');
  if (!['pix', 'boleto', 'cartao'].includes(c.payment)) errs.push('Escolha a forma de pagamento.');
  return errs;
}

// ---------- rotas da API ----------

async function handleApi(req, res, url) {
  const { pathname, searchParams } = url;

  if (req.method === 'GET' && pathname === '/api/products') {
    return sendJson(res, 200, listProducts(searchParams));
  }

  if (req.method === 'GET' && pathname === '/api/media') {
    return sendJson(res, 200, Object.fromEntries(SITE_IMAGES.map((n) => [n, findImage('site', n)])));
  }

  const one = pathname.match(/^\/api\/products\/([\w-]+)$/);
  if (req.method === 'GET' && one) {
    const p = PRODUCTS.find((x) => x.id === one[1]);
    return p ? sendJson(res, 200, publicProduct(p)) : sendJson(res, 404, { error: 'Produto não encontrado.' });
  }

  if (req.method === 'POST' && pathname === '/api/quote') {
    const body = await readBody(req);
    return sendJson(res, 200, quote(body.items, body.coupon, body.cep));
  }

  if (req.method === 'POST' && pathname === '/api/orders') {
    const body = await readBody(req);
    const customer = body.customer || {};
    const errors = validateCustomer(customer);
    const q = quote(body.items, body.coupon, customer.cep);
    errors.push(...q.errors);
    if (!q.lines.length) errors.push('A sacola está vazia.');
    if (q.coupon && COUPONS[q.coupon.code].firstOrderOnly) {
      const email = String(customer.email || '').trim().toLowerCase();
      const orders = await readJsonFile(ORDERS_FILE, []);
      if (orders.some((o) => o.customer.email.toLowerCase() === email)) errors.push(`O cupom ${q.coupon.code} vale só na primeira compra.`);
    }
    if (errors.length) return sendJson(res, 422, { errors });

    const total = customer.payment === 'pix' ? q.pixTotal : q.total;
    const order = {
      id: 'VA-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
      createdAt: new Date().toISOString(),
      customer: {
        name: String(customer.name).trim().slice(0, 120),
        email: String(customer.email).trim().slice(0, 120),
        cep: String(customer.cep).replace(/\D/g, ''),
        address: String(customer.address).trim().slice(0, 200)
      },
      payment: customer.payment,
      items: q.lines,
      subtotal: q.subtotal,
      discount: q.discount,
      coupon: q.coupon && q.coupon.code,
      shipping: q.shipping,
      total
    };
    await appendToJsonFile(ORDERS_FILE, order);
    return sendJson(res, 201, { id: order.id, total, shipping: order.shipping, payment: order.payment });
  }

  if (req.method === 'POST' && pathname === '/api/newsletter') {
    const email = String((await readBody(req)).email || '').trim().toLowerCase();
    if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(res, 422, { error: 'Informe um e-mail válido.' });
    const list = await readJsonFile(SUBSCRIBERS_FILE, []);
    if (!list.some((s) => s.email === email)) await appendToJsonFile(SUBSCRIBERS_FILE, { email, at: new Date().toISOString() });
    return sendJson(res, 201, { ok: true });
  }

  return sendJson(res, 404, { error: 'Rota não encontrada.' });
}

// ---------- arquivos estáticos ----------

function serveStatic(req, res, url) {
  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400); return res.end('Endereço inválido');
  }
  if (rel === '/' || !path.extname(rel)) rel = '/index.html'; // rotas do front caem no index
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403); return res.end('Proibido');
  }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Arquivo não encontrado');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(file).pipe(res);
  });
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

// Limite por visitante a cada 15 minutos, contra pedidos falsos em massa.
const WINDOW_MS = 15 * 60 * 1000;
const LIMITS = { '/api/orders': 10, '/api/newsletter': 10, '/api/quote': 300 };
const hits = new Map();
setInterval(() => {
  for (const [key, h] of hits) if (h.until < Date.now()) hits.delete(key);
}, WINDOW_MS).unref();

function tooManyRequests(req, pathname) {
  const max = LIMITS[pathname];
  if (!max) return false;
  // Atrás da hospedagem, o último endereço da lista é o que o proxy dela acrescentou.
  const forwarded = process.env.NODE_ENV === 'production' && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  const key = `${pathname} ${forwarded || req.socket.remoteAddress}`;
  let h = hits.get(key);
  if (!h || h.until < Date.now()) hits.set(key, (h = { n: 0, until: Date.now() + WINDOW_MS }));
  return ++h.n > max;
}

const server = http.createServer(async (req, res) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
  let url;
  try {
    // Endereço fixo: um cabeçalho Host malformado derrubava o servidor.
    url = new URL(req.url, 'http://localhost');
  } catch {
    res.writeHead(400); return res.end('Endereço inválido');
  }
  try {
    if (req.method === 'POST' && tooManyRequests(req, url.pathname)) {
      return sendJson(res, 429, { error: 'Muitas tentativas. Aguarde alguns minutos.', errors: ['Muitas tentativas. Aguarde alguns minutos.'] });
    }
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    serveStatic(req, res, url);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) sendJson(res, err.status || 500, { error: err.status ? err.message : 'Erro interno. Tente de novo em instantes.' });
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Varal Atelier rodando em http://localhost:${PORT}`));
}

module.exports = { server, quote };
