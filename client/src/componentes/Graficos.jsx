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
  sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  semSino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M2 2l20 20"/>',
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

// Bichinhos desenhados no mesmo traço azul da logo, em cores suaves.
const T = '#2E4A6B';
const ESCURO = '#556270';
const olhos = (y = 33, dx = 7) =>
  `<circle cx="${32 - dx}" cy="${y}" r="3" fill="${T}" stroke="none"/><circle cx="${32 + dx}" cy="${y}" r="3" fill="${T}" stroke="none"/>` +
  `<circle cx="${33 - dx}" cy="${y - 1}" r="1" fill="#fff" stroke="none"/><circle cx="${33 + dx}" cy="${y - 1}" r="1" fill="#fff" stroke="none"/>`;
const bochechas = (y = 40, dx = 13) =>
  `<circle cx="${32 - dx}" cy="${y}" r="3.2" fill="#F2B5A3" opacity=".75" stroke="none"/><circle cx="${32 + dx}" cy="${y}" r="3.2" fill="#F2B5A3" opacity=".75" stroke="none"/>`;
const sorriso = (y = 43) => `<path d="M28 ${y} q4 3.5 8 0" fill="none"/>`;

const juba = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return `<circle cx="${(32 + Math.cos(a) * 20).toFixed(1)}" cy="${(35 + Math.sin(a) * 20).toFixed(1)}" r="7" fill="#F0B866"/>`;
}).join('');

