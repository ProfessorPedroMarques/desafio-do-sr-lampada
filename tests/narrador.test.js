// Testes do narrador com uma síntese de voz simulada, que se comporta como a
// do navegador: fila, uma fala por vez, cancelamento e eventos.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { falasDaPergunta, falasFixas } from '../client/src/audio/falas.js';

const banco = JSON.parse(readFileSync(new URL('../server/data/questoes.json', import.meta.url)));

// ---------------------------------------------------------------- voz simulada
let eventos = [];
let perderOnend = false;
let falhaAoComecar = false;
const duracao = (t) => 15 + t.length / 4;

class Utterance {
  constructor(text) {
    this.text = text;
  }
}
const synth = {
  fila: [],
  atual: null,
  speaking: false,
  pending: false,
  speak(u) {
    this.fila.push(u);
    this.pending = true;
    this.proxima();
  },
  cancel() {
    const a = this.atual;
    this.fila.splice(0).forEach((u) => u.onerror?.({ error: 'canceled' }));
    this.pending = false;
    if (a) {
      this.atual = null;
      this.speaking = false;
      eventos.push({ tipo: 'cortada', texto: a.text });
      a.onerror?.({ error: 'interrupted' });
    }
  },
  proxima() {
    if (this.atual || !this.fila.length) return;
    const u = this.fila.shift();
    this.atual = u;
    this.pending = this.fila.length > 0;
    if (falhaAoComecar) return; // a voz nunca começa (ex.: voz online sem internet)
    setTimeout(() => {
      if (this.atual !== u) return;
      this.speaking = true;
      eventos.push({ tipo: 'inicio', texto: u.text, voz: u.voice?.voiceURI });
      u.onstart?.();
      setTimeout(() => {
        if (this.atual !== u) return;
        this.speaking = false;
        this.atual = null;
        eventos.push({ tipo: 'fim', texto: u.text });
        if (!perderOnend) u.onend?.();
        this.proxima();
      }, duracao(u.text));
    }, 5);
  },
  getVoices: () => [
    { name: 'Microsoft Maria - Portuguese (Brazil)', lang: 'pt-BR', voiceURI: 'maria', localService: true },
    { name: 'Microsoft Antonio Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR', voiceURI: 'antonio', localService: false },
    { name: 'Google US English', lang: 'en-US', voiceURI: 'en' },
  ],
  addEventListener() {},
  removeEventListener() {},
};
globalThis.window = globalThis;
globalThis.speechSynthesis = synth;
globalThis.SpeechSynthesisUtterance = Utterance;
globalThis.fetch = async () => ({ ok: false, json: async () => ({}) }); // sem voz offline

const N = await import('../client/src/audio/narrador.js');
N.configurarNarrador({ narracao: true, vozId: 'auto', velocidade: 1, volume: 1 });

beforeEach(() => {
  N.parar();
  eventos = [];
  perderOnend = false;
  falhaAoComecar = false;
  synth.fila = [];
  synth.atual = null;
  synth.speaking = false;
  synth.pending = false;
});

function semSobreposicao() {
  let falando = null;
  for (const e of eventos) {
    if (e.tipo === 'inicio') {
      assert.equal(falando, null, `"${e.texto}" começou antes de "${falando}" terminar`);
      falando = e.texto;
    } else falando = null;
  }
}
const falados = () => eventos.filter((e) => e.tipo === 'fim').map((e) => e.texto).join(' ');

test('lê o enunciado inteiro e todas as alternativas, na ordem, sem sobreposição', async () => {
  for (const id of ['MAT-ADI-1-01', 'POR-INT-3-02', 'POR-TON-1-01', 'MAT-MUL-3-05']) {
    eventos = [];
    const q = banco.find((x) => x.id === id);
    const itens = falasDaPergunta(q);
    const vistos = [];
    assert.equal(await N.falar(itens, { aoItem: (i) => vistos.push(i) }), true);
    assert.equal(falados(), itens.map((i) => i.texto).join(' '), 'tudo foi lido, palavra por palavra');
    assert.deepEqual(vistos, [...itens.keys(), -1], 'a tela acompanha cada item');
    semSobreposicao();
    assert.equal(eventos.filter((e) => e.tipo === 'cortada').length, 0);
  }
});

