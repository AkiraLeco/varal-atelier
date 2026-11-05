# Prompts para gerar as fotos da loja com IA

Use estes prompts no ChatGPT (gerador de imagens), Gemini, Midjourney, Leonardo ou outra ferramenta.
Salve cada imagem **com o nome indicado** na pasta indicada. O servidor encontra as fotos sozinho:
não precisa mexer no código. Basta recarregar a página. Funciona com `.jpg`, `.webp` ou `.png`.

- Fotos das peças → `public/img/produtos/`
- Fotos do site → `public/img/site/`

## Dicas para as fotos combinarem entre si

1. **Formato vertical 3:4** (por exemplo 1200 × 1600 px) para as peças e para as coleções.
2. Gere todas as peças **na mesma conversa** e repita o "estilo base" em cada uma, para manter a luz e o fundo iguais.
3. Se a ferramenta deixar, peça "same model, same lighting, same backdrop as the previous image".
4. Prefira fotos com o rosto cortado ou fora de foco: fica mais elegante e evita rostos estranhos gerados por IA.
5. Para o efeito de troca ao passar o mouse, gere uma segunda foto da peça (de costas ou detalhe do tecido) e salve como `<nome>-2.jpg`.

## Estilo base (cole no início de cada prompt de peça)

```
Luxury fashion e-commerce photograph, editorial style. Soft diffused natural window light from the left,
seamless warm light-grey studio backdrop (#E9E6E0), subtle floor shadow. Shot on medium format camera,
85mm lens, f/4, high detail on fabric texture. Model cropped from the chin down, relaxed natural pose,
minimal styling, no logos, no text, no jewellery. Vertical 3:4 composition, product centred.
```

## Peças

| Arquivo | Prompt (adicione depois do estilo base) |
| --- | --- |
| `vestido-aurora.jpg` | Woman wearing a midi slip dress in washed European linen, square neckline, thin adjustable straps, side slit, terracotta clay colour (#B8735A). Full length from chin to ankles, barefoot. |
| `camisa-tiradentes.jpg` | Man wearing a long-sleeve linen shirt, Italian collar, mother-of-pearl buttons, rounded hem, optical white, sleeves slightly rolled, untucked over beige trousers. Cropped chin to mid-thigh. |
| `tee-essencial.jpg` | Person wearing a heavyweight Pima cotton crew-neck t-shirt, slightly dropped shoulders, straight fit, charcoal grey (#2A2B2D), with off-white trousers. Cropped chin to hips. |
| `saia-ouro-preto.jpg` | Woman wearing a bias-cut pure silk midi skirt with a liquid drape, amber gold colour (#B88A3E), with a simple black fitted top. Cropped waist to ankles, mid-step so the fabric moves. |
| `bermuda-paraty.jpg` | Man wearing tailored chino shorts in organic cotton twill, sand colour (#BDA884), 18 cm inseam, with a white linen shirt tucked in and brown leather belt. Cropped chest to knees. |
| `jaqueta-serra.jpg` | Person wearing a raw selvedge denim trucker jacket, deep indigo (#2C3B5E), brass buttons, over a white t-shirt. Cropped chin to hips. |
| `calca-alfaiataria.jpg` | Woman wearing high-waisted wide-leg trousers in Italian cool wool, front pleats, floor length, black, with a cream silk blouse tucked in. Full length chin to floor, pointed flats. |
| `calca-jeans-reta.jpg` | Woman wearing high-waisted straight-leg trousers in linen-cotton, sand colour (#CDBFA8), front utility patch pockets, with a black ribbed tank top and thin black sandals. Cropped chin to feet. |
| `regata-seda.jpg` | Woman wearing a washed silk camisole tank with U neckline, pearl ivory colour (#E9E1D3), tucked into black wide trousers. Cropped chin to hips. |
| `moletom-mantiqueira.jpg` | Person wearing an organic cotton hoodie with kangaroo pocket and thick ribbed cuffs, moss green (#545D45), relaxed fit, hood down. Cropped chin to thighs. |
| `macacao-trancoso.jpg` | Woman wearing a wide-leg jumpsuit in viscose-linen blend with thin straps and tie waist, deep petrol blue (#2D545B). Full length chin to ankles, sandals. |
| `polo-tricot.jpg` | Man wearing a buttonless knitted cotton polo with open collar, navy (#28324A), tucked into stone trousers. Cropped chin to hips. |
| `sobretudo-garoa.jpg` | Man wearing a single-breasted knee-length boiled wool overcoat, camel (#B08A62), natural shoulders, over a charcoal knit and trousers. Full length chin to shoes. |
| `cardiga-neblina.jpg` | Woman wearing an open-knit alpaca and merino cardigan, soft mist grey-beige (#CFC8BC), worn open over a white tank. Cropped chin to hips. |
| `shorts-linho.jpg` | Woman wearing high-waisted linen shorts with elastic back and side pockets, raw linen colour (#D8CDB8), with a tucked white tee. Cropped waist to mid-thigh. |
| `regata-canelada-m.jpg` | Man wearing a ribbed cotton tank top with deep armholes, bone white (#ECE6DA), with dark trousers. Cropped chin to hips. |

> As cores entre parênteses são as da primeira opção de cor de cada peça no catálogo,
> para que a foto combine com a bolinha de cor exibida na loja.

## Fotos do site

| Arquivo | Formato | Prompt |
| --- | --- | --- |
| `hero-1.jpg` | vertical 2:3 | Editorial fashion photograph for a Brazilian luxury atelier. Woman in a cream linen midi dress walking through a sunlit colonial courtyard in Minas Gerais, whitewashed walls, deep burgundy wooden door, warm late-afternoon light, film grain, muted tones, face turned away. No text. |
| `hero-2.jpg` | vertical 3:4 | Editorial fashion photograph. Man in a navy linen shirt sitting on old stone steps, relaxed, sleeves rolled, warm golden light, muted earthy palette, shallow depth of field, face partly out of frame. No text. |
| `colecao-mulher.jpg` | vertical 4:5 | Close editorial shot of a woman in a terracotta linen dress, fabric moving with the wind, against a warm plaster wall, soft natural light, muted luxury tones. No text. |
| `colecao-homem.jpg` | vertical 4:5 | Editorial shot of a man in a light blue linen shirt and sand chinos leaning against a pale stone wall, soft shadows, minimal and calm, muted luxury tones. No text. |
| `colecao-unissex.jpg` | vertical 4:5 | Two people, a woman and a man, wearing matching indigo denim jackets and white t-shirts, standing side by side, neutral studio backdrop, soft light, editorial and understated. No text. |
| `atelie.jpg` | horizontal 5:4 | Interior of a small sewing atelier in Belo Horizonte: wooden worktable with linen fabric rolls, tailor scissors, measuring tape, a vintage sewing machine, natural window light, plants, calm and warm atmosphere, documentary style. No people's faces. No text. |
