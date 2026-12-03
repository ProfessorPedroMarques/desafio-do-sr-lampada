import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import * as M from './jogo/motor.js';
import { useAjustes, carregarPartida, salvarPartida, carregarRascunho, salvarRascunho, foiEnviada, marcarEnviada } from './estado/armazenamento.js';
import { buscarQuestoes, enviarResultado } from './estado/api.js';
import { configurarNarrador, iniciarNarrador, preparar, estaFalando, aoMudarFala, parar } from './audio/narrador.js';
import { falasComNomes, falasDaPergunta, falasDoFeedback } from './audio/falas.js';
import { configurarEfeitos } from './audio/efeitos.js';
import { configurarMixer, desbloquearAudio, abafarMusica } from './audio/mixer.js';
import { configurarMusica, tocarMusica, pararMusica } from './audio/musica.js';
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

// Qual tela está à mostra (leitura e resposta são a mesma tela).
function chaveDaTela(p) {
  if (!p) return 'nenhuma';
  const fase = p.fase === 'respondendo' ? 'lendo' : p.fase;
  return `${fase}-${['suaVez', 'lendo', 'feedback'].includes(fase) ? p.turno : ''}-${p.pausada ? 'p' : ''}`;
}

export default function App() {
  const [ajustes, atualizar] = useAjustes();
  const [partida, setPartidaBruta] = useState(partidaInicial);
  const [tela, setTelaBruta] = useState(() => (partida ? 'jogo' : 'inicio'));
  // Estado mais recente, lido de forma síncrona: dois cliques no mesmo
  // instante nunca registram duas respostas.
  const partidaRef = useRef(partida);
  const telaRef = useRef(tela);
  const ajustesRef = useRef(ajustes);
  ajustesRef.current = ajustes;

  /**
   * Troca de tela com transição suave (View Transitions do navegador): a
   * tela antiga se desfaz na nova e o Sr. Lâmpada desliza para o novo lugar.
   * No Modo Tranquilo ou com "reduzir movimento", a troca é direta.
   */
  const comTransicao = useCallback((mudar) => {
    const reduzir = ajustesRef.current.tranquilo || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduzir || document.hidden) return mudar();
    document.startViewTransition(() => flushSync(mudar));
  }, []);

  const setTela = useCallback(
    (nova) => {
      if (nova === telaRef.current) return;
      telaRef.current = nova;
      comTransicao(() => setTelaBruta(nova));
    },
    [comTransicao]
  );
  const setPartida = useCallback(
    (nova) => {
      const antiga = partidaRef.current;
      if (nova === antiga) return;
      partidaRef.current = nova;
      if (chaveDaTela(antiga) !== chaveDaTela(nova)) comTransicao(() => setPartidaBruta(nova));
      else setPartidaBruta(nova);
    },
    [comTransicao]
  );
  const [banco, setBanco] = useState(null);
  const [erroBanco, setErroBanco] = useState(false);
  const [painel, setPainel] = useState(false);
  const [envio, setEnvio] = useState(null);
  const [rascunho, setRascunho] = useState(carregarRascunho);
  const [recuperada, setRecuperada] = useState(() => !!partida?.pausada);

  // Áudio segue os ajustes: mesa de som (volumes por categoria), voz,
  // efeitos e música.
  useEffect(() => {
    configurarNarrador(ajustes);
    configurarEfeitos(ajustes, { silenciarQuando: estaFalando });
    configurarMixer({
      volumes: { geral: ajustes.volume, voz: ajustes.volumeVoz, musica: ajustes.volumeMusica, efeitos: ajustes.volumeEfeitos },
      ligados: { musica: ajustes.musica, efeitos: ajustes.sons },
      tranquilo: ajustes.tranquilo,
    });
    configurarMusica({ tranquilo: ajustes.tranquilo });
    document.documentElement.classList.toggle('tranquilo', ajustes.tranquilo);
  }, [ajustes]);

  // Navegadores só liberam som depois de um gesto da pessoa.
  // A voz tem prioridade: enquanto o Sr. Lâmpada fala, a música abaixa.
  useEffect(() => {
    const liberar = () => desbloquearAudio();
    window.addEventListener('pointerdown', liberar);
    window.addEventListener('keydown', liberar);
    iniciarNarrador();
    const desligarAbafamento = aoMudarFala(abafarMusica);
    return () => {
      window.removeEventListener('pointerdown', liberar);
      window.removeEventListener('keydown', liberar);
      desligarAbafamento();
    };
  }, []);

  // Trilha sonora: uma por fase do jogo, com transições suaves.
  const fase = partida?.fase;
  const pausadaAgora = partida?.pausada;
  const turnoMusica = partida?.turno;
  useEffect(() => {
    if (tela !== 'jogo' || !partida || partida.pausada) return void pararMusica();
    const t = M.turnoAtual(partida);
    const id = partida.id;
    if (fase === 'apresentacao') tocarMusica('abertura', { chave: `${id}-abertura`, emSeguida: 'perguntas' });
    else if (fase === 'suaVez' && t?.jogador === 0 && t.rodada > 0) tocarMusica('rodada', { chave: `${id}-rodada-${t.rodada}`, emSeguida: 'perguntas' });
    else if (fase === 'suaVez' || fase === 'lendo') tocarMusica('perguntas');
    else if (fase === 'respondendo') tocarMusica('suspense');
    else if (fase === 'feedback') pararMusica(0.4); // acerto/erro: a música sai para o efeito e a fala
    else if (fase === 'resultados' || fase === 'podio') tocarMusica('encerramento', { chave: `${id}-encerramento` });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tela, fase, pausadaAgora, turnoMusica, partida?.id]);

  const carregarBanco = useCallback(() => {
    setErroBanco(false);
    buscarQuestoes()
      .then(setBanco)
      .catch(() => setErroBanco(true));
  }, []);
  useEffect(carregarBanco, [carregarBanco]);

  useEffect(() => salvarPartida(partida), [partida]);

  // Adianta a voz do servidor para o Sr. Lâmpada nunca precisar esperar:
  // - nomes dos jogadores e as duas próximas perguntas: com urgência;
  // - todas as perguntas da partida: em segundo plano, logo no início.
  const idPartida = partida?.id;
  const turnoAtual = partida?.turno;
  const falasDaQuestao = (q) => [...falasDaPergunta(q), ...falasDoFeedback(q, 'erro'), ...falasDoFeedback(q, 'acerto')];
  useEffect(() => {
    if (!partida) return;
    preparar(partida.plano.flatMap((t) => falasDaQuestao(partida.questoes[t.questaoId])), 'depois');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPartida]);
  useEffect(() => {
    if (!partida || ['resultados', 'podio'].includes(partida.fase)) return;
    const proximas = partida.plano.slice(partida.turno, partida.turno + 2).map((t) => partida.questoes[t.questaoId]);
    preparar([...falasComNomes(partida.jogadores.map((j) => j.nome)), ...proximas.flatMap(falasDaQuestao)], 'agora');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPartida, turnoAtual]);

  /** Aplica uma ação do motor com o horário atual. */
  const agir = useCallback(
    (acao) => {
      const atual = partidaRef.current;
      if (atual) setPartida(acao(atual, Date.now()));
    },
    [setPartida]
  );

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
