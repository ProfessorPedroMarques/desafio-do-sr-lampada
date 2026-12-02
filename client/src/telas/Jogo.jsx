import { useEffect, useRef, useState } from 'react';
import * as M from '../jogo/motor.js';
import { Topo, Temporizador } from '../componentes/Basicos.jsx';
import { Avatar, Forma, Icone, Apoio, ImagemDeAlternativa } from '../componentes/Graficos.jsx';
import { definirIntensidade } from '../audio/musica.js';
import { SrLampada } from '../componentes/SrLampada.jsx';
import { falar, parar } from '../audio/narrador.js';
import { tique, somAcerto, somErro, somTempo, somCelebracao, somBoasVindas } from '../audio/efeitos.js';
import { ROTULOS, fala, falasDaVez, falasDaPergunta, falasDoFeedback, falasDaApresentacao, falasDoFinal, NOME_DISCIPLINA, NOME_CONTEUDO, NOME_NIVEL } from '../audio/falas.js';
import { criarPodio } from '../tres-d/podio-3d.js';
import { nomeDoAvatar } from '../componentes/Graficos.jsx';

const fmt = (n) => n.toLocaleString('pt-BR');

/** Conteúdo de uma alternativa: texto, imagem ou os dois. */
function ConteudoAlternativa({ alternativa }) {
  const texto = typeof alternativa === 'string' ? alternativa : alternativa?.texto;
  const imagem = typeof alternativa === 'object' ? alternativa?.imagem : null;
  return (
    <span className="alt-conteudo">
      {imagem && <ImagemDeAlternativa imagem={imagem} />}
      {texto && <span className="alt-texto">{texto}</span>}
    </span>
  );
}

/** Letra da alternativa (A, B, C, D) com a forma colorida, que ajuda quem não distingue cores. */
function Rotulo({ indice }) {
  return (
    <span className="alt-rotulo">
      <span className="alt-letra">{ROTULOS[indice]}</span>
      <Forma indice={indice} />
    </span>
  );
}

/** Avatar e nome do jogador, ao lado do Sr. Lâmpada: deixa claro quem está respondendo. */
function JogadorComSr({ jogador, texto }) {
  return (
    <div className="jogador-com-sr" aria-label={`${texto} ${jogador.nome}`}>
      <Avatar indice={jogador.avatar} tamanho={64} titulo={nomeDoAvatar(jogador.avatar)} />
      <div>
        <span>{texto}</span>
        <strong>{jogador.nome}</strong>
      </div>
    </div>
  );
}

/** Chip com o jogador da vez: aparece no topo de todas as telas da partida. */
function JogadorDaVez({ partida }) {
  const j = M.jogadorAtual(partida);
  const t = M.turnoAtual(partida);
  if (!j || !t) return null;
  return (
    <div className="da-vez">
      <Avatar indice={j.avatar} tamanho={44} />
      <div>
        <strong>{j.nome}</strong>
        <span>Pergunta {t.rodada + 1} de {M.PERGUNTAS_POR_JOGADOR}</span>
      </div>
    </div>
  );
}

