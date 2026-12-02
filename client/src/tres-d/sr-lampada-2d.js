// Sr. Lâmpada em 2D (SVG). Usado nas miniaturas das telas e como
// alternativa automática quando o aparelho não suporta 3D.

export const CORES = {
  vidro: '#FFF7E6',
  brilho: '#FFE3AE',
  traco: '#2E4A6B',
  rosca: '#AFC5D5',
  lapis: '#F3C77E',
  lapisFaceta: '#E4AE5E',
  faixa: '#CDBFE6',
  madeira: '#F1DDBE',
  grafite: '#4E3D7A',
  bochecha: '#F2B5A3',
  mao: '#FFF3DC',
  boca: '#5A3E5E',
  estrela: '#F3BE6A',
};

// Cada estado combina olhos, boca, sobrancelhas e braços.
export const ESTADOS = {
  boasVindas: { olhos: 'abertos', boca: 'sorriso', sobrancelha: 'neutra', bracoE: 'repouso', bracoD: 'aceno' },
  explicando: { olhos: 'abertos', boca: 'falando', sobrancelha: 'atenta', bracoE: 'gesto', bracoD: 'repouso' },
  comemorando: { olhos: 'felizes', boca: 'aberta', sobrancelha: 'neutra', bracoE: 'alto', bracoD: 'alto', estrelas: true },
  incentivando: { olhos: 'abertos', boca: 'suave', sobrancelha: 'acolhedora', bracoE: 'repouso', bracoD: 'peito' },
  explicacao: { olhos: 'abertos', boca: 'sorriso', sobrancelha: 'atenta', bracoE: 'repouso', bracoD: 'aponta' },
  final: { olhos: 'felizes', boca: 'aberta', sobrancelha: 'neutra', bracoE: 'alto', bracoD: 'alto', estrelas: true },
};

const BRACOS = {
  // [controle, mão] a partir do ombro
  E: {
    repouso: ['60 205', '56 224'],
    gesto: ['56 196', '46 184'],
    alto: ['58 176', '50 156'],
  },
  D: {
    repouso: ['140 205', '144 224'],
    aceno: ['146 178', '152 154'],
    alto: ['142 176', '150 156'],
    aponta: ['150 186', '172 182'],
    peito: ['120 214', '108 204'],
  },
};

function estrela(cx, cy, r, cor) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const raio = i % 2 === 0 ? r : r * 0.48;
    pts.push(`${(cx + raio * Math.cos(ang)).toFixed(1)},${(cy + raio * Math.sin(ang)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${cor}" stroke="${CORES.traco}" stroke-width="2" stroke-linejoin="round"/>`;
}

