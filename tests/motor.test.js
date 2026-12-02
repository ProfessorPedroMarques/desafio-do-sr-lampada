import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as M from '../client/src/jogo/motor.js';

const banco = JSON.parse(readFileSync(new URL('../server/data/questoes.json', import.meta.url)));
const nomes = ['Maria', 'João', 'Ana', 'Pedro', 'Lia'];
const jogadoresDe = (n) => nomes.slice(0, n).map((nome, i) => ({ nome, avatar: i }));

// Joga uma partida inteira. estrategia(turno, questao) -> { escolha | null, apos (ms) }
function jogar(estado, estrategia, inicio = 1_000_000) {
  let agora = inicio;
  estado = M.iniciarTurno(estado);
  while (estado.fase !== 'resultados') {
    assert.equal(estado.fase, 'suaVez');
    estado = M.mostrarPergunta(estado);
    agora += 5000; // leitura da pergunta, fora do cronômetro
    estado = M.iniciarCronometro(estado, agora);
    const { escolha, apos } = estrategia(estado.turno, M.questaoAtual(estado), estado);
    agora += apos;
    estado = escolha === null ? M.encerrarTempo(estado, agora) : M.responder(estado, escolha, agora);
    assert.equal(estado.fase, 'feedback');
    estado = M.avancar(estado, agora);
  }
  return estado;
}

const sempreCerta = () => (_t, q) => ({ escolha: q.correta, apos: 10_000 });

for (let n = 1; n <= 5; n++) {
  test(`partida com ${n} jogador(es): alternância, 10 perguntas cada, disciplinas intercaladas`, () => {
    const estado = M.criarPartida({ jogadores: jogadoresDe(n), banco, agora: 1, semente: 42 + n });
    assert.equal(estado.plano.length, n * 10);

    // Ordem: rodada 1 -> jogadores 1..n, rodada 2 -> jogadores 1..n ...
    estado.plano.forEach((t, i) => {
      assert.equal(t.rodada, Math.floor(i / n));
      assert.equal(t.jogador, i % n);
      assert.equal(t.disciplina, t.rodada % 2 === 0 ? 'matematica' : 'portugues');
    });

    // Nenhuma questão repetida na partida.
    assert.equal(new Set(estado.plano.map((t) => t.questaoId)).size, n * 10);

    for (let j = 0; j < n; j++) {
      const meus = estado.plano.filter((t) => t.jogador === j);
      assert.equal(meus.length, 10);
      assert.equal(meus.filter((t) => t.disciplina === 'matematica').length, 5);
      assert.equal(meus.filter((t) => t.disciplina === 'portugues').length, 5);
      // Nunca duas da mesma disciplina seguidas para o mesmo jogador.
      for (let k = 1; k < meus.length; k++) assert.notEqual(meus[k].disciplina, meus[k - 1].disciplina);
    }

    // Na mesma rodada, todos têm o mesmo nível (justiça na pontuação).
    for (let r = 0; r < 10; r++) {
      const daRodada = estado.plano.filter((t) => t.rodada === r);
      assert.equal(new Set(daRodada.map((t) => t.nivel)).size, 1);
      assert.equal(daRodada[0].nivel, M.PLANO_PROGRESSIVO[r]);
    }

    const fim = jogar(estado, sempreCerta());
    assert.equal(fim.respostas.length, n * 10);
    fim.jogadores.forEach((j) => assert.equal(M.resumoJogador(fim, j.id).respondidas, 10));
  });
}

test('os quatro conteúdos de Matemática e os três de Português aparecem', () => {
  const estado = M.criarPartida({ jogadores: jogadoresDe(5), banco, agora: 1, semente: 7 });
  const mat = new Set(estado.plano.filter((t) => t.disciplina === 'matematica').map((t) => t.conteudo));
  const por = new Set(estado.plano.filter((t) => t.disciplina === 'portugues').map((t) => t.conteudo));
  assert.deepEqual([...mat].sort(), ['adicao', 'divisao', 'multiplicacao', 'subtracao']);
  assert.deepEqual([...por].sort(), ['conjugacao', 'interpretacao', 'tonica']);
});

test('nível fixo com 5 jogadores não repete questões', () => {
  for (const nivel of ['1', '2', '3']) {
    const estado = M.criarPartida({ jogadores: jogadoresDe(5), banco, config: { nivel }, agora: 1, semente: 3 });
    assert.equal(new Set(estado.plano.map((t) => t.questaoId)).size, 50);
    assert.ok(estado.plano.every((t) => t.nivel === Number(nivel)));
  }
});

