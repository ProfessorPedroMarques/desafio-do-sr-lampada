// Comunicação com o servidor do jogo.

async function pedir(url, opcoes = {}) {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opcoes });
  if (!r.ok) {
    let msg = `Erro ${r.status}`;
    try {
      msg = (await r.json()).erro || msg;
    } catch {
      /* resposta sem JSON */
    }
    throw new Error(msg);
  }
  return r.status === 204 ? null : r.json();
}

export const buscarQuestoes = () => pedir('/api/questoes').then((d) => d.questoes);
export const enviarResultado = (relatorio) => pedir('/api/partidas', { method: 'POST', body: JSON.stringify(relatorio) });
export const listarPartidas = () => pedir('/api/partidas').then((d) => d.partidas);
