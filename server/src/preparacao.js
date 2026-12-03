// Preparação automática da voz: assim que o servidor liga, ele gera em
// segundo plano (com prioridade baixa) todas as falas fixas e das questões
// que ainda faltam. Durante o jogo, os pedidos urgentes passam na frente.
import { falasFixas } from '../../client/src/audio/falas.js';

export function criarPreparacao(voz, banco, timbre) {
  const itens = falasFixas(banco);
  const fixas = new Set(itens.map((i) => `${i.estilo}|${i.texto}`));
  let iniciada = false;
  return {
    timbre,
    /** A fala faz parte do jogo (não é um nome digitado)? */
    ehFixa: (texto, estilo) => fixas.has(`${estilo}|${texto}`),
    iniciar() {
      if (iniciada || !voz.disponivel) return;
      iniciada = true;
      for (const i of itens) {
        if (!voz.pronto(i.texto, i.estilo, timbre)) voz.gerar(i.texto, i.estilo, 'depois', timbre).catch(() => {});
      }
    },
    /** Quantas falas fixas já estão prontas para um timbre. */
    estado(t = timbre) {
      if (!voz.disponivel) return { total: itens.length, prontas: 0 };
      return { total: itens.length, prontas: itens.filter((i) => voz.pronto(i.texto, i.estilo, t)).length };
    },
  };
}
