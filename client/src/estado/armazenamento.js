// Guarda a partida em andamento e os ajustes no navegador, para que
// recarregar a página não apague pontos. Os resultados finais também vão
// para o servidor (veja api.js).
import { useCallback, useEffect, useState } from 'react';

const CHAVE_PARTIDA = 'srlampada.partida.v1';
const CHAVE_AJUSTES = 'srlampada.ajustes.v1';
const CHAVE_RASCUNHO = 'srlampada.participantes.v1';
const CHAVE_ENVIADAS = 'srlampada.enviadas.v1';

function ler(chave) {
  try {
    const v = localStorage.getItem(chave);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
}
function gravar(chave, valor) {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* navegador sem espaço ou em modo privado: o jogo continua */
  }
}

export const carregarPartida = () => ler(CHAVE_PARTIDA);
export const salvarPartida = (p) => gravar(CHAVE_PARTIDA, p);
export const carregarRascunho = () => ler(CHAVE_RASCUNHO);
export const salvarRascunho = (r) => gravar(CHAVE_RASCUNHO, r);

export const foiEnviada = (id) => (ler(CHAVE_ENVIADAS) || []).includes(id);
export const marcarEnviada = (id) => gravar(CHAVE_ENVIADAS, [...(ler(CHAVE_ENVIADAS) || []).slice(-50), id]);

export const AJUSTES_PADRAO = Object.freeze({
  // Partida (valem a partir da próxima partida)
  bonusRapidez: true,
  nivel: 'progressivo',
  // Som e voz
  narracao: true,
  sons: true,
  musica: true,
  volume: 0.8, // volume geral
  volumeVoz: 1,
  volumeMusica: 0.45,
  volumeEfeitos: 0.8,
  vozId: 'auto', // 'auto' (voz offline) ou 'nav:<voz do navegador>'
  timbre: 'desenho', // 'desenho' (voz de desenho animado) ou 'natural'
  velocidade: 1, // multiplicador para as vozes do navegador
  // Acessibilidade
  tranquilo: false,
  tiqueNoTranquilo: false,
  modo2D: false,
});

export function useAjustes() {
  const [ajustes, setAjustes] = useState(() => {
    // Ajustes antigos de voz (tom alterado artificialmente) são descartados.
    const { tom, vozURI, velocidade, ...salvos } = ler(CHAVE_AJUSTES) || {};
    return { ...AJUSTES_PADRAO, ...salvos, ...(tom === undefined && velocidade !== undefined ? { velocidade } : {}) };
  });
  useEffect(() => gravar(CHAVE_AJUSTES, ajustes), [ajustes]);
  const atualizar = useCallback((parcial) => setAjustes((a) => ({ ...a, ...parcial })), []);
  return [ajustes, atualizar];
}
