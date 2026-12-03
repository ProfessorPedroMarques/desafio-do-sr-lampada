// Narrador do Sr. Lâmpada.
//
// Dois motores de voz:
// - "servidor": voz neural offline (Piper), gerada no servidor do jogo e
//   guardada em cache. É a voz padrão quando está instalada.
// - "navegador": Web Speech API, priorizando vozes neurais (ex.: Microsoft
//   Antonio no Edge). Também é o plano B se a voz do servidor não estiver pronta.
//
// Garantias da fila:
// - Uma sequência de falas é tocada inteira, item por item, na ordem.
// - Uma nova sequência só começa depois de cancelar a anterior por completo,
//   e uma sequência cancelada nunca volta a tocar (contador de geração).
// - A voz do servidor é sempre a primeira escolha; um item só passa para a
//   voz do navegador se o áudio dele não ficar pronto a tempo (plano B).
// - O fim de cada frase é detectado pelo evento do navegador e, se ele se
//   perder, pela verificação periódica de speechSynthesis.speaking.
// - As falas do navegador ficam guardadas numa lista enquanto tocam, para o
//   Chrome não descartá-las antes do fim (o que fazia o "onend" sumir).
import { aguardarSilencio } from './efeitos.js';
import { conectarVoz, volumeDaVozDireta } from './mixer.js';

let ajustes = { narracao: true, vozId: 'auto', velocidade: 1, timbre: 'desenho' };
let esperando = false;
const ouvintesEspera = new Set();
let manifesto = {};
let servidor = { disponivel: false, voz: null };
let geracao = 0;
let falandoAgora = false;
let audioAtual = null;
let prontos = null;
let ultimoMotor = null;
const ouvintes = new Set();
const ouvintesVozes = new Set();
const falasVivas = new Set();
const preparadas = new Set();

// Ritmo das vozes do navegador: mais ágil, ainda claro para as crianças.
const RITMO_NAVEGADOR = { acolhedor: 1.02, didatico: 1.0, animado: 1.07 };
const ESTILO_PADRAO = 'acolhedor';

export const suportaVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// ---------------------------------------------------------------- Preparação

function esperarVozesDoNavegador(limite = 2500) {
  if (!suportaVoz()) return Promise.resolve();
  if (speechSynthesis.getVoices().length) return Promise.resolve();
  return new Promise((resolve) => {
    const fim = () => {
      speechSynthesis.removeEventListener('voiceschanged', fim);
      resolve();
    };
    speechSynthesis.addEventListener('voiceschanged', fim);
    setTimeout(fim, limite);
  });
}

/** Atualiza o estado da voz offline (disponível, falas prontas). */
export async function atualizarEstadoDaVoz() {
  await consultarServidor();
  return servidor;
}

async function consultarServidor() {
  try {
    const r = await fetch(`/api/voz/estado?timbre=${encodeURIComponent(ajustes.timbre || '')}`, { cache: 'no-store' });
    servidor = r.ok ? await r.json() : { disponivel: false };
  } catch {
    servidor = { disponivel: false };
  }
}

async function carregarManifesto() {
  try {
    const r = await fetch('/audio/falas/manifest.json', { cache: 'no-cache' });
    manifesto = r.ok ? (await r.json()).falas || {} : {};
  } catch {
    manifesto = {};
  }
}

/** Carrega vozes, manifesto e estado da voz offline. Pode ser chamado várias vezes. */
export function iniciarNarrador() {
  if (!prontos) {
    if (suportaVoz()) speechSynthesis.addEventListener('voiceschanged', () => ouvintesVozes.forEach((f) => f()));
    prontos = Promise.all([esperarVozesDoNavegador(), consultarServidor(), carregarManifesto()]).then(() => {
      ouvintesVozes.forEach((f) => f());
    });
  }
  return prontos;
}

export function aoMudarVozes(f) {
  ouvintesVozes.add(f);
  return () => ouvintesVozes.delete(f);
}

export function configurarNarrador(novos) {
  const desligou = ajustes.narracao && novos.narracao === false;
  ajustes = { ...ajustes, ...novos };
  if (desligou) parar();
}

// ---------------------------------------------------------------- Escolha da voz

