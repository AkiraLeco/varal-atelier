// Os painéis da abertura. Tocar em um fechado abre; tocar no aberto mostra a peça. No celular, também dá para deslizar.
window.Vitrine = (function () {
  function montar(caixa, pecas, aoVer) {
    caixa.style.setProperty("--total", pecas.length);
    caixa.innerHTML = pecas.map((p, i) => `<button type="button" class="painel" style="--fundo:${p.fundo};--tinta:${p.tinta};z-index:${i + 1}" ${p.tinta === "#ffffff" ? "data-escuro" : ""}>
      <span class="figura"><img src="${p.foto}" alt="" draggable="false"></span>
      <span class="ficha"><span class="placa"><strong>${p.nome}</strong>${p.preco}</span><span class="ver">Ver peça</span></span></button>`).join("");
    const paineis = [...caixa.children];
    let aberto = 0;

    function arrumar() {
      const total = caixa.clientWidth, faixa = (total - paineis[0].offsetWidth) / (paineis.length - 1), largo = paineis[0].offsetWidth;
      caixa.style.setProperty("--desvio", `${(faixa - largo) / 2}px`); // fechado, a figura aparece no meio da faixa
      paineis.forEach((el, i) => {
        el.style.transform = `translateX(${i <= aberto ? i * faixa : total - (paineis.length - i) * faixa}px)`;
        el.setAttribute("aria-expanded", i === aberto);
        el.setAttribute("aria-label", i === aberto ? `Ver ${pecas[i].nome}, ${pecas[i].preco}` : `Mostrar ${pecas[i].nome}`);
      });
    }
    function abrir(i) { aberto = Math.max(0, Math.min(paineis.length - 1, i)); arrumar(); }

    let inicio = null, deslizou = false;
    caixa.addEventListener("pointerdown", (e) => { inicio = e.clientX; deslizou = false; });
    caixa.addEventListener("pointerup", (e) => {
      if (inicio === null) return;
      const d = e.clientX - inicio; inicio = null;
      if (Math.abs(d) > 40) { deslizou = true; abrir(aberto + (d < 0 ? 1 : -1)); }
    });
    caixa.addEventListener("pointercancel", () => { inicio = null; });
    caixa.addEventListener("click", (e) => {
      if (deslizou) { deslizou = false; return; }
      const i = paineis.indexOf(e.target.closest(".painel"));
      if (i < 0) return;
      if (i === aberto) aoVer(pecas[i].id); else abrir(i);
    });
    new ResizeObserver(arrumar).observe(caixa);
    arrumar();
  }
  return { montar };
})();
