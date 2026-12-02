// Ícones, formas das alternativas, avatares, pincelada e objetos de apoio.
// Tudo desenhado em SVG próprio, no mesmo traço azul-marinho da logo.

const ICONES = {
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  mudo: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/>',
  musica: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  semMusica: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M2 2l20 20"/>',
  ajustes: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  repetir: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  jogar: '<path d="M7 4.5v15l12-7.5z"/>',
  pausa: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  lixeira: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  fechar: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  reiniciar: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  pular: '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>',
  relogio: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  ajuda: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  seguir: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  usuarios: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  lua: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
};

export function Icone({ nome, tamanho = '1.25em' }) {
  return (
    <svg className="ico" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONES[nome] }} />
  );
}

// ---------------------------------------------------------------- Formas

const FORMAS = {
  circulo: '<circle cx="12" cy="12" r="9"/>',
  triangulo: '<path d="M12 3 22 20H2z"/>',
  quadrado: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/>',
  estrela: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/>',
};
export const ORDEM_FORMAS = ['circulo', 'triangulo', 'quadrado', 'estrela'];

export function Forma({ indice }) {
  return <svg className="forma" viewBox="0 0 24 24" fill="#2E4A6B" stroke="#2E4A6B" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FORMAS[ORDEM_FORMAS[indice]] }} />;
}

// ---------------------------------------------------------------- Avatares

export const AVATARES = [
  { forma: 'circulo', cor: '#BCD6EC', nome: 'Bolinha azul' },
  { forma: 'triangulo', cor: '#BFDFCB', nome: 'Triângulo verde' },
  { forma: 'quadrado', cor: '#F2C9B0', nome: 'Quadrado pêssego' },
  { forma: 'estrela', cor: '#D5C8EC', nome: 'Estrela lilás' },
  { forma: 'losango', cor: '#F6D3A1', nome: 'Losango dourado' },
  { forma: 'hexagono', cor: '#C9DCCF', nome: 'Hexágono sálvia' },
  { forma: 'coracao', cor: '#F1C6CB', nome: 'Coração rosado' },
  { forma: 'gota', cor: '#C6D3DE', nome: 'Gota cinza-azulada' },
];

const CORPO_AVATAR = {
  circulo: ['<circle cx="32" cy="33" r="26"/>', 31],
  triangulo: ['<path d="M32 6 60 57H4z"/>', 40],
  quadrado: ['<rect x="7" y="8" width="50" height="50" rx="11"/>', 31],
  estrela: ['<path d="M32 4l8 17 18.5 2.6-13.4 13 3.2 18.4L32 46.2 15.7 55l3.2-18.4-13.4-13L24 21z"/>', 31],
  losango: ['<path d="M32 4 60 32 32 60 4 32z"/>', 30],
  hexagono: ['<path d="M18 7h28l14 25-14 25H18L4 32z"/>', 30],
  coracao: ['<path d="M32 57C11 43 4 31 8 20c4-10 18-12 24-2 6-10 20-8 24 2 4 11-3 23-24 37z"/>', 29],
  gota: ['<path d="M32 5c11 15 23 25 23 36a23 23 0 0 1-46 0C9 30 21 20 32 5z"/>', 38],
};

export function Avatar({ indice = 0, tamanho = 56, titulo }) {
  const a = AVATARES[((indice % AVATARES.length) + AVATARES.length) % AVATARES.length];
  const [corpo, y] = CORPO_AVATAR[a.forma];
  return (
    <svg className="avatar" width={tamanho} height={tamanho} viewBox="0 0 64 64" role="img" aria-label={titulo || a.nome}>
      <g fill={a.cor} stroke="#2E4A6B" strokeWidth="2.6" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: corpo }} />
      <circle cx="25.5" cy={y} r="3.2" fill="#2E4A6B" />
      <circle cx="38.5" cy={y} r="3.2" fill="#2E4A6B" />
      <path d={`M26.5 ${y + 7} q5.5 5 11 0`} fill="none" stroke="#2E4A6B" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------- Pincelada

export function Pincelada({ className = '' }) {
  return (
    <svg className={`pincelada ${className}`} viewBox="0 0 400 400" aria-hidden="true">
      <g className="pincelada-tinta">
        <circle cx="200" cy="200" r="150" fill="#FFFFFF" opacity=".7" />
        <circle cx="200" cy="200" r="152" fill="none" stroke="#F6D3A1" strokeWidth="46" />
        <circle className="respingo" cx="200" cy="200" r="160" fill="none" stroke="#F0B866" strokeWidth="9" strokeDasharray="300 110 190 160" opacity=".5" />
      </g>
    </svg>
  );
}

