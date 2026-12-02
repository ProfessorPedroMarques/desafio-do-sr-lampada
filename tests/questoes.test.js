import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gerar, calcular } from '../server/db/gerar-questoes.js';

const banco = JSON.parse(readFileSync(new URL('../server/data/questoes.json', import.meta.url)));

test('o arquivo de questões está atualizado com a fonte', () => {
  assert.deepEqual(banco, gerar());
});

test('banco tem 150 questões: 25 por nível em cada disciplina', () => {
  assert.equal(banco.length, 150);
  for (const d of ['matematica', 'portugues']) {
    for (const n of [1, 2, 3]) assert.equal(banco.filter((q) => q.disciplina === d && q.nivel === n).length, 25, `${d} nível ${n}`);
  }
});

test('cada questão está completa e coerente', () => {
  for (const q of banco) {
    for (const campo of ['id', 'disciplina', 'conteudo', 'enunciado', 'explicacao', 'narracao', 'narracaoExplicacao']) {
      assert.ok(q[campo], `${q.id}: falta ${campo}`);
    }
    assert.equal(q.alternativas.length, 4, q.id);
    assert.ok(q.correta >= 0 && q.correta <= 3, q.id);
    assert.equal(q.pontos, { 1: 100, 2: 200, 3: 300 }[q.nivel], q.id);
    if (q.disciplina === 'matematica') assert.equal(String(calcular(q.conta)), q.alternativas[q.correta], q.id);
  }
});

test('resposta certa não fica sempre na mesma posição', () => {
  const pos = [0, 0, 0, 0];
  banco.forEach((q) => pos[q.correta]++);
  pos.forEach((n) => assert.ok(n >= 30, `posições: ${pos}`));
});

test('nenhum emoji no banco', () => {
  assert.equal(/\p{Extended_Pictographic}/u.test(JSON.stringify(banco)), false);
});
