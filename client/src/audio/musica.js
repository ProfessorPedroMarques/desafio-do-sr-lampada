// Trilhas originais do Desafio do Sr. Lâmpada, compostas para o jogo e
// sintetizadas na hora com Web Audio: nenhum arquivo, nenhuma licença de
// terceiros, funcionam sem internet. Instrumentos suaves (sininhos,
// cordas dedilhadas, baixo redondo e percussão leve), sem vocais.
//
// Só uma trilha toca por vez. Trocar de trilha faz uma transição suave
// (a antiga some enquanto a nova aparece), sem cortes bruscos.
import { contexto, canal, audioLiberado, bufferDeRuido } from './mixer.js';

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);

// ---------------------------------------------------------------- Composição
// Evento: [batida, instrumento, nota(s) MIDI, duração em batidas, volume, intensidade mínima]

function arpejos(acordes, compassoInicial = 0, volume = 0.026) {
  const ev = [];
  acordes.forEach(([a, b, c], k) => {
    const o = (compassoInicial + k) * 4;
    [a, b, c, a + 12, c, b, a, b].forEach((n, i) => ev.push([o + i * 0.5, 'dedilhado', n + 12, 0.45, volume]));
  });
  return ev;
}

const C = [60, 64, 67];
const Am = [57, 60, 64];
const F = [57, 60, 65];
const G = [55, 59, 62];
const Dm = [57, 62, 65];
const E = [56, 59, 64];

export const TRILHAS = {
  // Abertura: fanfarra curta de início de aventura (~7 s).
  abertura: {
    bpm: 132,
    loop: false,
    batidas: 16,
    eventos: [
      ...[[0, C], [4, F], [8, G], [12, C]].map(([b, ac]) => [b, 'pad', ac, 4, 0.03]),
      ...[[0, 36], [4, 41], [8, 43], [12, 36]].map(([b, n]) => [b, 'baixo', n, 3, 0.08]),
      ...[72, 76, 79, 84].map((n, i) => [i * 0.5, 'sino', n, i === 3 ? 1.8 : 0.5, 0.07]),
      ...[81, 79, 76, 79].map((n, i) => [4 + i * 0.5, 'sino', n, 0.5, 0.06]),
      [6, 'sino', 77, 1.8, 0.06],
      ...[74, 76, 77, 79].map((n, i) => [8 + i * 0.5, 'sino', n, 0.5, 0.06]),
      [10, 'sino', 84, 2, 0.07],
      [12, 'sino', 72, 4, 0.05],
      [12, 'sino', 76, 4, 0.04],
      [12, 'sino', 79, 4, 0.04],
      ...Array.from({ length: 12 }, (_, i) => [i, 'bumbo', 0, 0.3, 0.08]),
      ...Array.from({ length: 24 }, (_, i) => [i * 0.5, 'chimbal', 0, 0.05, 0.012]),
      [12, 'prato', 0, 2, 0.02],
    ],
  },

  // Perguntas: instrumental alegre e leve, em loop (C, Am, F, G).
  perguntas: {
    bpm: 104,
    loop: true,
    batidas: 16,
    eventos: [
      ...[C, Am, F, G].map((ac, k) => [k * 4, 'pad', ac, 4, 0.024]),
      ...[36, 45, 41, 43].flatMap((n, k) => [
        [k * 4, 'baixo', n, 1.5, 0.06],
        [k * 4 + 2, 'baixo', n, 1.5, 0.05],
      ]),
      ...arpejos([C, Am, F, G]),
      ...Array.from({ length: 16 }, (_, i) => [i + 0.5, 'chimbal', 0, 0.05, 0.008]),
    ],
  },

  // Tempo de resposta: suspense leve e divertido (Am, E). Fica mais intenso
  // conforme o tempo acaba: camadas novas entram e o andamento sobe um pouco.
  suspense: {
    bpm: 100,
    acelera: 0.18,
    loop: true,
    batidas: 8,
    eventos: [
      ...Array.from({ length: 16 }, (_, i) => [i * 0.5, 'baixo', i < 8 ? 45 : 40, 0.3, 0.05]),
      ...[0.5, 1.5, 2.5, 3.5].map((b, i) => [b, 'dedilhado', [81, 84, 88, 84][i], 0.3, 0.022]),
      ...[4.5, 5.5, 6.5, 7.5].map((b, i) => [b, 'dedilhado', [80, 83, 88, 83][i], 0.3, 0.022]),
      ...Array.from({ length: 8 }, (_, i) => [i, 'madeira', i % 2 ? 76 : 83, 0.1, 0.018]),
      ...Array.from({ length: 32 }, (_, i) => [i * 0.25, 'chimbal', 0, 0.04, 0.007, 0.35]),
      ...[[3, 88], [3.5, 91], [7, 87], [7.5, 88]].map(([b, n]) => [b, 'sino', n, 0.4, 0.03, 0.7]),
    ],
  },

  // Fim de rodada: vinheta curta (~2,5 s).
  rodada: {
    bpm: 140,
    loop: false,
    batidas: 6,
    eventos: [
      ...[79, 84, 88].map((n, i) => [i * 0.5, 'sino', n, 0.6, 0.06]),
      [1.5, 'sino', 91, 2.5, 0.06],
      [1.5, 'pad', C, 3, 0.03],
      [1.5, 'prato', 0, 1.5, 0.012],
    ],
  },

  // Encerramento: celebração (~16 s).
  encerramento: {
    bpm: 120,
    loop: false,
    batidas: 32,
    eventos: (() => {
      const progressao = [C, F, G, C, Am, F, G, C];
      const raizes = [36, 41, 43, 36, 45, 41, 43, 36];
      const melodia = [
        [76, 79, 84, 79], [81, 84, 81, 77], [79, 83, 86, 83], [84, 84, 79, 76],
        [81, 84, 88, 84], [77, 81, 84, 89], [86, 83, 79, 83], [84],
      ];
      const ev = [];
      progressao.forEach((ac, k) => {
        const o = k * 4;
        ev.push([o, 'pad', ac, 4, 0.026]);
        [0, 1, 2, 3].forEach((i) => ev.push([o + i, 'baixo', raizes[k], 0.8, 0.055]));
        melodia[k].forEach((n, i) => ev.push([o + i, 'sino', n, k === 7 ? 4 : 0.9, 0.055]));
        if (k < 7) {
          ev.push([o, 'bumbo', 0, 0.3, 0.07], [o + 2, 'bumbo', 0, 0.3, 0.06]);
          for (let i = 0; i < 8; i++) ev.push([o + i * 0.5, 'chimbal', 0, 0.05, 0.01]);
        }
      });
      ev.push([28, 'prato', 0, 3, 0.02]);
      return ev;
    })(),
  },
};

