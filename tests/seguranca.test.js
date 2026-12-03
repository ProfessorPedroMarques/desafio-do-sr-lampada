// Proteções do modo internet: senha do professor, resultados protegidos e limites.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { criarApp } from '../server/src/app.js';
import { criarArmazenamento } from '../server/src/armazenamento.js';
import { criarAcesso, criarLimitador } from '../server/src/seguranca.js';

let pasta;
const servidores = [];
async function subir(opcoes) {
  const app = await criarApp(await criarArmazenamento({ pastaDados: pasta }), undefined, null, opcoes);
  const s = await new Promise((r) => { const x = app.listen(0, () => r(x)); });
  servidores.push(s);
  return `http://localhost:${s.address().port}`;
}
const json = (url, op = {}) => fetch(url, { headers: { 'Content-Type': 'application/json', ...(op.headers || {}) }, ...op, headers: { 'Content-Type': 'application/json', ...(op.headers || {}) } });

before(async () => {
  pasta = await mkdtemp(path.join(tmpdir(), 'srlampada-seg-'));
});
after(async () => {
  servidores.forEach((s) => s.close());
  await rm(pasta, { recursive: true, force: true });
});

test('na internet com senha: resultados só com o passe do professor', async () => {
  const base = await subir({ publico: true, senha: 'girassol-2026' });
  assert.deepEqual(await (await fetch(`${base}/api/config`)).json(), { exigeSenha: true, publico: true });
  assert.equal((await fetch(`${base}/api/partidas`)).status, 401);
  assert.equal((await json(`${base}/api/professor/entrar`, { method: 'POST', body: JSON.stringify({ senha: 'errada' }) })).status, 401);
  const { passe } = await (await json(`${base}/api/professor/entrar`, { method: 'POST', body: JSON.stringify({ senha: 'girassol-2026' }) })).json();
  assert.ok(passe);
  assert.equal((await fetch(`${base}/api/partidas`, { headers: { Authorization: `Bearer ${passe}` } })).status, 200);
  assert.equal((await fetch(`${base}/api/partidas`, { headers: { Authorization: `Bearer ${passe}x` } })).status, 401, 'passe alterado não vale');
});

test('na internet sem senha: ninguém vê os resultados', async () => {
  const base = await subir({ publico: true });
  assert.equal((await fetch(`${base}/api/partidas`)).status, 403);
});

test('no computador da escola (sem senha): funciona como antes', async () => {
  const base = await subir({});
  assert.equal((await fetch(`${base}/api/partidas`)).status, 200);
  assert.equal((await fetch(`${base}/api/config`).then((r) => r.json())).exigeSenha, false);
});

test('tentativas de senha são limitadas', async () => {
  const base = await subir({ publico: true, senha: 'segredo' });
  const codigos = [];
  for (let i = 0; i < 12; i++) codigos.push((await json(`${base}/api/professor/entrar`, { method: 'POST', body: JSON.stringify({ senha: 'x' }) })).status);
  assert.deepEqual(codigos.slice(0, 10), Array(10).fill(401));
  assert.equal(codigos[11], 429);
});

test('passe expira e limitador conta por janela', () => {
  const a = criarAcesso('abc');
  assert.equal(a.entrar('abd'), null);
  assert.equal(a.valido(`${Date.now() - 1000}.qualquer`), false);
  assert.equal(criarAcesso('').exigeSenha, false);
  const permitir = criarLimitador();
  assert.equal(permitir('x', 2, 1000), true);
  assert.equal(permitir('x', 2, 1000), true);
  assert.equal(permitir('x', 2, 1000), false);
  assert.equal(permitir('y', 5, 1000, 6), false, 'pedido maior que o limite');
});
