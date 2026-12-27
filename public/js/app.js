// Varal Atelier — front-end. Conversa com a API do server.js;
// totais, frete e cupons são sempre calculados no servidor.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G_LABEL = { F: 'Mulher', M: 'Homem', U: 'Unissex', todos: 'Todas as peças' };
  const G_KICKER = { F: 'Para ela', M: 'Para ele', U: 'Para todos', todos: 'A coleção' };

  const storage = {
    get(k, f) { try { const v = localStorage.getItem('varal:' + k); return v ? JSON.parse(v) : f; } catch { return f; } },
    set(k, v) { try { localStorage.setItem('varal:' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } }
  };

  async function api(path, body) {
    const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'Falha na comunicação com a loja.'), { data, status: res.status });
    return data;
  }

  const tint = (hex, pct = 16) => `color-mix(in srgb, ${hex} ${pct}%, var(--paper-2))`;
  const photo = (src, alt = '') => `<img class="photo" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  // Foto real quando o servidor encontra uma em public/img/produtos; senão, a ilustração.
  const art = (p, colorIdx = 0, opts) => p.image
    ? photo(p.image, p.name)
    : Garments.svg(p.kind, p.colors[colorIdx][1], opts);

  // ---------- estado ----------
  const state = { g: 'todos', categoria: 'Todas', q: '', ordem: 'relevancia', favOnly: false };
  let catalog = new Map();               // todas as peças, por id
  let bag = storage.get('bag', []);      // [{id, size, color, qty}]
  let favs = new Set(storage.get('favs', []));
  let coupon = storage.get('coupon', '');
  let step = 'cart';
  let lastQuote = null;

  // ---------- vitrine ----------
  async function loadCatalog() {
    const { products } = await api('/api/products?g=todos');
    catalog = new Map(products.map((p) => [p.id, p]));
    bag = bag.filter((i) => catalog.has(i.id));
    paintHero();
    // [peça, cor do painel, cor do texto]
    const PAINEIS = [['vestido-aurora', '#ffb094', '#141414'], ['saia-ouro-preto', '#ededee', '#141414'], ['jaqueta-serra', '#ff8f6b', '#141414'], ['calca-alfaiataria', '#fbe0d5', '#141414'], ['sobretudo-garoa', '#141414', '#ffffff']];
    Vitrine.montar($('#paineis'), PAINEIS.filter(([id]) => catalog.has(id)).map(([id, fundo, tinta]) => { const p = catalog.get(id); return { id, fundo, tinta, nome: esc(p.name), preco: 'R$ ' + p.price, foto: `/img/recortes/${id}.webp` }; }), openProduct);
  }

  async function paintHero() {
    const media = await api('/api/media').catch(() => ({}));
    const slot = (sel, key, fallback, bg) => {
      const el = $(sel);
      if (!el) return;
      el.querySelectorAll('.photo, .garment').forEach((n) => n.remove());
      if (media[key]) el.insertAdjacentHTML('afterbegin', photo(media[key]));
      else { el.insertAdjacentHTML('afterbegin', fallback); if (bg) el.style.background = bg; }
    };
    slot('#heroA', 'hero-1', Garments.svg('vestido', '#E6DCCB'));
    slot('#heroB', 'hero-2', Garments.svg('camisa', '#2E3E5E'));
    slot('#editF', 'colecao-mulher', Garments.svg('vestido', '#B8735A'), tint('#B8735A', 22));
    slot('#editM', 'colecao-homem', Garments.svg('camisa', '#B9C8D8'), tint('#5E7699', 22));
    slot('#editU', 'colecao-unissex', Garments.svg('jaqueta', '#2C3B5E'), tint('#2C3B5E', 18));
    slot('#atelierArt', 'atelie', Garments.svg('saia', '#B88A3E'));
  }

  let reqId = 0;
  async function renderProducts() {
    const my = ++reqId;
    const grid = $('#products');
    if (!grid.children.length) grid.innerHTML = Array.from({ length: 8 }, () => '<div class="skeleton"></div>').join('');
    const qs = new URLSearchParams({ g: state.g, categoria: state.categoria, q: state.q, ordem: state.ordem });
    let data;
    try { data = await api('/api/products?' + qs); }
    catch (e) { grid.innerHTML = `<div class="empty-state"><h3>Não foi possível carregar as peças.</h3><p>Confira se o servidor está rodando e recarregue a página.</p></div>`; return; }
    if (my !== reqId) return;

    let list = data.products;
    if (state.favOnly) list = list.filter((p) => favs.has(p.id));

    // categorias
    const cats = ['Todas', ...data.categories];
    if (!cats.includes(state.categoria)) state.categoria = 'Todas';
    $('#cats').innerHTML = cats.map((c) => `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === state.categoria}">${esc(c)}</button>`).join('');
    $$('#genderTabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === state.g && !state.favOnly)));
    $$('.mast-nav button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.g === state.g && b.dataset.g !== 'todos' && !state.favOnly)));
    $('#shopTitle').textContent = state.favOnly ? 'Seus favoritos' : state.q ? `“${state.q}”` : G_LABEL[state.g];
    $('#shopKicker').textContent = state.favOnly ? 'Guardados por você' : state.q ? 'Resultado da busca' : G_KICKER[state.g];
    $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'peça' : 'peças'}`;

    if (!list.length) {
      grid.innerHTML = state.favOnly
        ? `<div class="empty-state"><h3>Nenhum favorito ainda.</h3><p>Toque no coração de uma peça para guardá-la aqui e voltar a ela depois.</p><button class="btn btn-line" type="button" data-reset>Ver a coleção</button></div>`
        : `<div class="empty-state"><h3>Nada encontrado.</h3><p>Tente outro termo, como “linho”, “seda” ou o nome de uma cor.</p><button class="btn btn-line" type="button" data-reset>Limpar filtros</button></div>`;
      return;
    }

    grid.innerHTML = list.map((p) => {
      const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
      const alt = p.image
        ? (p.image2 ? `<div class="alt">${photo(p.image2)}</div>` : '')
        : p.colors[1] ? `<div class="alt" style="--tint-2:${tint(p.colors[1][1])}">${art(p, 1, { hanger: false })}</div>` : '';
      return `<article class="product">
        <div class="product-media" style="--tint:${tint(p.colors[0][1])}">
          ${off ? `<span class="flag sale">−${off}%</span>` : p.isNew ? '<span class="flag">Novo</span>' : ''}
          <button class="product-open" type="button" data-open="${p.id}" aria-label="Ver ${esc(p.name)}">${art(p)}</button>
          ${alt}
          <button class="heart" type="button" data-fav="${p.id}" aria-pressed="${favs.has(p.id)}" aria-label="Favoritar ${esc(p.name)}">
            <svg viewBox="0 0 24 24"><path d="M12 19.5s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 6.8a4.1 4.1 0 0 1 7.5 2.5c0 5.6-7.5 10.2-7.5 10.2z"/></svg>
          </button>
          <button class="quick" type="button" data-open="${p.id}">Escolher tamanho</button>
        </div>
        <div class="product-info">
          <span class="product-meta">${G_LABEL[p.g]} · ${esc(p.category)}</span>
          <h3 class="product-name"><button type="button" data-open="${p.id}">${esc(p.name)}</button></h3>
          <div class="price-line"><span>${BRL(p.price)}</span>${p.compareAt ? `<s>${BRL(p.compareAt)}</s>` : ''}<span class="inst">${p.installments}x de ${BRL(p.price / p.installments)} sem juros</span></div>
          <div class="dots">${p.colors.map((c) => `<i style="background:${c[1]}" title="${esc(c[0])}"></i>`).join('')}</div>
        </div>
      </article>`;
    }).join('');
  }

  function setFilter(patch, scroll) {
    Object.assign(state, patch);
    renderProducts();
    if (scroll) $('#loja').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $$('[data-jump]').forEach((b) => b.addEventListener('click', () => setFilter({ g: b.dataset.jump, categoria: 'Todas', favOnly: false, q: '' }, true)));
  $$('.mast-nav button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.sort) $('#sortSelect').value = b.dataset.sort;
    setFilter({ g: b.dataset.g, categoria: 'Todas', favOnly: false, q: '', ordem: b.dataset.sort || state.ordem }, true);
  }));
  $('#genderTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) setFilter({ g: b.dataset.g, categoria: 'Todas', favOnly: false }); });
  $('#cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) setFilter({ categoria: b.dataset.cat }); });
  $('#sortSelect').addEventListener('change', (e) => setFilter({ ordem: e.target.value }));
  $('#favToggle').addEventListener('click', () => setFilter({ favOnly: !state.favOnly, categoria: 'Todas', q: '' }, true));

  $('#searchToggle').addEventListener('click', () => {
    const bar = $('#searchbar'); bar.hidden = !bar.hidden;
    $('#searchToggle').setAttribute('aria-expanded', String(!bar.hidden));
    if (!bar.hidden) $('#searchInput').focus();
  });
  let searchTimer;
  $('#searchInput').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => setFilter({ q: e.target.value.trim(), favOnly: false, categoria: 'Todas', g: 'todos' }), 220);
  });
  $('#searchInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#loja').scrollIntoView({ behavior: 'smooth' }); });

  $('#products').addEventListener('click', (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) return toggleFav(fav.dataset.fav);
    const open = e.target.closest('[data-open]');
    if (open) return openProduct(open.dataset.open);
    if (e.target.closest('[data-reset]')) {
      $('#searchInput').value = '';
      setFilter({ g: 'todos', categoria: 'Todas', q: '', favOnly: false });
    }
  });

  function toggleFav(id) {
    favs.has(id) ? favs.delete(id) : favs.add(id);
    storage.set('favs', [...favs]);
    updateCounts();
    toast(favs.has(id) ? 'Guardado nos favoritos' : 'Removido dos favoritos');
    renderProducts();
    if (current && current.id === id) $('#pdFav').setAttribute('aria-pressed', String(favs.has(id)));
  }

  // ---------- camadas (modal / sacola) ----------
  let lastFocus = null;
  function openLayer(el) {
    lastFocus = document.activeElement;
    $('#scrim').hidden = false; el.hidden = false; document.body.classList.add('locked');
    const first = el.querySelector('[data-close]'); if (first) first.focus();
  }
  function closeLayers() {
    ['#productSheet', '#bag', '#menu'].forEach((s) => { $(s).hidden = true; });
    $('#menuToggle').setAttribute('aria-expanded', 'false');
    $('#scrim').hidden = true; document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (step === 'done') step = 'cart';
  }
  $('#scrim').addEventListener('click', closeLayers);
  $$('[data-close]').forEach((b) => b.addEventListener('click', closeLayers));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#scrim').hidden) closeLayers(); });

  // ---------- menu do celular ----------
  $('#menuToggle').addEventListener('click', () => {
    const n = favs.size;
    $('#menuFavCount').textContent = n ? `${n} ${n === 1 ? 'peça guardada' : 'peças guardadas'}` : 'Nenhuma peça guardada';
    $('#menuToggle').setAttribute('aria-expanded', 'true');
    openLayer($('#menu'));
  });
  $('#menu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-menu-g]');
    if (b) {
      closeLayers();
      if (b.dataset.sort) $('#sortSelect').value = b.dataset.sort;
      setFilter({ g: b.dataset.menuG, categoria: 'Todas', favOnly: false, q: '', ordem: b.dataset.sort || state.ordem }, true);
    } else if (e.target.closest('#menuFavs')) {
      closeLayers();
      setFilter({ favOnly: true, categoria: 'Todas', q: '' }, true);
    }
  });

  // ---------- detalhe da peça ----------
  let current = null, pickSize = null, pickColor = 0;
  function openProduct(id) {
    current = catalog.get(id); if (!current) return;
    pickSize = null; pickColor = 0;
    const p = current;
    $('#pdKicker').textContent = `${G_LABEL[p.g]} · ${p.category}${p.isNew ? ' · Novo' : ''}`;
    $('#pdName').textContent = p.name;
    $('#pdPrice').innerHTML = `<div class="main"><span>${BRL(p.price)}</span>${p.compareAt ? `<s>${BRL(p.compareAt)}</s>` : ''}</div>
      <span class="sub">${p.installments}x de ${BRL(p.price / p.installments)} sem juros · ${BRL(p.pixPrice)} no Pix</span>`;
    $('#pdDesc').textContent = p.description;
    $('#pdMaterial').textContent = p.material;
    $('#pdOrigin').textContent = p.origin;
    $('#pdCare').textContent = p.care;
    $('#pdHint').textContent = '';
    $('#pdGuide').hidden = true;
    $('#pdGuide').textContent = /^\d/.test(p.sizes[0])
      ? 'Numeração pela cintura: 36 = 72 cm, 38 = 76 cm, 40 = 80 cm, 42 = 84 cm, 44 = 88 cm, 46 = 92 cm.'
      : 'Busto/tórax: PP 84 cm · P 88 cm · M 94 cm · G 100 cm · GG 108 cm. Entre dois tamanhos, escolha o maior.';
    $('#pdSizes').innerHTML = p.sizes.map((s) => {
      const out = p.soldOut.includes(s);
      return `<button type="button" data-size="${s}" aria-pressed="false" ${out ? 'disabled aria-label="' + s + ', esgotado"' : ''}>${s}</button>`;
    }).join('');
    $('#pdFav').setAttribute('aria-pressed', String(favs.has(p.id)));
    paintColor();
    openLayer($('#productSheet'));
  }
  function paintColor() {
    const p = current, c = p.colors[pickColor];
    $('#pdArt').innerHTML = art(p, pickColor);
    $('#pdArt').style.setProperty('--tint', tint(c[1], 20));
    $('#pdColorName').textContent = c[0];
    $('#pdColors').innerHTML = p.colors.map((col, i) => `<button type="button" data-color="${i}" aria-pressed="${i === pickColor}" aria-label="${esc(col[0])}" title="${esc(col[0])}" style="background:${col[1]}"></button>`).join('');
  }
  $('#pdColors').addEventListener('click', (e) => { const b = e.target.closest('[data-color]'); if (b) { pickColor = +b.dataset.color; paintColor(); } });
  $('#pdSizes').addEventListener('click', (e) => {
    const b = e.target.closest('[data-size]'); if (!b || b.disabled) return;
    pickSize = b.dataset.size; $('#pdHint').textContent = '';
    $$('#pdSizes button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  $('#sizeGuideBtn').addEventListener('click', () => { $('#pdGuide').hidden = !$('#pdGuide').hidden; });
  $('#pdFav').addEventListener('click', () => toggleFav(current.id));
  $('#pdAdd').addEventListener('click', () => {
    if (!pickSize) { $('#pdHint').textContent = 'Escolha um tamanho para adicionar à sacola.'; return; }
    const hit = bag.find((i) => i.id === current.id && i.size === pickSize && i.color === pickColor);
    if (hit) hit.qty = Math.min(10, hit.qty + 1); else bag.push({ id: current.id, size: pickSize, color: pickColor, qty: 1 });
    saveBag();
    toast(`${current.name} · ${pickSize} na sacola`);
    $('#productSheet').hidden = true;
    step = 'cart'; renderBag(); $('#bag').hidden = false; $('#bag').querySelector('[data-close]').focus();
  });

  // ---------- sacola ----------
  function saveBag() { storage.set('bag', bag); updateCounts(); }
  function updateCounts() {
    const n = bag.reduce((a, i) => a + i.qty, 0);
    $('#bagCount').textContent = n; $('#bagCount').hidden = !n;
    $('#favCount').textContent = favs.size; $('#favCount').hidden = !favs.size;
  }
  const itemsPayload = () => bag.map((i) => ({ id: i.id, size: i.size, color: i.color, qty: i.qty }));

  async function fetchQuote(cep) {
    lastQuote = await api('/api/quote', { items: itemsPayload(), coupon, cep });
    // Cupom recusado pelo servidor sai da sacola para não travar o pedido.
    if (coupon && !lastQuote.coupon) { const err = lastQuote.errors.find((m) => /cupom/i.test(m)); coupon = ''; storage.set('coupon', ''); lastQuote = await api('/api/quote', { items: itemsPayload(), cep }); lastQuote.couponError = err; }
    return lastQuote;
  }

  function setSteps() {
    $$('#bagSteps span').forEach((s) => s.classList.toggle('on', ['cart', 'checkout', 'done'].indexOf(s.dataset.step) <= ['cart', 'checkout', 'done'].indexOf(step)));
    $('#bagTitle').textContent = { cart: 'Sacola', checkout: 'Finalizar', done: 'Pedido confirmado' }[step];
  }

  async function renderBag() {
    setSteps();
    const body = $('#bagBody'), foot = $('#bagFoot');
    if (step === 'cart') {
      if (!bag.length) {
        body.innerHTML = `<div class="done"><h3>Sua sacola está vazia.</h3><p>As peças que você escolher aparecem aqui.</p></div>`;
        foot.innerHTML = `<button class="btn btn-solid" type="button" id="goShop">Ver a coleção</button>`;
        $('#goShop').onclick = () => { closeLayers(); $('#loja').scrollIntoView({ behavior: 'smooth' }); };
        return;
      }
      const q = await fetchQuote();
      const free = q.missingForFreeShipping;
      const base = q.subtotal - q.discount;
      body.innerHTML = `<div class="freebar">${free > 0 ? `Faltam <strong>${BRL(free)}</strong> para o frete grátis.` : 'Seu pedido tem <strong>frete grátis</strong>.'}
          <div class="track"><i style="width:${Math.min(100, (base / q.freeShippingFrom) * 100)}%"></i></div></div>` +
        bag.map((i, ix) => {
          const p = catalog.get(i.id); const c = p.colors[i.color] || p.colors[0];
          return `<div class="line">
            <div class="line-art" style="--tint:${tint(c[1], 20)}">${art(p, i.color, { hanger: false })}</div>
            <div><h3>${esc(p.name)}</h3><div class="meta">${esc(c[0])} · Tamanho ${esc(i.size)}</div>
              <div class="stepper"><button type="button" data-dec="${ix}" aria-label="Diminuir quantidade">−</button><span>${i.qty}</span><button type="button" data-inc="${ix}" aria-label="Aumentar quantidade">+</button></div></div>
            <div class="right"><span>${BRL(p.price * i.qty)}</span><button class="remove" type="button" data-rm="${ix}">Remover</button></div>
          </div>`;
        }).join('');
      foot.innerHTML = `
        <form class="coupon" id="couponForm"><input id="couponInput" placeholder="Código do cupom" aria-label="Código do cupom" value="${esc(coupon)}"><button type="submit">Aplicar</button></form>
        <p class="msg ${q.couponError ? 'err' : q.coupon ? 'ok' : ''}" id="couponMsg">${q.couponError ? esc(q.couponError) : q.coupon ? `${q.coupon.code}: ${esc(q.coupon.label)}` : 'Primeira compra? Use BEMVINDA10.'}</p>
        <div class="sum"><span>Subtotal</span><span>${BRL(q.subtotal)}</span></div>
        ${q.discount ? `<div class="sum good"><span>Desconto</span><span>−${BRL(q.discount)}</span></div>` : ''}
        <div class="sum muted"><span>Frete</span><span>${free > 0 ? 'calculado com o CEP' : 'Grátis'}</span></div>
        <div class="sum total"><span>Total</span><span>${BRL(q.total)}</span></div>
        <p class="note">ou 6x de ${BRL(q.total / 6)} sem juros · ${BRL(q.pixTotal)} no Pix</p>
        <button class="btn btn-solid" type="button" id="toCheckout">Finalizar compra</button>`;
      $('#couponForm').onsubmit = async (e) => {
        e.preventDefault();
        coupon = $('#couponInput').value.trim().toUpperCase(); storage.set('coupon', coupon);
        await renderBag();
        if (lastQuote.coupon) toast('Cupom aplicado');
      };
      $('#toCheckout').onclick = () => { step = 'checkout'; renderBag(); };
      return;
    }

    if (step === 'checkout') {
      const saved = storage.get('customer', {});
      body.innerHTML = `<form class="checkout" id="checkoutForm" novalidate>
        <div class="field"><label for="cName">Nome completo</label><input id="cName" name="name" autocomplete="name" required value="${esc(saved.name || '')}"></div>
        <div class="field"><label for="cEmail">E-mail</label><input id="cEmail" name="email" type="email" autocomplete="email" required value="${esc(saved.email || '')}"></div>
        <div class="two">
          <div class="field"><label for="cCep">CEP</label><input id="cCep" name="cep" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9" required value="${esc(saved.cep || '')}"></div>
          <div class="field"><label for="cNum">Número e complemento</label><input id="cNum" name="number" required value="${esc(saved.number || '')}"></div>
        </div>
        <div class="field"><label for="cAddr">Endereço</label><input id="cAddr" name="address" autocomplete="street-address" required value="${esc(saved.address || '')}"></div>
        <fieldset><legend>Pagamento</legend>
          <label class="pay"><input type="radio" name="payment" value="pix" checked><span>Pix</span><span id="payPix"></span></label>
          <label class="pay"><input type="radio" name="payment" value="cartao"><span>Cartão de crédito</span><span id="payCard"></span></label>
          <label class="pay"><input type="radio" name="payment" value="boleto"><span>Boleto bancário</span><span id="payBoleto"></span></label>
        </fieldset>
        <p class="note">Loja de demonstração: nenhum valor é cobrado. O pedido fica salvo em data/orders.json no servidor.</p>
        <ul class="errors" id="formErrors" hidden></ul>
      </form>`;
      const cep = $('#cCep');
      const refresh = async () => {
        const q = await fetchQuote(cep.value);
        $('#payPix').textContent = BRL(q.pixTotal) + ' (5% off)';
        $('#payCard').textContent = '6x de ' + BRL(q.total / 6);
        $('#payBoleto').textContent = BRL(q.total);
        const ship = q.shipping;
        foot.innerHTML = `
          <div class="sum"><span>Subtotal</span><span>${BRL(q.subtotal)}</span></div>
          ${q.discount ? `<div class="sum good"><span>Cupom ${esc(q.coupon.code)}</span><span>−${BRL(q.discount)}</span></div>` : ''}
          <div class="sum ${ship && ship.price === 0 ? 'good' : 'muted'}"><span>Frete${ship && ship.days ? ' · ' + ship.days : ''}</span><span>${ship ? (ship.price ? BRL(ship.price) : 'Grátis') : 'informe o CEP'}</span></div>
          <div class="sum total"><span>Total</span><span>${BRL(q.total)}</span></div>
          <button class="btn btn-solid" type="submit" form="checkoutForm" id="placeOrder">Confirmar pedido</button>
          <button class="remove" type="button" id="backToBag" style="justify-self:center">Voltar para a sacola</button>`;
        $('#backToBag').onclick = () => { step = 'cart'; renderBag(); };
      };
      cep.addEventListener('input', () => {
        const d = cep.value.replace(/\D/g, '').slice(0, 8);
        cep.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
        if (d.length === 8 || d.length === 0) refresh();
      });
      await refresh();
      $('#checkoutForm').addEventListener('submit', placeOrder);
      $('#cName').focus();
      return;
    }
  }

  async function placeOrder(e) {
    e.preventDefault();
    const f = e.target.elements;
    const customer = {
      name: f.name.value, email: f.email.value, cep: f.cep.value,
      address: [f.address.value.trim(), f.number.value.trim()].filter(Boolean).join(', '), payment: f.payment.value
    };
    storage.set('customer', { name: customer.name, email: customer.email, cep: customer.cep, address: f.address.value, number: f.number.value });
    const btn = $('#placeOrder'); btn.disabled = true; btn.textContent = 'Enviando…';
    const errBox = $('#formErrors'); errBox.hidden = true;
    $$('#checkoutForm input').forEach((i) => i.removeAttribute('aria-invalid'));
    try {
      const order = await api('/api/orders', { items: itemsPayload(), coupon, customer });
      bag = []; coupon = ''; storage.set('coupon', ''); saveBag();
      step = 'done'; setSteps();
      const payLabel = { pix: 'Pix', cartao: 'Cartão em até 6x', boleto: 'Boleto' }[order.payment];
      $('#bagBody').innerHTML = `<div class="done">
        <div class="seal">V</div>
        <h3>Obrigado, ${esc(customer.name.trim().split(/\s+/)[0])}.</h3>
        <p>Seu pedido foi registrado. Enviamos os detalhes para ${esc(customer.email)}.</p>
        <div class="receipt">
          <div class="sum"><span>Pedido</span><span>${esc(order.id)}</span></div>
          <div class="sum"><span>Pagamento</span><span>${payLabel}</span></div>
          <div class="sum"><span>Entrega</span><span>${order.shipping && order.shipping.days ? order.shipping.days : '—'}</span></div>
          <div class="sum total"><span>Total</span><span>${BRL(order.total)}</span></div>
        </div></div>`;
      $('#bagFoot').innerHTML = `<button class="btn btn-solid" type="button" id="keepShopping">Continuar comprando</button>`;
      $('#keepShopping').onclick = () => { closeLayers(); renderProducts(); };
    } catch (err) {
      const list = (err.data && err.data.errors) || [err.message];
      errBox.innerHTML = list.map((m) => `<li>${esc(m)}</li>`).join('');
      errBox.hidden = false;
      const map = { nome: 'cName', 'e-mail': 'cEmail', cep: 'cCep', 'endereço': 'cAddr' };
      list.forEach((m) => Object.entries(map).forEach(([k, id]) => { if (m.toLowerCase().includes(k)) $('#' + id).setAttribute('aria-invalid', 'true'); }));
      errBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      btn.disabled = false; btn.textContent = 'Confirmar pedido';
    }
  }

  $('#bagBody').addEventListener('click', (e) => {
    const t = e.target.closest('[data-dec],[data-inc],[data-rm]'); if (!t) return;
    if (t.dataset.dec) { const i = bag[+t.dataset.dec]; if (i.qty > 1) i.qty--; else bag.splice(+t.dataset.dec, 1); }
    else if (t.dataset.inc) { const i = bag[+t.dataset.inc]; i.qty = Math.min(10, i.qty + 1); }
    else bag.splice(+t.dataset.rm, 1);
    saveBag(); renderBag();
  });
  $('#menuAbertura').addEventListener('click', () => $('#menuToggle').click());
  $('#sacolaAbertura').addEventListener('click', () => $('#bagToggle').click());
  $('#bagToggle').addEventListener('click', () => { step = 'cart'; renderBag(); openLayer($('#bag')); });

  // ---------- newsletter ----------
  $('#newsletter').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#newsMsg');
    try {
      await api('/api/newsletter', { email: $('#newsEmail').value.trim() });
      msg.className = 'form-msg ok'; msg.textContent = 'Inscrição confirmada. A próxima carta chega no início do mês.';
      e.target.reset();
    } catch (err) { msg.className = 'form-msg err'; msg.textContent = err.message; }
  });

  // ---------- aviso ----------
  let toastTimer;
  function toast(text) {
    const t = $('#toast'); t.textContent = text; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
  }

  // ---------- início ----------
  (async function init() {
    updateCounts();
    try { await loadCatalog(); } catch { /* a grade mostra o erro */ }
    updateCounts();
    renderProducts();
  })();
})();
