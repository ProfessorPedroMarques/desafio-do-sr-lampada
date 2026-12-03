// Copia as falas prontas (voz de desenho) do cache para server/vozes/, a
// pasta que vai junto com o projeto no Git. Assim o jogo instalado em outro
// lugar (por exemplo, na internet) já nasce com a voz pronta.
// Uso: npm run voz:preparar  e depois  npm run voz:empacotar
import { readFileSync, readdirSync, copyFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chaveDe, TIMBRE_PADRAO } from '../server/src/voz.js';
import { falasFixas } from '../client/src/audio/falas.js';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.join(raiz, 'server', 'cache-voz');
const destino = path.join(raiz, 'server', 'vozes');
const banco = JSON.parse(readFileSync(path.join(raiz, 'server', 'data', 'questoes.json'), 'utf8'));

mkdirSync(destino, { recursive: true });
const nomes = new Set(falasFixas(banco).map((i) => `${chaveDe(i.texto, i.estilo, TIMBRE_PADRAO)}.wav`));
let copiadas = 0;
let faltando = 0;
for (const nome of nomes) {
  const origem = path.join(cache, nome);
  if (existsSync(path.join(destino, nome))) continue;
  if (existsSync(origem)) {
    copyFileSync(origem, path.join(destino, nome));
    copiadas++;
  } else faltando++;
}
let removidas = 0;
for (const f of readdirSync(destino)) {
  if (f.endsWith('.wav') && !nomes.has(f)) {
    rmSync(path.join(destino, f));
    removidas++;
  }
}
console.log(`${nomes.size - faltando} falas no pacote (${copiadas} novas, ${removidas} antigas removidas).`);
if (faltando) console.log(`Faltam ${faltando} falas: rode "npm run voz:preparar" antes.`);
