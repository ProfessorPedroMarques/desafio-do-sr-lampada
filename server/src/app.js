import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { criarAcesso, criarLimitador, passeDoPedido } from './seguranca.js';
import { chaveDe, estiloValido, limparTexto, TEXTO_MAXIMO, TIMBRES, TIMBRE_PADRAO, timbreValido } from './voz.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const PASTA_JOGO = path.join(aqui, '../../client/dist');

const ehInteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const ehTexto = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const ehData = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v));

/** Confere o resultado enviado pelo jogo antes de gravar. Devolve a mensagem de erro ou null. */
export function validarPartida(p, idsQuestoes) {
  if (!p || typeof p !== 'object') return 'Envie os dados da partida.';
  if (!ehTexto(p.id, 40) || !/^[a-z0-9]+$/i.test(p.id)) return 'Identificador da partida inválido.';
  if (!ehData(p.iniciadaEm) || !ehData(p.finalizadaEm)) return 'Datas da partida inválidas.';
  if (!p.configuracao || typeof p.configuracao !== 'object') return 'Configuração ausente.';
  const n = p.participantes?.length;
  if (!Array.isArray(p.participantes) || n < 1 || n > 5) return 'A partida deve ter de 1 a 5 participantes.';
  for (const x of p.participantes) {
    if (!ehTexto(x.nome, 20)) return 'Nome de participante inválido.';
    for (const c of ['ordem', 'posicao']) if (!ehInteiro(x[c], 0, 5)) return `Campo ${c} inválido.`;
    for (const c of ['acertos', 'erros', 'semResposta']) if (!ehInteiro(x[c], 0, 10)) return `Campo ${c} inválido.`;
    for (const c of ['pontos', 'pontosMatematica', 'pontosPortugues', 'tempoTotalMs']) if (!ehInteiro(x[c], 0, 10_000_000)) return `Campo ${c} inválido.`;
  }
  if (!Array.isArray(p.respostas) || p.respostas.length !== n * 10) return 'A partida deve ter 10 respostas por participante.';
  const turnos = new Set();
  for (const r of p.respostas) {
    if (!ehInteiro(r.turno, 0, 49) || turnos.has(r.turno)) return 'Turno de resposta inválido ou repetido.';
    turnos.add(r.turno);
    if (!ehInteiro(r.ordem, 0, n - 1)) return 'Resposta de participante inexistente.';
    if (!idsQuestoes.has(r.questaoId)) return 'Questão desconhecida.';
    if (!(r.escolha === null || ehInteiro(r.escolha, 0, 3))) return 'Escolha inválida.';
    if (!['acerto', 'erro', 'sem-resposta'].includes(r.situacao)) return 'Situação inválida.';
    if (!ehInteiro(r.pontosBase, 0, 300) || !ehInteiro(r.bonus, 0, 50) || !ehInteiro(r.tempoMs, 0, 600_000)) return 'Pontuação inválida.';
  }
  return null;
}

const SEM_VOZ = { disponivel: false };

/**
 * opcoes.publico: o jogo está na internet (atrás de um proxy, como no Render).
 * opcoes.senha: senha do professor (PROFESSOR_SENHA).
 */
