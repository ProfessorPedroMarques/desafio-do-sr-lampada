// Preparação do texto antes da voz: o que é falado e o que é só visual.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepararNarracao, falasDaPergunta, falasDoFeedback, limparParaFala } from '../client/src/audio/falas.js';

const banco = JSON.parse(readFileSync(new URL('../server/data/questoes.json', import.meta.url)));
const falados = (q) => falasDaPergunta(q).slice(1).map((i) => i.texto);
const FIGURAS = /\b(quadrado|triângulo|triangulo|círculo|circulo|retângulo|retangulo|estrela)\b/i;

test('figuras geométricas: só o enunciado e as letras das alternativas', () => {
  // Exemplo do pedido: alternativas que são apenas imagens de figuras.
  const q = {
    enunciado: 'Qual figura geométrica possui três lados?',
    alternativas: [
      { imagem: { figura: 'quadrado', arquivo: 'figuras/quadrado.png' }, alt: 'Imagem de um quadrado' },
      { imagem: { figura: 'triangulo', arquivo: 'figuras/triangulo.png' }, alt: 'Imagem de um triângulo' },
      { imagem: { figura: 'circulo', arquivo: 'figuras/circulo.png' }, alt: 'Imagem de um círculo' },
      { imagem: { figura: 'retangulo', arquivo: 'figuras/retangulo.png' }, alt: 'Imagem de um retângulo' },
    ],
    correta: 1,
  };
  assert.deepEqual(falados(q), [
    'Qual figura geométrica possui três lados?',
    'Alternativa A.',
    'Alternativa B.',
    'Alternativa C.',
    'Alternativa D.',
  ]);
  assert.equal(prepararNarracao(q).visuais.length, 4, 'as imagens ficam separadas como elementos visuais');
  assert.equal(falasDoFeedback(q, 'erro')[1].texto, 'A resposta certa é a alternativa B.');
});

test('alternativas que misturam texto e imagem: lê o texto, nunca a imagem', () => {
  const q = {
    enunciado: 'Qual opção está correta?',
    alternativas: [
      { imagem: { figura: 'triangulo', arquivo: 'img/triangulo.png' } },
      { texto: '25 graus' },
      { imagem: { figura: 'quadrado' } },
      { texto: 'Triângulo' }, // palavra escrita de verdade: deve ser lida
    ],
    correta: 3,
  };
  assert.deepEqual(falados(q).slice(1), ['Alternativa A.', 'Alternativa B: 25 graus.', 'Alternativa C.', 'Alternativa D: Triângulo.']);
});

test('retira só restos técnicos, preservando o conteúdo', () => {
  assert.equal(limparParaFala('Veja a figura triangulo_01.png e responda.'), 'Veja a figura e responda.');
  assert.equal(limparParaFala('Observe ![quadrado](img/q.png) com atenção.'), 'Observe com atenção.');
  assert.equal(limparParaFala('<img alt="círculo" src="c.svg"> Qual é a forma?'), 'Qual é a forma?');
  assert.equal(limparParaFala('[imagem: um quadrado azul] Quantos lados?'), 'Quantos lados?');
  assert.equal(limparParaFala('Fonte: https://exemplo.com/figura.png'), 'Fonte:');
  assert.equal(limparParaFala('Escolha img_triangulo ou fig-03.'), 'Escolha ou.');
  for (const t of ['Quanto é 3 + 4?', 'O quadrado tem 4 lados iguais.', 'Eu dormi cedo.', 'A palavra LÂM-PA-DA é:']) {
    assert.equal(limparParaFala(t), t, `não pode alterar: ${t}`);
  }
});

test('banco: nenhuma alternativa escrita é perdida e nenhum marcador é narrado', () => {
  for (const q of banco) {
    const n = prepararNarracao(q);
    const textos = falados(q);
    assert.equal(textos.length, 5, q.id);
    q.alternativas.forEach((alt, i) => {
      const escrito = typeof alt === 'string' ? alt : alt.texto;
      if (escrito) assert.ok(textos[1 + i].includes(q.narracaoAlternativas[i]), `${q.id}: alternativa ${n.alternativas[i].rotulo} perdeu o texto`);
      else assert.equal(textos[1 + i], `Alternativa ${n.alternativas[i].rotulo}.`, q.id);
      // Nomes de figuras só aparecem se fizerem parte do texto original.
      if (FIGURAS.test(textos[1 + i])) assert.ok(FIGURAS.test(escrito || ''), `${q.id}: narrou figura que não está no texto`);
    });
  }
});

test('banco: questões com imagens são lidas pelo rótulo', () => {
  const comImagens = banco.filter((q) => q.alternativas.some((a) => typeof a === 'object'));
  assert.ok(comImagens.length >= 6);
  const so = banco.find((q) => q.id === 'MAT-ADI-1-I01');
  assert.deepEqual(falados(so).slice(1), ['Alternativa A.', 'Alternativa B.', 'Alternativa C.', 'Alternativa D.']);
  const misturada = banco.find((q) => q.id === 'MAT-ADI-1-I03');
  assert.deepEqual(falados(misturada).slice(1), ['Alternativa A: 2 lápis.', 'Alternativa B.', 'Alternativa C.', 'Alternativa D: 5 lápis.']);
});