const MASCULINAS = /antonio|donato|fabio|humberto|julio|nicolau|valerio|daniel/i;

function pontuarVoz(v) {
  let s = 0;
  if (/pt[-_]br/i.test(v.lang)) s += 100;
  else if (/^pt/i.test(v.lang)) s += 20;
  if (/natural|neural|online/i.test(v.name)) s += 60; // vozes neurais
  else if (/google/i.test(v.name)) s += 40;
  if (MASCULINAS.test(v.name)) s += 15; // o Sr. Lâmpada tem voz masculina
  if (/antonio/i.test(v.name)) s += 5;
  return s;
}

export function vozesDoNavegador() {
  if (!suportaVoz()) return [];
  return speechSynthesis
    .getVoices()
    .filter((v) => /^pt/i.test(v.lang))
    .sort((a, b) => pontuarVoz(b) - pontuarVoz(a));
}

export const vozNavegadorEhNeural = (v) => !!v && /natural|neural|online|google/i.test(v.name);

function vozDoNavegador() {
  const vozes = vozesDoNavegador();
  if (ajustes.vozId?.startsWith('nav:')) {
    const escolhida = vozes.find((v) => v.voiceURI === ajustes.vozId.slice(4));
    if (escolhida) return escolhida;
  }
  return vozes[0] || null;
}

function motorPreferido() {
  if (ajustes.vozId?.startsWith('nav:')) return 'navegador';
  return servidor.disponivel ? 'servidor' : 'navegador';
}

/** Opções para o painel do professor. */
export function opcoesDeVoz() {
  const opcoes = [{ id: 'auto', nome: servidor.disponivel ? 'Voz do Sr. Lâmpada (offline, funciona sem internet)' : 'Automática: melhor voz do navegador' }];
  vozesDoNavegador().forEach((v) =>
    opcoes.push({ id: `nav:${v.voiceURI}`, nome: `${v.name}${vozNavegadorEhNeural(v) ? ' (neural' + (v.localService ? '' : ', precisa de internet') + ')' : ''}` })
  );
  return opcoes;
}

/** Descrição da voz em uso, para o professor saber o que está tocando. */
export function descricaoVozAtual() {
  if (!ajustes.narracao) return 'Narração desligada.';
  if (motorPreferido() === 'servidor') {
    const timbre = servidor.timbres?.[ajustes.timbre] || 'voz do Sr. Lâmpada';
    const p = servidor.preparacao;
    const pronto = p && p.total ? ` Falas prontas: ${Math.floor((p.prontas / p.total) * 100)}%.` : '';
    return `${timbre}, offline (sem internet).${pronto}`;
  }
  const v = vozDoNavegador();
  if (!v) return suportaVoz() ? 'Voz padrão do navegador.' : 'Este navegador não tem narração.';
  return `${v.name}${vozNavegadorEhNeural(v) ? ' (neural)' : ' (voz simples do sistema; o Microsoft Edge tem vozes mais naturais)'}`;
}

// ---------------------------------------------------------------- Estado de fala

function definirFalando(v) {
  if (falandoAgora === v) return;
  falandoAgora = v;
  ouvintes.forEach((f) => f(v));
}
export const estaFalando = () => falandoAgora;