// ---------------------------------------------------------------- Instrumentos

function envelope(ctx, destino, t, ataque, duracao, volume) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(duracao, ataque + 0.02));
  g.connect(destino);
  return g;
}

function oscilador(ctx, tipo, f, t, fim, destino) {
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  o.connect(destino);
  o.start(t);
  o.stop(fim + 0.05);
  return o;
}

const INSTRUMENTOS = {
  // Acorde de fundo macio.
  pad(ctx, saida, t, notas, dur, vol) {
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 1100;
    filtro.connect(saida);
    const env = envelope(ctx, filtro, t, 0.12, dur, vol);
    [].concat(notas).forEach((n) => oscilador(ctx, 'triangle', freq(n), t, t + dur, env));
  },
  // Corda dedilhada curta.
  dedilhado(ctx, saida, t, n, dur, vol) {
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(2600, t);
    filtro.frequency.exponentialRampToValueAtTime(700, t + dur);
    filtro.connect(saida);
    oscilador(ctx, 'triangle', freq(n), t, t + dur, envelope(ctx, filtro, t, 0.005, dur, vol));
  },
  // Sininho (com segundo parcial, como os efeitos).
  sino(ctx, saida, t, n, dur, vol) {
    oscilador(ctx, 'sine', freq(n), t, t + dur, envelope(ctx, saida, t, 0.008, dur, vol));
    oscilador(ctx, 'sine', freq(n) * 2, t, t + dur * 0.5, envelope(ctx, saida, t, 0.006, dur * 0.5, vol * 0.25));
  },
  baixo(ctx, saida, t, n, dur, vol) {
    oscilador(ctx, 'sine', freq(n), t, t + dur, envelope(ctx, saida, t, 0.01, dur, vol));
  },
  bumbo(ctx, saida, t, _n, dur, vol) {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    o.connect(envelope(ctx, saida, t, 0.003, Math.min(dur, 0.25), vol));
    o.start(t);
    o.stop(t + 0.3);
  },
  madeira(ctx, saida, t, n, dur, vol) {
    oscilador(ctx, 'sine', freq(n), t, t + dur, envelope(ctx, saida, t, 0.002, dur, vol));
  },
  chimbal(ctx, saida, t, _n, dur, vol) {
    const ruido = bufferDeRuido();
    if (!ruido) return;
    const fonte = ctx.createBufferSource();
    fonte.buffer = ruido;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'highpass';
    filtro.frequency.value = 7000;
    fonte.connect(filtro);
    filtro.connect(envelope(ctx, saida, t, 0.002, dur, vol));
    fonte.start(t, Math.random() * 0.5);
    fonte.stop(t + dur + 0.05);
  },
  prato(ctx, saida, t, _n, dur, vol) {
    INSTRUMENTOS.chimbal(ctx, saida, t, 0, dur, vol);
  },
};

