// Baixa o Piper (síntese de voz neural, livre e offline) e a voz masculina
// pt-BR "faber" dos repositórios oficiais. Uso: npm run voz:instalar
// Os arquivos ficam em ferramentas/ (fora do Git, ~90 MB).
import { createWriteStream, existsSync, mkdirSync, statSync, rmSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pasta = path.join(raiz, 'ferramentas');
const VOZ = 'pt_BR-faber-medium';
const WINDOWS = process.platform === 'win32';
// Versão v1.0.0 da voz: as mais novas foram treinadas para outra versão do
// Piper e não funcionam com o piper.exe para Windows (erro "aɪ is not a single codepoint").
const BASE_VOZ = 'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/pt/pt_BR/faber/medium';

const ARQUIVOS = [
  WINDOWS
    ? { url: 'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip', destino: path.join(pasta, 'piper_windows_amd64.zip'), minimo: 15e6 }
    : { url: 'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz', destino: path.join(pasta, 'piper_linux_x86_64.tar.gz'), minimo: 15e6 },
  { url: `${BASE_VOZ}/${VOZ}.onnx`, destino: path.join(pasta, 'vozes', `${VOZ}.onnx`), minimo: 50e6 },
  { url: `${BASE_VOZ}/${VOZ}.onnx.json`, destino: path.join(pasta, 'vozes', `${VOZ}.onnx.json`), minimo: 1000 },
];

async function baixar({ url, destino, minimo }) {
  if (existsSync(destino) && statSync(destino).size >= minimo) {
    console.log(`Já existe: ${path.relative(raiz, destino)}`);
    return;
  }
  mkdirSync(path.dirname(destino), { recursive: true });
  console.log(`Baixando ${path.basename(destino)}...`);
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok) throw new Error(`Falha ao baixar ${url}: HTTP ${r.status}`);
  const tmp = destino + '.parcial';
  await pipeline(Readable.fromWeb(r.body), createWriteStream(tmp));
  if (statSync(tmp).size < minimo) throw new Error(`Arquivo incompleto: ${path.basename(destino)}`);
  rmSync(destino, { force: true });
  await import('node:fs/promises').then((fs) => fs.rename(tmp, destino));
}

try {
  for (const a of ARQUIVOS) await baixar(a);
  const exe = path.join(pasta, 'piper', WINDOWS ? 'piper.exe' : 'piper');
  if (!existsSync(exe)) {
    console.log('Extraindo o Piper...');
    // Usa o tar do próprio Windows (o do Git Bash não entende "C:\").
    const tarWindows = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
    if (process.platform === 'win32' && existsSync(tarWindows)) {
      execFileSync(tarWindows, ['-xf', ARQUIVOS[0].destino, '-C', pasta], { stdio: 'inherit' });
    } else if (process.platform === 'win32') {
      execFileSync('powershell.exe', ['-NoProfile', '-Command', `Expand-Archive -Force -LiteralPath '${ARQUIVOS[0].destino}' -DestinationPath '${pasta}'`], { stdio: 'inherit' });
    } else {
      execFileSync('tar', ['-xzf', ARQUIVOS[0].destino, '-C', pasta], { stdio: 'inherit' });
    }
  }
  if (!existsSync(exe)) throw new Error('piper.exe não encontrado após extrair.');
  console.log('\nVoz do Sr. Lâmpada instalada. Reinicie o servidor (npm start).');
} catch (e) {
  console.error('\nNão foi possível instalar a voz:', e.message);
  console.error('O jogo continua funcionando com as vozes do navegador.');
  process.exit(1);
}
