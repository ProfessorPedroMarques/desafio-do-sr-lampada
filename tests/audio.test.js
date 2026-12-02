// Mesa de som, trilhas e efeitos com um AudioContext simulado.
import { test } from 'node:test';
import assert from 'node:assert/strict';

// ---------------------------------------------------------------- áudio simulado
const inicio = performance.now();
const iniciados = []; // { canal, t }
function param(v = 1) {
  return {
    value: v,
    setValueAtTime(x) { this.value = x; },
    linearRampToValueAtTime(x) { this.value = x; },
    exponentialRampToValueAtTime(x) { this.value = x; },
    cancelScheduledValues() {},
  };
}
function no(extra = {}) {
  return { connect(d) { this.destino = d; return d; }, disconnect() { this.destino = null; }, ...extra };
}
class FakeContext {
  constructor() {
    this.state = 'running';
    this.sampleRate = 8000;
    this.destination = no();
  }
  get currentTime() { return (performance.now() - inicio) / 1000; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  createGain() { return no({ gain: param(1) }); }
  createDynamicsCompressor() { return no(); }
  createAnalyser() { return no({ fftSize: 512, getByteTimeDomainData(a) { a.fill(128); } }); }
  createBiquadFilter() { return no({ type: '', frequency: param(1000) }); }
  createBuffer(_c, n) { const d = new Float32Array(n); return { getChannelData: () => d }; }
  createBufferSource() { return no({ start() {}, stop() {} }); }
  createMediaElementSource() { return no(); }
  createOscillator() {
    return no({
      type: 'sine',
      frequency: param(440),
      start(t) { iniciados.push({ t, ativo: true }); },
      stop() {},
    });
  }
}
globalThis.window = globalThis;
globalThis.AudioContext = FakeContext;

const mixer = await import('../client/src/audio/mixer.js');
const musica = await import('../client/src/audio/musica.js');
const efeitos = await import('../client/src/audio/efeitos.js');
mixer.desbloquearAudio();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

test('volumes independentes: silenciar a música não silencia a voz', () => {
  mixer.configurarMixer({ volumes: { geral: 0.8, voz: 1, musica: 0.5, efeitos: 0.7 }, ligados: { musica: false, efeitos: true } });
  assert.equal(mixer.canal('musica').gain.value, 0);
  assert.equal(mixer.canal('voz').gain.value, 1);
  assert.equal(mixer.canal('efeitos').gain.value, 0.7);
  mixer.configurarMixer({ ligados: { musica: true } });
  assert.equal(mixer.canal('musica').gain.value, 0.5);
});

test('a música abaixa enquanto o Sr. Lâmpada fala e volta depois', () => {
  mixer.abafarMusica(true);
  assert.equal(mixer.canal('musica').gain.value, 0.5 * mixer.ABAFAMENTO);
  assert.equal(mixer.canal('voz').gain.value, 1, 'a voz nunca é abaixada');
  mixer.abafarMusica(false);
  assert.equal(mixer.canal('musica').gain.value, 0.5);
});

test('só uma trilha toca por vez, com transição suave', async () => {
  musica.tocarMusica('perguntas');
  await espera(100);
  assert.equal(musica.musicaAtual(), 'perguntas');
  const antes = iniciados.length;
  musica.tocarMusica('perguntas'); // pedir de novo não reinicia
  assert.equal(musica.musicaAtual(), 'perguntas');
  musica.tocarMusica('suspense');
  assert.equal(musica.musicaAtual(), 'suspense');
  await espera(150);
  assert.ok(iniciados.length > antes, 'a nova trilha agenda notas');
  musica.pararMusica();
  assert.equal(musica.musicaAtual(), null);
});

test('a vinheta de rodada não é cortada pela trilha seguinte', () => {
  musica.tocarMusica('rodada', { chave: 'teste-rodada', emSeguida: 'perguntas' });
  musica.tocarMusica('perguntas'); // a tela de pergunta pede a trilha antes da vinheta acabar
  assert.equal(musica.musicaAtual(), 'rodada');
  musica.pararMusica(0.01);
});

test('trilhas: notas dentro do compasso, timbres suaves e volume baixo', () => {
  for (const [nome, trilha] of Object.entries(musica.TRILHAS)) {
    assert.ok(trilha.bpm >= 90 && trilha.bpm <= 140, nome);
    for (const [b, inst, n, dur, vol] of trilha.eventos) {
      assert.ok(b >= 0 && b < trilha.batidas, `${nome}: evento fora da trilha`);
      assert.ok(['pad', 'dedilhado', 'sino', 'baixo', 'bumbo', 'madeira', 'chimbal', 'prato'].includes(inst), `${nome}: ${inst}`);
      for (const nota of [].concat(n)) if (nota) assert.ok(nota >= 28 && nota <= 96, `${nome}: nota ${nota} fora da faixa confortável`);
      assert.ok(vol > 0 && vol <= 0.1, `${nome}: volume ${vol} alto demais`);
      assert.ok(dur > 0, nome);
    }
  }
  assert.equal(musica.TRILHAS.perguntas.loop, true);
  assert.equal(musica.TRILHAS.suspense.loop, true);
  assert.equal(musica.TRILHAS.abertura.loop, false);
  assert.equal(musica.TRILHAS.encerramento.loop, false);
});

test('o suspense ganha camadas conforme o tempo acaba', () => {
  const extras = musica.TRILHAS.suspense.eventos.filter((e) => (e[5] || 0) > 0);
  assert.ok(extras.length > 0);
  assert.ok(musica.TRILHAS.suspense.acelera > 0 && musica.TRILHAS.suspense.acelera <= 0.25, 'aceleração discreta');
});

test('efeitos sonoros não se sobrepõem: o segundo espera o primeiro', () => {
  efeitos.configurarEfeitos({ sons: true });
  iniciados.length = 0;
  efeitos.somAcerto();
  const primeiro = Math.max(...iniciados.map((i) => i.t));
  const n = iniciados.length;
  efeitos.somErro();
  const segundoInicio = Math.min(...iniciados.slice(n).map((i) => i.t));
  assert.ok(segundoInicio >= primeiro, 'o efeito de erro começa depois do de acerto');
});
