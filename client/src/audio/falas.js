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

// ---------------------------------------------------------------- O que é falado
// Antes de ir para a voz, cada pergunta é separada em:
// 1. enunciado; 2. rótulo de cada alternativa (A, B, C, D); 3. texto que
// pode ser falado; 4. elementos visuais (imagens), que nunca são narrados.
// Só restos técnicos são retirados (nomes de arquivo, endereços, marcações
// de imagem); palavras de verdade, como "triângulo" numa resposta escrita,
// continuam sendo lidas.

export const ROTULOS = ['A', 'B', 'C', 'D'];

const RESTOS_TECNICOS = [
  /!\[[^\]]*\]\([^)]*\)/g, // imagem em Markdown: ![quadrado](img/q.png)
  /<[^>]+>/g, // marcação HTML: <img alt="quadrado" src="...">
  /\[(?:imagem|figura|foto|img|image)\b[^\]]*\]/gi, // [imagem: um quadrado]
  /https?:\/\/\S+/gi, // endereços
  /(?:[\w.-]+[\\/])*[\w-]+\.(?:png|jpe?g|gif|svg|webp|bmp)\b/gi, // arquivos: figuras/triangulo_01.png
  /\b(?:img|fig|imagem|figura)[-_][\w-]+\b/gi, // identificadores: img_triangulo, fig-03
];

/** Tira apenas restos técnicos de um texto, preservando o conteúdo. */
export function limparParaFala(texto) {
  let t = String(texto ?? '');
  for (const re of RESTOS_TECNICOS) t = t.replace(re, ' ');
  return t.replace(/\s+/g, ' ').replace(/\s+([.,!?:;])/g, '$1').trim();
}

const terminaComPontuacao = (t) => /[.!?]$/.test(t);

/** Texto falável de uma alternativa, ou null quando ela é só imagem. */
export function textoNarravelDaAlternativa(alternativa, narracaoPronta) {
  const escrito = typeof alternativa === 'string' ? alternativa : alternativa?.texto;
  if (!escrito) return null; // só imagem: nada a narrar além do rótulo
  return limparParaFala(narracaoPronta ?? escrito) || null;
}

/** Separa enunciado, rótulos, texto narrável e elementos visuais. */
export function prepararNarracao(q) {
  const alternativas = q.alternativas.map((alt, i) => {
    const rotulo = ROTULOS[i];
    const texto = textoNarravelDaAlternativa(alt, q.narracaoAlternativas?.[i]);
    const fala = texto ? `Alternativa ${rotulo}: ${texto}${terminaComPontuacao(texto) ? '' : '.'}` : `Alternativa ${rotulo}.`;
    return { rotulo, texto, fala };
  });
  const visuais = q.alternativas
    .map((alt, i) => (alt && typeof alt === 'object' && alt.imagem ? { rotulo: ROTULOS[i], imagem: alt.imagem } : null))
    .filter(Boolean);
  return { enunciado: limparParaFala(q.narracao ?? q.enunciado), alternativas, visuais };
}

/** 2. Enunciado completo e 3. todas as alternativas, na ordem da tela. */
export function falasDaPergunta(q) {
  const n = prepararNarracao(q);
  return [
    fala('apresentandoPergunta'),
    { texto: n.enunciado, estilo: 'didatico' },
    ...n.alternativas.map((a, i) => ({ texto: a.fala, estilo: 'didatico', alternativa: i })),
  ];
}

export function falasDoFeedback(q, situacao) {
  const explicacao = { texto: limparParaFala(q.narracaoExplicacao), estilo: 'didatico' };
  if (situacao === 'acerto') return [fala('acerto'), explicacao];
  const { rotulo, texto } = prepararNarracao(q).alternativas[q.correta];
  const certa = { texto: `A resposta certa é a alternativa ${rotulo}${texto ? `: ${texto}` : ''}${texto && terminaComPontuacao(texto) ? '' : '.'}`, estilo: 'acolhedor' };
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