test('pontuação 100/200/300 e bônus proporcional ao tempo restante', () => {
  assert.equal(M.calcularBonus(10_000, 20_000, true), 25);
  assert.equal(M.calcularBonus(20_000, 20_000, true), 50);
  assert.equal(M.calcularBonus(0, 20_000, true), 0);
  assert.equal(M.calcularBonus(10_000, 20_000, false), 0);

  let estado = M.criarPartida({ jogadores: jogadoresDe(2), banco, agora: 0, semente: 9 });
  const vistos = new Set();
  estado = M.iniciarTurno(estado);
  let agora = 0;
  while (estado.fase !== 'resultados') {
    estado = M.iniciarCronometro(M.mostrarPergunta(estado), (agora += 3000));
    const q = M.questaoAtual(estado);
    estado = M.responder(estado, q.correta, (agora += 10_000)); // restam 10 s
    const r = M.ultimaResposta(estado);
    assert.equal(r.pontosBase, { 1: 100, 2: 200, 3: 300 }[q.nivel]);
    assert.equal(r.bonus, 25);
    assert.equal(r.total, r.pontosBase + 25);
    vistos.add(r.pontosBase);
    estado = M.avancar(estado, agora);
  }
  assert.deepEqual([...vistos].sort(), [100, 200, 300]);
  // Por jogador: 4 fáceis, 4 intermediárias, 2 difíceis, todas com 25 de bônus.
  const res = M.resumoJogador(estado, 'j1');
  assert.equal(res.pontos, 4 * 100 + 4 * 200 + 2 * 300 + 10 * 25);
  assert.equal(res.aproveitamento, 100);
});

test('bônus desligado: só os pontos da questão', () => {
  let estado = M.criarPartida({ jogadores: jogadoresDe(1), banco, config: { bonusRapidez: false }, agora: 0, semente: 1 });
  estado = M.iniciarCronometro(M.mostrarPergunta(M.iniciarTurno(estado)), 0);
  estado = M.responder(estado, M.questaoAtual(estado).correta, 1000);
  assert.equal(M.ultimaResposta(estado).bonus, 0);
  assert.equal(M.ultimaResposta(estado).total, 100);
});

test('resposta errada e sem resposta valem zero e não tiram pontos', () => {
  let estado = M.criarPartida({ jogadores: jogadoresDe(1), banco, agora: 0, semente: 5 });
  let agora = 0;
  estado = M.iniciarCronometro(M.mostrarPergunta(M.iniciarTurno(estado)), agora);
  estado = M.responder(estado, M.questaoAtual(estado).correta, (agora += 2000));
  const depoisDoAcerto = M.resumoJogador(estado, 'j1').pontos;
  estado = M.avancar(estado, agora);

  estado = M.iniciarCronometro(M.mostrarPergunta(estado), agora);
  const errada = (M.questaoAtual(estado).correta + 1) % 4;
  estado = M.responder(estado, errada, (agora += 2000));
  assert.equal(M.ultimaResposta(estado).situacao, 'erro');
  assert.equal(M.ultimaResposta(estado).total, 0);
  estado = M.avancar(estado, agora);

  estado = M.iniciarCronometro(M.mostrarPergunta(estado), agora);
  assert.equal(M.encerrarTempo(estado, agora + 19_999), estado, 'não encerra antes dos 20 s');
  estado = M.encerrarTempo(estado, (agora += 20_000));
  const r = M.ultimaResposta(estado);
  assert.equal(r.situacao, 'sem-resposta');
  assert.equal(r.escolha, null);
  assert.equal(r.total, 0);
  assert.equal(r.tempoMs, 20_000);
  assert.equal(M.resumoJogador(estado, 'j1').pontos, depoisDoAcerto);
  const res = M.resumoJogador(estado, 'j1');
  assert.deepEqual([res.acertos, res.erros, res.semResposta], [1, 1, 1]);
});

test('não registra resposta duas vezes, fora de hora ou depois do prazo', () => {
  let estado = M.criarPartida({ jogadores: jogadoresDe(2), banco, agora: 0, semente: 11 });
  estado = M.iniciarTurno(estado);
  // Antes do cronômetro começar (fase de leitura), clicar não vale.
  estado = M.mostrarPergunta(estado);
  assert.equal(M.responder(estado, 0, 10), estado);
  estado = M.iniciarCronometro(estado, 0);
  assert.equal(M.iniciarCronometro(estado, 5000).prazo, 20_000, 'cronômetro não reinicia');

  const q = M.questaoAtual(estado);
  const uma = M.responder(estado, q.correta, 1000);
  const duas = M.responder(uma, (q.correta + 1) % 4, 1100);
  assert.equal(duas, uma);
  assert.equal(duas.respostas.length, 1);
  assert.equal(M.encerrarTempo(uma, 50_000), uma);

  // Clique que chega depois do prazo vira "sem resposta".
  const atrasada = M.responder(estado, q.correta, 20_000);
  assert.equal(M.ultimaResposta(atrasada).situacao, 'sem-resposta');

  // Avançar duas vezes não pula jogador.
  const a1 = M.avancar(uma, 2000);
  assert.equal(M.avancar(a1, 2001), a1);
  assert.equal(M.jogadorAtual(a1).nome, 'João');
});