// "Esperando a voz": a tela mostra que o Sr. Lâmpada está se preparando.
function definirEspera(v) {
  if (esperando === v) return;
  esperando = v;
  ouvintesEspera.forEach((f) => f(v));
}
export const estaEsperandoVoz = () => esperando;
export function aoMudarEspera(f) {
  ouvintesEspera.add(f);
  return () => ouvintesEspera.delete(f);
}
export function aoMudarFala(f) {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

/** Interrompe tudo o que estiver sendo dito. */
export function parar() {
  geracao++;
  if (suportaVoz()) speechSynthesis.cancel();
  if (audioAtual) {
    audioAtual.pause();
    audioAtual.src = '';
    audioAtual = null;
  }
  definirFalando(false);
}

// ---------------------------------------------------------------- Motor: navegador

/** Divide em frases inteiras (nunca no meio), juntando as curtas, até ~170 caracteres. */
export function dividirEmTrechos(texto, limite = 170) {
  const frases = String(texto).split(/(?<=[.!?])\s+/).filter(Boolean);
  const trechos = [];
  for (const f of frases) {
    const ultimo = trechos[trechos.length - 1];
    if (ultimo && ultimo.length + f.length + 1 <= limite) trechos[trechos.length - 1] = `${ultimo} ${f}`;
    else trechos.push(f);
  }
  return trechos;
}

function falarTrecho(texto, voz, ritmo, minha) {
  return new Promise((resolve) => {
    if (minha !== geracao) return resolve('cancelada');
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = voz?.lang || 'pt-BR';
    if (voz) u.voice = voz;
    u.rate = Math.min(1.4, Math.max(0.6, ritmo * ajustes.velocidade));
    u.pitch = 1; // sem alterar o tom: a naturalidade vem da voz neural
    u.volume = volumeDaVozDireta();
    falasVivas.add(u);
    const inicio = Date.now();
    const duracaoMaxima = 6000 + (texto.length * 160) / u.rate;
    let comecou = false;
    let terminou = false;
    let silencioDesde = 0;
    const fim = (motivo) => {
      if (terminou) return;
      terminou = true;
      clearInterval(verificacao);
      falasVivas.delete(u);
      // Se a voz não começou, tira a frase da fila para ela não tocar
      // atrasada, por cima da próxima.
      if (motivo === 'nao-comecou') window.speechSynthesis.cancel();
      resolve(motivo);
    };
    const verificacao = setInterval(() => {
      if (minha !== geracao) return fim('cancelada');
      const s = window.speechSynthesis;
      if (s.speaking && !s.pending) comecou = true;
      if (!comecou && Date.now() - inicio > 6000) return fim('nao-comecou');
      if (comecou && !s.speaking && !s.pending) {
        silencioDesde ||= Date.now();
        if (Date.now() - silencioDesde > 600) fim('ok'); // o "onend" se perdeu
      } else silencioDesde = 0;
      if (Date.now() - inicio > duracaoMaxima) fim('ok');
    }, 200);
    u.onstart = () => (comecou = true);
    u.onend = () => fim('ok');
    u.onerror = (e) => fim(e.error === 'interrupted' || e.error === 'canceled' ? 'cancelada' : 'erro');
    window.speechSynthesis.speak(u);
  });
}

async function falarNoNavegador(item, minha) {
  if (!suportaVoz()) return 'ok';
  const voz = vozDoNavegador();
  for (const trecho of dividirEmTrechos(item.texto)) {
    const r = await falarTrecho(trecho, voz, RITMO_NAVEGADOR[item.estilo] ?? 0.95, minha);
    if (r === 'cancelada') return r;
  }
  return 'ok';
}

// ---------------------------------------------------------------- Motor: servidor

async function pedirLote(itens, prioridade, esperarMs) {
  const r = await fetch('/api/voz/lote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ itens: itens.map(({ texto, estilo }) => ({ texto, estilo })), prioridade, esperarMs, timbre: ajustes.timbre }),
  });
  if (!r.ok) throw new Error('voz do servidor indisponível');
  return r.json();
}

/**
 * Cria o elemento de áudio já carregando: assim o próximo item começa logo
 * que o anterior termina, sem pausa entre o enunciado e as alternativas.
 */
function prepararAudio(url) {
  const a = new Audio();
  a.preload = 'auto';
  a.src = url;
  // Pela mesa de som (volume do canal "voz" e luz do Sr. Lâmpada) ou direto.
  if (conectarVoz(a)) a.volume = 1;
  else a.volume = volumeDaVozDireta();
  return a;
}

function tocarArquivo(origem, minha) {
  return new Promise((resolve) => {
    if (minha !== geracao) return resolve('cancelada');
    const a = typeof origem === 'string' ? prepararAudio(origem) : origem;
    audioAtual = a;
    let terminou = false;
    const fim = (motivo) => {
      if (terminou) return;
      terminou = true;
      clearInterval(verificacao);
      if (audioAtual === a) audioAtual = null;
      resolve(minha === geracao ? motivo : 'cancelada');
    };
    const verificacao = setInterval(() => minha !== geracao && fim('cancelada'), 200);
    a.onended = () => fim('ok');
    a.onerror = () => fim('erro');
    a.play().catch(() => fim('erro'));
  });
}

