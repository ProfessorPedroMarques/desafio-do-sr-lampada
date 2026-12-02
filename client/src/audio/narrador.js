// Narrador do Sr. Lâmpada.
// - Fila única: uma fala só começa quando a anterior termina, e uma nova
//   sequência cancela a antiga (nunca duas vozes ao mesmo tempo).
// - Espera os efeitos sonoros terminarem antes de falar.
// - Usa a Web Speech API com a voz pt-BR mais suave disponível no aparelho.
// - Falas fixas podem usar áudio gravado (client/public/audio/falas/manifest.json).
import { aguardarSilencio } from './efeitos.js';

let ajustes = { narracao: true, vozURI: '', velocidade: 0.95, tom: 1.15, volume: 0.9 };
let manifesto = {};
let geracao = 0;
let falandoAgora = false;
let audioAtual = null;
const ouvintes = new Set();

export const suportaVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// Vozes mais suaves e expressivas primeiro (Edge: Francisca/Thalita "Natural";
// Chrome: Google português do Brasil; Windows: Maria).
const PREFERENCIA = [/francisca/i, /thalita/i, /natural/i, /online/i, /google/i, /luciana/i, /maria/i];

function pontuar(v) {
  let s = /pt[-_]br/i.test(v.lang) ? 100 : 0;
  PREFERENCIA.forEach((re, i) => {
    if (re.test(v.name)) s += (PREFERENCIA.length - i) * 5;
  });
  return s;
}

export function vozesPortugues() {
  if (!suportaVoz()) return [];
  return speechSynthesis
    .getVoices()
    .filter((v) => /^pt/i.test(v.lang))
    .sort((a, b) => pontuar(b) - pontuar(a));
}

export function vozEscolhida() {
  const vozes = vozesPortugues();
  return vozes.find((v) => v.voiceURI === ajustes.vozURI) || vozes[0] || null;
}

export function aoMudarVozes(f) {
  if (!suportaVoz()) return () => {};
  speechSynthesis.addEventListener('voiceschanged', f);
  return () => speechSynthesis.removeEventListener('voiceschanged', f);
}

export async function carregarManifesto() {
  try {
    const r = await fetch('/audio/falas/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifesto = (await r.json()).falas || {};
  } catch {
    manifesto = {};
  }
}

export function configurarNarrador(novos) {
  const desligou = ajustes.narracao && novos.narracao === false;
  ajustes = { ...ajustes, ...novos };
  if (desligou) parar();
}

function definirFalando(v) {
  if (falandoAgora === v) return;
  falandoAgora = v;
  ouvintes.forEach((f) => f(v));
}
export const estaFalando = () => falandoAgora;
export function aoMudarFala(f) {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

export function parar() {
  geracao++;
  if (suportaVoz()) speechSynthesis.cancel();
  if (audioAtual) {
    audioAtual.pause();
    audioAtual = null;
  }
  definirFalando(false);
}

// Frases curtas: algumas vozes cortam textos longos.
const frases = (texto) => String(texto).split(/(?<=[.!?:])\s+/).filter(Boolean);

function falarFrase(texto, minha) {
  return new Promise((resolve) => {
    if (minha !== geracao) return resolve();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    const v = vozEscolhida();
    if (v) u.voice = v;
    u.rate = ajustes.velocidade;
    u.pitch = ajustes.tom;
    u.volume = ajustes.volume;
    let feito = false;
    let comecou = false;
    // Segurança: se o navegador não avisar o fim da fala, seguimos mesmo assim.
    const seguranca = setTimeout(() => fim(), 2500 + (texto.length * 95) / ajustes.velocidade);
    // Se a voz nem começou (aba escondida, voz indisponível), não segura o jogo.
    const partida = setTimeout(() => !comecou && fim(), 1800);
    function fim() {
      if (feito) return;
      feito = true;
      clearTimeout(seguranca);
      clearTimeout(partida);
      resolve();
    }
    u.onstart = () => (comecou = true);
    u.onend = fim;
    u.onerror = fim;
    speechSynthesis.speak(u);
  });
}

function tocarGravacao(url) {
  return new Promise((resolve) => {
    const a = new Audio(url);
    a.volume = ajustes.volume;
    audioAtual = a;
    a.onended = a.onerror = () => resolve();
    a.play().catch(() => resolve());
  });
}

/**
 * Fala uma sequência de itens (texto ou { chave, texto }).
 * Resolve com true se terminou e false se foi interrompida por outra fala.
 */
export async function falar(itens) {
  parar();
  const minha = geracao;
  if (!ajustes.narracao) return true;
  await aguardarSilencio();
  if (minha !== geracao) return false;
  definirFalando(true);
  for (const item of [].concat(itens)) {
    if (minha !== geracao) return false;
    const texto = typeof item === 'string' ? item : item.texto;
    const arquivo = typeof item === 'object' && item.chave ? manifesto[item.chave] : null;
    if (arquivo) await tocarGravacao('/audio/falas/' + arquivo);
    else if (suportaVoz()) {
      for (const f of frases(texto)) {
        if (minha !== geracao) return false;
        await falarFrase(f, minha);
      }
    }
  }
  if (minha !== geracao) return false;
  definirFalando(false);
  return true;
}