test('o texto enviado à voz está completo: enunciado e as 4 alternativas', () => {
  for (const q of banco) {
    const itens = falasDaPergunta(q);
    assert.equal(itens.length, 6, q.id);
    assert.equal(itens[1].texto, q.narracao);
    q.narracaoAlternativas.forEach((a, i) => assert.ok(a === null ? itens[2 + i].texto === `Alternativa ${'ABCD'[i]}.` : itens[2 + i].texto.includes(a), `${q.id} alternativa ${i}`));
  }
});

test('usa a voz neural masculina (Antonio) quando não há voz offline', async () => {
  await N.falar(['Olá, turma!']);
  assert.equal(eventos.find((e) => e.tipo === 'inicio').voz, 'antonio');
});

test('uma nova fala cancela a anterior, que nunca volta a tocar', async () => {
  const primeira = N.falar(['Primeira frase longa da pergunta anterior.', 'Alternativa que não pode tocar.']);
  await new Promise((r) => setTimeout(r, 25));
  const segunda = N.falar(['Agora é a vez de Lia!']);
  assert.equal(await primeira, false);
  assert.equal(await segunda, true);
  const depois = eventos.slice(eventos.findIndex((e) => e.texto === 'Agora é a vez de Lia!'));
  assert.ok(!depois.some((e) => e.texto?.startsWith('Alternativa')), 'nada da fala anterior depois da nova');
  semSobreposicao();
});

test('termina mesmo se o navegador perder o aviso de fim da fala', async () => {
  perderOnend = true;
  const inicio = Date.now();
  assert.equal(await N.falar(['Uma frase.', 'Outra frase.']), true);
  assert.equal(falados(), 'Uma frase. Outra frase.');
  assert.ok(Date.now() - inicio < 4000);
});

test('se a voz não começa, não trava o jogo e tira a frase da fila', async () => {
  falhaAoComecar = true;
  const inicio = Date.now();
  assert.equal(await N.falar(['Frase que não sai.']), true);
  assert.ok(Date.now() - inicio < 9000);
  assert.equal(synth.fila.length, 0);
  assert.equal(synth.atual, null);
});

test('com a narração desligada, nada é falado', async () => {
  N.configurarNarrador({ narracao: false });
  assert.equal(await N.falar(['Não deve tocar.']), true);
  assert.equal(eventos.length, 0);
  N.configurarNarrador({ narracao: true });
});

test('divide em frases inteiras, sem cortar no meio nem perder texto', () => {
  const texto = 'Escute o texto. Davi e Ana fizeram um bolo. Primeiro, misturaram os ovos e a farinha. Depois, levaram o bolo ao forno. Agora, a pergunta: O que Davi e Ana fizeram primeiro?';
  const trechos = N.dividirEmTrechos(texto);
  assert.equal(trechos.join(' '), texto);
  trechos.forEach((t) => assert.ok(t.length <= 170 || !t.includes('. ')));
  assert.deepEqual(N.dividirEmTrechos('Círculo: 4.'), ['Círculo: 4.'], 'não separa "Círculo:" de "4."');
});

test('falas fixas cobrem todas as perguntas e explicações', () => {
  const textos = new Set(falasFixas(banco).map((i) => `${i.estilo}|${i.texto}`));
  for (const q of banco) {
    for (const i of falasDaPergunta(q)) assert.ok(textos.has(`${i.estilo}|${i.texto}`), q.id);
    assert.ok(textos.has(`didatico|${q.narracaoExplicacao}`), q.id);
  }
});
