import { useEffect, useRef, useState } from 'react';
import { Icone } from './Graficos.jsx';

/** Barra do topo: logo à esquerda, informação da vez no meio, controles sempre no mesmo lugar à direita. */
export function Topo({ ajustes, atualizar, abrirPainel, children }) {
  return (
    <header className="topo">
      <img className="topo-logo" src="/img/logo-ary-gomes.jpg" alt="PEI Ary Gomes" />
      <div className="topo-meio">{children}</div>
      <div className="topo-controles">
        <button type="button" className="redondo" aria-pressed={ajustes.narracao} onClick={() => atualizar({ narracao: !ajustes.narracao })} title={ajustes.narracao ? 'Desligar narração' : 'Ligar narração'}>
          <Icone nome={ajustes.narracao ? 'volume' : 'mudo'} />
          <span className="sr-only">{ajustes.narracao ? 'Narração ligada' : 'Narração desligada'}</span>
        </button>
        <button type="button" className="redondo" aria-pressed={ajustes.musica} onClick={() => atualizar({ musica: !ajustes.musica })} title={ajustes.musica ? 'Desligar a música' : 'Ligar a música'}>
          <Icone nome={ajustes.musica ? 'musica' : 'semMusica'} />
          <span className="sr-only">{ajustes.musica ? 'Música ligada' : 'Música desligada'}</span>
        </button>
        <button type="button" className="redondo" aria-pressed={ajustes.sons} onClick={() => atualizar({ sons: !ajustes.sons })} title={ajustes.sons ? 'Desligar efeitos sonoros' : 'Ligar efeitos sonoros'}>
          <Icone nome={ajustes.sons ? 'sino' : 'semSino'} />
          <span className="sr-only">{ajustes.sons ? 'Efeitos sonoros ligados' : 'Efeitos sonoros desligados'}</span>
        </button>
        <button type="button" className="redondo" onClick={abrirPainel} title="Painel do professor">
          <Icone nome="ajustes" />
          <span className="sr-only">Painel do professor</span>
        </button>
      </div>
    </header>
  );
}

export function Chave({ ligada, aoMudar, children, desabilitada = false, descricao }) {
  return (
    <button type="button" className="chave" role="switch" aria-checked={ligada} disabled={desabilitada} onClick={() => aoMudar(!ligada)}>
      <span className="chave-texto">
        {children}
        {descricao && <small>{descricao}</small>}
      </span>
      <span className="trilho" aria-hidden="true" />
    </button>
  );
}

/** Janela de confirmação acessível (Esc cancela, foco no botão seguro). */
export function Dialogo({ titulo, children, confirmar = 'Confirmar', cancelar = 'Voltar', aoConfirmar, aoCancelar }) {
  const ref = useRef(null);
  useEffect(() => {
    const anterior = document.activeElement;
    ref.current?.querySelector('[data-seguro]')?.focus();
    const tecla = (e) => e.key === 'Escape' && aoCancelar();
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
      anterior?.focus?.();
    };
  }, [aoCancelar]);
  return (
    <div className="fundo-dialogo">
      <div className="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="titulo-dialogo" ref={ref}>
        <h2 id="titulo-dialogo">{titulo}</h2>
        <div className="dialogo-texto">{children}</div>
        <div className="dialogo-acoes">
          <button type="button" className="botao contorno" data-seguro onClick={aoCancelar}>
            {cancelar}
          </button>
          <button type="button" className="botao primario" onClick={aoConfirmar}>
            {confirmar}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Anel de pincel que esvazia devagar. Nunca fica vermelho; nos últimos 5 s ganha o roxo da escola. */
export function Temporizador({ restanteMs, totalMs, parado, tranquilo }) {
  const fracao = Math.max(0, Math.min(1, restanteMs / totalMs));
  const segundos = Math.ceil(restanteMs / 1000);
  const C = 2 * Math.PI * 16;
  const final = !tranquilo && !parado && segundos <= 5;
  return (
    <div className={`temporizador ${final ? 'final' : ''}`} role="timer" aria-label={`${segundos} segundos`}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="16" fill="none" stroke="#F1E8DA" strokeWidth="5" />
        <circle className="anel" cx="20" cy="20" r="16" fill="none" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - fracao)} transform="rotate(-90 20 20)" />
      </svg>
      <span>{segundos}</span>
    </div>
  );
}

export function PontosDoJogador({ pontos }) {
  return <span className="pontos-num">{pontos.toLocaleString('pt-BR')}</span>;
}

/** true no Modo Tranquilo ou quando o sistema pede menos movimento. */
export const movimentoReduzido = () =>
  document.documentElement.classList.contains('tranquilo') || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Número que "sobe" até o valor final (pontuação), como num programa de TV. */
export function Contador({ valor, de = valor, duracao = 900 }) {
  const [mostrado, setMostrado] = useState(movimentoReduzido() ? valor : de);
  const anterior = useRef(de);
  useEffect(() => {
    const inicio = anterior.current;
    anterior.current = valor;
    if (inicio === valor || movimentoReduzido()) {
      setMostrado(valor);
      return undefined;
    }
    let id;
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / duracao);
      setMostrado(Math.round(inicio + (valor - inicio) * (1 - (1 - p) ** 3)));
      if (p < 1) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [valor, duracao]);
  return <>{mostrado.toLocaleString('pt-BR')}</>;
}
