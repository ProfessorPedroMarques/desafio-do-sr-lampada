// Mesa de som central do jogo: um único AudioContext e três canais
// independentes (voz, música e efeitos), cada um com seu volume, mais o
// volume geral. Regras:
// - A voz do Sr. Lâmpada tem prioridade: enquanto ele fala, a música abaixa
//   sozinha (com rampa suave) e volta depois.
// - Silenciar a música não silencia a voz nem os efeitos.
// - Nada toca antes do primeiro clique (regra dos navegadores).

let ctx = null;
let mestre = null;
let analisador = null;
let dadosAnalise = null;
const canais = {};
let volumes = { geral: 0.8, voz: 1, musica: 0.45, efeitos: 0.8 };
let ligados = { musica: true, efeitos: true };
let tranquilo = false;
let abafada = false;

export const ABAFAMENTO = 0.2; // a música fica em 20% enquanto o Sr. Lâmpada fala
const RAMPA = 0.35; // segundos: troca de volume sempre suave

export const contexto = () => ctx;
// O contexto é criado no primeiro clique; logo depois ele "acorda" (resume).
// Agendar sons nesse instante é seguro: eles tocam assim que acordar.
export const audioLiberado = () => !!ctx && ctx.state !== 'closed';

/** Precisa ser chamado num clique: navegadores só liberam áudio após um gesto. */
export function desbloquearAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      mestre = ctx.createGain();
      mestre.connect(ctx.destination);
      // Compressor leve no fim: evita picos de volume altos para as crianças.
      const limitador = ctx.createDynamicsCompressor?.();
      if (limitador) {
        mestre.disconnect();
        mestre.connect(limitador);
        limitador.connect(ctx.destination);
      }
      for (const nome of ['voz', 'musica', 'efeitos']) {
        canais[nome] = ctx.createGain();
        canais[nome].connect(mestre);
      }
      analisador = ctx.createAnalyser();
      analisador.fftSize = 512;
      dadosAnalise = new Uint8Array(analisador.fftSize);
      canais.voz.connect(analisador);
      aplicar(true);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    ctx = null;
  }
}

/** Volume efetivo de cada canal (0 a 1), considerando liga/desliga e abafamento. */
export function volumesEfetivos() {
  return {
    geral: volumes.geral,
    voz: volumes.voz,
    musica: ligados.musica ? volumes.musica * (tranquilo ? 0.5 : 1) * (abafada ? ABAFAMENTO : 1) : 0,
    efeitos: ligados.efeitos ? volumes.efeitos * (tranquilo ? 0.6 : 1) : 0,
  };
}

function rampa(param, valor, imediato) {
  const t = ctx.currentTime;
  param.cancelScheduledValues(t);
  if (imediato) param.setValueAtTime(valor, t);
  else {
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(valor, t + RAMPA);
  }
}

function aplicar(imediato = false) {
  if (!ctx) return;
  const v = volumesEfetivos();
  rampa(mestre.gain, v.geral, imediato);
  for (const nome of ['voz', 'musica', 'efeitos']) rampa(canais[nome].gain, v[nome], imediato);
}

export function configurarMixer(novos) {
  if (novos.volumes) volumes = { ...volumes, ...novos.volumes };
  if (novos.ligados) ligados = { ...ligados, ...novos.ligados };
  if (novos.tranquilo !== undefined) tranquilo = !!novos.tranquilo;
  aplicar();
}

/** Abaixa (true) ou devolve (false) a música enquanto o Sr. Lâmpada fala. */
export function abafarMusica(sim) {
  if (abafada === !!sim) return;
  abafada = !!sim;
  aplicar();
}

export const musicaAbafada = () => abafada;

export function canal(nome) {
  return canais[nome] || null;
}

/** Volume para uma voz que não passa pela mesa (voz do navegador). */
export const volumeDaVozDireta = () => Math.min(1, volumes.geral * volumes.voz);

/**
 * Liga um elemento <audio> da voz ao canal "voz" (permite medir a fala para
 * a luz do Sr. Lâmpada). Devolve false se não deu (aí ele toca direto).
 */
export function conectarVoz(elemento) {
  if (!audioLiberado()) return false;
  try {
    ctx.createMediaElementSource(elemento).connect(canais.voz);
    return true;
  } catch {
    return false;
  }
}

/** Intensidade atual da voz (0 a 1): usada para a cabeça do Sr. Lâmpada brilhar junto com a fala. */
export function nivelDaVoz() {
  if (!analisador) return 0;
  analisador.getByteTimeDomainData(dadosAnalise);
  let soma = 0;
  for (let i = 0; i < dadosAnalise.length; i++) {
    const x = (dadosAnalise[i] - 128) / 128;
    soma += x * x;
  }
  return Math.min(1, Math.sqrt(soma / dadosAnalise.length) * 4);
}

// Ruído branco reaproveitado (chimbal, chocalho).
let ruido = null;
export function bufferDeRuido() {
  if (!ctx) return null;
  if (!ruido) {
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ruido;
}
