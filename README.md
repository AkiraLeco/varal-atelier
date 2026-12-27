# Varal

**No ar:** https://varal-nine.vercel.app

Catálogo de roupas com pedido pelo WhatsApp. **Loja fictícia**, feita como demonstração, com fotos criadas por IA.

A pessoa escolhe a peça e o tamanho, monta a sacola e recebe o pedido escrito, pronto para mandar à loja. Não há pagamento, login nem banco de dados.

## Como rodar

```bash
npm run dev   # abre a pasta public em um endereço local
npm test      # confere catálogo, contas e mensagem do pedido (Node 22 ou mais novo)
```

## O que mudar em cada lugar

| Quero mudar | Arquivo |
| --- | --- |
| Peças, preços, tamanhos esgotados, medidas e número do WhatsApp | `public/js/pecas.js` |
| Textos da página, horário e história | `public/index.html` |
| Cores e fontes | começo de `public/css/vitrine.css` |
| Foto de uma peça | `public/img/recortes/<id>.webp`, com fundo transparente |

Com o número do WhatsApp vazio, o site fica em modo demonstração: mostra a mensagem, mas não envia.

## Partes do código

- `public/js/vitrine.js`: painéis da abertura.
- `public/js/pedido.js`: soma, conferência da sacola e texto do pedido.
- `public/js/loja.js`: liga a tela.
- `vercel.json`: cabeçalhos de segurança.
- `fotos-originais/`: imagens antes do recorte. Não vão para o site.

A versão antiga, com servidor e pagamento simulado, continua no histórico do Git.