/**
 * Prepara no servidor falas que virão em seguida (próximas perguntas, nomes).
 * Não toca nada; só adianta o trabalho.
 */
export function preparar(itens, prioridade = 'depois') {
  if (!ajustes.narracao || !servidor.disponivel || motorPreferido() !== 'servidor') return;
  const novos = itens.filter((i) => {
    const k = `${ajustes.timbre}|${prioridade}|${i.estilo}|${i.texto}`;
    return preparadas.has(k) ? false : preparadas.add(k);
  });
  for (let i = 0; i < novos.length; i += 50) pedirLote(novos.slice(i, i + 50), prioridade, 0).catch(() => {});
}

// ---------------------------------------------------------------- Fila principal

const normalizar = (itens, estilo) =>
  [].concat(itens).map((i) => (typeof i === 'string' ? { texto: i, estilo: estilo || ESTILO_PADRAO } : { estilo: estilo || ESTILO_PADRAO, ...i }));

/**
 * Fala uma sequência inteira, na ordem.
 * opcoes.aoItem(indice, item): avisa qual item está sendo falado (-1 no fim).
 * opcoes.esperaMax: quanto esperar pela voz do servidor antes do plano B.
 * Resolve true se terminou e false se outra fala ou uma pausa interrompeu.
 */
export async function falar(itens, opcoes = {}) {
  parar();
  const minha = geracao;
  if (!ajustes.narracao) return true;
  const lista = normalizar(itens, opcoes.estilo);
  await iniciarNarrador();
  await aguardarSilencio(); // nunca fala por cima de um efeito sonoro
  if (minha !== geracao) return false;
  definirFalando(true);

  // A voz escolhida vale para a sequência inteira e para o jogo todo: com a
  // voz offline, o jogo NUNCA troca para a voz do navegador no meio de uma
  // pergunta. Se um áudio ainda estiver sendo gerado, o Sr. Lâmpada espera
  // (a tela mostra que ele está se preparando) e o tempo da pergunta não corre.
  const usarServidor = motorPreferido() === 'servidor';
  let lote = null;
  if (usarServidor) {
    try {
      lote = await pedirLote(lista, 'agora', 0);
      lote.audios = lote.urls.map((u, i) => (lote.prontos[i] ? prepararAudio(u) : null));
    } catch {
      lote = null;
    }
    if (minha !== geracao) return false;
  }
  ultimoMotor = usarServidor ? 'servidor' : 'navegador';

  for (let i = 0; i < lista.length; i++) {
    if (minha !== geracao) return false;
    const item = lista[i];
    const gravacao = item.chave && manifesto[item.chave];
    let r;
    if (gravacao) {
      opcoes.aoItem?.(i, item);
      r = await tocarArquivo(`/audio/falas/${gravacao}`, minha);
    } else if (usarServidor) {
      let pronto = !!lote?.prontos?.[i];
      let url = lote?.urls?.[i];
      // Espera o áudio ficar pronto (até ~40 s, em etapas), sem trocar de voz.
      for (let tentativa = 0; !pronto && tentativa < 4; tentativa++) {
        definirEspera(true);
        try {
          const resposta = await pedirLote([item], 'agora', 10000);
          pronto = resposta.pronto;
          url = resposta.urls?.[0] ?? url;
        } catch {
          await new Promise((res) => setTimeout(res, 1500));
        }
        if (minha !== geracao) {
          definirEspera(false);
          return false;
        }
      }
      definirEspera(false);
      opcoes.aoItem?.(i, item);
      // Se mesmo assim não ficou pronto, o texto continua na tela e o jogo
      // segue: melhor um silêncio do que outra voz.
      r = pronto && url ? await tocarArquivo(lote?.audios?.[i] || url, minha) : 'ok';
      if (r === 'erro') r = 'ok'; // áudio com problema: segue sem trocar de voz
    } else {
      opcoes.aoItem?.(i, item);
      r = await falarNoNavegador(item, minha);
    }
    if (r === 'cancelada' || minha !== geracao) return false;
  }
  opcoes.aoItem?.(-1, null);
  definirFalando(false);
  return true;
}
