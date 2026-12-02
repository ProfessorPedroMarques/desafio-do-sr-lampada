// Efeitos sonoros sintetizados com Web Audio: nenhum arquivo para baixar,
// funcionam sem internet. Sons curtos, de sino suave, sem alarmes.

let ctx = null;
let mestre = null;
let ocupadoAte = 0; // performance.now() em que o último efeito termina
let ajustes = { sons: true, volume: 0.8, tranquilo: false, tiqueNoTranquilo: false };
let silenciarQuando = () => false;

export function configurarEfeitos(novos, opcoes = {}) {
  ajustes = { ...ajustes, ...novos };
  if (opcoes.silenciarQuando) silenciarQuando = opcoes.silenciarQuando;
  if (mestre) mestre.gain.value = volumeMestre();
}

const volumeMestre = () => ajustes.volume * (ajustes.tranquilo ? 0.6 : 1);

/** Precisa ser chamado num clique: navegadores só liberam áudio após um gesto. */
export function desbloquearAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      mestre = ctx.createGain();
      mestre.gain.value = volumeMestre();
      mestre.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    ctx = null;
  }
}

function nota(freq, inicio, duracao, { tipo = 'sine', ganho = 0.2, harmonico = 0.25 } = {}) {
  const t0 = ctx.currentTime + inicio;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(ganho, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);
  env.connect(mestre);
  const osc = ctx.createOscillator();
  osc.type = tipo;
  osc.frequency.value = freq;
  osc.connect(env);
  osc.start(t0);
  osc.stop(t0 + duracao + 0.05);
  if (harmonico > 0) {
    // Segundo parcial deixa o timbre com cara de sino.
    const env2 = ctx.createGain();
    env2.gain.setValueAtTime(0.0001, t0);
    env2.gain.exponentialRampToValueAtTime(ganho * harmonico, t0 + 0.01);
    env2.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao * 0.6);
    env2.connect(mestre);
    const o2 = ctx.createOscillator();
    o2.frequency.value = freq * 2;
    o2.connect(env2);
    o2.start(t0);
    o2.stop(t0 + duracao + 0.05);
  }
}

function tocar(notas, duracaoTotal) {
  if (!ajustes.sons || !ctx || ctx.state !== 'running') return false;
  notas.forEach(([f, ini, dur, op]) => nota(f, ini, dur, op));
  ocupadoAte = Math.max(ocupadoAte, performance.now() + duracaoTotal * 1000);
  return true;
}

/** Resolve quando nenhum efeito está tocando: a voz nunca começa por cima. */
export function aguardarSilencio() {
  const espera = ocupadoAte - performance.now();
  return espera > 0 ? new Promise((r) => setTimeout(r, espera + 60)) : Promise.resolve();
}

/** Marcação do tempo. Não toca enquanto o Sr. Lâmpada fala nem no Modo Tranquilo (salvo se o professor ligar). */
export function tique(urgente = false) {
  if (ajustes.tranquilo && !ajustes.tiqueNoTranquilo) return;
  if (silenciarQuando()) return;
  if (!ajustes.sons || !ctx || ctx.state !== 'running') return;
  nota(urgente ? 880 : 660, 0, urgente ? 0.09 : 0.06, { ganho: urgente ? 0.09 : 0.05, harmonico: 0 });
}

export const somAcerto = () =>
  tocar(
    [
      [523.25, 0, 0.22, { tipo: 'triangle', ganho: 0.16 }],
      [659.25, 0.09, 0.22, { tipo: 'triangle', ganho: 0.16 }],
      [783.99, 0.18, 0.24, { tipo: 'triangle', ganho: 0.16 }],
      [1046.5, 0.28, 0.45, { tipo: 'triangle', ganho: 0.14 }],
    ],
    0.75
  );

// Duas notas descendentes e baixas: um "hum" de orientação, nunca uma buzina.
export const somErro = () =>
  tocar(
    [
      [392, 0, 0.3, { ganho: 0.11 }],
      [329.63, 0.18, 0.4, { ganho: 0.1 }],
    ],
    0.6
  );

export const somTempo = () =>
  tocar(
    [
      [440, 0, 0.5, { ganho: 0.12 }],
      [329.63, 0.22, 0.6, { ganho: 0.1 }],
    ],
    0.85
  );

export function somCelebracao() {
  if (ajustes.tranquilo) {
    return tocar(
      [
        [523.25, 0, 0.35, { tipo: 'triangle', ganho: 0.12 }],
        [659.25, 0.2, 0.35, { tipo: 'triangle', ganho: 0.12 }],
        [783.99, 0.4, 0.6, { tipo: 'triangle', ganho: 0.12 }],
      ],
      1.0
    );
  }
  const m = [
    [523.25, 0], [659.25, 0.16], [783.99, 0.32], [1046.5, 0.48],
    [783.99, 0.72], [1046.5, 0.88], [1318.5, 1.04],
  ];
  const notas = m.map(([f, t], i) => [f, t, i === m.length - 1 ? 0.9 : 0.26, { tipo: 'triangle', ganho: 0.13 }]);
  // Acorde suave de fundo
  [261.63, 329.63, 392].forEach((f) => notas.push([f, 1.04, 1.1, { ganho: 0.05, harmonico: 0 }]));
  return tocar(notas, 2.2);
}

export const somBoasVindas = () =>
  tocar(
    [
      [587.33, 0, 0.3, { ganho: 0.1 }],
      [880, 0.14, 0.45, { ganho: 0.1 }],
    ],
    0.6
  );