/** Bolinhas com as 10 perguntas do jogador: certa, errada, sem resposta, atual. */
function ProgressoIndividual({ partida, jogadorId }) {
  const minhas = partida.respostas.filter((r) => r.jogadorId === jogadorId);
  const atual = M.turnoAtual(partida);
  const rotulo = { acerto: 'acertou', erro: 'errou', 'sem-resposta': 'sem resposta' };
  return (
    <ol className="progresso-individual" aria-label="Progresso do jogador">
      {Array.from({ length: M.PERGUNTAS_POR_JOGADOR }, (_, i) => {
        const r = minhas[i];
        const ehAtual = !r && atual && partida.jogadores[atual.jogador]?.id === jogadorId && atual.rodada === i;
        return (
          <li key={i} className={r ? r.situacao : ehAtual ? 'atual' : ''}>
            <span className="sr-only">Pergunta {i + 1}: {r ? rotulo[r.situacao] : ehAtual ? 'agora' : 'ainda não'}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Placar({ partida, destaque }) {
  if (partida.jogadores.length < 2) return null;
  return (
    <ol className="placar" aria-label="Placar da partida">
      {M.ranking(partida, { desempatePorTempo: false }).map((r) => (
        <li key={r.jogador.id} className={r.jogador.id === destaque ? 'destaque' : ''}>
          <span className="placar-pos">{r.posicao}º</span>
          <Avatar indice={r.jogador.avatar} tamanho={32} />
          <span className="placar-nome">{r.jogador.nome}</span>
          <span className="placar-pts">{fmt(r.pontos)}</span>
        </li>
      ))}
    </ol>
  );
}

// ------------------------------------------------------------ Apresentação

export function Apresentacao({ partida, agir, ajustes, atualizar, abrirPainel }) {
  const nomes = partida.jogadores.map((j) => j.nome);
  useEffect(() => {
    if (partida.pausada) return undefined;
    somBoasVindas();
    // Os nomes acabaram de ser digitados: espera um pouco mais a voz ficar pronta.
    falar(falasDaApresentacao(nomes), { esperaMax: 9000 });
    return () => parar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partida.pausada]);

  return (
    <div className="tela tela-apresentacao">
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel} />
      <main className="apresentacao-corpo">
        <SrLampada estado="boasVindas" tranquilo={ajustes.tranquilo} modo2D={ajustes.modo2D} className="sr-medio" />
        <div>
          <h1>Prepare-se! Está na hora do nosso desafio!</h1>
          <p className="subtitulo">Hoje vamos jogar com:</p>
          <ol className="fila-jogadores">
            {partida.jogadores.map((j, i) => (
              <li key={j.id}>
                <Avatar indice={j.avatar} tamanho={84} />
                <strong>{j.nome}</strong>
                <span>Jogador {i + 1}</span>
              </li>
            ))}
          </ol>
          <button type="button" className="botao primario grande" onClick={() => agir(M.iniciarTurno)} autoFocus>
            <Icone nome="jogar" /> Começar a primeira rodada
          </button>
        </div>
      </main>
    </div>
  );
}

// ------------------------------------------------------------ Agora é a sua vez

export function SuaVez({ partida, agir, ajustes, atualizar, abrirPainel }) {
  const t = M.turnoAtual(partida);
  const j = M.jogadorAtual(partida);
  const res = M.resumoJogador(partida, j.id);

  useEffect(() => {
    if (partida.pausada) return undefined;
    let vivo = true;
    let espera;
    falar(falasDaVez(j.nome, t.rodada, t.disciplina, t.jogador === 0)).then((terminou) => {
      if (vivo && terminou) espera = setTimeout(() => agir(M.mostrarPergunta), ajustes.narracao ? 700 : 2600);
    });
    return () => {
      vivo = false;
      clearTimeout(espera);
      parar();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partida.turno, partida.pausada]);

  return (
    <div className="tela tela-suavez">
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel} />
      <main className="suavez-corpo" aria-live="polite">
        {t.jogador === 0 && (
          <p className="faixa-rodada">
            Rodada {t.rodada + 1} de {M.PERGUNTAS_POR_JOGADOR}: {NOME_DISCIPLINA[t.disciplina]}
          </p>
        )}
        <h1 className="titulo-vez">Agora é a sua vez!</h1>
        <div className="cartao-vez">
          <Avatar indice={j.avatar} tamanho={150} />
          <p className="nome-vez">Agora é a vez de {j.nome}!</p>
          <p className="info-vez">
            Pergunta {t.rodada + 1} de {M.PERGUNTAS_POR_JOGADOR} <span aria-hidden="true">|</span> {NOME_DISCIPLINA[t.disciplina]} <span aria-hidden="true">|</span> {fmt(res.pontos)} pontos
          </p>
          <ProgressoIndividual partida={partida} jogadorId={j.id} />
        </div>
        <SrLampada estado="boasVindas" tranquilo={ajustes.tranquilo} modo2D={ajustes.modo2D} className="sr-chamando" celebrar={t.jogador === 0 && t.rodada > 0 ? t.rodada : null} />
        <button type="button" className="botao primario grande" onClick={() => agir(M.mostrarPergunta)}>
          Ver a pergunta
        </button>
      </main>
    </div>
  );
}

// ------------------------------------------------------------ Pergunta

export function Pergunta({ partida, agir, ajustes, atualizar, abrirPainel }) {
  const t = M.turnoAtual(partida);
  const q = M.questaoAtual(partida);
  const [agora, setAgora] = useState(Date.now());
  const ultimoSegundo = useRef(null);
  const lendo = partida.fase === 'lendo';
  const respondendo = partida.fase === 'respondendo';
  const totalMs = partida.config.tempo * 1000;
  const restante = Math.min(totalMs, M.restanteMs(partida, agora));
  const jogador = M.jogadorAtual(partida);
  // O que o Sr. Lâmpada está lendo agora: 'enunciado', 0 a 3 (alternativa) ou null.
  const [emLeitura, setEmLeitura] = useState(null);
  const marcarLeitura = (_i, item) => setEmLeitura(item ? (item.alternativa ?? (item.chave ? null : 'enunciado')) : null);

  // Leitura completa: enunciado e todas as alternativas, na ordem. O
  // cronômetro só começa quando a última alternativa termina. Ao sair da
  // fase de leitura a fala NÃO é cancelada (ela já terminou); só pausa,
  // "Pular leitura" ou a saída da tela interrompem.
  useEffect(() => {
    if (!lendo || partida.pausada) return undefined;
    let vivo = true;
    let espera;
    falar(falasDaPergunta(q), { aoItem: (i, item) => vivo && marcarLeitura(i, item) }).then(() => {
      if (!vivo) return;
      setEmLeitura(null);
      espera = setTimeout(() => agir(M.iniciarCronometro), ajustes.narracao ? 250 : 1500);
    });
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partida.turno, lendo, partida.pausada]);

  // Saindo da tela (resposta dada, partida reiniciada), a voz para.
  useEffect(() => () => parar(), []);

  // Relógio da tela: atualiza o anel, toca as marcações e encerra no zero.
  useEffect(() => {
    if (!respondendo || partida.pausada) return undefined;
    const id = setInterval(() => {
      const n = Date.now();
      setAgora(n);
      const r = partida.prazo - n;
      const s = Math.ceil(r / 1000);
      if (s !== ultimoSegundo.current && s > 0 && s <= 5) tique(s <= 3);
      definirIntensidade(1 - r / totalMs); // a trilha de suspense cresce conforme o tempo acaba
      ultimoSegundo.current = s;
      if (r <= 0) agir(M.encerrarTempo);
    }, 200);
    return () => clearInterval(id);
  }, [respondendo, partida.pausada, partida.prazo, agir, totalMs]);

  // Teclas 1 a 4 também respondem.
  useEffect(() => {
    if (!respondendo) return undefined;
    const tecla = (e) => {
      if (e.target.closest?.('input, select, textarea, .painel')) return;
      const n = Number(e.key);
      const letra = ROTULOS.indexOf(e.key.toUpperCase());
      if (n >= 1 && n <= 4) escolher(n - 1);
      else if (letra >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey) escolher(letra);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  function escolher(i) {
    parar();
    agir((estado, momento) => M.responder(estado, i, momento));
  }

  function ouvirDeNovo() {
    falar(falasDaPergunta(q).slice(1), { aoItem: marcarLeitura });
  }

  return (
    <div className="tela tela-pergunta">
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel}>
        <JogadorDaVez partida={partida} />
      </Topo>
      <main className="pergunta-corpo">
        <div className="pergunta-barra">
          <span className="chip">{NOME_DISCIPLINA[t.disciplina]}</span>
          <span className="chip">{NOME_CONTEUDO[q.conteudo]}</span>
          <span className="chip chip-valor">{NOME_NIVEL[q.nivel]}: vale {q.pontos} pontos</span>
          <Temporizador restanteMs={restante} totalMs={totalMs} parado={!respondendo} tranquilo={ajustes.tranquilo} />
        </div>
        <div className="pergunta-grade">
          <aside className="pergunta-guia">
            <SrLampada estado="explicando" tranquilo={ajustes.tranquilo} modo2D={ajustes.modo2D} className="sr-guia" />
            <JogadorComSr jogador={jogador} texto="Respondendo agora:" />
            <button type="button" className="botao contorno" onClick={ouvirDeNovo} disabled={lendo || !ajustes.narracao}>
              <Icone nome="repetir" /> Ouvir de novo
            </button>
          </aside>
          <section className="pergunta-conteudo" aria-labelledby="enunciado">
            <div className={`enunciado-cartao ${emLeitura === 'enunciado' ? 'lendo' : ''}`}>
              {q.texto && <p className="texto-apoio">{q.texto}</p>}
              <p className="enunciado" id="enunciado">{q.enunciado}</p>
              <Apoio apoio={q.apoioVisual} />
            </div>
            <p className="estado-leitura" aria-live="polite">
              {lendo ? (ajustes.narracao ? 'Ouça a pergunta. O tempo começa logo depois.' : 'Leia a pergunta. O tempo já vai começar.') : 'Escolha uma resposta.'}
            </p>
            <div className="alternativas" role="group" aria-label="Alternativas">
              {q.alternativas.map((a, i) => (
                <button key={i} type="button" className={`alt alt-${i} ${emLeitura === i ? 'lendo' : ''}`} onClick={() => escolher(i)} disabled={!respondendo || partida.pausada}>
                  <Rotulo indice={i} />
                  <ConteudoAlternativa alternativa={a} />
                  <span className="sr-only">(tecla {i + 1} ou {ROTULOS[i]})</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

// ------------------------------------------------------------ Feedback

export function Feedback({ partida, agir, ajustes, atualizar, abrirPainel }) {
  const r = M.ultimaResposta(partida);
  const q = partida.questoes[r.questaoId];
  const j = partida.jogadores.find((x) => x.id === r.jogadorId);
  const res = M.resumoJogador(partida, j.id);
  const proximo = partida.plano[partida.turno + 1];
  const proximoNome = proximo ? partida.jogadores[proximo.jogador].nome : null;
  const botao = useRef(null);

  useEffect(() => {
    if (partida.pausada) return undefined;
    ({ acerto: somAcerto, erro: somErro, 'sem-resposta': somTempo })[r.situacao]();
    falar(falasDoFeedback(q, r.situacao));
    botao.current?.focus();
    return () => parar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r.turno, partida.pausada]);

  const titulo = { acerto: `Muito bem, ${j.nome}!`, erro: `Quase lá, ${j.nome}!`, 'sem-resposta': 'O nosso tempo terminou!' }[r.situacao];
  const subtitulo = {
    acerto: 'Você conseguiu! Vamos continuar!',
    erro: 'Não tem problema! Aprender também é descobrir!',
    'sem-resposta': 'Não tem problema, teremos novas oportunidades!',
  }[r.situacao];

  return (
    <div className={`tela tela-feedback ${r.situacao}`}>
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel}>
        <div className="da-vez">
          <Avatar indice={j.avatar} tamanho={44} />
          <div>
            <strong>{j.nome}</strong>
            <span>Pergunta {r.rodada + 1} de {M.PERGUNTAS_POR_JOGADOR}</span>
          </div>
        </div>
      </Topo>
      <main className="feedback-corpo">
        <div className="feedback-guia">
          <SrLampada estado={r.situacao === 'acerto' ? 'comemorando' : 'incentivando'} tranquilo={ajustes.tranquilo} modo2D={ajustes.modo2D} className="sr-feedback" />
          <JogadorComSr jogador={j} texto="Resposta de" />
        </div>
        <section className="feedback-texto" aria-live="polite">
          <h1>{titulo}</h1>
          <p className="subtitulo">{subtitulo}</p>
          <p className="rotulo">{r.situacao === 'acerto' ? 'A resposta certa:' : 'A resposta certa é:'}</p>
          <div className="alt certa">
            <Rotulo indice={q.correta} />
            <ConteudoAlternativa alternativa={q.alternativas[q.correta]} />
            <span className="selo-certo"><Icone nome="check" /></span>
          </div>
          {r.situacao === 'erro' && (
            <p className="sua-resposta">
              Sua resposta: <span>{ROTULOS[r.escolha]}</span> <ConteudoAlternativa alternativa={q.alternativas[r.escolha]} />
            </p>
          )}
          <p className="explicacao">{q.explicacao}</p>
        </section>
        <section className="feedback-pontos" aria-label="Pontuação">
          <dl className="conta-pontos">
            <div><dt>Pontos da pergunta</dt><dd>{fmt(r.pontosBase)}</dd></div>
            {partida.config.bonusRapidez && <div><dt>Bônus de rapidez</dt><dd>+{fmt(r.bonus)}</dd></div>}
            <div className="total"><dt>Nesta pergunta</dt><dd>{fmt(r.total)}</dd></div>
          </dl>
          <div className="acumulado">
            <Avatar indice={j.avatar} tamanho={56} />
            <span>Pontuação de {j.nome}</span>
            <strong>{fmt(res.pontos)}</strong>
            <span>{res.acertos} {res.acertos === 1 ? 'acerto' : 'acertos'} em {res.respondidas} {res.respondidas === 1 ? 'pergunta' : 'perguntas'}</span>
          </div>
          <ProgressoIndividual partida={partida} jogadorId={j.id} />
          <Placar partida={partida} destaque={j.id} />
          <button ref={botao} type="button" className="botao primario grande" onClick={() => agir(M.avancar)}>
            {proximoNome ? `Próximo: vez de ${proximoNome}` : 'Ver os resultados'} <Icone nome="seguir" />
          </button>
        </section>
      </main>
    </div>
  );
}

// ------------------------------------------------------------ Resultados individuais

export function Resultados({ partida, agir, ajustes, atualizar, abrirPainel, envio }) {
  useEffect(() => {
    falar([fala('final')]);
    return () => parar();
  }, []);

  return (
    <div className="tela tela-resultados">
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel} />
      <main className="resultados-corpo">
        <h1>Resultado de cada jogador</h1>
        <div className="cartoes-resultado">
          {partida.jogadores.map((j) => {
            const r = M.resumoJogador(partida, j.id);
            return (
              <article className="cartao-resultado" key={j.id} aria-label={`Resultado de ${j.nome}`}>
                <header>
                  <Avatar indice={j.avatar} tamanho={64} />
                  <h2>{j.nome}</h2>
                </header>
                <p className="resultado-pontos"><strong>{fmt(r.pontos)}</strong> pontos</p>
                <dl>
                  <div><dt>Acertos</dt><dd>{r.acertos}</dd></div>
                  <div><dt>Erros</dt><dd>{r.erros}</dd></div>
                  <div><dt>Sem resposta</dt><dd>{r.semResposta}</dd></div>
                  <div><dt>Matemática</dt><dd>{fmt(r.pontosMatematica)} pts</dd></div>
                  <div><dt>Português</dt><dd>{fmt(r.pontosPortugues)} pts</dd></div>
                  <div><dt>Aproveitamento</dt><dd>{r.aproveitamento}%</dd></div>
                </dl>
              </article>
            );
          })}
        </div>
        <div className="resultados-acoes">
          <StatusEnvio envio={envio} />
          <button type="button" className="botao primario grande" onClick={() => agir(M.verPodio)} autoFocus>
            Ver o pódio <Icone nome="seguir" />
          </button>
        </div>
      </main>
    </div>
  );
}

function StatusEnvio({ envio }) {
  if (!envio) return null;
  if (envio.estado === 'enviando') return <p className="status-envio">Salvando os resultados no servidor...</p>;
  if (envio.estado === 'ok') return <p className="status-envio ok"><Icone nome="check" /> Resultados salvos no servidor da escola.</p>;
  return (
    <p className="status-envio falha">
      Não consegui salvar os resultados no servidor. Eles continuam guardados neste computador.
      <button type="button" className="botao-texto" onClick={envio.tentarDeNovo}>Tentar de novo</button>
    </p>
  );
}

// ------------------------------------------------------------ Pódio final

export function Podio({ partida, ajustes, atualizar, abrirPainel, aoNovaPartida, envio }) {
  const ranking = M.ranking(partida);
  const top = ranking.slice(0, 3);
  const demais = ranking.slice(3);
  const palco = useRef(null);
  const [pontos, setPontos] = useState([]);
  const [sem3D, setSem3D] = useState(ajustes.modo2D);
  // Cada rótulo cabe no espaço entre dois blocos, para nunca se sobrepor.
  const larguraRotulo = pontos.length > 1 ? Math.min(230, Math.abs(pontos[1].x - pontos[0].x) * 0.94) : 230;

  useEffect(() => {
    if (ajustes.modo2D) return undefined;
    const p = criarPodio(palco.current, { colocados: top.map((r) => ({ posicao: r.posicao })), tranquilo: ajustes.tranquilo, aoPosicionar: setPontos });
    setSem3D(!p);
    return () => p?.destruir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ajustes.modo2D, ajustes.tranquilo]);

  useEffect(() => {
    if (!ajustes.musica) somCelebracao();
    falar(falasDoFinal(partida.jogadores.map((j) => j.nome)), { esperaMax: 6000 });
    return () => parar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="tela tela-podio">
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel} />
      <main className="podio-corpo">
        <section className="podio-palco" aria-label="Pódio">
          <div className="podio-3d" ref={palco} hidden={sem3D} />
          {sem3D ? (
            <ol className="podio-2d">
              {top.map((r, i) => (
                <li key={r.jogador.id} className={`degrau d${i + 1}`}>
                  <Avatar indice={r.jogador.avatar} tamanho={72} />
                  <strong>{r.jogador.nome}</strong>
                  <span>{fmt(r.pontos)} pontos | {r.acertos} acertos</span>
                  <div className="bloco">{r.posicao}º</div>
                </li>
              ))}
            </ol>
          ) : (
            <ol className="podio-rotulos">
              {top.map((r, i) =>
                pontos[i] ? (
                  <li key={r.jogador.id} style={{ left: pontos[i].x, top: pontos[i].y, width: larguraRotulo }}>
                    <Avatar indice={r.jogador.avatar} tamanho={64} />
                    <strong>{r.posicao}º {r.jogador.nome}</strong>
                    <span>{fmt(r.pontos)} pontos</span>
                    <span>{r.acertos} {r.acertos === 1 ? 'acerto' : 'acertos'}</span>
                  </li>
                ) : null
              )}
            </ol>
          )}
        </section>
        <aside className="podio-lado">
          <SrLampada estado="final" tranquilo={ajustes.tranquilo} modo2D={ajustes.modo2D} className="sr-final" />
          <p className="mensagem-final">Que aventura incrível! Todos vocês participaram, aprenderam e deram o seu melhor. O importante é continuar descobrindo coisas novas!</p>
          {demais.length > 0 && (
            <ol className="demais" aria-label="Demais participantes">
              {demais.map((r) => (
                <li key={r.jogador.id}>
                  <span className="placar-pos">{r.posicao}º</span>
                  <Avatar indice={r.jogador.avatar} tamanho={36} />
                  <span className="placar-nome">{r.jogador.nome}</span>
                  <span className="placar-pts">{fmt(r.pontos)} pts | {r.acertos} acertos</span>
                </li>
              ))}
            </ol>
          )}
          <StatusEnvio envio={envio} />
          <button type="button" className="botao primario grande" onClick={aoNovaPartida}>
            <Icone nome="mais" /> Nova partida
          </button>
        </aside>
      </main>
    </div>
  );
}
