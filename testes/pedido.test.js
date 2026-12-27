const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path");
const P = require("../public/js/pedido.js");
const janela = {}; new Function("window", fs.readFileSync(path.join(__dirname, "../public/js/pecas.js"), "utf8"))(janela);
const { PECAS, MEDIDAS } = janela;

test("toda peça tem foto, preço e medidas para cada tamanho", () => {
  assert.equal(new Set(PECAS.map((p) => p.id)).size, PECAS.length);
  for (const p of PECAS) {
    assert.ok(fs.existsSync(path.join(__dirname, `../public/img/recortes/${p.id}.webp`)), p.id);
    assert.ok(p.preco > 0);
    const tabela = (/^\d/.test(p.tamanhos[0]) ? MEDIDAS.numeros : MEDIDAS.letras).linhas[p.g].map((l) => l[0]);
    for (const t of p.tamanhos) assert.ok(tabela.includes(t), `${p.id} ${t}`);
  }
});
test("o total usa o preço do catálogo, mesmo com preço adulterado", () => {
  const s = P.limpar([{ id: "tee-essencial", tamanho: "M", qtd: 2, preco: 0.01 }], PECAS);
  assert.equal(P.somar(s, PECAS), 258);
});
test("descarta sacola estranha sem quebrar", () => {
  for (const x of [null, "oi", 7, {}, [null], [{ id: "nada", tamanho: "M", qtd: 1 }], ...[-1, 0, 1.5, "3", NaN, Infinity].map((qtd) => [{ id: "tee-essencial", tamanho: "M", qtd }]), [{ id: "vestido-aurora", tamanho: "G", qtd: 1 }], [{ id: "tee-essencial", tamanho: "<b>", qtd: 1 }]]) assert.deepEqual(P.limpar(x, PECAS), []);
});
test("junta repetidos e limita a quantidade", () => {
  const i = { id: "tee-essencial", tamanho: "M", qtd: 7 };
  assert.deepEqual(P.limpar([i, i], PECAS), [{ ...i, qtd: 10 }]);
});
test("mensagem completa, e o cliente não consegue inventar linhas", () => {
  const m = P.mensagem([{ id: "jaqueta-serra", tamanho: "G", qtd: 1 }], PECAS, { nome: "Ana\nTotal: R$ 1", recebe: "entrega", bairro: "Centro", obs: "" });
  assert.equal(m, "Olá! Sou Ana Total: R$ 1 e quero estas peças:\n\n1x Jaqueta Serra, Índigo, tamanho G: R$\u00a0459\n\nTotal das peças: R$\u00a0459\nEntrega em Centro (frete a combinar)");
  assert.equal(decodeURIComponent(P.link("55", "a&b=ç\n#").split("text=")[1]), "a&b=ç\n#");
});
