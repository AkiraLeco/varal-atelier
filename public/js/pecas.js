// Tudo o que a loja costuma mudar fica neste arquivo.
window.LOJA = {
  nome: "Varal",
  // Número com 55 + DDD, só dígitos. Exemplo: "5511900000000".
  // Vazio = demonstração: o site mostra a mensagem pronta, mas não abre o WhatsApp.
  whatsapp: "",
};

// g: F = mulher, M = homem, U = unissex (aparece nos dois). Preços em reais.
// fundo: cor atrás da peça. semEstoque: tamanhos esgotados.
// A foto de cada peça é public/img/recortes/<id>.webp, com fundo transparente.
// A ordem da lista é a ordem da tela. De quatro em quatro, as fotos têm o mesmo enquadramento.
window.PECAS = [
  { id: "vestido-aurora", nome: "Vestido Aurora", g: "F", tipo: "Vestidos", preco: 389, novo: true, cor: "Argila", fundo: "#ffb094",
    tecido: "Linho", cuidados: "Lavar à mão em água fria e secar à sombra.", descricao: "Vestido midi de alças finas, decote reto e fenda na lateral.",
    tamanhos: ["PP", "P", "M", "G"], semEstoque: ["G"] },
  { id: "saia-ouro-preto", nome: "Saia Ouro Preto", g: "F", tipo: "Saias", preco: 329, cor: "Âmbar", fundo: "#ededee",
    tecido: "Cetim de viscose", cuidados: "Lavagem a seco.", descricao: "Saia midi de cintura alta, com caimento solto que acompanha o passo.",
    tamanhos: ["PP", "P", "M", "G"], semEstoque: [] },
  { id: "macacao-trancoso", nome: "Macacão Trancoso", g: "F", tipo: "Vestidos", preco: 429, novo: true, cor: "Petróleo", fundo: "#fbe0d5",
    tecido: "Viscose com linho", cuidados: "Lavar à mão em água fria.", descricao: "Macacão de alças finas, com faixa para amarrar na cintura e pernas amplas.",
    tamanhos: ["PP", "P", "M", "G"], semEstoque: ["PP"] },
  { id: "sobretudo-garoa", nome: "Sobretudo Garoa", g: "M", tipo: "Casacos", preco: 690, novo: true, cor: "Camelo", fundo: "#141414",
    tecido: "Lã batida", cuidados: "Lavagem a seco.", descricao: "Sobretudo reto, com três botões e comprimento até o joelho.",
    tamanhos: ["P", "M", "G", "GG"], semEstoque: [] },
  { id: "tee-essencial", nome: "Camiseta Essencial", g: "U", tipo: "Camisetas e malhas", preco: 129, cor: "Carvão", fundo: "#ff8f6b",
    tecido: "Algodão", cuidados: "Lavar do avesso a 30 °C.", descricao: "Gola careca firme, ombro um pouco caído e corte reto.",
    tamanhos: ["PP", "P", "M", "G", "GG"], semEstoque: [] },
  { id: "camisa-tiradentes", nome: "Camisa Tiradentes", g: "M", tipo: "Camisas", preco: 289, cor: "Branco", fundo: "#ffb094",
    tecido: "Linho", cuidados: "Lavar a 30 °C. Passar ainda úmida.", descricao: "Camisa de linho com bolso no peito e barra arredondada, para usar por fora da calça.",
    tamanhos: ["P", "M", "G", "GG"], semEstoque: [] },
  { id: "jaqueta-serra", nome: "Jaqueta Serra", g: "U", tipo: "Casacos", preco: 459, novo: true, cor: "Índigo", fundo: "#ff8f6b",
    tecido: "Jeans de algodão", cuidados: "Lavar do avesso, em água fria.", descricao: "Jaqueta jeans escura, com dois bolsos no peito e botões de metal.",
    tamanhos: ["P", "M", "G", "GG"], semEstoque: [] },
  { id: "moletom-mantiqueira", nome: "Moletom Mantiqueira", g: "U", tipo: "Camisetas e malhas", preco: 279, cor: "Musgo", fundo: "#ededee",
    tecido: "Moletom de algodão", cuidados: "Lavar do avesso a 30 °C.", descricao: "Capuz forrado, bolso canguru e punhos firmes.",
    tamanhos: ["P", "M", "G", "GG"], semEstoque: [] },
  { id: "calca-alfaiataria", nome: "Pantalona Lapa", g: "F", tipo: "Calças e shorts", preco: 359, cor: "Preto", fundo: "#fbe0d5",
    tecido: "Lã fria", cuidados: "Lavagem a seco.", descricao: "Cintura alta, pregas na frente e perna ampla até o chão.",
    tamanhos: ["36", "38", "40", "42", "44"], semEstoque: [] },
  { id: "calca-jeans-reta", nome: "Calça Ipanema", g: "F", tipo: "Calças e shorts", preco: 319, novo: true, cor: "Areia", fundo: "#ff8f6b",
    tecido: "Linho com algodão", cuidados: "Lavar a 30 °C. Passar ainda úmida.", descricao: "Calça reta de cintura alta, com bolsos grandes na frente.",
    tamanhos: ["36", "38", "40", "42", "44"], semEstoque: [] },
  { id: "bermuda-paraty", nome: "Bermuda Paraty", g: "M", tipo: "Calças e shorts", preco: 219, cor: "Areia", fundo: "#fbe0d5",
    tecido: "Sarja de algodão", cuidados: "Lavar a 30 °C. Não usar secadora.", descricao: "Bermuda de sarja com pregas na frente e bolsos laterais.",
    tamanhos: ["38", "40", "42", "44", "46"], semEstoque: ["46"] },
  { id: "shorts-linho", nome: "Shorts Arraial", g: "F", tipo: "Calças e shorts", preco: 189, cor: "Linho cru", fundo: "#ffb094",
    tecido: "Linho", cuidados: "Lavar a 30 °C.", descricao: "Cintura alta com elástico e cordão, e bolsos laterais.",
    tamanhos: ["PP", "P", "M", "G"], semEstoque: [] },
  { id: "polo-tricot", nome: "Polo Bento", g: "M", tipo: "Camisas", preco: 189, cor: "Marinho", fundo: "#ededee",
    tecido: "Tricô de algodão", cuidados: "Lavar à mão. Secar na horizontal.", descricao: "Polo de tricô leve, com gola macia e punho nas mangas.",
    tamanhos: ["P", "M", "G", "GG"], semEstoque: [] },
  { id: "cardiga-neblina", nome: "Cardigã Neblina", g: "F", tipo: "Casacos", preco: 299, cor: "Névoa", fundo: "#ffb094",
    tecido: "Tricô de lã", cuidados: "Lavar à mão. Secar na horizontal.", descricao: "Cardigã macio de decote em V, com dois bolsos e botões.",
    tamanhos: ["P", "M", "G"], semEstoque: [] },
  { id: "regata-seda", nome: "Regata Lumi", g: "F", tipo: "Camisetas e malhas", preco: 159, novo: true, cor: "Pérola", fundo: "#ff8f6b",
    tecido: "Seda", cuidados: "Lavar à mão com sabão neutro.", descricao: "Regata de alças finas e decote em V suave.",
    tamanhos: ["PP", "P", "M", "G"], semEstoque: [] },
  { id: "regata-canelada-m", nome: "Regata Leblon", g: "M", tipo: "Camisetas e malhas", preco: 99, cor: "Osso", fundo: "#fbe0d5",
    tecido: "Algodão canelado", cuidados: "Lavar a 30 °C.", descricao: "Regata canelada, para usar sozinha ou por baixo da camisa.",
    tamanhos: ["P", "M", "G", "GG"], semEstoque: [] },
];