export const AVATARES = [
  {
    nome: 'Gato',
    svg: `<path d="M15 27 L17 8 L29 18Z" fill="#F6CF9C"/><path d="M49 27 L47 8 L35 18Z" fill="#F6CF9C"/>
      <path d="M18.5 13 L19.5 20 L24.5 17Z" fill="#F2B5A3" stroke="none"/><path d="M45.5 13 L44.5 20 L39.5 17Z" fill="#F2B5A3" stroke="none"/>
      <circle cx="32" cy="36" r="20" fill="#F6CF9C"/>${olhos(34)}${bochechas(41)}
      <path d="M30 39 h4 l-2 2.5z" fill="#E99A9A"/><path d="M32 41.5 q-2.5 3 -5 1 M32 41.5 q2.5 3 5 1" fill="none"/>
      <path d="M11 38 h8 M11 43 l8 -2 M53 38 h-8 M53 43 l-8 -2" stroke-width="1.6"/>`,
  },
  {
    nome: 'Cachorro',
    svg: `<circle cx="32" cy="35" r="19" fill="#EBD9C2"/>
      <path d="M15 21 q-9 4 -7 19 q2 6 8 4 q2 -10 4 -18z" fill="#C9A27E"/><path d="M49 21 q9 4 7 19 q-2 6 -8 4 q-2 -10 -4 -18z" fill="#C9A27E"/>
      ${olhos(31)}<ellipse cx="32" cy="42" rx="9" ry="7" fill="#FFF7EC"/><ellipse cx="32" cy="39" rx="3.2" ry="2.4" fill="${T}"/>
      <path d="M32 41.5 v2.5 M28.5 45 q3.5 2.5 7 0" fill="none"/>`,
  },
  {
    nome: 'Coelho',
    svg: `<ellipse cx="24" cy="15" rx="5.5" ry="13" fill="#E6DDF2"/><ellipse cx="40" cy="15" rx="5.5" ry="13" fill="#E6DDF2"/>
      <ellipse cx="24" cy="16" rx="2.4" ry="9" fill="#F2C4CB" stroke="none"/><ellipse cx="40" cy="16" rx="2.4" ry="9" fill="#F2C4CB" stroke="none"/>
      <circle cx="32" cy="40" r="17" fill="#E6DDF2"/>${olhos(38, 6)}${bochechas(44, 11)}
      <path d="M30.5 43 h3 l-1.5 2z" fill="#E99A9A"/><path d="M32 45 q-2 3 -4 1.5 M32 45 q2 3 4 1.5" fill="none"/>`,
  },
  {
    nome: 'Urso',
    svg: `<circle cx="16" cy="20" r="7" fill="#D8B593"/><circle cx="48" cy="20" r="7" fill="#D8B593"/>
      <circle cx="16" cy="20" r="3" fill="#F1E1CE" stroke="none"/><circle cx="48" cy="20" r="3" fill="#F1E1CE" stroke="none"/>
      <circle cx="32" cy="36" r="20" fill="#D8B593"/>${olhos(32)}
      <ellipse cx="32" cy="42" rx="8" ry="6.5" fill="#F1E1CE"/><ellipse cx="32" cy="39.5" rx="3" ry="2.2" fill="${T}"/>
      <path d="M32 41.5 v2 M29 45 q3 2.2 6 0" fill="none"/>`,
  },
  {
    nome: 'Coruja',
    svg: `<path d="M14 25 L17 9 L26 17 Q32 15 38 17 L47 9 L50 25 Q54 44 44 53 Q32 59 20 53 Q10 44 14 25Z" fill="#D9C4AE"/>
      <circle cx="25" cy="32" r="8" fill="#FFFFFF"/><circle cx="39" cy="32" r="8" fill="#FFFFFF"/>
      <circle cx="25" cy="32" r="3.6" fill="${T}" stroke="none"/><circle cx="39" cy="32" r="3.6" fill="${T}" stroke="none"/>
      <circle cx="26.2" cy="30.8" r="1.1" fill="#fff" stroke="none"/><circle cx="40.2" cy="30.8" r="1.1" fill="#fff" stroke="none"/>
      <path d="M30 39 L34 39 L32 44Z" fill="#F0B866"/><path d="M25 49 q2 2 4 0 M35 49 q2 2 4 0" fill="none" stroke-width="1.6"/>`,
  },
  {
    nome: 'Raposa',
    svg: `<path d="M13 24 L17 6 L28 19Z" fill="#F2BE96"/><path d="M51 24 L47 6 L36 19Z" fill="#F2BE96"/>
      <path d="M12 22 Q32 14 52 22 Q50 44 32 54 Q14 44 12 22Z" fill="#F2BE96"/>
      <path d="M15 30 Q24 34 32 47 Q22 46 17 38Z" fill="#FFF7EC" stroke="none"/><path d="M49 30 Q40 34 32 47 Q42 46 47 38Z" fill="#FFF7EC" stroke="none"/>
      ${olhos(31, 8)}<circle cx="32" cy="46" r="2.6" fill="${T}"/>`,
  },
  {
    nome: 'Sapo',
    svg: `<circle cx="21" cy="23" r="8.5" fill="#BFDFCB"/><circle cx="43" cy="23" r="8.5" fill="#BFDFCB"/>
      <ellipse cx="32" cy="40" rx="23" ry="16" fill="#BFDFCB"/>
      <circle cx="21" cy="23" r="5" fill="#fff"/><circle cx="43" cy="23" r="5" fill="#fff"/>
      <circle cx="21" cy="23" r="2.6" fill="${T}" stroke="none"/><circle cx="43" cy="23" r="2.6" fill="${T}" stroke="none"/>
      ${bochechas(43, 16)}<path d="M21 41 q11 9 22 0" fill="none"/>`,
  },
  {
    nome: 'Panda',
    svg: `<circle cx="16" cy="19" r="7" fill="${ESCURO}"/><circle cx="48" cy="19" r="7" fill="${ESCURO}"/>
      <circle cx="32" cy="36" r="20" fill="#FFFFFF"/>
      <ellipse cx="24" cy="33" rx="5.5" ry="7" transform="rotate(-25 24 33)" fill="${ESCURO}" stroke="none"/>
      <ellipse cx="40" cy="33" rx="5.5" ry="7" transform="rotate(25 40 33)" fill="${ESCURO}" stroke="none"/>
      <circle cx="24.5" cy="32.5" r="2.2" fill="#fff" stroke="none"/><circle cx="39.5" cy="32.5" r="2.2" fill="#fff" stroke="none"/>
      <ellipse cx="32" cy="41" rx="3" ry="2" fill="${ESCURO}"/>${sorriso(44)}`,
  },
  {
    nome: 'Leão',
    svg: `${juba}<circle cx="32" cy="35" r="19" fill="#F0B866" stroke="none"/>
      <circle cx="21" cy="23" r="4.5" fill="#F8DDB0"/><circle cx="43" cy="23" r="4.5" fill="#F8DDB0"/>
      <circle cx="32" cy="36" r="15" fill="#F8DDB0"/>${olhos(34, 6)}
      <path d="M29.5 39 h5 l-2.5 3z" fill="#C98A5B"/><path d="M32 42 q-2.5 3 -5 1 M32 42 q2.5 3 5 1" fill="none"/>`,
  },
  {
    nome: 'Pinguim',
    svg: `<circle cx="32" cy="35" r="21" fill="${ESCURO}"/>
      <path d="M32 22 C24 16 14 24 16 34 C17 46 24 53 32 53 C40 53 47 46 48 34 C50 24 40 16 32 22Z" fill="#FFFFFF"/>
      ${olhos(33, 6)}${bochechas(40, 10)}<path d="M28 39 L36 39 L32 44Z" fill="#F0B866"/>`,
  },
  {
    nome: 'Pintinho',
    svg: `<path d="M30 18 q-1 -7 4 -9 M33 17 q2 -6 6 -6" fill="none"/>
      <circle cx="32" cy="37" r="20" fill="#F7E3A1"/>${olhos(34)}${bochechas(41)}
      <path d="M28 40 L32 37 L36 40 L32 43Z" fill="#F0B866"/>
      <path d="M13 42 q-3 -6 2 -9 M51 42 q3 -6 -2 -9" fill="none"/>`,
  },
  {
    nome: 'Macaco',
    svg: `<circle cx="12" cy="34" r="7" fill="#C9A27E"/><circle cx="52" cy="34" r="7" fill="#C9A27E"/>
      <circle cx="12" cy="34" r="3.5" fill="#F1E1CE" stroke="none"/><circle cx="52" cy="34" r="3.5" fill="#F1E1CE" stroke="none"/>
      <circle cx="32" cy="35" r="19" fill="#C9A27E"/>
      <path d="M32 28 C26 21 17 25 19 33 C20 37 18 40 20 44 C23 52 41 52 44 44 C46 40 44 37 45 33 C47 25 38 21 32 28Z" fill="#F1E1CE"/>
      ${olhos(33, 6)}<circle cx="30.5" cy="41" r="1" fill="${T}" stroke="none"/><circle cx="33.5" cy="41" r="1" fill="${T}" stroke="none"/>${sorriso(45)}`,
  },
];

