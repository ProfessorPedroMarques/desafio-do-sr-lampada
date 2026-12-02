import { useCallback, useEffect, useRef, useState } from 'react';
import * as M from './jogo/motor.js';
import { useAjustes, carregarPartida, salvarPartida, carregarRascunho, salvarRascunho, foiEnviada, marcarEnviada } from './estado/armazenamento.js';
import { buscarQuestoes, enviarResultado } from './estado/api.js';
import { configurarNarrador, iniciarNarrador, preparar, estaFalando, parar } from './audio/narrador.js';
import { falasComNomes, falasDaPergunta, falasDoFeedback } from './audio/falas.js';
import { configurarEfeitos, desbloquearAudio } from './audio/efeitos.js';
import { FiltroPincel, Icone } from './componentes/Graficos.jsx';
import { TelaInicio } from './telas/TelaInicio.jsx';
import { TelaParticipantes } from './telas/TelaParticipantes.jsx';
import { Apresentacao, SuaVez, Pergunta, Feedback, Resultados, Podio } from './telas/Jogo.jsx';
import { PainelProfessor } from './telas/PainelProfessor.jsx';

// Ao recarregar a página no meio da partida, ela volta pausada: o prazo da
// pergunta continua o mesmo (sem tempo extra) e o professor retoma com um
// clique, o que também libera o áudio no navegador.
function partidaInicial() {
  const salva = M.restaurar(carregarPartida(), Date.now());
  if (!salva) return null;
  if (['resultados', 'podio'].includes(salva.fase)) return salva;
  return M.pausar(salva, Date.now());
}

