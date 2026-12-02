// Gera server/data/questoes.json e server/db/seed-questoes.sql a partir de
// fonte-questoes.js. Uso: npm run questoes
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { matematica, portugues, comImagens } from './fonte-questoes.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const PONTOS_POR_NIVEL = { 1: 100, 2: 200, 3: 300 };
const SIGLA = {
  adicao: 'ADI', subtracao: 'SUB', multiplicacao: 'MUL', divisao: 'DIV',
  conjugacao: 'VER', tonica: 'TON', interpretacao: 'INT',
};

// Calcula expressões simples com + − × ÷ respeitando a precedência.
export function calcular(conta) {
  const tokens = conta.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').split(/\s+/);
  const nums = [Number(tokens[0])];
  const ops = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const n = Number(tokens[i + 1]);
    if (op === '*') nums.push(nums.pop() * n);
    else if (op === '/') nums.push(nums.pop() / n);
    else { ops.push(op); nums.push(n); }
  }
  let r = nums[0];
  ops.forEach((op, i) => (r = op === '+' ? r + nums[i + 1] : r - nums[i + 1]));
  return r;
}

// Texto pensado para a voz: símbolos viram palavras e sílabas em maiúsculas
// viram palavras normais, para a síntese não soletrar.
export function paraFala(texto) {
  return texto
    .replace(/\b([A-ZÁÉÍÓÚÂÊÔÃÕÇ]{1,4}(?:-[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{1,4})+)\b/g, (m) => m.replace(/-/g, '').toLowerCase())
    .replace(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}\b/g, (m) => m.toLowerCase())
    .replace(/\s\+\s/g, ' mais ')
    .replace(/\s−\s/g, ' menos ')
    .replace(/\s×\s/g, ' vezes ')
    .replace(/\s÷\s/g, ' dividido por ')
    .replace(/\s=\s/g, ' é igual a ')
    .replace(/___/g, 'espaço em branco')
    .replace(/"/g, '');
}

function explicacaoPadrao(conta, r) {
  const [a, op, b] = conta.split(' ');
  switch (op) {
    case '+': return `${a} + ${b} = ${r}. Juntamos as duas quantidades e contamos tudo.`;
    case '−': return `${a} − ${b} = ${r}. Tiramos ${b} de ${a} e contamos o que sobrou.`;
    case '×': return `${a} × ${b} = ${r}. São ${a} grupos com ${b} em cada um. Somando todos, dá ${r}.`;
    case '÷': return `${a} ÷ ${b} = ${r}. Repartindo ${a} em ${b} partes iguais, cada parte fica com ${r}.`;
    default: throw new Error('Operação desconhecida em ' + conta);
  }
}

function distratores(conta, r) {
  const [a, op, b] = conta.split(' ').map((t) => (/\d/.test(t) ? Number(t) : t));
  const extra = { '+': Math.abs(a - b), '−': a + b, '×': a + b, '÷': a - b }[op];
  const candidatos = [r + 1, r - 1, extra, r + 2, r - 2, r + 10, r - 10, r + 3];
  const vistos = new Set([r]);
  const lista = [];
  for (const c of candidatos) {
    if (Number.isInteger(c) && c >= 0 && !vistos.has(c)) { vistos.add(c); lista.push(c); }
    if (lista.length === 3) break;
  }
  return lista.map(String);
}

// Distribui a posição da resposta certa de forma equilibrada e variada.
function posicionar(certa, erradas, posicao) {
  const alts = [...erradas];
  alts.splice(posicao, 0, certa);
  return alts;
}

function deslocamento(chave) {
  let h = 0;
  for (const c of chave) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return h % 4;
}

export function gerar() {
  const questoes = [];

  for (const [conteudo, niveis] of Object.entries(matematica)) {
    for (const [nivel, itens] of Object.entries(niveis)) {
      const desl = deslocamento(conteudo + nivel);
      itens.forEach((q, i) => {
        const r = calcular(q.conta);
        if (!Number.isInteger(r) || r < 0) throw new Error(`Resultado inválido em "${q.texto}"`);
        const pos = (i + desl) % 4;
        const [a, op, b] = q.conta.split(' ');
        const explicacao = q.explicacao || explicacaoPadrao(q.conta, r);
        const alternativas = posicionar(String(r), distratores(q.conta, r), pos);
        questoes.push({
          id: `MAT-${SIGLA[conteudo]}-${nivel}-${String(i + 1).padStart(2, '0')}`,
          disciplina: 'matematica',
          conteudo,
          nivel: Number(nivel),
          pontos: PONTOS_POR_NIVEL[nivel],
          texto: null,
          enunciado: q.texto,
          alternativas,
          correta: pos,
          explicacao,
          narracao: paraFala(q.texto),
          narracaoExplicacao: paraFala(explicacao),
          narracaoAlternativas: alternativas,
          conta: q.conta,
          apoioVisual: q.objeto ? { objeto: q.objeto, operacao: op, a: Number(a), b: Number(b) } : null,
        });
      });
    }
  }

  for (const [conteudo, niveis] of Object.entries(portugues)) {
    for (const [nivel, itens] of Object.entries(niveis)) {
      const desl = deslocamento(conteudo + nivel);
      itens.forEach(([enunciado, certa, erradas, explicacao, texto], i) => {
        const pos = (i + desl) % 4;
        const alternativas = posicionar(certa, erradas, pos);
        const narracao = texto
          ? `Escute o texto. ${paraFala(texto)} Agora, a pergunta: ${paraFala(enunciado)}`
          : paraFala(enunciado);
        questoes.push({
          id: `POR-${SIGLA[conteudo]}-${nivel}-${String(i + 1).padStart(2, '0')}`,
          disciplina: 'portugues',
          conteudo,
          nivel: Number(nivel),
          pontos: PONTOS_POR_NIVEL[nivel],
          texto: texto || null,
          enunciado,
          alternativas,
          correta: pos,
          explicacao,
          narracao,
          narracaoExplicacao: paraFala(explicacao),
          narracaoAlternativas: alternativas.map(paraFala),
          conta: null,
          apoioVisual: null,
        });
      });
    }
  }

  // Questões com imagens nas alternativas (só imagem, ou texto e imagem)
  comImagens.forEach((q, i) => {
    questoes.push({
      id: `MAT-${SIGLA[q.conteudo]}-${q.nivel}-I${String(i + 1).padStart(2, '0')}`,
      disciplina: 'matematica',
      conteudo: q.conteudo,
      nivel: q.nivel,
      pontos: PONTOS_POR_NIVEL[q.nivel],
      texto: null,
      enunciado: q.texto,
      alternativas: q.alternativas,
      correta: q.correta,
      explicacao: q.explicacao,
      narracao: paraFala(q.texto),
      narracaoExplicacao: paraFala(q.explicacao),
      // Alternativa só com imagem não tem texto para narrar (null).
      narracaoAlternativas: q.alternativas.map((a) => (a.texto ? paraFala(a.texto) : null)),
      conta: null,
      apoioVisual: null,
    });
  });

  // Conferências básicas
  const ids = new Set();
  for (const q of questoes) {
    if (ids.has(q.id)) throw new Error('ID repetido: ' + q.id);
    ids.add(q.id);
    if (q.alternativas.length !== 4) throw new Error('Questão sem 4 alternativas: ' + q.id);
    if (new Set(q.alternativas.map((a) => JSON.stringify(a).toLowerCase())).size !== 4) throw new Error('Alternativas repetidas: ' + q.id);
    if (!Number.isInteger(q.correta) || q.correta < 0 || q.correta > 3) throw new Error('Resposta inválida: ' + q.id);
  }
  return questoes;
}

const sql = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);

