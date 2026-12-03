import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { criarApp } from '../server/src/app.js';
import { criarArmazenamento } from '../server/src/armazenamento.js';
import { criarVoz, chaveDe, ajustarTaxaWav, parametros, ESTILOS } from '../server/src/voz.js';

// Voz falsa: gera um "áudio" na hora, para testar as rotas sem o Piper.
let pasta;
let servidor;
let base;
const gerados = [];
const vozFalsa = {
  disponivel: true,
  nome: 'teste',
  fila: () => 0,
  arquivo: (k) => path.join(pasta, `${k}.wav`),
  pronto: (t, e, tb = 'natural') => existsSync(path.join(pasta, `${chaveDe(t, e, tb)}.wav`)),
  async gerar(t, e, _p, tb = 'natural') {
    gerados.push(t);
    await new Promise((r) => setTimeout(r, t.includes('demorada') ? 400 : 10));
    await writeFile(path.join(pasta, `${chaveDe(t, e, tb)}.wav`), 'RIFF');
    return chaveDe(t, e, tb);
  },
};

before(async () => {
  pasta = await mkdtemp(path.join(tmpdir(), 'srlampada-voz-'));
  const app = await criarApp(await criarArmazenamento({ pastaDados: pasta }), vozFalsa);
  await new Promise((r) => (servidor = app.listen(0, r)));
  base = `http://localhost:${servidor.address().port}`;
});
after(async () => {
  servidor.close();
  await rm(pasta, { recursive: true, force: true });
});

const lote = (corpo) => fetch(`${base}/api/voz/lote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });

test('informa se a voz offline está disponível', async () => {
  const r = await (await fetch(`${base}/api/voz/estado`)).json();
  assert.equal(r.disponivel, true);
});

test('gera a sequência e devolve os áudios na mesma ordem', async () => {
  const itens = [
    { texto: 'Preste bastante atenção!', estilo: 'didatico' },
    { texto: 'Círculo: 4.', estilo: 'didatico' },
    { texto: 'Muito bem!', estilo: 'animado' },
  ];
  const r = await (await lote({ itens, prioridade: 'agora', esperarMs: 3000, timbre: 'natural' })).json();
  assert.equal(r.pronto, true);
  assert.deepEqual(r.urls, itens.map((i) => `/api/voz/audio/${chaveDe(i.texto, i.estilo)}.wav`));
  const d = await (await lote({ itens, prioridade: 'agora', esperarMs: 3000, timbre: 'desenho' })).json();
  assert.deepEqual(d.urls, itens.map((i) => `/api/voz/audio/${chaveDe(i.texto, i.estilo, 'desenho')}.wav`), 'cada timbre tem seus próprios áudios');
  const audio = await fetch(base + r.urls[1]);
  assert.equal(audio.status, 200);
});

test('se a voz não fica pronta a tempo, avisa (o jogo usa o plano B)', async () => {
  const r = await (await lote({ itens: [{ texto: 'Frase demorada.', estilo: 'acolhedor' }], prioridade: 'agora', esperarMs: 50 })).json();
  assert.equal(r.pronto, false);
});

test('recusa pedidos inválidos', async () => {
  assert.equal((await lote({ itens: [] })).status, 400);
  assert.equal((await lote({ itens: [{ texto: 'Oi', estilo: 'gritado' }] })).status, 400);
  assert.equal((await lote({ itens: [{ texto: 'x'.repeat(700), estilo: 'didatico' }] })).status, 400);
  assert.equal((await fetch(`${base}/api/voz/audio/..%2F..%2Fpackage.json`)).status, 404);
  assert.equal((await fetch(`${base}/api/voz/audio/123.wav`)).status, 404);
});

// Teste com o Piper de verdade (só roda se a voz offline estiver instalada).
const vozReal = criarVoz({ pastaCache: path.join(tmpdir(), `srlampada-piper-${process.pid}`), prioridadeBaixa: false });
test('Piper gera um WAV de verdade', { skip: !vozReal.disponivel && 'voz offline não instalada', timeout: 240000 }, async () => {
  const chave = await vozReal.gerar('Olá! Eu sou o Sr. Lâmpada.', 'acolhedor', 'agora');
  const wav = await readFile(vozReal.arquivo(chave));
  assert.equal(wav.subarray(0, 4).toString(), 'RIFF');
  assert.ok(wav.length > 20000, 'áudio com duração real');
  assert.equal(await vozReal.gerar('Olá! Eu sou o Sr. Lâmpada.', 'acolhedor'), chave, 'segunda vez vem do cache');
  vozReal.encerrar();
  await rm(path.dirname(vozReal.arquivo(chave)), { recursive: true, force: true });
});

test('voz de desenho: cabeçalho do WAV mais rápido e fala gerada mais devagar na mesma proporção', () => {
  const wav = Buffer.alloc(44);
  wav.write('RIFF', 0);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(22050, 24);
  wav.writeUInt32LE(44100, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  ajustarTaxaWav(wav, 1.3);
  assert.equal(wav.readUInt32LE(24), 28665, 'taxa de amostragem');
  assert.equal(wav.readUInt32LE(28), 28665 * 2, 'bytes por segundo');
  for (const e of Object.keys(ESTILOS)) {
    const p = parametros(e, 'desenho');
    // ritmo final = length_scale / fator: quase o mesmo da voz natural (um pouco mais ágil)
    const final = p.length_scale / 1.3;
    assert.ok(Math.abs(final - ESTILOS[e].length_scale * 0.96) < 0.01, e);
  }
  assert.notEqual(chaveDe('Olá', 'acolhedor', 'desenho'), chaveDe('Olá', 'acolhedor'));
});

test('falas prontas que vêm com o projeto são encontradas sem gerar de novo', async () => {
  const { mkdtemp: mk, writeFile: wf, rm: rmr } = await import('node:fs/promises');
  const prontas = await mk(path.join(tmpdir(), 'srlampada-prontas-'));
  const cacheVazio = await mk(path.join(tmpdir(), 'srlampada-cache-'));
  const k = chaveDe('Vamos lá!', 'animado', 'desenho');
  await wf(path.join(prontas, `${k}.wav`), 'RIFF');
  const v = criarVoz({ pastaCache: cacheVazio, pastasProntas: [prontas] });
  if (v.disponivel) {
    assert.equal(v.pronto('Vamos lá!', 'animado', 'desenho'), true);
    assert.equal(v.localizar(k), path.join(prontas, `${k}.wav`));
    assert.equal(await v.gerar('Vamos lá!', 'animado', 'agora', 'desenho'), k, 'não chama o Piper');
  }
  await rmr(prontas, { recursive: true, force: true });
  await rmr(cacheVazio, { recursive: true, force: true });
});
