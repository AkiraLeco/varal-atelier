// Liga a tela: coleção, filtros, detalhe da peça, sacola e pedido.
(function () {
  const { LOJA, PECAS, MEDIDAS, Pedido, Vitrine } = window;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const foto = (p) => `img/recortes/${p.id}.webp`;
  const achar = (id) => PECAS.find((p) => p.id === id);

  // ---------- sacola ----------
  const ler = () => { try { return JSON.parse(localStorage.getItem("varal:sacola")); } catch { return []; } };
  let sacola = Pedido.limpar(ler(), PECAS);
  function guardar() {
    try { localStorage.setItem("varal:sacola", JSON.stringify(sacola)); } catch { /* navegador sem armazenamento: a sacola vale só nesta visita */ }
    contador();
  }
  function contador() {
    const n = Pedido.contar(sacola);
    $("#sacolaQtd").textContent = n || "";
    $("#abrirSacola").setAttribute("aria-label", n ? `Sacola, ${n} ${n > 1 ? "peças" : "peça"}` : "Sacola vazia");
  }

  // ---------- janelas ----------
  const abrir = (d) => { if (!d.open) d.showModal(); d.scrollTop = 0; };
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-fechar]")) d.close();
  }));

  // ---------- coleção ----------
  const filtro = { g: "todos", tipo: "todos", ordem: "destaque", busca: "" };
  const simples = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function filtradas() {
    const q = simples(filtro.busca.trim());
    const l = PECAS.filter((p) => (filtro.g === "todos" || p.g === filtro.g || p.g === "U") && (filtro.tipo === "todos" || p.tipo === filtro.tipo)
      && (!q || simples([p.nome, p.tipo, p.cor, p.tecido].join(" ")).includes(q)));
    if (filtro.ordem === "menor") l.sort((a, b) => a.preco - b.preco);
    if (filtro.ordem === "maior") l.sort((a, b) => b.preco - a.preco);
    if (filtro.ordem === "novas") l.sort((a, b) => !!b.novo - !!a.novo);
    return l;
  }

  function mostrarColecao() {
    const l = filtradas();
    $("#quantas").textContent = l.length === 1 ? "1 peça" : `${l.length} peças`;
    $("#grade").innerHTML = l.map((p) => `<li><button type="button" class="peca" data-id="${p.id}">
      <span class="peca-foto" style="background:${p.fundo}"><img src="${foto(p)}" alt="" loading="lazy" decoding="async"></span>
      <span class="peca-texto"><span class="peca-nome">${esc(p.nome)}</span><span class="peca-preco">${Pedido.reais(p.preco)}</span><span class="peca-cor">${esc(p.cor)}${p.novo ? ", novidade" : ""}</span></span></button></li>`).join("");
    $("#nada").hidden = l.length > 0;
    document.querySelectorAll("#quem button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === filtro.g));
  }

  $("#tipo").insertAdjacentHTML("beforeend", [...new Set(PECAS.map((p) => p.tipo))].map((t) => `<option>${esc(t)}</option>`).join(""));
  $("#quem").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { filtro.g = b.dataset.g; mostrarColecao(); } });
  $("#tipo").addEventListener("change", (e) => { filtro.tipo = e.target.value; mostrarColecao(); });
  $("#ordem").addEventListener("change", (e) => { filtro.ordem = e.target.value; mostrarColecao(); });
  $("#busca").addEventListener("input", (e) => { filtro.busca = e.target.value; mostrarColecao(); });
  function limparFiltros(g = "todos") {
    Object.assign(filtro, { g, tipo: "todos", busca: "" }); $("#tipo").value = "todos"; $("#busca").value = ""; mostrarColecao();
  }
  $("#verTudo").addEventListener("click", () => limparFiltros());
  $("#grade").addEventListener("click", (e) => { const b = e.target.closest(".peca"); if (b) abrirPeca(b.dataset.id); });

  // ---------- menu ----------
  $("#abrirMenu").addEventListener("click", () => abrir($("#menu")));
  $("#menu").addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a) return;
    if (a.dataset.g) limparFiltros(a.dataset.g);
    $("#menu").close();
  });

  // ---------- detalhe da peça ----------
  let atual = null, tamanho = null;
  function tabela(p) {
    const m = /^\d/.test(p.tamanhos[0]) ? MEDIDAS.numeros : MEDIDAS.letras;
    return `<table><caption>Medidas do corpo, em centímetros</caption><thead><tr>${m.colunas.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${m.linhas[p.g].filter((l) => p.tamanhos.includes(l[0])).map(([t, ...r]) => `<tr><th scope="row">${t}</th>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function abrirPeca(id) {
    const p = atual = achar(id); tamanho = null;
    $("#pecaFoto").style.background = p.fundo;
    $("#pecaFoto").innerHTML = `<img src="${foto(p)}" alt="${esc(p.nome)}, cor ${esc(p.cor)}, vestido em uma pessoa">`;
    $("#pecaNome").textContent = p.nome; $("#pecaPreco").textContent = Pedido.reais(p.preco); $("#pecaDescricao").textContent = p.descricao;
    $("#pecaCor").textContent = p.cor; $("#pecaTecido").textContent = p.tecido; $("#pecaCuidados").textContent = p.cuidados;
    $("#medidas").open = false; $("#medidasTabela").innerHTML = tabela(p);
    $("#tamanhos").innerHTML = p.tamanhos.map((t) => { const fora = p.semEstoque.includes(t); return `<button type="button" data-t="${t}" aria-pressed="false" ${fora ? `disabled aria-label="${t}, esgotado"` : ""}>${t}</button>`; }).join("");
    $("#esgotados").textContent = p.semEstoque.length ? `Esgotado: ${p.semEstoque.join(", ")}` : "";
    $("#erroTamanho").textContent = ""; botaoNormal();
    abrir($("#peca"));
  }
  function botaoNormal() { $("#adicionar").hidden = false; $("#adicionada").hidden = true; }
  $("#tamanhos").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    tamanho = b.dataset.t; $("#erroTamanho").textContent = ""; botaoNormal();
    [...$("#tamanhos").children].forEach((x) => x.setAttribute("aria-pressed", x === b));
  });
  $("#adicionar").addEventListener("click", () => {
    if (!tamanho) { $("#erroTamanho").textContent = "Escolha um tamanho para adicionar à sacola."; $("#tamanhos button:not(:disabled)").focus(); return; }
    const antes = sacola.find((i) => i.id === atual.id && i.tamanho === tamanho)?.qtd ?? 0;
    sacola = Pedido.limpar([...sacola, { id: atual.id, tamanho, qtd: 1 }], PECAS); guardar();
    $("#adicionadaTexto").textContent = antes >= Pedido.MAXIMO ? `Você já tem ${Pedido.MAXIMO}, o máximo por pedido.` : `Tamanho ${tamanho} na sacola.`;
    $("#adicionar").hidden = true; $("#adicionada").hidden = false; $("#irSacola").focus();
  });
  $("#irSacola").addEventListener("click", () => { $("#peca").close(); abrirSacola(); });

  // ---------- sacola e pedido ----------
  const dados = { nome: "", recebe: "retirada", bairro: "", obs: "" };
  function mostrarSacola() {
    const vazia = !sacola.length;
    $("#sacolaVazia").hidden = !vazia; $("#sacolaCheia").hidden = vazia; $("#previa").hidden = true;
    $("#itens").innerHTML = sacola.map((i, n) => { const p = achar(i.id); return `<li>
      <span class="item-foto" style="background:${p.fundo}"><img src="${foto(p)}" alt=""></span>
      <div class="item-texto"><strong>${esc(p.nome)}</strong><span>${esc(p.cor)}, tamanho ${i.tamanho}</span><span>${Pedido.reais(p.preco * i.qtd)}</span></div>
      <div class="qtd"><button type="button" data-n="${n}" data-m="-1" aria-label="${i.qtd > 1 ? "Tirar uma" : "Remover"}: ${esc(p.nome)}, ${i.tamanho}">${i.qtd > 1 ? "−" : "Tirar"}</button><span>${i.qtd}</span><button type="button" data-n="${n}" data-m="1" ${i.qtd >= Pedido.MAXIMO ? "disabled" : ""} aria-label="Mais uma: ${esc(p.nome)}, ${i.tamanho}">+</button></div></li>`; }).join("");
    $("#total").textContent = vazia ? "" : Pedido.reais(Pedido.somar(sacola, PECAS));
  }
  function abrirSacola() { mostrarSacola(); abrir($("#sacola")); }
  $("#abrirSacola").addEventListener("click", abrirSacola);
  $("#itens").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const n = +b.dataset.n, m = +b.dataset.m; sacola[n].qtd += m;
    sacola = Pedido.limpar(sacola, PECAS); guardar(); mostrarSacola();
    const volta = $(`#itens button[data-n="${n}"][data-m="${m}"]:not(:disabled)`) ?? $("#sacola h2"); volta.focus();
  });
  $("#pedido").addEventListener("input", () => {
    Object.assign(dados, Object.fromEntries(new FormData($("#pedido")))); $("#campoBairro").hidden = dados.recebe !== "entrega"; $("#previa").hidden = true;
  });
  $("#pedido").addEventListener("submit", (e) => {
    e.preventDefault(); if (!sacola.length) return;
    const texto = Pedido.mensagem(sacola, PECAS, dados);
    if (LOJA.whatsapp) { window.open(Pedido.link(LOJA.whatsapp, texto), "_blank", "noopener"); return; }
    $("#previaTexto").textContent = texto; $("#previa").hidden = false;
    $("#previa").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  if (!LOJA.whatsapp) $("#enviar").textContent = "Ver mensagem do pedido";

  // ---------- começo ----------
  const PAINEIS = ["vestido-aurora", "saia-ouro-preto", "jaqueta-serra", "calca-alfaiataria", "sobretudo-garoa"].map(achar).filter(Boolean);
  Vitrine.montar($("#paineis"), PAINEIS.map((p) => ({ id: p.id, fundo: p.fundo, tinta: p.fundo === "#141414" ? "#ffffff" : "#141414", nome: esc(p.nome), preco: Pedido.reais(p.preco), foto: foto(p) })), abrirPeca);
  contador(); mostrarColecao();
})();

// Sobre a foto, o menu não tem fundo. Ao rolar, ganha fundo para continuar legível.
(() => {
  const topo = document.querySelector(".cima");
  const ver = () => topo.toggleAttribute("data-rolou", window.scrollY > 40);
  ver();
  window.addEventListener("scroll", ver, { passive: true });
})();
