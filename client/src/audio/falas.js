// Falas do Sr. Lâmpada. Cada fala tem um estilo, que muda o jeito de falar:
// - acolhedor: boas-vindas, chamadas e respostas a erros (calmo e gentil)
// - didatico: perguntas, alternativas e explicações (pausado e claro)
// - animado: comemorações (mais vivo, sem gritar)
// Este arquivo também é usado pelo servidor para gerar as falas com
// antecedência; por isso os textos precisam ser exatamente os mesmos.

export const FALAS = {
  boasVindas: { texto: 'Olá! Que bom ter você aqui! Hoje vamos aprender, brincar e mostrar tudo o que sabemos!', estilo: 'acolhedor' },
  inicioRodada: { texto: 'Prepare-se! Está na hora do nosso desafio!', estilo: 'animado' },
  vamosLa: { texto: 'Vamos lá!', estilo: 'animado' },
  apresentandoPergunta: { texto: 'Preste bastante atenção! Vou ler a pergunta para você.', estilo: 'didatico' },
  acerto: { texto: 'Muito bem! Você conseguiu! Vamos continuar!', estilo: 'animado' },
  erro: { texto: 'Não tem problema! Aprender também é descobrir! Vamos tentar a próxima!', estilo: 'acolhedor' },
  tempo: { texto: 'O nosso tempo terminou! Não tem problema, teremos novas oportunidades!', estilo: 'acolhedor' },
  final: { texto: 'Parabéns a todos! Vocês participaram de uma grande aventura de aprendizagem!', estilo: 'animado' },
  finalTodos: { texto: 'Que aventura incrível! Todos vocês participaram, aprenderam e deram o seu melhor. O importante é continuar descobrindo coisas novas!', estilo: 'animado' },
  teste: { texto: 'Olá! Eu sou o Sr. Lâmpada. É assim que eu falo com vocês.', estilo: 'acolhedor' },
  comoJogar: { texto: 'Como jogar. Até cinco jogadores. Cada um responde na sua vez. Cada pergunta tem vinte segundos, que começam depois que eu leio a pergunta. Matemática e Português se revezam, e cada jogador responde dez perguntas.', estilo: 'didatico' },
};

export const fala = (chave) => ({ chave, ...FALAS[chave] });

export const FORMAS = ['Círculo', 'Triângulo', 'Quadrado', 'Estrela'];
export const NOME_DISCIPLINA = { matematica: 'Matemática', portugues: 'Português' };
export const NOME_CONTEUDO = {
  adicao: 'Adição',
  subtracao: 'Subtração',
  multiplicacao: 'Multiplicação',
  divisao: 'Divisão',
  conjugacao: 'Verbos',
  tonica: 'Sílaba tônica',
  interpretacao: 'Leitura',
};
export const NOME_NIVEL = { 1: 'Fácil', 2: 'Intermediária', 3: 'Difícil' };

export const listaNomes = (nomes) => (nomes.length <= 1 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`);

export const falaDaRodada = (rodada, disciplina) => ({ texto: `Rodada ${rodada + 1}. ${NOME_DISCIPLINA[disciplina]}!`, estilo: 'animado' });
export const falaDaVez = (nome) => ({ texto: `Agora é a vez de ${nome}!`, estilo: 'acolhedor' });

/** 1. Identificação do participante (antes da pergunta). */
export function falasDaVez(nome, rodada, disciplina, primeiroDaRodada) {
  const itens = [];
  if (primeiroDaRodada) itens.push(falaDaRodada(rodada, disciplina));
  itens.push(falaDaVez(nome), fala('vamosLa'));
  return itens;
}

/** 2. Enunciado completo e 3. todas as alternativas, na ordem da tela. */
export function falasDaPergunta(q) {
  return [
    fala('apresentandoPergunta'),
    { texto: q.narracao, estilo: 'didatico' },
    ...q.narracaoAlternativas.map((a, i) => ({ texto: `${FORMAS[i]}: ${a}.`, estilo: 'didatico', alternativa: i })),
  ];
}

export function falasDoFeedback(q, situacao) {
  const explicacao = { texto: q.narracaoExplicacao, estilo: 'didatico' };
  if (situacao === 'acerto') return [fala('acerto'), explicacao];
  const certa = { texto: `A resposta certa é ${q.narracaoAlternativas[q.correta]}.`, estilo: 'acolhedor' };
  return [fala(situacao === 'erro' ? 'erro' : 'tempo'), certa, explicacao];
}

export const falasDaApresentacao = (nomes) => [fala('boasVindas'), { texto: `Hoje vamos jogar com ${listaNomes(nomes)}.`, estilo: 'acolhedor' }, fala('inicioRodada')];

export const falasDoFinal = (nomes) => [fala('finalTodos'), { texto: `Parabéns, ${listaNomes(nomes)}!`, estilo: 'animado' }];

/** Tudo o que depende dos nomes: preparado assim que a partida começa. */
export function falasComNomes(nomes) {
  return [...falasDaApresentacao(nomes), ...nomes.map(falaDaVez), ...falasDoFinal(nomes)];
}

/** Falas fixas e de todas as questões: podem ser geradas com antecedência. */
export function falasFixas(banco) {
  const itens = [...Object.values(FALAS)];
  for (let r = 0; r < 10; r++) itens.push(falaDaRodada(r, r % 2 === 0 ? 'matematica' : 'portugues'));
  for (const q of banco) itens.push(...falasDaPergunta(q), ...falasDoFeedback(q, 'erro'));
  const vistos = new Set();
  return itens
    .map(({ texto, estilo }) => ({ texto, estilo }))
    .filter((i) => {
      const k = `${i.estilo}|${i.texto}`;
      return vistos.has(k) ? false : vistos.add(k);
    });
}
