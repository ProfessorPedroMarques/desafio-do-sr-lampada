// Falas do Sr. Lâmpada. As que têm "chave" podem ser substituídas por áudio
// gravado: basta colocar o arquivo em client/public/audio/falas/ e listá-lo
// em manifest.json (veja o README). Falas com nomes de alunos sempre usam a
// voz sintetizada.

export const FALAS = {
  boasVindas: 'Olá! Que bom ter você aqui! Hoje vamos aprender, brincar e mostrar tudo o que sabemos!',
  inicioRodada: 'Prepare-se! Está na hora do nosso desafio!',
  vamosLa: 'Vamos lá!',
  apresentandoPergunta: 'Preste bastante atenção! Vou ler a pergunta para você.',
  acerto: 'Muito bem! Você conseguiu! Vamos continuar!',
  erro: 'Não tem problema! Aprender também é descobrir! Vamos tentar a próxima!',
  tempo: 'O nosso tempo terminou! Não tem problema, teremos novas oportunidades!',
  final: 'Parabéns a todos! Vocês participaram de uma grande aventura de aprendizagem!',
  finalTodos: 'Que aventura incrível! Todos vocês participaram, aprenderam e deram o seu melhor. O importante é continuar descobrindo coisas novas!',
  teste: 'Olá! Eu sou o Sr. Lâmpada. É assim que eu falo com vocês.',
  pausa: 'Vamos fazer uma pausa rapidinha.',
};

export const fala = (chave) => ({ chave, texto: FALAS[chave] });

export const FORMAS = ['círculo', 'triângulo', 'quadrado', 'estrela'];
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

export function falasDaVez(nome, rodada, disciplina, primeiroDaRodada) {
  const itens = [];
  if (primeiroDaRodada) itens.push(`Rodada ${rodada + 1}. ${NOME_DISCIPLINA[disciplina]}!`);
  itens.push(`Agora é a vez de ${nome}!`, fala('vamosLa'));
  return itens;
}

export function falasDaPergunta(q) {
  return [
    fala('apresentandoPergunta'),
    q.narracao,
    ...q.narracaoAlternativas.map((a, i) => `${FORMAS[i]}: ${a}.`),
  ];
}

export function falasDoFeedback(q, situacao) {
  const certa = q.narracaoAlternativas[q.correta];
  if (situacao === 'acerto') return [fala('acerto'), q.narracaoExplicacao];
  if (situacao === 'erro') return [fala('erro'), `A resposta certa é ${certa}.`, q.narracaoExplicacao];
  return [fala('tempo'), `A resposta certa era ${certa}.`, q.narracaoExplicacao];
}
