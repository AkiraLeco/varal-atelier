// Ilustrações das peças em SVG: silhueta com sombreamento de tecido,
// cabide de latão e sombra projetada. Usadas enquanto não há fotos reais.
(function () {
  const SHAPES = {
    camiseta: 'M30 26 L42 20 Q50 28 58 20 L70 26 L86 42 L76 52 L70 46 L70 112 L30 112 L30 46 L24 52 L14 42 Z',
    regata: 'M36 22 L42 22 Q50 37 58 22 L64 22 Q64 38 70 44 L70 112 L30 112 L30 44 Q36 38 36 22 Z',
    vestido: 'M39 20 L44 20 Q50 27 56 20 L61 20 L63 44 Q62 49 60 52 L83 116 Q50 121 17 116 L40 52 Q38 49 37 44 Z',
    calca: 'M31 20 L69 20 L75 116 L56 116 L50 54 L44 116 L25 116 Z',
    bermuda: 'M29 34 L71 34 L77 92 L56 94 L50 62 L44 94 L23 92 Z',
    saia: 'M37 26 L63 26 L65 34 L85 112 Q50 118 15 112 L35 34 Z',
    jaqueta: 'M30 22 L42 18 L50 40 L58 18 L70 22 L84 38 L88 104 L76 106 L72 52 L72 113 L28 113 L28 52 L24 106 L12 104 L16 38 Z',
    camisa: 'M30 24 L42 18 L46 28 L50 24 L54 28 L58 18 L70 24 L84 40 L88 100 L77 102 L71 54 L71 113 L29 113 L29 54 L23 102 L12 100 L16 40 Z',
    moletom: 'M30 28 Q34 10 50 10 Q66 10 70 28 L84 42 L88 104 L76 106 L72 56 L72 109 L28 109 L28 56 L24 106 L12 104 L16 42 Z',
    macacao: 'M36 20 L42 20 L44 36 L56 36 L58 20 L64 20 L66 50 L73 116 L54 116 L50 74 L46 116 L27 116 L34 50 Z'
  };
  // Costuras e detalhes desenhados por cima da silhueta.
  const SEAMS = {
    jaqueta: 'M50 40 L50 113 M33 64 h10 M57 64 h10 M28 104 L72 104',
    camisa: 'M50 24 L50 113',
    moletom: 'M40 24 Q50 35 60 24 M36 86 Q50 82 64 86 M28 102 L72 102',
    calca: 'M31 28 L69 28 M38 28 L38 40',
    bermuda: 'M29 42 L71 42',
    saia: 'M36 34 L64 34 M50 34 L50 116',
    vestido: 'M39 52 Q50 55 61 52',
    macacao: 'M35 50 Q50 54 65 50',
    camiseta: 'M42 20 Q50 30 58 20 M24 52 L30 46 M76 52 L70 46',
    regata: 'M42 22 Q50 37 58 22'
  };
  const BUTTONS = { camisa: [38, 52, 66, 80, 94], jaqueta: [50, 66, 82, 98] };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v + (amt > 0 ? (255 - v) * amt : v * amt))));
    const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  const luminance = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  };

  let uid = 0;
  function garmentSVG(kind, color, opts = {}) {
    const id = 'g' + (++uid);
    const hanger = opts.hanger !== false;
    const light = luminance(color) > 0.7;
    const seam = light ? 'rgba(60,45,30,.22)' : 'rgba(255,255,255,.16)';
    const btn = light ? '#B9A27A' : '#C9A877';
    const shape = SHAPES[kind] || SHAPES.camiseta;
    const buttons = (BUTTONS[kind] || []).map((y) => `<circle cx="${kind === 'camisa' ? 52.5 : 53}" cy="${y}" r="1.3" fill="${btn}"/>`).join('');
    return `<svg class="garment" viewBox="0 0 100 130" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${shade(color, 0.16)}"/>
          <stop offset=".55" stop-color="${color}"/>
          <stop offset="1" stop-color="${shade(color, -0.28)}"/>
        </linearGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity=".16"/>
          <stop offset=".22" stop-color="#000" stop-opacity="0"/>
          <stop offset=".78" stop-color="#000" stop-opacity="0"/>
          <stop offset="1" stop-color="#000" stop-opacity=".2"/>
        </linearGradient>
        <radialGradient id="${id}d" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#000" stop-opacity=".22"/>
          <stop offset="1" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="124" rx="34" ry="3.2" fill="url(#${id}d)"/>
      ${hanger ? `<path d="M50 3.5c3.2 0 4.6 2 4.6 4s-1.6 3.2-4.6 4.6v2.4M25 27 49.2 14.2a1.8 1.8 0 0 1 1.6 0L75 27" fill="none" stroke="#B08D57" stroke-width="1.6" stroke-linecap="round"/>` : ''}
      <path d="${shape}" fill="url(#${id}f)"/>
      <path d="${shape}" fill="url(#${id}s)"/>
      <path d="${SEAMS[kind] || ''}" fill="none" stroke="${seam}" stroke-width=".8" stroke-dasharray="1.6 1.3" stroke-linecap="round"/>
      ${buttons}
    </svg>`;
  }

  window.Garments = { svg: garmentSVG, shade, luminance };
})();
