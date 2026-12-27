// O varal da abertura: pendura as peças e faz cada uma balançar como um pêndulo.
// O empurrão vem de quem desliza; parou de mexer, o cálculo para também.
window.Varal = (function () {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pendurar(faixa, pecas, aoAbrir) {
    const passo = parseFloat(getComputedStyle(faixa).getPropertyValue("--passo")) || 178;
    const lista = document.createElement("ul");
    lista.innerHTML = pecas.map((p) => `<li><button type="button" class="peca" data-open="${p.id}" aria-label="Ver ${p.nome}, ${p.preco}">
      <span class="pregador"></span><span class="pregador"></span>
      <span class="foto"><img src="${p.foto}" alt="" width="540" height="720" draggable="false"></span>
      <span class="etiqueta">${p.preco}</span></button></li>`).join("");
    faixa.replaceChildren(lista);
    desenharCorda(lista);

    const pesos = [...lista.querySelectorAll(".peca")].map((el, i) => ({ el, angulo: 0, giro: 0, mola: 26 + (i * 7) % 11 }));
    let antes = faixa.scrollLeft, ultimo = 0, rodando = false;

    function passoDoTempo(agora) {
      const dt = Math.min((agora - ultimo) / 1000, 0.032);
      ultimo = agora;
      let vivo = false;
      for (const p of pesos) {
        p.giro += (-p.mola * p.angulo - 2.6 * p.giro) * dt;
        p.angulo += p.giro * dt;
        if (Math.abs(p.angulo) < 0.06 && Math.abs(p.giro) < 0.3) p.angulo = p.giro = 0; else vivo = true;
        p.el.style.transform = `rotate(${p.angulo.toFixed(2)}deg)`;
      }
      rodando = vivo;
      if (vivo) requestAnimationFrame(passoDoTempo);
    }
    function empurrar(forca, qual) {
      if (calmo) return;
      pesos.forEach((p, i) => { if (qual === undefined || qual === i) p.giro = Math.max(-46, Math.min(46, p.giro + forca * (0.8 + ((i * 5) % 4) / 8))); });
      if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(passoDoTempo); }
    }

    faixa.addEventListener("scroll", () => { const d = faixa.scrollLeft - antes; antes = faixa.scrollLeft; empurrar(d * 0.55); }, { passive: true });

    // No computador, dá para puxar o varal com o mouse e a peça mexe quando ele passa.
    let puxo = null, arrastou = false;
    faixa.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { puxo = { x: e.clientX, s: faixa.scrollLeft }; arrastou = false; } });
    addEventListener("pointermove", (e) => {
      if (!puxo) return;
      const d = e.clientX - puxo.x;
      if (Math.abs(d) > 5) { arrastou = true; faixa.classList.add("puxando"); }
      faixa.scrollLeft = puxo.s - d;
    });
    addEventListener("pointerup", () => { puxo = null; faixa.classList.remove("puxando"); });
    pesos.forEach((p, i) => p.el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !puxo) empurrar(e.movementX >= 0 ? -14 : 14, i); }));

    lista.addEventListener("click", (e) => {
      const b = e.target.closest("[data-open]");
      if (b && !arrastou) aoAbrir(b.dataset.open);
      arrastou = false;
    });
    addEventListener("resize", () => desenharCorda(lista));
    setTimeout(() => empurrar(17), 350); // um vento só, na chegada
    return { passo, empurrar };
  }

  // A corda cede um pouco em cada peça.
  function desenharCorda(lista) {
    lista.querySelector(".corda")?.remove();
    const itens = [...lista.querySelectorAll("li")], w = itens[0].offsetWidth, total = w * itens.length;
    let d = "M0 9";
    itens.forEach((_, i) => { d += ` Q${i * w + w * 0.14} 21 ${i * w + w / 2} 21 Q${(i + 1) * w - w * 0.14} 21 ${(i + 1) * w} 9`; });
    lista.insertAdjacentHTML("afterbegin", `<svg class="corda" width="${total}" viewBox="0 0 ${total} 40" aria-hidden="true"><path d="${d}"/></svg>`);
  }
  return { pendurar };
})();