export function srLampadaSVG(nomeEstado = 'boasVindas', { titulo = 'Sr. Lâmpada' } = {}) {
  const e = ESTADOS[nomeEstado] || ESTADOS.boasVindas;
  const t = CORES.traco;
  const id = 'g' + Math.random().toString(36).slice(2, 8);

  const olhos =
    e.olhos === 'felizes'
      ? `<path d="M73 91 q7 -10 14 0 M113 91 q7 -10 14 0" fill="none" stroke="${t}" stroke-width="4" stroke-linecap="round"/>`
      : `<ellipse cx="80" cy="88" rx="6.5" ry="8.5" fill="${t}"/><ellipse cx="120" cy="88" rx="6.5" ry="8.5" fill="${t}"/>
         <circle cx="82.5" cy="84.5" r="2.2" fill="#fff"/><circle cx="122.5" cy="84.5" r="2.2" fill="#fff"/>`;

  const bocas = {
    sorriso: `<path d="M86 107 q14 13 28 0" fill="none" stroke="${t}" stroke-width="4" stroke-linecap="round"/>`,
    suave: `<path d="M90 110 q10 7 20 0" fill="none" stroke="${t}" stroke-width="4" stroke-linecap="round"/>`,
    falando: `<ellipse cx="100" cy="111" rx="6" ry="7" fill="${CORES.boca}"/>`,
    aberta: `<path d="M84 105 q16 22 32 0 z" fill="${CORES.boca}" stroke="${t}" stroke-width="3" stroke-linejoin="round"/><path d="M93 113 q7 5 14 0 q-7 -4 -14 0z" fill="#E99A9A"/>`,
  };

  const sobrancelhas = {
    neutra: `M72 74 L86 72 M114 72 L128 74`,
    atenta: `M72 71 L86 68 M114 68 L128 71`,
    acolhedora: `M72 76 L86 70 M114 70 L128 76`,
  };

  const braco = (lado, pos) => {
    const [ctrl, mao] = BRACOS[lado][pos];
    const ombro = lado === 'E' ? '74 194' : '126 194';
    const [mx, my] = mao.split(' ');
    return `<path d="M${ombro} Q${ctrl} ${mao}" fill="none" stroke="${t}" stroke-width="5" stroke-linecap="round"/>
            <circle cx="${mx}" cy="${my}" r="7" fill="${CORES.mao}" stroke="${t}" stroke-width="3"/>`;
  };

  const estrelas = e.estrelas
    ? estrela(36, 70, 11, CORES.estrela) + estrela(166, 60, 9, CORES.estrela) + estrela(170, 120, 6, CORES.estrela)
    : '';

  return `<svg viewBox="0 0 200 262" role="img" aria-label="${titulo}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="${id}" cx="50%" cy="48%" r="62%">
      <stop offset="0%" stop-color="#FFF6DE"/>
      <stop offset="45%" stop-color="${CORES.brilho}"/>
      <stop offset="100%" stop-color="#F8D9A4"/>
    </radialGradient>
    <radialGradient id="${id}h" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFE8B4" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#F9C46E" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#F5A93F" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle class="sr-halo" cx="100" cy="86" r="92" fill="url(#${id}h)"/>
  <ellipse cx="100" cy="257" rx="26" ry="4" fill="${t}" opacity="0.12"/>
  <path d="M100 30 c-1 -12 5 -22 15 -22 c9 0 12 10 6 14 c-6 4 -12 -2 -8 -6" fill="none" stroke="${t}" stroke-width="5" stroke-linecap="round"/>
  <path d="M76 150 C76 132 44 120 44 86 A56 56 0 1 1 156 86 C156 120 124 132 124 150 Z" fill="url(#${id})" stroke="${t}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M60 64 q8 -18 26 -24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
  <circle cx="66" cy="104" r="7.5" fill="${CORES.bochecha}" opacity="0.75"/>
  <circle cx="134" cy="104" r="7.5" fill="${CORES.bochecha}" opacity="0.75"/>
  <path d="${sobrancelhas[e.sobrancelha]}" fill="none" stroke="${t}" stroke-width="3.5" stroke-linecap="round"/>
  ${olhos}
  ${bocas[e.boca]}
  <rect x="76" y="150" width="48" height="30" rx="5" fill="${CORES.rosca}" stroke="${t}" stroke-width="3.5"/>
  <path d="M78 160 H122 M78 170 H122" stroke="${t}" stroke-width="2.5" opacity="0.55"/>
  <rect x="74" y="180" width="52" height="44" fill="${CORES.lapis}" stroke="${t}" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="76" y="182" width="48" height="6" fill="${CORES.faixa}"/>
  <path d="M91 189 V222 M109 189 V222" stroke="${CORES.lapisFaceta}" stroke-width="2.5"/>
  <path d="M74 224 L126 224 L100 256 Z" fill="${CORES.madeira}" stroke="${t}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M93.5 248 L106.5 248 L100 256 Z" fill="${CORES.grafite}"/>
  ${braco('E', e.bracoE)}
  ${braco('D', e.bracoD)}
  ${estrelas}
</svg>`;
}