function gerarSQL(questoes) {
  const linhas = questoes.map((q) =>
    `(${[q.id, q.disciplina, q.conteudo].map(sql).join(', ')}, ${q.nivel}, ${q.pontos}, ${sql(q.texto)}, ${sql(q.enunciado)}, ${sql(JSON.stringify(q.alternativas))}::jsonb, ${q.correta}, ${sql(q.explicacao)}, ${sql(q.narracao)}, ${sql(q.narracaoExplicacao)}, ${sql(JSON.stringify(q.narracaoAlternativas))}::jsonb, ${sql(q.conta)}, ${q.apoioVisual ? sql(JSON.stringify(q.apoioVisual)) + '::jsonb' : 'NULL'})`
  );
  return `-- Gerado por server/db/gerar-questoes.js. Não edite à mão: edite fonte-questoes.js.
INSERT INTO questoes (id, disciplina, conteudo, nivel, pontos, texto, enunciado, alternativas, correta, explicacao, narracao, narracao_explicacao, narracao_alternativas, conta, apoio_visual)
VALUES
${linhas.join(',\n')}
ON CONFLICT (id) DO NOTHING;
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const questoes = gerar();
  writeFileSync(path.join(aqui, '../data/questoes.json'), JSON.stringify(questoes, null, 2) + '\n');
  writeFileSync(path.join(aqui, 'seed-questoes.sql'), gerarSQL(questoes));
  const contagem = {};
  questoes.forEach((q) => {
    const k = `${q.disciplina}/${q.nivel}`;
    contagem[k] = (contagem[k] || 0) + 1;
  });
  console.log(`${questoes.length} questões geradas.`, contagem);
}
