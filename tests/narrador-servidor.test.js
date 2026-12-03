// Narrador usando a voz offline do servidor (Piper), com rede e áudio simulados.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const tocados = [];
let falasNavegador = [];
const prontosNoServidor = new Set(['Olá! Bem-vindos!', 'Prepare-se!']);

globalThis.window = globalThis;
globalThis.speechSynthesis = {
  speaking: false,
  pending: false,
  getVoices: () => [],
  speak(u) {
    falasNavegador.push(u.text);
    setTimeout(() => u.onend?.(), 5);
  },
  cancel() {},
  addEventListener() {},
  removeEventListener() {},
};
globalThis.SpeechSynthesisUtterance = class {
  constructor(t) {
    this.text = t;
  }
};
globalThis.Audio = class {
  constructor(url) {
    this.url = url;
  }
  set src(u) {
    this.url = u;
  }
  get src() {
    return this.url;
  }
  play() {
    tocados.push(decodeURIComponent(this.url.split('/').pop()));
    setTimeout(() => this.onended?.(), 10);
    return Promise.resolve();
  }
  pause() {}
};
// Servidor simulado: "Hoje vamos jogar com Lia." demora 60 ms para ficar pronta;
// "Frase impossível." nunca fica pronta.
globalThis.fetch = async (url, opcoes = {}) => {
  if (url.startsWith('/api/voz/estado')) return { ok: true, json: async () => ({ disponivel: true }) };
  if (url === '/api/voz/lote') {
    const { itens, esperarMs } = JSON.parse(opcoes.body);
    if (itens.some((i) => i.texto.startsWith('Hoje'))) setTimeout(() => prontosNoServidor.add('Hoje vamos jogar com Lia.'), 60);
    if (esperarMs) await new Promise((r) => setTimeout(r, Math.min(esperarMs, 120)));
    const prontos = itens.map((i) => prontosNoServidor.has(i.texto));
    return { ok: true, json: async () => ({ pronto: prontos.every(Boolean), prontos, urls: itens.map((i) => `/api/voz/audio/${encodeURIComponent(i.texto)}`) }) };
  }
  return { ok: false, json: async () => ({}) };
};

const N = await import('../client/src/audio/narrador.js');
N.configurarNarrador({ narracao: true, vozId: 'auto', velocidade: 1, volume: 1 });

test('usa a voz offline e começa sem esperar os nomes ficarem prontos', async () => {
  const ok = await N.falar([
    { texto: 'Olá! Bem-vindos!', estilo: 'acolhedor' },
    { texto: 'Hoje vamos jogar com Lia.', estilo: 'acolhedor' },
    { texto: 'Prepare-se!', estilo: 'animado' },
  ]);
  assert.equal(ok, true);
  assert.deepEqual(tocados, ['Olá! Bem-vindos!', 'Hoje vamos jogar com Lia.', 'Prepare-se!']);
  assert.deepEqual(falasNavegador, [], 'nada caiu para a voz do navegador');
});

test('a voz nunca troca: se um áudio não fica pronto, espera e segue sem a outra voz', async () => {
  tocados.length = 0;
  falasNavegador = [];
  const esperas = [];
  const desligar = N.aoMudarEspera((v) => esperas.push(v));
  const itensVistos = [];
  const ok = await N.falar(
    [
      { texto: 'Olá! Bem-vindos!', estilo: 'acolhedor' },
      { texto: 'Frase impossível.', estilo: 'didatico' },
      { texto: 'Prepare-se!', estilo: 'animado' },
    ],
    { aoItem: (i) => itensVistos.push(i) }
  );
  desligar();
  assert.equal(ok, true);
  assert.deepEqual(tocados, ['Olá! Bem-vindos!', 'Prepare-se!']);
  assert.deepEqual(falasNavegador, [], 'a voz do navegador nunca entra no meio');
  assert.deepEqual(itensVistos, [0, 1, 2, -1], 'a tela continua acompanhando todos os itens');
  assert.deepEqual(esperas, [true, false], 'a tela mostra que o Sr. Lâmpada está se preparando');
});

test('o timbre escolhido vai junto no pedido ao servidor', async () => {
  N.configurarNarrador({ timbre: 'natural' });
  let corpo = null;
  const original = globalThis.fetch;
  globalThis.fetch = async (url, op) => {
    if (url === '/api/voz/lote') corpo = JSON.parse(op.body);
    return original(url, op);
  };
  await N.falar([{ texto: 'Olá! Bem-vindos!', estilo: 'acolhedor' }]);
  globalThis.fetch = original;
  assert.equal(corpo.timbre, 'natural');
  N.configurarNarrador({ timbre: 'desenho' });
});