export async function criarApp(armazenamento, voz = SEM_VOZ, preparacao = null, opcoes = {}) {
  const app = express();
  const publico = !!opcoes.publico;
  const acesso = criarAcesso(opcoes.senha || '');
  const permitir = criarLimitador();
  const ip = (req) => req.ip || 'desconhecido';
  const devagar = (res) => res.status(429).json({ erro: 'Muitos pedidos seguidos. Espere um pouco e tente de novo.' });
  app.disable('x-powered-by');
  if (publico) app.set('trust proxy', 1); // endereço real do visitante, vindo do proxy
  app.use(express.json({ limit: '200kb' }));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  let cache = null;
  const questoes = async () => (cache ??= await armazenamento.questoes());

  app.get('/api/saude', (req, res) => res.json({ ok: true, armazenamento: armazenamento.tipo }));

  // ---------------------------------------------------------- Professor
  app.get('/api/config', (req, res) => res.json({ exigeSenha: acesso.exigeSenha, publico }));

  app.post('/api/professor/entrar', (req, res) => {
    if (!acesso.exigeSenha) return res.json({ passe: null });
    if (!permitir(`login:${ip(req)}`, 10, 15 * 60 * 1000)) return devagar(res);
    const passe = acesso.entrar(req.body?.senha);
    if (!passe) return res.status(401).json({ erro: 'Senha incorreta.' });
    res.json({ passe });
  });

  /** Resultados têm nomes de crianças: com senha definida, só o professor vê. Na internet sem senha, ninguém vê. */
  const exigirProfessor = (req, res, next) => {
    if (acesso.exigeSenha) return acesso.valido(passeDoPedido(req)) ? next() : res.status(401).json({ erro: 'Entre com a senha do professor.' });
    if (publico) return res.status(403).json({ erro: 'Defina a senha do professor (PROFESSOR_SENHA) para ver os resultados.' });
    next();
  };

  app.get('/api/questoes', async (req, res, next) => {
    try {
      res.json({ questoes: await questoes() });
    } catch (e) {
      next(e);
    }
  });

  app.post('/api/partidas', async (req, res, next) => {
    try {
      if (publico && !permitir(`partida:${ip(req)}`, 30, 60 * 60 * 1000)) return devagar(res);
      const ids = new Set((await questoes()).map((q) => q.id));
      const erro = validarPartida(req.body, ids);
      if (erro) return res.status(400).json({ erro });
      const p = req.body;
      const limpa = {
        id: p.id,
        iniciadaEm: p.iniciadaEm,
        finalizadaEm: p.finalizadaEm,
        configuracao: { tempo: Number(p.configuracao.tempo) || 20, bonusRapidez: !!p.configuracao.bonusRapidez, nivel: String(p.configuracao.nivel).slice(0, 12) },
        participantes: p.participantes.map((x) => ({ ...x, nome: x.nome.trim() })),
        respostas: p.respostas,
      };
      const nova = await armazenamento.salvarPartida(limpa);
      res.status(nova ? 201 : 200).json({ ok: true, duplicada: !nova });
    } catch (e) {
      next(e);
    }
  });

  app.get('/api/partidas', exigirProfessor, async (req, res, next) => {
    try {
      res.json({ partidas: await armazenamento.partidas() });
    } catch (e) {
      next(e);
    }
  });

  // ---------------------------------------------------------- Voz neural offline
  app.get('/api/voz/estado', (req, res) => {
    const timbre = timbreValido(req.query.timbre) ? req.query.timbre : TIMBRE_PADRAO;
    res.json({
      disponivel: voz.disponivel,
      voz: voz.disponivel ? voz.nome : null,
      fila: voz.disponivel ? voz.fila() : 0,
      timbres: Object.fromEntries(Object.entries(TIMBRES).map(([k, v]) => [k, v.nome])),
      timbrePadrao: TIMBRE_PADRAO,
      preparacao: preparacao?.estado(timbre) ?? null,
    });
  });

  /**
   * Pede a voz de uma sequência de falas. Com prioridade "agora", espera até
   * esperarMs pelas que faltam; com "depois", só prepara e responde na hora.
   */
  app.post('/api/voz/lote', async (req, res, next) => {
    try {
      if (!voz.disponivel) return res.status(503).json({ erro: 'A voz offline não está instalada.' });
      const { itens, prioridade, esperarMs } = req.body || {};
      const timbre = timbreValido(req.body?.timbre) ? req.body.timbre : TIMBRE_PADRAO;
      if (!Array.isArray(itens) || itens.length < 1 || itens.length > 60) return res.status(400).json({ erro: 'Envie de 1 a 60 falas.' });
      for (const i of itens) {
        if (!i || typeof i.texto !== 'string' || !limparTexto(i.texto) || i.texto.length > TEXTO_MAXIMO || !estiloValido(i.estilo)) {
          return res.status(400).json({ erro: 'Fala inválida.' });
        }
      }
      // Na internet: limita pedidos e falas novas (nomes) por visitante, para
      // ninguém usar o servidor como gerador de voz à vontade.
      if (publico) {
        if (!permitir(`voz:${ip(req)}`, 400, 10 * 60 * 1000)) return devagar(res);
        const novas = itens.filter((i) => !voz.pronto(i.texto, i.estilo, timbre) && !preparacao?.ehFixa(i.texto, i.estilo)).length;
        if (novas && !permitir(`voz-nova:${ip(req)}`, 60, 60 * 60 * 1000, novas)) return devagar(res);
      }
      const urls = itens.map((i) => `/api/voz/audio/${chaveDe(i.texto, i.estilo, timbre)}.wav`);
      const promessas = itens.map((i) => voz.gerar(i.texto, i.estilo, prioridade === 'agora' ? 'agora' : 'depois', timbre));
      promessas.forEach((p) => p.catch(() => {}));
      const espera = Math.min(Math.max(Number(esperarMs) || 0, 0), 20000);
      const estados = () => itens.map((i) => voz.pronto(i.texto, i.estilo, timbre));
      if (espera > 0 && !estados().every(Boolean)) {
        await Promise.race([Promise.allSettled(promessas), new Promise((r) => setTimeout(r, espera))]);
      }
      const prontos = estados();
      res.json({ pronto: prontos.every(Boolean), prontos, urls });
    } catch (e) {
      next(e);
    }
  });

  app.get('/api/voz/audio/:arquivo', (req, res) => {
    const m = /^([a-f0-9]{40})\.wav$/.exec(req.params.arquivo);
    const arquivo = m && voz.disponivel ? (voz.localizar?.(m[1]) ?? voz.arquivo(m[1])) : null;
    if (!arquivo || !existsSync(arquivo)) return res.status(404).json({ erro: 'Áudio não encontrado.' });
    res.set('Cache-Control', 'public, max-age=31536000, immutable').sendFile(arquivo);
  });

  app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

  // Jogo já compilado (npm run build)
  if (existsSync(PASTA_JOGO)) {
    // Arquivos com hash no nome podem ficar em cache; a página e o áudio, não
    // (assim uma atualização do jogo aparece logo ao recarregar).
    app.use(
      express.static(PASTA_JOGO, {
        index: 'index.html',
        setHeaders: (res, arquivo) => res.set('Cache-Control', arquivo.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache'),
      })
    );
    app.get(/^\/(?!api\/).*/, (req, res) => res.set('Cache-Control', 'no-cache').sendFile(path.join(PASTA_JOGO, 'index.html')));
  } else {
    app.get('/', (req, res) => res.type('text').send('O jogo ainda não foi compilado. Rode "npm run build" e reinicie o servidor.'));
  }

  // Erros: mensagem simples, sem expor detalhes internos.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'Dados em formato inválido.' });
    console.error(err);
    res.status(500).json({ erro: 'Erro no servidor do jogo.' });
  });

  return app;
}
