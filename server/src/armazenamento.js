// Onde as perguntas e os resultados ficam guardados.
// - Com DATABASE_URL no .env: PostgreSQL (tabelas criadas automaticamente).
// - Sem DATABASE_URL: arquivos JSON na pasta server/data (funciona sem instalar nada).
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const PASTA_DB = path.join(aqui, '../db');

function deLinha(l) {
  return {
    id: l.id, disciplina: l.disciplina, conteudo: l.conteudo, nivel: l.nivel, pontos: l.pontos,
    texto: l.texto, enunciado: l.enunciado, alternativas: l.alternativas, correta: l.correta,
    explicacao: l.explicacao, narracao: l.narracao, narracaoExplicacao: l.narracao_explicacao,
    narracaoAlternativas: l.narracao_alternativas, conta: l.conta, apoioVisual: l.apoio_visual,
  };
}

async function criarPostgres(url) {
  const { default: pg } = await import('pg');
  // Bancos na nuvem (como o do Render pelo endereço externo) exigem conexão segura.
  const ssl = /sslmode=require|render.com/.test(url) ? { rejectUnauthorized: false } : undefined;
  const pool = new pg.Pool({ connectionString: url, ssl });
  await pool.query(await readFile(path.join(PASTA_DB, 'schema.sql'), 'utf8'));
  const { rows } = await pool.query('SELECT count(*)::int AS n FROM questoes');
  if (rows[0].n === 0) await pool.query(await readFile(path.join(PASTA_DB, 'seed-questoes.sql'), 'utf8'));

  return {
    tipo: 'PostgreSQL',
    async questoes() {
      const r = await pool.query('SELECT * FROM questoes WHERE ativa ORDER BY id');
      return r.rows.map(deLinha);
    },
    async salvarPartida(p) {
      const cliente = await pool.connect();
      try {
        await cliente.query('BEGIN');
        const ins = await cliente.query(
          'INSERT INTO partidas (id, iniciada_em, finalizada_em, configuracao) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING',
          [p.id, p.iniciadaEm, p.finalizadaEm, p.configuracao]
        );
        if (ins.rowCount === 0) {
          await cliente.query('ROLLBACK');
          return false; // já salva antes: não duplica
        }
        for (const x of p.participantes) {
          await cliente.query(
            'INSERT INTO participantes (partida_id, ordem, nome, posicao, pontos, acertos, erros, sem_resposta, pontos_mat, pontos_por, tempo_total_ms) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',
            [p.id, x.ordem, x.nome, x.posicao, x.pontos, x.acertos, x.erros, x.semResposta, x.pontosMatematica, x.pontosPortugues, x.tempoTotalMs]
          );
        }
        for (const r of p.respostas) {
          await cliente.query(
            'INSERT INTO respostas (partida_id, turno, ordem, questao_id, escolha, situacao, pontos_base, bonus, tempo_ms) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
            [p.id, r.turno, r.ordem, r.questaoId, r.escolha, r.situacao, r.pontosBase, r.bonus, r.tempoMs]
          );
        }
        await cliente.query('COMMIT');
        return true;
      } catch (e) {
        await cliente.query('ROLLBACK');
        throw e;
      } finally {
        cliente.release();
      }
    },
    async partidas() {
      const r = await pool.query(
        `SELECT p.id, p.finalizada_em, json_agg(json_build_object('nome', x.nome, 'posicao', x.posicao, 'pontos', x.pontos, 'acertos', x.acertos) ORDER BY x.posicao) AS participantes
         FROM partidas p JOIN participantes x ON x.partida_id = p.id GROUP BY p.id ORDER BY p.finalizada_em DESC LIMIT 30`
      );
      return r.rows.map((l) => ({ id: l.id, finalizadaEm: l.finalizada_em, participantes: l.participantes }));
    },
    fechar: () => pool.end(),
  };
}

async function criarArquivos(pastaDados) {
  await mkdir(pastaDados, { recursive: true });
  const arqPartidas = path.join(pastaDados, 'partidas.json');
  const lerPartidas = async () => {
    try {
      return JSON.parse(await readFile(arqPartidas, 'utf8'));
    } catch {
      return [];
    }
  };
  let fila = Promise.resolve(); // grava uma partida por vez
  return {
    tipo: 'arquivos JSON',
    async questoes() {
      return JSON.parse(await readFile(path.join(aqui, '../data/questoes.json'), 'utf8'));
    },
    salvarPartida(p) {
      const tarefa = fila.then(async () => {
        const todas = await lerPartidas();
        if (todas.some((x) => x.id === p.id)) return false;
        todas.push(p);
        const tmp = arqPartidas + '.tmp';
        await writeFile(tmp, JSON.stringify(todas, null, 1));
        await rename(tmp, arqPartidas); // troca atômica: não corrompe o arquivo
        return true;
      });
      fila = tarefa.catch(() => {});
      return tarefa;
    },
    async partidas() {
      const todas = await lerPartidas();
      return todas
        .slice(-30)
        .reverse()
        .map((p) => ({ id: p.id, finalizadaEm: p.finalizadaEm, participantes: p.participantes.map(({ nome, posicao, pontos, acertos }) => ({ nome, posicao, pontos, acertos })) }));
    },
    fechar: async () => {},
  };
}

export async function criarArmazenamento({ databaseUrl, pastaDados = path.join(aqui, '../data') } = {}) {
  if (databaseUrl) return criarPostgres(databaseUrl);
  return criarArquivos(pastaDados);
}