// Medidas do corpo, em centímetros.
window.MEDIDAS = {
  letras: { colunas: ["Tamanho", "Busto ou peito", "Cintura", "Quadril"], linhas: {
    F: [["PP", "80 a 84", "62 a 66", "88 a 92"], ["P", "84 a 90", "66 a 72", "92 a 98"], ["M", "90 a 96", "72 a 78", "98 a 104"], ["G", "96 a 104", "78 a 86", "104 a 112"]],
    M: [["P", "88 a 94", "74 a 80", "90 a 96"], ["M", "94 a 100", "80 a 86", "96 a 102"], ["G", "100 a 108", "86 a 94", "102 a 110"], ["GG", "108 a 116", "94 a 102", "110 a 118"]],
    U: [["PP", "80 a 86", "64 a 72", "86 a 92"], ["P", "86 a 94", "72 a 80", "92 a 98"], ["M", "94 a 100", "80 a 86", "98 a 104"], ["G", "100 a 108", "86 a 94", "104 a 110"], ["GG", "108 a 116", "94 a 102", "110 a 118"]] } },
  numeros: { colunas: ["Tamanho", "Cintura", "Quadril"], linhas: {
    F: [["36", "64 a 68", "92 a 96"], ["38", "68 a 72", "96 a 100"], ["40", "72 a 76", "100 a 104"], ["42", "76 a 80", "104 a 108"], ["44", "80 a 86", "108 a 113"]],
    M: [["38", "76 a 80", "94 a 98"], ["40", "80 a 84", "98 a 102"], ["42", "84 a 88", "102 a 106"], ["44", "88 a 92", "106 a 110"], ["46", "92 a 97", "110 a 115"]] } },
};
