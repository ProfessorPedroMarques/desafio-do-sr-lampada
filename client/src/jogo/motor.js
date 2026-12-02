// Motor da partida presencial. Funções puras: recebem o estado e devolvem um
// novo estado (ou o mesmo objeto, quando a ação não é permitida naquele
// momento). Sem DOM, sem relógio interno: o horário chega como parâmetro, o
// que torna o comportamento previsível e testável.

export const MAX_JOGADORES = 5;
export const PERGUNTAS_POR_JOGADOR = 10;
export const TEMPO_PADRAO = 20; // segundos
export const BONUS_MAXIMO = 50;
export const PONTOS_POR_NIVEL = { 1: 100, 2: 200, 3: 300 };
export const NOME_MAXIMO = 20;

export const CONTEUDOS = {
  matematica: ['adicao', 'subtracao', 'multiplicacao', 'divisao'],
  portugues: ['conjugacao', 'tonica', 'interpretacao'],
};

// Rodadas em pares (Matemática, Português) sobem de nível juntas, para que as
// duas disciplinas tenham o mesmo peso: 2 fáceis, 2 intermediárias, 1 difícil.
export const PLANO_PROGRESSIVO = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3];

export const CONFIG_PADRAO = Object.freeze({ tempo: TEMPO_PADRAO, bonusRapidez: true, nivel: 'progressivo' });

export const disciplinaDaRodada = (rodada) => (rodada % 2 === 0 ? 'matematica' : 'portugues');
export const nivelDaRodada = (rodada, nivel) => (nivel === 'progressivo' ? PLANO_PROGRESSIVO[rodada] : Number(nivel));

// Gerador pseudoaleatório com semente (mulberry32).
export function criarRng(semente = Date.now()) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function embaralhar(lista, rng) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// ------------------------------------------------------------ Participantes

