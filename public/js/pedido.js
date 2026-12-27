// Contas da sacola e texto do pedido. Sem tela aqui, para dar para testar.
(function (raiz) {
  const MAXIMO = 10;
  const reais = (v) => "R$\u00a0" + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0 });
  const umaLinha = (s, limite) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, limite);

  // A sacola guarda só peça, tamanho e quantidade. O preço vem sempre do catálogo.
  // O que vier estranho do navegador (peça que saiu, tamanho esgotado, quantidade errada) é descartado.
  function limpar(sacola, pecas) {
    if (!Array.isArray(sacola)) return [];
    const juntos = new Map();
    for (const i of sacola) {
      const p = pecas.find((x) => x.id === i?.id), qtd = i?.qtd;
      if (!p || !p.tamanhos.includes(i.tamanho) || p.semEstoque.includes(i.tamanho) || !Number.isInteger(qtd) || qtd < 1) continue;
      const chave = p.id + "|" + i.tamanho, antes = juntos.get(chave)?.qtd ?? 0;
      juntos.set(chave, { id: p.id, tamanho: i.tamanho, qtd: Math.min(MAXIMO, antes + qtd) });
    }
    return [...juntos.values()];
  }

  const somar = (sacola, pecas) => sacola.reduce((t, i) => t + pecas.find((p) => p.id === i.id).preco * i.qtd, 0);
  const contar = (sacola) => sacola.reduce((t, i) => t + i.qtd, 0);

  function mensagem(sacola, pecas, { nome, recebe, bairro, obs }) {
    const linhas = sacola.map((i) => {
      const p = pecas.find((x) => x.id === i.id);
      return `${i.qtd}x ${p.nome}, ${p.cor}, tamanho ${i.tamanho}: ${reais(p.preco * i.qtd)}`;
    });
    const n = umaLinha(nome, 60), b = umaLinha(bairro, 60), o = umaLinha(obs, 200);
    return [`Olá! ${n ? `Sou ${n} e q` : "Q"}uero estas peças:`, "", ...linhas, "", `Total das peças: ${reais(somar(sacola, pecas))}`,
      recebe === "entrega" ? `Entrega${b ? ` em ${b}` : ""} (frete a combinar)` : "Retiro na loja", ...(o ? [`Observação: ${o}`] : [])].join("\n");
  }

  const link = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  const api = { MAXIMO, reais, limpar, somar, contar, mensagem, link };
  if (typeof module !== "undefined") module.exports = api; else raiz.Pedido = api;
})(this);
