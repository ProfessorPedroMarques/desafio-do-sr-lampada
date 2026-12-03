// Gera com antecedência a voz de todas as falas fixas e das questões,
// para o Sr. Lâmpada responder na hora durante a partida.
// Uso: npm run voz:preparar  (pode levar de 20 a 60 minutos na primeira vez;
// pode ser interrompido e retomado: o que já foi gerado fica guardado).
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarVoz, chaveDe, TIMBRES, TIMBRE_PADRAO } from '../server/src/voz.js';
import { falasFixas } from '../client/src/audio/falas.js';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const banco = JSON.parse(readFileSync(path.join(raiz, 'server', 'data', 'questoes.json'), 'utf8'));
const voz = criarVoz({ prioridadeBaixa: false });

if (!voz.disponivel) {
  console.error('A voz offline não está instalada. Rode antes: npm run voz:instalar');
  process.exit(1);
}

const itens = falasFixas(banco);
// Timbre: npm run voz:preparar -- --timbre=natural (padrão: voz de desenho).
const argTimbre = process.argv.find((a) => a.startsWith('--timbre='))?.split('=')[1];
const timbre = TIMBRES[argTimbre] ? argTimbre : TIMBRE_PADRAO;
console.log(`Timbre: ${TIMBRES[timbre].nome}.`);

// Remove áudios antigos (de textos ou ritmos que mudaram). Falas com nomes de
// alunos também saem: são geradas de novo quando forem usadas.
const pasta = path.dirname(voz.arquivo('x'));
// Mantém as falas de todos os timbres; só sai o que não serve mais.
const manter = new Set(Object.keys(TIMBRES).flatMap((t) => itens.map((i) => `${chaveDe(i.texto, i.estilo, t)}.wav`)));
let removidos = 0;
for (const f of readdirSync(pasta)) {
  if (!f.endsWith('.wav') || manter.has(f)) continue;
  try {
    rmSync(path.join(pasta, f));
    removidos++;
  } catch {
    /* arquivo em uso: fica para a próxima vez */
  }
}
if (removidos) console.log(`${removidos} áudios antigos removidos.`);
const faltam = itens.filter((i) => !voz.pronto(i.texto, i.estilo, timbre));
console.log(`${itens.length} falas no total; ${itens.length - faltam.length} já prontas; gerando ${faltam.length}.`);

const inicio = Date.now();
let feitas = 0;
let erros = 0;
await Promise.all(
  faltam.map((i) =>
    voz
      .gerar(i.texto, i.estilo, 'depois', timbre)
      .catch((e) => {
        erros++;
        console.error(`Falha em "${i.texto.slice(0, 50)}": ${e.message}`);
      })
      .finally(() => {
        feitas++;
        if (feitas % 25 === 0 || feitas === faltam.length) {
          const min = ((Date.now() - inicio) / 60000).toFixed(1);
          console.log(`${feitas}/${faltam.length} (${min} min)`);
        }
      })
  )
);
voz.encerrar();
console.log(erros ? `Concluído com ${erros} falhas (rode de novo para tentar outra vez).` : 'Todas as falas estão prontas.');
