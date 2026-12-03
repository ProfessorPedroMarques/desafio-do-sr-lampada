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
export const listarPartidas = (passe) =>
  pedir('/api/partidas', passe ? { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${passe}` } } : {}).then((d) => d.partidas);
export const buscarConfig = () => pedir('/api/config');
export const entrarProfessor = (senha) => pedir('/api/professor/entrar', { method: 'POST', body: JSON.stringify({ senha }) }).then((d) => d.passe);

// Passe do professor: só nesta aba do navegador (some ao fechá-la).
const CHAVE_PASSE = 'srlampada.passe';
export const passeGuardado = () => sessionStorage.getItem(CHAVE_PASSE) || '';
export const guardarPasse = (p) => (p ? sessionStorage.setItem(CHAVE_PASSE, p) : sessionStorage.removeItem(CHAVE_PASSE));