export default function App() {
  const [ajustes, atualizar] = useAjustes();
  const [partida, setPartida] = useState(partidaInicial);
  const [tela, setTela] = useState(() => (partida ? 'jogo' : 'inicio'));
  const [banco, setBanco] = useState(null);
  const [erroBanco, setErroBanco] = useState(false);
  const [painel, setPainel] = useState(false);
  const [envio, setEnvio] = useState(null);
  const [rascunho, setRascunho] = useState(carregarRascunho);
  const [recuperada, setRecuperada] = useState(() => !!partida?.pausada);

  // Áudio segue os ajustes
  useEffect(() => {
    configurarNarrador(ajustes);
    configurarEfeitos(ajustes, { silenciarQuando: estaFalando });
    document.documentElement.classList.toggle('tranquilo', ajustes.tranquilo);
  }, [ajustes]);

  // Navegadores só liberam som depois de um gesto da pessoa.
  useEffect(() => {
    const liberar = () => desbloquearAudio();
    window.addEventListener('pointerdown', liberar);
    window.addEventListener('keydown', liberar);
    iniciarNarrador();
    return () => {
      window.removeEventListener('pointerdown', liberar);
      window.removeEventListener('keydown', liberar);
    };
  }, []);

  const carregarBanco = useCallback(() => {
    setErroBanco(false);
    buscarQuestoes()
      .then(setBanco)
      .catch(() => setErroBanco(true));
  }, []);
  useEffect(carregarBanco, [carregarBanco]);

  useEffect(() => salvarPartida(partida), [partida]);

  // Adianta a voz do servidor: nomes dos jogadores e as próximas perguntas.
  const idPartida = partida?.id;
  const turnoAtual = partida?.turno;
  useEffect(() => {
    if (!partida || ['resultados', 'podio'].includes(partida.fase)) return;
    const proximas = partida.plano.slice(partida.turno, partida.turno + 3).map((t) => partida.questoes[t.questaoId]);
    preparar([
      ...falasComNomes(partida.jogadores.map((j) => j.nome)),
      ...proximas.flatMap((q) => [...falasDaPergunta(q), ...falasDoFeedback(q, 'erro'), ...falasDoFeedback(q, 'acerto')]),
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPartida, turnoAtual]);

  /** Aplica uma ação do motor com o horário atual. */
  const agir = useCallback((acao) => setPartida((p) => (p ? acao(p, Date.now()) : p)), []);

  // Envia o resultado ao servidor uma única vez por partida.
  const enviar = useCallback((p) => {
    setEnvio({ estado: 'enviando' });
    enviarResultado(M.relatorioFinal(p))
      .then(() => {
        marcarEnviada(p.id);
        setEnvio({ estado: 'ok' });
      })
      .catch(() => setEnvio({ estado: 'falha', tentarDeNovo: () => enviar(p) }));
  }, []);
  const enviadaRef = useRef(null);
  useEffect(() => {
    if (partida?.fase !== 'resultados' || enviadaRef.current === partida.id) return;
    enviadaRef.current = partida.id;
    if (foiEnviada(partida.id)) setEnvio({ estado: 'ok' });
    else enviar(partida);
  }, [partida, enviar]);

  function iniciarPartida(jogadores) {
    desbloquearAudio();
    setRascunho(jogadores);
    const nova = M.criarPartida({ jogadores, banco, config: { bonusRapidez: ajustes.bonusRapidez, nivel: ajustes.nivel } });
    setEnvio(null);
    setPartida(nova);
    setTela('jogo');
  }

  function reiniciarRodada() {
    parar();
    const jogadores = partida.jogadores.map((j) => ({ nome: j.nome, avatar: j.avatar }));
    iniciarPartida(jogadores);
    setPainel(false);
  }

  function cancelarPartida() {
    parar();
    const jogadores = partida.jogadores.map((j) => ({ nome: j.nome, avatar: j.avatar }));
    setRascunho(jogadores);
    salvarRascunho(jogadores);
    setPartida(null);
    setPainel(false);
    setTela('participantes');
  }

  function novaPartida() {
    parar();
    setPartida(null);
    setEnvio(null);
    setRascunho([]);
    salvarRascunho([]);
    setTela('participantes');
  }

  const props = { ajustes, atualizar, abrirPainel: () => setPainel(true) };
  const emAndamento = partida && !['resultados', 'podio'].includes(partida.fase);

  let conteudo;
  if (tela === 'inicio') {
    conteudo = (
      <TelaInicio
        {...props}
        carregando={!banco && !erroBanco}
        erroBanco={erroBanco}
        aoTentarDeNovo={carregarBanco}
        partidaEmAndamento={emAndamento}
        aoContinuar={() => setTela('jogo')}
        aoComecar={() => {
          desbloquearAudio();
          if (emAndamento) setPainel(false);
          setPartida(emAndamento ? null : partida);
          setTela('participantes');
        }}
      />
    );
  } else if (tela === 'participantes' || !partida) {
    conteudo = <TelaParticipantes {...props} rascunhoInicial={rascunho} aoIniciar={iniciarPartida} aoVoltar={() => setTela('inicio')} />;
  } else {
    const jogo = { ...props, partida, agir };
    conteudo = {
      apresentacao: <Apresentacao {...jogo} />,
      suaVez: <SuaVez key={`v${partida.turno}`} {...jogo} />,
      lendo: <Pergunta key={`p${partida.turno}`} {...jogo} />,
      respondendo: <Pergunta key={`p${partida.turno}`} {...jogo} />,
      feedback: <Feedback key={`f${partida.turno}`} {...jogo} />,
      resultados: <Resultados {...jogo} envio={envio} />,
      podio: <Podio {...jogo} envio={envio} aoNovaPartida={novaPartida} />,
    }[partida.fase];
  }

  return (
    <>
      <FiltroPincel />
      {conteudo}
      {tela === 'jogo' && partida?.pausada && (
        <div className="fundo-pausa" role="dialog" aria-modal="true" aria-labelledby="titulo-pausa">
          <div className="cartao-pausa">
            <h2 id="titulo-pausa">{recuperada ? 'Partida recuperada' : 'Partida pausada'}</h2>
            <p>{recuperada ? 'A página foi recarregada. Os pontos estão guardados. Toque para continuar de onde parou.' : 'O tempo está parado. Toque em Retomar para continuar.'}</p>
            <button
              type="button"
              className="botao primario grande"
              autoFocus
              onClick={() => {
                desbloquearAudio();
                setRecuperada(false);
                agir(M.retomar);
              }}
            >
              <Icone nome="jogar" /> {recuperada ? 'Continuar' : 'Retomar'}
            </button>
            <button type="button" className="botao-texto" onClick={() => setPainel(true)}>
              Abrir o painel do professor
            </button>
          </div>
        </div>
      )}
      {painel && (
        <PainelProfessor
          partida={tela === 'jogo' ? partida : null}
          ajustes={ajustes}
          atualizar={atualizar}
          agir={agir}
          fechar={() => setPainel(false)}
          aoReiniciar={reiniciarRodada}
          aoCancelar={cancelarPartida}
        />
      )}
    </>
  );
}