test('pausa congela o cronômetro e recarregar a página não dá tempo extra', () => {
  let estado = M.criarPartida({ jogadores: jogadoresDe(1), banco, agora: 0, semente: 2 });
  estado = M.iniciarCronometro(M.mostrarPergunta(M.iniciarTurno(estado)), 0);
  estado = M.pausar(estado, 5000);
  assert.equal(M.restanteMs(estado, 60_000), 15_000);
  assert.equal(M.responder(estado, 0, 6000), estado, 'pausado não aceita resposta');
  estado = M.retomar(estado, 100_000);
  assert.equal(estado.prazo, 115_000);

  // Simula recarregar: o estado salvo volta com o mesmo prazo absoluto.
  const salvo = JSON.parse(JSON.stringify(estado));
  assert.equal(M.restaurar(salvo, 110_000).prazo, 115_000);
  const vencido = M.restaurar(salvo, 120_000);
  assert.equal(vencido.fase, 'feedback');
  assert.equal(M.ultimaResposta(vencido).situacao, 'sem-resposta');
});

test('ranking: pontos, depois acertos, depois tempo; posições divididas no empate total', () => {
  const base = M.criarPartida({ jogadores: jogadoresDe(3), banco, config: { bonusRapidez: false }, agora: 0, semente: 4 });
  // j1 acerta tudo devagar; j2 acerta tudo rápido; j3 erra tudo.
  const fim = jogar(base, (turno, q, est) => {
    const j = est.plano[turno].jogador;
    if (j === 2) return { escolha: (q.correta + 1) % 4, apos: 1000 };
    return { escolha: q.correta, apos: j === 0 ? 15_000 : 3000 };
  });
  const r = M.ranking(fim);
  assert.deepEqual(r.map((x) => x.jogador.nome), ['João', 'Maria', 'Ana']);
  assert.deepEqual(r.map((x) => x.posicao), [1, 2, 3]);
  assert.equal(r[0].pontos, r[1].pontos, 'empate em pontos desempatado por tempo');

  const empate = jogar(base, (turno, q) => ({ escolha: q.correta, apos: 4000 }));
  assert.deepEqual(M.ranking(empate).map((x) => x.posicao), [1, 1, 1]);

  // Placar ao vivo: sem desempate por tempo, empatados dividem a posição.
  assert.deepEqual(M.ranking(fim, { desempatePorTempo: false }).map((x) => x.posicao), [1, 1, 3]);
});

test('validação dos participantes', () => {
  assert.equal(M.validarJogadores([]).ok, false);
  assert.equal(M.validarJogadores(jogadoresDe(5).concat({ nome: 'Seis' })).ok, false);
  assert.equal(M.validarJogadores([{ nome: '   ' }]).ok, false);
  const dup = M.validarJogadores([{ nome: 'Ana' }, { nome: ' aná ' }]);
  assert.equal(dup.ok, true);
  assert.deepEqual(dup.duplicados, [[0, 1]]);
  assert.throws(() => M.criarPartida({ jogadores: [{ nome: '' }], banco }));
});

test('nova partida começa do zero', () => {
  const fim = jogar(M.criarPartida({ jogadores: jogadoresDe(2), banco, agora: 0, semente: 8 }), sempreCerta());
  const nova = M.criarPartida({ jogadores: [{ nome: 'Beto' }], banco, agora: 999, semente: 9 });
  assert.equal(nova.respostas.length, 0);
  assert.equal(nova.turno, 0);
  assert.notEqual(nova.id, fim.id);
  assert.equal(M.resumoJogador(nova, 'j1').pontos, 0);
});

test('relatório final traz todos os participantes e respostas', () => {
  const fim = jogar(M.criarPartida({ jogadores: jogadoresDe(4), banco, agora: 0, semente: 12 }), sempreCerta());
  const rel = M.relatorioFinal(fim);
  assert.equal(rel.participantes.length, 4);
  assert.equal(rel.respostas.length, 40);
});
