// Voz neural offline do Sr. Lâmpada (Piper).
// - Um processo do Piper por estilo de fala fica carregado na memória (a voz
//   leva alguns segundos para carregar; gerar cada frase é rápido).
// - Cada frase vira um arquivo WAV guardado em cache: a mesma frase nunca é
//   gerada duas vezes, nem depois de reiniciar o servidor.
// - Pedidos "agora" (o que vai ser falado em seguida) passam na frente dos
//   pedidos "depois" (preparação antecipada).
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, renameSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import os from 'node:os';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const NOME_VOZ = 'pt_BR-faber-medium';

// Estilos de fala: parâmetros do próprio modelo neural (ritmo, variação e
// pausas entre frases), sem filtros sobre o áudio.
// length_scale < 1 deixa a fala mais rápida sem acelerar o áudio: o próprio
// modelo pronuncia cada som em menos tempo, mantendo a dicção natural.
// sentence_silence é a pausa entre frases, em segundos.
export const ESTILOS = {
  acolhedor: { length_scale: 0.97, noise_scale: 0.667, noise_w: 0.8, sentence_silence: 0.2 },
  didatico: { length_scale: 1.0, noise_scale: 0.62, noise_w: 0.75, sentence_silence: 0.25 },
  animado: { length_scale: 0.92, noise_scale: 0.75, noise_w: 0.9, sentence_silence: 0.15 },
};
export const estiloValido = (e) => Object.hasOwn(ESTILOS, e);

// Timbres do Sr. Lâmpada.
// - desenho: voz de personagem de desenho animado, original do jogo. O Piper
//   gera a fala mais devagar e o arquivo é marcado para tocar mais rápido na
//   mesma proporção: o ritmo fica normal, mas a voz fica mais aguda e
//   animada. É só uma mudança no cabeçalho do WAV, sem filtros nem internet.
// - natural: a voz como o modelo gera.
export const TIMBRES = {
  desenho: { nome: 'Voz de desenho animado', fator: 1.3 },
  natural: { nome: 'Voz natural', fator: 1 },
};
export const TIMBRE_PADRAO = 'desenho';
export const timbreValido = (t) => Object.hasOwn(TIMBRES, t);

/** Parâmetros do Piper para um estilo e um timbre. */
export function parametros(estilo, timbre = 'natural') {
  const p = { ...ESTILOS[estilo] };
  const f = TIMBRES[timbre]?.fator ?? 1;
  if (f !== 1) {
    // 0,96: deixa a fala final um pouquinho mais ágil que a natural.
    p.length_scale = +(p.length_scale * f * 0.96).toFixed(3);
    p.sentence_silence = +(p.sentence_silence * f).toFixed(3);
  }
  return p;
}

/** Muda a taxa de amostragem no cabeçalho do WAV (eleva o tom e acelera na mesma proporção). */
export function ajustarTaxaWav(wav, fator) {
  if (fator === 1) return wav;
  for (let i = 12; i + 8 <= wav.length; ) {
    const id = wav.toString('ascii', i, i + 4);
    const tamanho = wav.readUInt32LE(i + 4);
    if (id === 'fmt ') {
      const taxa = Math.round(wav.readUInt32LE(i + 12) * fator);
      const alinhamento = wav.readUInt16LE(i + 20);
      wav.writeUInt32LE(taxa, i + 12);
      wav.writeUInt32LE(taxa * alinhamento, i + 16);
      return wav;
    }
    i += 8 + tamanho + (tamanho % 2);
  }
  throw new Error('WAV sem cabeçalho fmt');
}

export const TEXTO_MAXIMO = 600;
export const limparTexto = (t) => String(t ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, TEXTO_MAXIMO);
// A chave inclui os parâmetros do estilo: mudar o ritmo gera áudios novos,
// e o cache antigo nunca é servido com o ritmo errado.
export const chaveDe = (texto, estilo, timbre = 'natural') =>
  createHash('sha1')
    .update(
      timbre === 'natural'
        ? `${NOME_VOZ}|${estilo}|${JSON.stringify(ESTILOS[estilo] ?? {})}|${limparTexto(texto)}`
        : `${NOME_VOZ}|${estilo}|${timbre}|${JSON.stringify(parametros(estilo, timbre))}|${limparTexto(texto)}`
    )
    .digest('hex');

