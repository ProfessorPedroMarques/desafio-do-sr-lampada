import { readFileSync, existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarApp } from './app.js';
import { criarArmazenamento } from './armazenamento.js';
import { criarVoz, TIMBRE_PADRAO } from './voz.js';
import { criarPreparacao } from './preparacao.js';

// Lê o arquivo .env da raiz do projeto, se existir (sem dependências extras).
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arquivoEnv = path.join(raiz, '.env');
if (existsSync(arquivoEnv)) {
  for (const linha of readFileSync(arquivoEnv, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const PORTA = Number(process.env.PORT) || 3000;

try {
  const armazenamento = await criarArmazenamento({ databaseUrl: process.env.DATABASE_URL || '' });
  const voz = criarVoz();
  const preparacao = criarPreparacao(voz, await armazenamento.questoes(), TIMBRE_PADRAO);
  // Na internet (Render define RENDER=true): proxy confiável, limites e senha.
  const publico = process.env.PUBLICO === '1' || process.env.RENDER === 'true';
  const app = await criarApp(armazenamento, voz, preparacao, { publico, senha: process.env.PROFESSOR_SENHA || '' });
  if (publico && !process.env.PROFESSOR_SENHA) console.warn('  Atenção: defina PROFESSOR_SENHA para proteger o painel e os resultados.');
  // Gera em segundo plano as falas que faltam (desligue com VOZ_PREPARAR=0).
  if (process.env.VOZ_PREPARAR !== '0') setTimeout(() => preparacao.iniciar(), 3000);
  const encerrar = () => {
    voz.encerrar?.();
    process.exit(0);
  };
  process.on('SIGINT', encerrar);
  process.on('SIGTERM', encerrar);
  app.listen(PORTA, () => {
    console.log(`\nDesafio do Sr. Lâmpada pronto.`);
    console.log(`  Neste computador: http://localhost:${PORTA}`);
    for (const lista of Object.values(networkInterfaces())) {
      for (const n of lista || []) if (n.family === 'IPv4' && !n.internal) console.log(`  Na rede da escola: http://${n.address}:${PORTA}`);
    }
    console.log(`  Resultados guardados em: ${armazenamento.tipo}`);
    console.log(voz.disponivel ? '  Voz do Sr. Lâmpada: neural offline (Piper)\n' : '  Voz do Sr. Lâmpada: voz do navegador (para a voz offline, rode "npm run voz:instalar")\n');
  });
} catch (e) {
  console.error('Não foi possível iniciar o servidor:', e.message);
  if (process.env.DATABASE_URL) console.error('Confira o DATABASE_URL no arquivo .env ou apague-o para usar arquivos locais.');
  process.exit(1);
}