export function FiltroPincel() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="pincel" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="7" />
        <feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

// ---------------------------------------------------------------- Apoio visual

const OBJETOS = {
  maca: '<path d="M20 12c-3-3-13-3-13 9 0 8 5 14 9 14 2 0 3-1 4-1s2 1 4 1c4 0 9-6 9-14 0-12-10-12-13-9z" fill="#EBA79A"/><path d="M20 12c0-3 1-6 3-7" fill="none"/><path d="M22 9c3-3 7-2 8-1-2 3-6 3-8 1z" fill="#BFD5C4"/>',
  bola: '<circle cx="20" cy="20" r="14" fill="#BCD6EC"/><path d="M6 20h28M20 6c6 4 6 24 0 28M20 6c-6 4-6 24 0 28" fill="none"/>',
  flor: '<circle cx="20" cy="11" r="6" fill="#F1C6CB"/><circle cx="29" cy="18" r="6" fill="#F1C6CB"/><circle cx="26" cy="28" r="6" fill="#F1C6CB"/><circle cx="14" cy="28" r="6" fill="#F1C6CB"/><circle cx="11" cy="18" r="6" fill="#F1C6CB"/><circle cx="20" cy="20" r="5" fill="#F6D3A1"/>',
  lapis: '<path d="M8 30 26 8l6 5-18 22-7 2z" fill="#F3C77E"/><path d="M8 30l6 5-7 2z" fill="#F1DDBE"/><path d="M26 8l6 5 2-3-5-4z" fill="#CDBFE6"/>',
  peixe: '<path d="M6 20c6-9 18-10 24 0-6 10-18 9-24 0z" fill="#BFDFCB"/><path d="M30 20l6-6v12z" fill="#BFDFCB"/><circle cx="12" cy="18" r="1.8" fill="#2E4A6B"/>',
  estrela: '<path d="M20 4l4.5 9.5 10.3 1.4-7.5 7.2 1.9 10.2L20 27.4l-9.2 4.9 1.9-10.2-7.5-7.2 10.3-1.4z" fill="#F6D3A1"/>',
};

function Objeto({ tipo, riscado = false }) {
  return (
    <svg className={`objeto ${riscado ? 'riscado' : ''}`} viewBox="0 0 40 40" aria-hidden="true">
      <g stroke="#2E4A6B" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" dangerouslySetInnerHTML={{ __html: OBJETOS[tipo] }} />
      {riscado && <path d="M6 34 34 6" stroke="#5B6B78" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}

const repetir = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** Desenha a conta com objetos (apenas nas questões do nível fácil). */
export function Apoio({ apoio }) {
  if (!apoio) return null;
  const { objeto, operacao, a, b } = apoio;
  let conteudo;
  let descricao;
  if (operacao === '+') {
    descricao = `${a} mais ${b}`;
    conteudo = (
      <>
        <span className="grupo-obj">{repetir(a, (i) => <Objeto key={i} tipo={objeto} />)}</span>
        <span className="op">+</span>
        <span className="grupo-obj">{repetir(b, (i) => <Objeto key={i} tipo={objeto} />)}</span>
      </>
    );
  } else if (operacao === '−') {
    descricao = `${a}, tirando ${b}`;
    conteudo = <span className="grupo-obj">{repetir(a, (i) => <Objeto key={i} tipo={objeto} riscado={i >= a - b} />)}</span>;
  } else if (operacao === '×') {
    descricao = `${a} grupos de ${b}`;
    conteudo = repetir(a, (g) => (
      <span key={g} className="grupo-obj caixa">
        {repetir(b, (i) => <Objeto key={i} tipo={objeto} />)}
      </span>
    ));
  } else {
    descricao = `${a} divididos em ${b} partes iguais`;
    conteudo = (
      <>
        <span className="grupo-obj">{repetir(a, (i) => <Objeto key={i} tipo={objeto} />)}</span>
        <span className="op">÷</span>
        <span className="grupo-obj">{repetir(b, (i) => <span key={i} className="parte" />)}</span>
      </>
    );
  }
  return (
    <div className="apoio" role="img" aria-label={descricao}>
      {conteudo}
    </div>
  );
}