// No Windows, o Piper avisa que terminou um instante antes de soltar o
// arquivo. Tenta mover por até 2 segundos. A troca de nome é atômica: o
// jogo nunca recebe um áudio pela metade.
async function moverQuandoLiberar(origem, destino) {
  for (let i = 0; ; i++) {
    try {
      renameSync(origem, destino);
      return;
    } catch (e) {
      if (i >= 40 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
}

class ProcessoPiper {
  constructor(exe, modelo, estilo, log, aoMorrer, prioridadeBaixa = true, params = ESTILOS[estilo], fator = 1) {
    this.estilo = estilo;
    this.fator = fator;
    this.fila = { agora: [], depois: [] };
    this.atual = null;
    this.log = log;
    this.aoMorrer = aoMorrer;
    this.ultimasMensagens = [];
    const p = params;
    const args = ['--model', modelo, '--json-input', '--quiet'];
    for (const [k, v] of Object.entries(p)) args.push(`--${k}`, String(v));
    this.proc = spawn(exe, args, { cwd: path.dirname(exe), windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    // Prioridade abaixo do normal: gerar voz nunca pode atrasar o navegador
    // (com o processador cheio, o áudio do jogo engasga).
    try {
      if (prioridadeBaixa) os.setPriority(this.proc.pid, os.constants.priority.PRIORITY_BELOW_NORMAL);
    } catch {
      /* sem permissão: segue com a prioridade padrão */
    }
    this.vivo = true;
    createInterface({ input: this.proc.stdout }).on('line', () => this.concluir(null));
    createInterface({ input: this.proc.stderr }).on('line', (l) => {
      this.ultimasMensagens = [...this.ultimasMensagens.slice(-4), l];
    });
    this.proc.on('error', (e) => this.morrer(e));
    this.proc.on('exit', (codigo, sinal) => this.morrer(new Error(`O processo de voz terminou (código ${codigo ?? sinal}).`)));
    this.proc.stdin.on('error', () => {});
  }

  pedir(tarefa) {
    this.fila[tarefa.prioridade === 'agora' ? 'agora' : 'depois'].push(tarefa);
    this.proximo();
  }

  promover(destino) {
    const i = this.fila.depois.findIndex((t) => t.destino === destino);
    if (i >= 0) this.fila.agora.push(...this.fila.depois.splice(i, 1));
  }

  /** Tira da fila uma tarefa que ainda não começou (para passar a outro processo). */
  retirar(destino) {
    for (const fila of [this.fila.agora, this.fila.depois]) {
      const i = fila.findIndex((t) => t.destino === destino);
      if (i >= 0) return fila.splice(i, 1)[0];
    }
    return null;
  }

  proximo() {
    if (this.atual || !this.vivo) return;
    this.atual = this.fila.agora.shift() || this.fila.depois.shift() || null;
    if (!this.atual) return;
    const tmp = this.atual.destino + '.tmp.wav';
    this.atual.tmp = tmp;
    // Se o Piper travar numa frase, reinicia o processo em vez de parar a fila.
    this.atual.limite = setTimeout(() => {
      this.log(`[voz] tempo esgotado gerando: "${this.atual?.texto.slice(0, 60)}"`);
      this.proc.kill();
    }, 120000 + this.atual.texto.length * 1000); // tolerante: computador lento ou ocupado
    this.proc.stdin.write(JSON.stringify({ text: this.atual.texto, output_file: tmp }) + '\n');
  }

  async concluir(erro) {
    const t = this.atual;
    if (!t) return;
    clearTimeout(t.limite);
    try {
      if (erro) throw erro;
      if (this.fator !== 1) {
        // Primeiro espera o Piper soltar o arquivo, depois ajusta o cabeçalho.
        const livre = t.tmp + '.ok';
        await moverQuandoLiberar(t.tmp, livre);
        writeFileSync(livre, ajustarTaxaWav(readFileSync(livre), this.fator));
        renameSync(livre, t.destino);
      } else await moverQuandoLiberar(t.tmp, t.destino);
      t.resolve(t.destino);
    } catch (e) {
      try {
        rmSync(t.tmp, { force: true });
      } catch {
        /* arquivo ainda preso: será sobrescrito na próxima vez */
      }
      t.reject(e);
    }
    this.atual = null;
    this.proximo();
  }

  /**
   * O processo parou: a frase em andamento ganha nova tentativa (até 3 no
   * total) e a fila inteira passa para um processo novo. Nada se perde.
   */
  morrer(erro) {
    if (!this.vivo) return;
    this.vivo = false;
    const atual = this.atual;
    if (atual) {
      clearTimeout(atual.limite);
      try {
        rmSync(atual.tmp, { force: true });
      } catch {
        /* arquivo preso: será sobrescrito */
      }
      this.log(`[voz] ${erro.message} Frase: "${atual.texto.slice(0, 60)}". ${this.ultimasMensagens.join(' | ')}`);
    }
    const pendentes = [...this.fila.agora, ...this.fila.depois];
    this.atual = null;
    this.fila = { agora: [], depois: [] };
    if (atual) {
      atual.tentativas = (atual.tentativas || 1) + 1;
      if (atual.tentativas > 3) atual.reject(erro);
      else pendentes.unshift(atual);
    }
    this.aoMorrer?.(pendentes, erro);
  }

  get tamanhoFila() {
    return this.fila.agora.length + this.fila.depois.length + (this.atual ? 1 : 0);
  }

  encerrar() {
    this.vivo = false;
    try {
      this.proc.stdin.end();
      this.proc.kill();
    } catch {
      /* já encerrado */
    }
  }
}

export function criarVoz({
  exe = process.env.PIPER_EXE || path.join(raiz, 'ferramentas', 'piper', process.platform === 'win32' ? 'piper.exe' : 'piper'),
  modelo = process.env.PIPER_MODELO || path.join(raiz, 'ferramentas', 'vozes', `${NOME_VOZ}.onnx`),
  pastaCache = path.join(raiz, 'server', 'cache-voz'),
  // Falas já prontas que vão junto com o projeto (npm run voz:empacotar).
  pastasProntas = [path.join(raiz, 'server', 'vozes')],
  log = console.warn,
  // Durante o jogo, a voz não pode disputar o processador com o navegador.
  // Na preparação antecipada (sem jogo rodando), pode usar prioridade normal.
  prioridadeBaixa = true,
} = {}) {
  const disponivel = existsSync(exe) && existsSync(modelo) && existsSync(modelo + '.json');
  if (disponivel) mkdirSync(pastaCache, { recursive: true });
  const processos = {};
  const emAndamento = new Map();

  const arquivo = (chave) => path.join(pastaCache, `${chave}.wav`);
  /** Onde está o áudio pronto (cache ou pastas que vêm com o projeto), ou null. */
  const localizar = (chave) => [arquivo(chave), ...pastasProntas.map((d) => path.join(d, `${chave}.wav`))].find((f) => existsSync(f)) ?? null;
  let encerrado = false;
  // Processos do Piper por estilo e timbre, em duas filas:
  // - urgente (prioridade normal): o que o Sr. Lâmpada vai falar agora;
  // - preparação (prioridade baixa): o que é adiantado em segundo plano.
  // Assim a preparação nunca atrasa uma fala que a criança está esperando.
  const processo = (estilo, timbre, urgente = false) => {
    const k = `${estilo}|${timbre}|${urgente ? 'u' : 'p'}`;
    if (!processos[k]?.vivo) {
      processos[k] = new ProcessoPiper(
        exe,
        modelo,
        estilo,
        log,
        (pendentes, erro) => {
          // Repassa a fila para um processo novo (com uma pequena pausa).
          if (encerrado || !pendentes.length) return pendentes.forEach((t) => t.reject(erro));
          setTimeout(() => pendentes.forEach((t) => processo(estilo, timbre, urgente).pedir(t)), 300);
        },
        urgente ? false : prioridadeBaixa,
        parametros(estilo, timbre),
        TIMBRES[timbre].fator
      );
    }
    return processos[k];
  };

  /** Gera (ou encontra no cache) o áudio de uma frase. Devolve a chave do arquivo. */
  function gerar(texto, estilo, prioridade = 'depois', timbre = 'natural') {
    const limpo = limparTexto(texto);
    const chave = chaveDe(limpo, estilo, timbre);
    const destino = arquivo(chave);
    if (localizar(chave)) return Promise.resolve(chave);
    const urgente = prioridade === 'agora';
    if (emAndamento.has(chave)) {
      // Estava só na fila da preparação: passa para a fila urgente.
      if (urgente) {
        const tarefa = processos[`${estilo}|${timbre}|p`]?.retirar(destino);
        if (tarefa) processo(estilo, timbre, true).pedir({ ...tarefa, prioridade: 'agora' });
      }
      return emAndamento.get(chave);
    }
    const p = new Promise((resolve, reject) => processo(estilo, timbre, urgente).pedir({ texto: limpo, destino, prioridade, resolve, reject }))
      .then(() => chave)
      .finally(() => emAndamento.delete(chave));
    emAndamento.set(chave, p);
    return p;
  }

  return {
    disponivel,
    nome: NOME_VOZ,
    arquivo,
    localizar,
    pronto: (texto, estilo, timbre = 'natural') => !!localizar(chaveDe(texto, estilo, timbre)),
    gerar,
    fila: () => Object.values(processos).reduce((s, p) => s + p.tamanhoFila, 0),
    encerrar: () => {
      encerrado = true;
      Object.values(processos).forEach((p) => p.encerrar());
    },
  };
}
