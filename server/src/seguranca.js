// Proteções para quando o jogo estiver na internet.
// - Senha do professor (PROFESSOR_SENHA): protege o painel e os resultados,
//   que têm nomes de crianças. O login gera um passe assinado, válido por 12 h.
// - Limites por endereço: impedem que alguém use o servidor para gerar voz
//   à vontade ou encha o histórico de resultados falsos.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const iguais = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

export function criarAcesso(senha) {
  const segredo = randomBytes(32); // passes deixam de valer se o servidor reiniciar
  const assinar = (exp) => createHmac('sha256', segredo).update(String(exp)).digest('hex');
  return {
    exigeSenha: !!senha,
    /** Devolve um passe se a senha estiver certa; null se não. */
    entrar(tentativa) {
      if (!senha || !iguais(tentativa ?? '', senha)) return null;
      const exp = Date.now() + 12 * 3600 * 1000;
      return `${exp}.${assinar(exp)}`;
    },
    valido(passe) {
      const [exp, assinatura] = String(passe || '').split('.');
      if (!exp || !assinatura || !(Number(exp) > Date.now())) return false;
      return iguais(assinatura, assinar(exp));
    },
  };
}

/** Limitador simples em memória: permite até "max" usos por "janelaMs" por chave. */
export function criarLimitador() {
  const contas = new Map();
  return function permitir(chave, max, janelaMs, quantidade = 1) {
    const agora = Date.now();
    let c = contas.get(chave);
    if (!c || c.fim < agora) {
      c = { usos: 0, fim: agora + janelaMs };
      contas.set(chave, c);
    }
    if (c.usos + quantidade > max) return false;
    c.usos += quantidade;
    if (contas.size > 10000) for (const [k, v] of contas) if (v.fim < agora) contas.delete(k);
    return true;
  };
}

/** Lê o passe do professor do cabeçalho Authorization: Bearer <passe>. */
export const passeDoPedido = (req) => /^Bearer\s+(.+)$/i.exec(req.get('authorization') || '')?.[1] || '';
