import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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

export async function criarApp(armazenamento) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '200kb' }));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    next();
  });

  let cache = null;
  const questoes = async () => (cache ??= await armazenamento.questoes());

  app.get('/api/saude', (req, res) => res.json({ ok: true, armazenamento: armazenamento.tipo }));

  app.get('/api/questoes', async (req, res, next) => {
    try {
      res.json({ questoes: await questoes() });
    } catch (e) {
      next(e);
    }
  });

  app.post('/api/partidas', async (req, res, next) => {
    try {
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

  app.get('/api/partidas', async (req, res, next) => {
    try {
      res.json({ partidas: await armazenamento.partidas() });
    } catch (e) {
      next(e);
    }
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