// ---------------------------------------------------------------- Tocador

let atual = null; // trilha tocando agora
let tranquilo = false;
const concluidas = new Set(); // trilhas de uma vez só que já tocaram (por chave)
const ouvintes = new Set();

export const musicaAtual = () => atual?.nome ?? null;
export function aoMudarMusica(f) {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}
const avisar = () => ouvintes.forEach((f) => f(musicaAtual()));

export function configurarMusica(novos) {
  if (novos.tranquilo !== undefined) tranquilo = !!novos.tranquilo;
}

function agendar(estado) {
  const ctx = contexto();
  const { trilha } = estado;
  const ate = ctx.currentTime + 0.3;
  const passo = 0.25; // uma semicolcheia
  while (estado.relogio < ate && !estado.terminou) {
    const intensidade = tranquilo ? 0 : estado.intensidade;
    const segPorBatida = 60 / (trilha.bpm * (1 + (trilha.acelera || 0) * intensidade));
    const pos = estado.batida % trilha.batidas;
    for (const [b, inst, n, dur, vol, minimo = 0] of trilha.eventos) {
      if (b >= pos && b < pos + passo && intensidade >= minimo) {
        INSTRUMENTOS[inst](ctx, estado.saida, estado.relogio + (b - pos) * segPorBatida, n, dur * segPorBatida, vol);
      }
    }
    estado.batida += passo;
    estado.relogio += passo * segPorBatida;
    if (!trilha.loop && estado.batida >= trilha.batidas) {
      estado.terminou = true;
      const fim = (estado.relogio - ctx.currentTime + 1.2) * 1000;
      estado.aoFim = setTimeout(() => terminarNatural(estado), fim);
    }
  }
}

function terminarNatural(estado) {
  if (atual !== estado) return;
  clearInterval(estado.timer);
  if (estado.chave) concluidas.add(estado.chave);
  atual = null;
  const seguinte = estado.emSeguida;
  setTimeout(() => estado.saida.disconnect(), 500);
  if (seguinte) tocarMusica(seguinte);
  else avisar();
}

/** Some com a trilha atual em "fade" segundos. */
export function pararMusica(fade = 0.6) {
  const estado = atual;
  if (!estado) return;
  atual = null;
  clearInterval(estado.timer);
  clearTimeout(estado.aoFim);
  const ctx = contexto();
  if (ctx) {
    const g = estado.saida.gain;
    const t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.0001, t + fade);
    setTimeout(() => estado.saida.disconnect(), fade * 1000 + 200);
  }
  avisar();
}

/**
 * Toca uma trilha. Se a mesma já estiver tocando, não reinicia.
 * opcoes.emSeguida: trilha que começa quando esta (de uma vez só) acabar.
 * opcoes.chave: impede repetir uma trilha de uma vez só na mesma cena.
 */
export function tocarMusica(nome, opcoes = {}) {
  const trilha = TRILHAS[nome];
  if (!trilha || !audioLiberado()) return false;
  if (atual?.nome === nome) return true;
  // Uma vinheta que já vai emendar nesta trilha não é cortada.
  if (atual && atual.emSeguida === nome) return true;
  if (!trilha.loop && opcoes.chave && concluidas.has(opcoes.chave)) {
    if (opcoes.emSeguida) return tocarMusica(opcoes.emSeguida);
    return false;
  }
  pararMusica(0.7);
  const ctx = contexto();
  const saida = ctx.createGain();
  const t = ctx.currentTime;
  saida.gain.setValueAtTime(0.0001, t);
  saida.gain.linearRampToValueAtTime(1, t + 0.6);
  saida.connect(canal('musica'));
  const estado = { nome, trilha, saida, batida: 0, relogio: t + 0.08, intensidade: 0, terminou: false, emSeguida: opcoes.emSeguida, chave: opcoes.chave };
  atual = estado;
  agendar(estado);
  estado.timer = setInterval(() => agendar(estado), 60);
  avisar();
  return true;
}

/** Intensidade do suspense (0 a 1): cresce conforme o tempo de resposta acaba. */
export function definirIntensidade(x) {
  if (atual) atual.intensidade = Math.min(1, Math.max(0, x));
}
