# Varal Atelier

![Varal Atelier: destaque da home](public/img/site/hero-1.jpg)

<p align="center">
  <img src="public/img/site/colecao-mulher.jpg" width="32%" alt="Coleção feminina">
  <img src="public/img/site/colecao-homem.jpg" width="32%" alt="Coleção masculina">
  <img src="public/img/site/colecao-unissex.jpg" width="32%" alt="Coleção unissex">
</p>

Loja virtual de roupas femininas, masculinas e unissex em Node.js, sem dependências externas.

## Como rodar

Precisa do Node.js 18 ou mais novo.

```bash
npm start
```

Abra http://localhost:3000. Para recarregar o servidor sozinho ao editar arquivos, use `npm run dev`.
Para outra porta: `PORT=4000 npm start` (no PowerShell: `$env:PORT=4000; npm start`).

## Peças

<p align="center">
  <img src="public/img/produtos/vestido-aurora.jpg" width="24%" alt="Vestido Aurora">
  <img src="public/img/produtos/jaqueta-serra.jpg" width="24%" alt="Jaqueta Serra">
  <img src="public/img/produtos/sobretudo-garoa.jpg" width="24%" alt="Sobretudo Garoa">
  <img src="public/img/produtos/camisa-tiradentes.jpg" width="24%" alt="Camisa Tiradentes">
</p>
<p align="center">
  <img src="public/img/produtos/macacao-trancoso.jpg" width="24%" alt="Macacão Trancoso">
  <img src="public/img/produtos/cardiga-neblina.jpg" width="24%" alt="Cardigã Neblina">
  <img src="public/img/produtos/saia-ouro-preto.jpg" width="24%" alt="Saia Ouro Preto">
  <img src="public/img/produtos/calca-alfaiataria.jpg" width="24%" alt="Calça de alfaiataria">
</p>

<p align="center"><img src="public/img/site/atelie.jpg" width="60%" alt="O ateliê"></p>

## Estrutura

```
server.js            servidor HTTP + API JSON
data/products.js     catálogo (preços, tamanhos, cores, tecidos)
data/orders.json     pedidos recebidos (criado no primeiro pedido)
public/index.html    página da loja
public/css/          estilos
public/js/app.js     vitrine, detalhe da peça, sacola e checkout
public/js/garments.js ilustrações SVG das peças
```

## API

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/products?g=F&categoria=Vestidos&q=linho&ordem=menor-preco` | Lista e filtra peças |
| GET | `/api/products/:id` | Uma peça |
| POST | `/api/quote` | Calcula subtotal, cupom, frete e total (`{items, coupon, cep}`) |
| POST | `/api/orders` | Cria o pedido (`{items, coupon, customer}`) e grava em `data/orders.json` |
| POST | `/api/newsletter` | Inscreve um e-mail |

Os preços são sempre recalculados no servidor; o valor enviado pelo navegador não é usado.

Cupons de teste: `BEMVINDA10` (10%) e `ATELIER150` (R$ 150 acima de R$ 1.500).

## Fotos reais

Sem fotos, a loja mostra ilustrações. As fotos entram sozinhas pelo nome do arquivo (`.jpg`, `.webp` ou `.png`):

- `public/img/produtos/<id-da-peça>.jpg` (ex.: `vestido-aurora.jpg`), e `<id>-2.jpg` para a foto que aparece ao passar o mouse
- `public/img/site/hero-1.jpg`, `hero-2.jpg`, `colecao-mulher.jpg`, `colecao-homem.jpg`, `colecao-unissex.jpg`, `atelie.jpg`

Os prompts prontos para gerar todas essas imagens com IA estão em [PROMPTS-IMAGENS.md](PROMPTS-IMAGENS.md).

## Antes de vender de verdade

Esta é uma loja de demonstração: não há cobrança. Para produção, falta integrar um meio de pagamento
(Mercado Pago, Pagar.me, Stripe), um banco de dados no lugar dos arquivos JSON, envio de e-mail e
cálculo de frete pelos Correios ou uma transportadora.
