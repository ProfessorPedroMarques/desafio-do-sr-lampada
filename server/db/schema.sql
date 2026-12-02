-- Estrutura do banco PostgreSQL do Desafio do Sr. Lâmpada.
-- Uso: psql -U postgres -d sr_lampada -f server/db/schema.sql
--      psql -U postgres -d sr_lampada -f server/db/seed-questoes.sql
-- O servidor também cria estas tabelas sozinho na primeira execução.

CREATE TABLE IF NOT EXISTS questoes (
  id                  TEXT PRIMARY KEY,
  disciplina          TEXT NOT NULL CHECK (disciplina IN ('matematica', 'portugues')),
  conteudo            TEXT NOT NULL,
  nivel               SMALLINT NOT NULL CHECK (nivel BETWEEN 1 AND 3),
  pontos              SMALLINT NOT NULL,
  texto               TEXT,
  enunciado           TEXT NOT NULL,
  alternativas        JSONB NOT NULL,
  correta             SMALLINT NOT NULL CHECK (correta BETWEEN 0 AND 3),
  explicacao          TEXT NOT NULL,
  narracao            TEXT NOT NULL,
  narracao_explicacao TEXT NOT NULL,
  narracao_alternativas JSONB NOT NULL,
  conta               TEXT,
  apoio_visual        JSONB,
  ativa               BOOLEAN NOT NULL DEFAULT TRUE,
  criada_em           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Uma partida presencial (até 5 jogadores, 10 perguntas cada).
CREATE TABLE IF NOT EXISTS partidas (
  id             TEXT PRIMARY KEY,
  iniciada_em    TIMESTAMPTZ NOT NULL,
  finalizada_em  TIMESTAMPTZ NOT NULL,
  configuracao   JSONB NOT NULL
);

-- Apenas o primeiro nome ou apelido digitado na tela de participantes.
CREATE TABLE IF NOT EXISTS participantes (
  partida_id   TEXT NOT NULL REFERENCES partidas(id) ON DELETE CASCADE,
  ordem        SMALLINT NOT NULL,
  nome         TEXT NOT NULL,
  posicao      SMALLINT NOT NULL,
  pontos       INTEGER NOT NULL,
  acertos      SMALLINT NOT NULL,
  erros        SMALLINT NOT NULL,
  sem_resposta SMALLINT NOT NULL,
  pontos_mat   INTEGER NOT NULL,
  pontos_por   INTEGER NOT NULL,
  tempo_total_ms INTEGER NOT NULL,
  PRIMARY KEY (partida_id, ordem)
);

CREATE TABLE IF NOT EXISTS respostas (
  partida_id   TEXT NOT NULL REFERENCES partidas(id) ON DELETE CASCADE,
  turno        SMALLINT NOT NULL,
  ordem        SMALLINT NOT NULL,
  questao_id   TEXT NOT NULL,
  escolha      SMALLINT,
  situacao     TEXT NOT NULL CHECK (situacao IN ('acerto', 'erro', 'sem-resposta')),
  pontos_base  SMALLINT NOT NULL,
  bonus        SMALLINT NOT NULL,
  tempo_ms     INTEGER NOT NULL,
  PRIMARY KEY (partida_id, turno)
);