export const normalizarNome = (nome) =>
  String(nome ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

export const limparNome = (nome) => String(nome ?? '').trim().replace(/\s+/g, ' ').slice(0, NOME_MAXIMO);

/**
 * Confere a lista de jogadores antes do início.
 * erros: nomes vazios ou quantidade inválida (bloqueiam o início).
 * duplicados: pares de posições com o mesmo nome (pedem confirmação).
 */
export function validarJogadores(jogadores) {
  const erros = [];
  if (!Array.isArray(jogadores) || jogadores.length < 1) erros.push({ indice: null, motivo: 'Cadastre pelo menos um jogador.' });
  else if (jogadores.length > MAX_JOGADORES) erros.push({ indice: null, motivo: `São no máximo ${MAX_JOGADORES} jogadores.` });
  const duplicados = [];
  const vistos = new Map();
  (jogadores || []).forEach((j, i) => {
    const n = normalizarNome(j.nome);
    if (!n) {
      erros.push({ indice: i, motivo: 'Escreva o nome do jogador.' });
      return;
    }
    if (vistos.has(n)) duplicados.push([vistos.get(n), i]);
    else vistos.set(n, i);
  });
  return { ok: erros.length === 0, erros, duplicados };
}

// ------------------------------------------------------------ Plano da partida

function escolherQuestao(banco, { disciplina, nivel, conteudo }, usados, rng) {
  const livres = banco.filter((q) => q.disciplina === disciplina && !usados.has(q.id));
  let candidatas = livres.filter((q) => q.nivel === nivel && q.conteudo === conteudo);
  if (!candidatas.length) {
    // Mesmo nível, o conteúdo com mais questões ainda livres.
    const doNivel = livres.filter((q) => q.nivel === nivel);
    if (doNivel.length) {
      const porConteudo = {};
      doNivel.forEach((q) => (porConteudo[q.conteudo] = (porConteudo[q.conteudo] || 0) + 1));
      const maior = Object.entries(porConteudo).sort((a, b) => b[1] - a[1])[0][0];
      candidatas = doNivel.filter((q) => q.conteudo === maior);
    }
  }
  if (!candidatas.length && livres.length) {
    // Último recurso: o nível mais próximo da mesma disciplina.
    const menorDist = Math.min(...livres.map((q) => Math.abs(q.nivel - nivel)));
    candidatas = livres.filter((q) => Math.abs(q.nivel - nivel) === menorDist);
  }
  if (!candidatas.length) throw new Error(`Não há questões de ${disciplina} suficientes no banco para esta partida.`);
  return candidatas[Math.floor(rng() * candidatas.length)];
}

/**
 * Ordem dos turnos: rodada por rodada; dentro de cada rodada, jogador 1, 2, 3...
 * Rodadas pares (1ª, 3ª, ...) são de Matemática e ímpares de Português.
 * Na mesma rodada, todos recebem questões diferentes, mas da mesma disciplina,
 * do mesmo nível e, sempre que possível, do mesmo conteúdo.
 */
export function montarPlano(nJogadores, banco, config, rng) {
  const usados = new Set();
  const ordem = {
    matematica: embaralhar(CONTEUDOS.matematica, rng),
    portugues: embaralhar(CONTEUDOS.portugues, rng),
  };
  const plano = [];
  for (let rodada = 0; rodada < PERGUNTAS_POR_JOGADOR; rodada++) {
    const disciplina = disciplinaDaRodada(rodada);
    const nivel = nivelDaRodada(rodada, config.nivel);
    const lista = ordem[disciplina];
    const conteudo = lista[Math.floor(rodada / 2) % lista.length];
    for (let jogador = 0; jogador < nJogadores; jogador++) {
      const q = escolherQuestao(banco, { disciplina, nivel, conteudo }, usados, rng);
      usados.add(q.id);
      plano.push({ turno: plano.length, rodada, jogador, disciplina, nivel: q.nivel, conteudo: q.conteudo, questaoId: q.id });
    }
  }
  return plano;
}

// ------------------------------------------------------------ Estado

export function normalizarConfig(config = {}) {
  const nivel = ['progressivo', '1', '2', '3', 1, 2, 3].includes(config.nivel) ? String(config.nivel) : CONFIG_PADRAO.nivel;
  const tempo = Number.isFinite(Number(config.tempo)) && Number(config.tempo) >= 5 ? Math.round(Number(config.tempo)) : TEMPO_PADRAO;
  return { tempo, bonusRapidez: config.bonusRapidez !== false, nivel };
}

export function criarPartida({ jogadores, banco, config, agora = Date.now(), semente = agora }) {
  const v = validarJogadores(jogadores);
  if (!v.ok) throw new Error(v.erros[0].motivo);
  const cfg = normalizarConfig(config);
  const rng = criarRng(semente);
  const plano = montarPlano(jogadores.length, banco, cfg, rng);
  const questoes = {};
  plano.forEach((t) => (questoes[t.questaoId] = banco.find((q) => q.id === t.questaoId)));
  return {
    versao: 1,
    id: `p${agora.toString(36)}${Math.floor(rng() * 1e6).toString(36)}`,
    iniciadaEm: agora,
    finalizadaEm: null,
    config: cfg,
    jogadores: jogadores.map((j, i) => ({ id: `j${i + 1}`, ordem: i, nome: limparNome(j.nome), avatar: j.avatar ?? i })),
    plano,
    questoes,
    turno: 0,
    fase: 'apresentacao',
    prazo: null,
    restantePausado: null,
    pausada: false,
    respostas: [],
  };
}

const total = (estado) => estado.plano.length;
const tempoMs = (estado) => estado.config.tempo * 1000;

export const turnoAtual = (estado) => estado.plano[estado.turno] || null;
export const jogadorAtual = (estado) => {
  const t = turnoAtual(estado);
  return t ? estado.jogadores[t.jogador] : null;
};
export const questaoAtual = (estado) => {
  const t = turnoAtual(estado);
  return t ? estado.questoes[t.questaoId] : null;
};
export const ultimaResposta = (estado) => estado.respostas[estado.respostas.length - 1] || null;

export function restanteMs(estado, agora) {
  if (estado.fase !== 'respondendo') return tempoMs(estado);
  if (estado.pausada) return estado.restantePausado ?? 0;
  return Math.max(0, estado.prazo - agora);
}

// ------------------------------------------------------------ Transições

export function iniciarTurno(estado) {
  if (estado.pausada || estado.fase !== 'apresentacao') return estado;
  return { ...estado, fase: 'suaVez' };
}

export function mostrarPergunta(estado) {
  if (estado.pausada || estado.fase !== 'suaVez') return estado;
  return { ...estado, fase: 'lendo' };
}

/** O cronômetro só começa depois que a pergunta e as alternativas foram apresentadas. */
export function iniciarCronometro(estado, agora) {
  if (estado.pausada || estado.fase !== 'lendo') return estado;
  return { ...estado, fase: 'respondendo', prazo: agora + tempoMs(estado) };
}

export function calcularBonus(restante, tempoTotalMs, ativo) {
  if (!ativo) return 0;
  const fracao = Math.min(1, Math.max(0, restante / tempoTotalMs));
  return Math.round(fracao * BONUS_MAXIMO);
}

function registrar(estado, escolha, agora) {
  const t = turnoAtual(estado);
  const q = estado.questoes[t.questaoId];
  const restante = escolha === null ? 0 : Math.max(0, estado.prazo - agora);
  const acertou = escolha !== null && escolha === q.correta;
  const pontosBase = acertou ? PONTOS_POR_NIVEL[q.nivel] : 0;
  const bonus = acertou ? calcularBonus(restante, tempoMs(estado), estado.config.bonusRapidez) : 0;
  const resposta = {
    turno: estado.turno,
    rodada: t.rodada,
    jogadorId: estado.jogadores[t.jogador].id,
    questaoId: q.id,
    disciplina: q.disciplina,
    conteudo: q.conteudo,
    nivel: q.nivel,
    escolha,
    situacao: escolha === null ? 'sem-resposta' : acertou ? 'acerto' : 'erro',
    pontosBase,
    bonus,
    total: pontosBase + bonus,
    tempoMs: tempoMs(estado) - restante,
    restanteMs: restante,
  };
  return { ...estado, fase: 'feedback', prazo: null, respostas: [...estado.respostas, resposta] };
}

const jaRespondido = (estado) => estado.respostas.some((r) => r.turno === estado.turno);

/** Registra a escolha (0 a 3). Ignora cliques repetidos, fora de hora ou após o prazo. */
export function responder(estado, escolha, agora) {
  if (estado.pausada || estado.fase !== 'respondendo' || jaRespondido(estado)) return estado;
  if (!Number.isInteger(escolha) || escolha < 0 || escolha > 3) return estado;
  if (agora >= estado.prazo) return encerrarTempo(estado, agora);
  return registrar(estado, escolha, agora);
}

/** Encerra a pergunta sem resposta quando o prazo acabou. */
export function encerrarTempo(estado, agora) {
  if (estado.pausada || estado.fase !== 'respondendo' || jaRespondido(estado)) return estado;
  if (agora < estado.prazo) return estado;
  return registrar(estado, null, agora);
}

export function avancar(estado, agora) {
  if (estado.pausada || estado.fase !== 'feedback') return estado;
  const proximo = estado.turno + 1;
  if (proximo >= total(estado)) return { ...estado, turno: proximo, fase: 'resultados', finalizadaEm: agora };
  return { ...estado, turno: proximo, fase: 'suaVez' };
}

export function verPodio(estado) {
  if (estado.fase !== 'resultados') return estado;
  return { ...estado, fase: 'podio' };
}

export function pausar(estado, agora) {
  if (estado.pausada || ['resultados', 'podio'].includes(estado.fase)) return estado;
  if (estado.fase === 'respondendo') {
    return { ...estado, pausada: true, restantePausado: Math.max(0, estado.prazo - agora), prazo: null };
  }
  return { ...estado, pausada: true };
}

export function retomar(estado, agora) {
  if (!estado.pausada) return estado;
  if (estado.fase === 'respondendo') {
    return { ...estado, pausada: false, prazo: agora + (estado.restantePausado ?? 0), restantePausado: null };
  }
  return { ...estado, pausada: false };
}

/**
 * Ao recarregar a página: o prazo continua sendo o mesmo horário absoluto,
 * então recarregar não dá tempo extra. Se o prazo passou, a pergunta é
 * encerrada como não respondida.
 */
export function restaurar(estado, agora) {
  if (!estado || estado.versao !== 1) return null;
  if (estado.fase === 'respondendo' && !estado.pausada && agora >= estado.prazo) return encerrarTempo(estado, agora);
  return estado;
}

// ------------------------------------------------------------ Resultados

export function resumoJogador(estado, jogadorId) {
  const rs = estado.respostas.filter((r) => r.jogadorId === jogadorId);
  const soma = (lista, campo) => lista.reduce((s, r) => s + r[campo], 0);
  const acertos = rs.filter((r) => r.situacao === 'acerto').length;
  return {
    respondidas: rs.length,
    acertos,
    erros: rs.filter((r) => r.situacao === 'erro').length,
    semResposta: rs.filter((r) => r.situacao === 'sem-resposta').length,
    pontos: soma(rs, 'total'),
    bonus: soma(rs, 'bonus'),
    pontosMatematica: soma(rs.filter((r) => r.disciplina === 'matematica'), 'total'),
    pontosPortugues: soma(rs.filter((r) => r.disciplina === 'portugues'), 'total'),
    tempoTotalMs: soma(rs, 'tempoMs'),
    aproveitamento: Math.round((acertos / PERGUNTAS_POR_JOGADOR) * 100),
  };
}

/**
 * Classificação: pontos; empate -> mais acertos; novo empate -> menor tempo
 * total de resposta. A velocidade nunca é o único critério. Quem continuar
 * empatado nos três divide a posição.
 */
export function ranking(estado, { desempatePorTempo = true } = {}) {
  const lista = estado.jogadores.map((j) => ({ jogador: j, ...resumoJogador(estado, j.id) }));
  // Durante a partida (placar ao vivo) os jogadores ainda responderam
  // quantidades diferentes; o tempo só desempata no ranking final.
  const comparar = (a, b) => b.pontos - a.pontos || b.acertos - a.acertos || (desempatePorTempo ? a.tempoTotalMs - b.tempoTotalMs : 0);
  lista.sort((a, b) => comparar(a, b) || a.jogador.ordem - b.jogador.ordem);
  lista.forEach((item, i) => {
    item.posicao = i > 0 && comparar(lista[i - 1], item) === 0 ? lista[i - 1].posicao : i + 1;
  });
  return lista;
}

/** Dados enviados ao servidor ao fim da partida. */
export function relatorioFinal(estado) {
  return {
    id: estado.id,
    iniciadaEm: new Date(estado.iniciadaEm).toISOString(),
    finalizadaEm: new Date(estado.finalizadaEm ?? Date.now()).toISOString(),
    configuracao: estado.config,
    participantes: ranking(estado).map((r) => ({
      ordem: r.jogador.ordem,
      nome: r.jogador.nome,
      posicao: r.posicao,
      pontos: r.pontos,
      acertos: r.acertos,
      erros: r.erros,
      semResposta: r.semResposta,
      pontosMatematica: r.pontosMatematica,
      pontosPortugues: r.pontosPortugues,
      tempoTotalMs: r.tempoTotalMs,
    })),
    respostas: estado.respostas.map((r) => ({
      turno: r.turno,
      ordem: estado.jogadores.find((j) => j.id === r.jogadorId).ordem,
      questaoId: r.questaoId,
      escolha: r.escolha,
      situacao: r.situacao,
      pontosBase: r.pontosBase,
      bonus: r.bonus,
      tempoMs: r.tempoMs,
    })),
  };
}
