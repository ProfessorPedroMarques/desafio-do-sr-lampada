import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { criarApp } from '../server/src/app.js';
import { criarArmazenamento } from '../server/src/armazenamento.js';
import * as M from '../client/src/jogo/motor.js';

let servidor;
let base;
let pasta;

before(async () => {
  pasta = await mkdtemp(path.join(tmpdir(), 'srlampada-'));
  const app = await criarApp(await criarArmazenamento({ pastaDados: pasta }));
  await new Promise((r) => (servidor = app.listen(0, r)));
  base = `http://localhost:${servidor.address().port}`;
});
after(async () => {
  servidor.close();
  await rm(pasta, { recursive: true, force: true });
});

function partidaJogada(n) {
  return fetch(`${base}/api/questoes`)
    .then((r) => r.json())
    .then(({ questoes }) => {
      let e = M.iniciarTurno(M.criarPartida({ jogadores: Array.from({ length: n }, (_, i) => ({ nome: `Aluno ${i + 1}` })), banco: questoes, agora: 0, semente: 1 }));
      let agora = 0;
      while (e.fase !== 'resultados') {
        e = M.iniciarCronometro(M.mostrarPergunta(e), (agora += 1000));
        e = M.responder(e, M.questaoAtual(e).correta, (agora += 5000));
        e = M.avancar(e, agora);
      }
      return M.relatorioFinal(e);
    });
}

test('serve as 156 questões', async () => {
  const r = await fetch(`${base}/api/questoes`);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).questoes.length, 156);
});

test('salva o resultado da partida uma única vez', async () => {
  const rel = await partidaJogada(3);
  const envio = () => fetch(`${base}/api/partidas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rel) });
  assert.equal((await envio()).status, 201);
  const repetido = await envio();
  assert.equal(repetido.status, 200);
  assert.equal((await repetido.json()).duplicada, true);
  const gravadas = JSON.parse(await readFile(path.join(pasta, 'partidas.json'), 'utf8'));
  assert.equal(gravadas.length, 1);
  assert.equal(gravadas[0].respostas.length, 30);
  const lista = await (await fetch(`${base}/api/partidas`)).json();
  assert.equal(lista.partidas[0].participantes.length, 3);
});

test('recusa dados inválidos', async () => {
  const rel = await partidaJogada(1);
  const ruins = [
    { ...rel, participantes: [] },
    { ...rel, id: 'x"; drop' },
    { ...rel, respostas: rel.respostas.slice(0, 5) },
    { ...rel, respostas: rel.respostas.map((r) => ({ ...r, bonus: 999 })) },
  ];
  for (const corpo of ruins) {
    const r = await fetch(`${base}/api/partidas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    assert.equal(r.status, 400);
  }
  const quebrado = await fetch(`${base}/api/partidas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{nao e json' });
  assert.equal(quebrado.status, 400);
});