const indiceValido = (indice) => ((Number(indice) % AVATARES.length) + AVATARES.length) % AVATARES.length;
export const nomeDoAvatar = (indice) => AVATARES[indiceValido(indice)].nome;

export function Avatar({ indice = 0, tamanho = 56, titulo }) {
  const a = AVATARES[indiceValido(indice)];
  return (
    <svg className="avatar" width={tamanho} height={tamanho} viewBox="0 0 64 64" role="img" aria-label={titulo || a.nome}>
      <g stroke={T} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" dangerouslySetInnerHTML={{ __html: a.svg }} />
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

const NOME_OBJETO = { maca: ['maçã', 'maçãs'], bola: ['bola', 'bolas'], flor: ['flor', 'flores'], lapis: ['lápis', 'lápis'], peixe: ['peixe', 'peixes'], estrela: ['estrela', 'estrelas'] };
const descreverGrupo = (objeto, n) => `${n} ${NOME_OBJETO[objeto]?.[n === 1 ? 0 : 1] ?? objeto}`;

/**
 * Imagem de uma alternativa: um ou mais grupos de objetos desenhados.
 * A descrição fica só para leitores de tela; o Sr. Lâmpada não a narra.
 */
export function ImagemDeAlternativa({ imagem }) {
  const { objeto, grupos } = imagem;
  const descricao = grupos.length > 1 ? `${grupos.length} grupos de ${descreverGrupo(objeto, grupos[0])}` : descreverGrupo(objeto, grupos[0]);
  return (
    <span className="alt-imagem" role="img" aria-label={descricao}>
      {grupos.map((n, g) => (
        <span key={g} className={`grupo-obj ${grupos.length > 1 ? 'caixa' : ''}`}>
          {repetir(n, (i) => <Objeto key={i} tipo={objeto} />)}
        </span>
      ))}
    </span>
  );
}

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
