// Catálogo da loja. `kind` escolhe a ilustração da peça; para usar fotos reais,
// coloque o arquivo em public/img/ e preencha `image` (ex.: "/img/vestido-aurora.jpg").
// g: F = feminino, M = masculino, U = unissex. Preços em reais.

module.exports = [
  {
    id: 'vestido-aurora', name: 'Vestido Aurora', g: 'F', category: 'Vestidos', kind: 'vestido',
    price: 1290, compareAt: null, isNew: true, rank: 98,
    material: '100% linho europeu, 190 g/m²', origin: 'Feito à mão em Belo Horizonte',
    description: 'Vestido midi de linho lavado, decote quadrado e alças reguláveis. O tecido amacia a cada lavagem.',
    care: 'Lavar à mão em água fria. Secar à sombra.',
    sizes: ['PP', 'P', 'M', 'G'], soldOut: ['G'],
    colors: [['Argila', '#B8735A'], ['Linho cru', '#D8CDB8'], ['Noite', '#23262E']]
  },
  {
    id: 'camisa-tiradentes', name: 'Camisa Tiradentes', g: 'M', category: 'Camisas', kind: 'camisa',
    price: 690, compareAt: null, isNew: false, rank: 96,
    material: '100% linho, botões de madrepérola', origin: 'Costurada em Minas Gerais',
    description: 'Camisa de linho com colarinho italiano, pala dupla nas costas e barra arredondada.',
    care: 'Lavar a 30 °C. Passar ainda úmida.',
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [],
    colors: [['Branco óptico', '#F1EFEA'], ['Azul-gelo', '#B9C8D8'], ['Sálvia', '#9EA893']]
  },
  {
    id: 'tee-essencial', name: 'Camiseta Essencial', g: 'U', category: 'Malhas', kind: 'camiseta',
    price: 290, compareAt: null, isNew: false, rank: 100,
    material: 'Algodão Pima peruano, malha 180 g/m²', origin: 'Malharia em Santa Catarina',
    description: 'Gola careca firme, ombro levemente caído e caimento reto. Serve em todos os corpos.',
    care: 'Lavar do avesso a 30 °C.',
    sizes: ['PP', 'P', 'M', 'G', 'GG'], soldOut: [],
    colors: [['Carvão', '#2A2B2D'], ['Osso', '#ECE6DA'], ['Mescla', '#A6A7A3'], ['Bordô', '#5C1F2B']]
  },
  {
    id: 'saia-ouro-preto', name: 'Saia Ouro Preto', g: 'F', category: 'Saias', kind: 'saia',
    price: 790, compareAt: 990, isNew: false, rank: 84,
    material: 'Seda pura com forro de cupro', origin: 'Feita à mão em Belo Horizonte',
    description: 'Saia midi enviesada, cós invisível e caimento líquido que acompanha o passo.',
    care: 'Lavagem a seco.',
    sizes: ['PP', 'P', 'M', 'G'], soldOut: [],
    colors: [['Âmbar', '#B88A3E'], ['Grafite', '#45484C']]
  },
  {
    id: 'bermuda-paraty', name: 'Bermuda Paraty', g: 'M', category: 'Calças e bermudas', kind: 'bermuda',
    price: 490, compareAt: 590, isNew: false, rank: 88,
    material: 'Sarja de algodão orgânico com 2% elastano', origin: 'Costurada em Minas Gerais',
    description: 'Bermuda chino de cintura média, barra de 18 cm e bolsos faca.',
    care: 'Lavar a 30 °C. Não usar secadora.',
    sizes: ['38', '40', '42', '44', '46'], soldOut: ['46'],
    colors: [['Areia', '#BDA884'], ['Marinho', '#28324A'], ['Oliva', '#666B48']]
  },
  {
    id: 'jaqueta-serra', name: 'Jaqueta Serra', g: 'U', category: 'Casacos', kind: 'jaqueta',
    price: 1490, compareAt: null, isNew: true, rank: 90,
    material: 'Denim japonês selvedge, 13,5 oz', origin: 'Confeccionada em São Paulo',
    description: 'Jaqueta trucker de denim cru que ganha marcas próprias com o uso. Botões de latão.',
    care: 'Lavar o mínimo possível, do avesso e em água fria.',
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [],
    colors: [['Índigo cru', '#2C3B5E'], ['Índigo lavado', '#5E7699']]
  },
  {
    id: 'calca-alfaiataria', name: 'Calça Pantalona Lapa', g: 'F', category: 'Calças e bermudas', kind: 'calca',
    price: 890, compareAt: null, isNew: false, rank: 87,
    material: 'Lã fria italiana', origin: 'Feita à mão em Belo Horizonte',
    description: 'Cintura alta, pregas frontais e perna ampla que vai até o chão.',
    care: 'Lavagem a seco.',
    sizes: ['36', '38', '40', '42', '44'], soldOut: [],
    colors: [['Preto', '#1E1F21'], ['Camelo', '#B08A62']]
  },
  {
    id: 'calca-jeans-reta', name: 'Calça Ipanema', g: 'F', category: 'Calças e bermudas', kind: 'calca',
    price: 690, compareAt: null, isNew: true, rank: 85,
    material: 'Linho com algodão, 55/45', origin: 'Feita à mão em Belo Horizonte',
    description: 'Calça reta de cintura alta, bolsos utilitários na frente e barra ampla. Linho misto que amassa pouco.',
    care: 'Lavar a 30 °C. Passar ainda úmida.',
    sizes: ['36', '38', '40', '42', '44'], soldOut: [],
    colors: [['Areia', '#CDBFA8'], ['Preto', '#1E1F21']]
  },
  {
    id: 'regata-seda', name: 'Regata Lumi', g: 'F', category: 'Malhas', kind: 'regata',
    price: 450, compareAt: null, isNew: true, rank: 78,
    material: 'Seda lavada', origin: 'Feita à mão em Belo Horizonte',
    description: 'Regata de seda com decote em U e acabamento francês nas costuras.',
    care: 'Lavar à mão com sabão neutro.',
    sizes: ['PP', 'P', 'M', 'G'], soldOut: [],
    colors: [['Pérola', '#E9E1D3'], ['Rosa antigo', '#C99A92'], ['Preto', '#1E1F21']]
  },
  {
    id: 'moletom-mantiqueira', name: 'Moletom Mantiqueira', g: 'U', category: 'Malhas', kind: 'moletom',
    price: 690, compareAt: 850, isNew: false, rank: 92,
    material: 'Moletom de algodão orgânico, felpado', origin: 'Malharia em Santa Catarina',
    description: 'Capuz forrado, bolso canguru e punhos em ribana grossa.',
    care: 'Lavar do avesso a 30 °C.',
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [],
    colors: [['Musgo', '#545D45'], ['Mescla', '#A6A7A3'], ['Bordô', '#5C1F2B']]
  },
  {
    id: 'macacao-trancoso', name: 'Macacão Trancoso', g: 'F', category: 'Vestidos', kind: 'macacao',
    price: 1090, compareAt: null, isNew: true, rank: 74,
    material: 'Viscose com linho', origin: 'Feito à mão em Belo Horizonte',
    description: 'Macacão de alças com amarração na cintura e pernas amplas.',
    care: 'Lavar à mão em água fria.',
    sizes: ['PP', 'P', 'M', 'G'], soldOut: ['PP'],
    colors: [['Petróleo', '#2D545B'], ['Ferrugem', '#9A4F33']]
  },
  {
    id: 'polo-tricot', name: 'Polo de Tricô Bento', g: 'M', category: 'Camisas', kind: 'camiseta',
    price: 590, compareAt: null, isNew: false, rank: 82,
    material: 'Tricô de algodão egípcio', origin: 'Tricotada no Rio Grande do Sul',
    description: 'Polo de tricô com gola aberta, sem botões, para dias quentes.',
    care: 'Lavar à mão. Secar na horizontal.',
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [],
    colors: [['Marinho', '#28324A'], ['Osso', '#ECE6DA'], ['Terra', '#8A5A3C']]
  },
  {
    id: 'sobretudo-garoa', name: 'Sobretudo Garoa', g: 'M', category: 'Casacos', kind: 'jaqueta',
    price: 1890, compareAt: null, isNew: true, rank: 80,
    material: 'Lã batida com forro de viscose', origin: 'Confeccionado em São Paulo',
    description: 'Sobretudo de abotoamento simples, comprimento até o joelho e ombro natural.',
    care: 'Lavagem a seco.',
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [],
    colors: [['Camelo', '#B08A62'], ['Carvão', '#2A2B2D']]
  },
  {
    id: 'cardiga-neblina', name: 'Cardigã Neblina', g: 'F', category: 'Casacos', kind: 'moletom',
    price: 790, compareAt: null, isNew: false, rank: 76,
    material: 'Alpaca com lã merino', origin: 'Tricotado no Rio Grande do Sul',
    description: 'Cardigã macio de tricô aberto, ideal para a meia-estação.',
    care: 'Lavar à mão. Secar na horizontal.',
    sizes: ['P', 'M', 'G'], soldOut: [],
    colors: [['Névoa', '#CFC8BC'], ['Lavanda', '#A39DBB']]
  },
  {
    id: 'shorts-linho', name: 'Shorts Arraial', g: 'F', category: 'Calças e bermudas', kind: 'bermuda',
    price: 450, compareAt: 560, isNew: false, rank: 79,
    material: '100% linho', origin: 'Feito à mão em Belo Horizonte',
    description: 'Cintura alta com elástico nas costas e bolsos laterais.',
    care: 'Lavar a 30 °C.',
    sizes: ['PP', 'P', 'M', 'G'], soldOut: [],
    colors: [['Linho cru', '#D8CDB8'], ['Oliva', '#666B48']]
  },
  {
    id: 'regata-canelada-m', name: 'Regata Leblon', g: 'M', category: 'Malhas', kind: 'regata',
    price: 260, compareAt: null, isNew: false, rank: 70,
    material: 'Algodão canelado', origin: 'Malharia em Santa Catarina',
    description: 'Regata canelada de cava funda, para usar sozinha ou por baixo da camisa.',
    care: 'Lavar a 30 °C.',
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [],
    colors: [['Osso', '#ECE6DA'], ['Carvão', '#2A2B2D']]
  }
];
