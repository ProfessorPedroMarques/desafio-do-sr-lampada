import { useEffect, useRef, useState } from 'react';
import * as M from '../jogo/motor.js';
import { Chave, Dialogo } from '../componentes/Basicos.jsx';
import { Avatar, Icone } from '../componentes/Graficos.jsx';
import { falar, parar, opcoesDeVoz, descricaoVozAtual, aoMudarVozes, iniciarNarrador, suportaVoz, atualizarEstadoDaVoz } from '../audio/narrador.js';
import { fala, NOME_DISCIPLINA } from '../audio/falas.js';
import { buscarConfig, entrarProfessor, listarPartidas, passeGuardado, guardarPasse } from '../estado/api.js';

const FASES = {
  apresentacao: 'Apresentando os jogadores',
  suaVez: 'Chamando o jogador',
  lendo: 'Lendo a pergunta (tempo ainda parado)',
  respondendo: 'Respondendo',
  feedback: 'Mostrando a resposta',
  resultados: 'Partida terminada',
  podio: 'Partida terminada',
};

/**
 * Painel do professor: abre por cima do jogo sem interromper a partida.
 * Controla a partida, mostra o progresso de cada aluno e reúne os ajustes.
 */
export function PainelProfessor({ partida, ajustes, atualizar, fechar, agir, aoReiniciar, aoCancelar }) {
  const [confirmar, setConfirmar] = useState(null);
  // Na internet, o painel e os resultados ficam atrás da senha do professor.
  const [config, setConfig] = useState(null);
  const [passe, setPasse] = useState(passeGuardado());
  const [senha, setSenha] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [historico, setHistorico] = useState(null);
  useEffect(() => {
    buscarConfig()
      .then(setConfig)
      .catch(() => setConfig({ exigeSenha: false }));
  }, []);
  const bloqueado = config?.exigeSenha && !passe;

  async function entrar(e) {
    e.preventDefault();
    setErroSenha('');
    try {
      const p = await entrarProfessor(senha);
      guardarPasse(p);
      setPasse(p);
      setSenha('');
    } catch (erro) {
      setErroSenha(erro.message);
    }
  }

  async function verResultados() {
    setHistorico({ carregando: true });
    try {
      setHistorico({ lista: await listarPartidas(passe) });
    } catch (erro) {
      if (/senha/i.test(erro.message)) {
        guardarPasse('');
        setPasse('');
      }
      setHistorico({ erro: erro.message });
    }
  }
  const [opcoes, setOpcoes] = useState(opcoesDeVoz());
  const [descricao, setDescricao] = useState(descricaoVozAtual());
  const ref = useRef(null);

  useEffect(() => {
    const atualizarVozes = () => {
      setOpcoes(opcoesDeVoz());
      setDescricao(descricaoVozAtual());
    };
    iniciarNarrador().then(atualizarVozes);
    return aoMudarVozes(atualizarVozes);
  }, []);
  // A descrição acompanha a escolha do professor.
  // (espera o App repassar o ajuste ao narrador antes de ler a descrição)
  // e acompanha quantas falas já estão prontas enquanto o painel está aberto.
  useEffect(() => {
    let vivo = true;
    const atualizar = () => atualizarEstadoDaVoz().then(() => vivo && setDescricao(descricaoVozAtual()));
    const id = setTimeout(atualizar, 0);
    const intervalo = setInterval(atualizar, 4000);
    return () => {
      vivo = false;
      clearTimeout(id);
      clearInterval(intervalo);
    };
  }, [ajustes.vozId, ajustes.narracao, ajustes.timbre]);
  useEffect(() => {
    const anterior = document.activeElement;
    ref.current?.querySelector('h2')?.focus();
    const tecla = (e) => e.key === 'Escape' && !confirmar && fechar();
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
      anterior?.focus?.();
    };
  }, [fechar, confirmar]);

  const emAndamento = partida && !['resultados', 'podio'].includes(partida.fase);
  const t = partida && M.turnoAtual(partida);
  const j = partida && M.jogadorAtual(partida);

  return (
    <div className="fundo-painel" onClick={(e) => e.target === e.currentTarget && fechar()}>
      <aside className="painel" role="dialog" aria-modal="true" aria-labelledby="titulo-painel" ref={ref}>
        <div className="painel-topo">
          <h2 id="titulo-painel" tabIndex={-1}>Painel do professor</h2>
          <button type="button" className="redondo" onClick={fechar} title="Fechar painel">
            <Icone nome="fechar" />
            <span className="sr-only">Fechar painel</span>
          </button>
        </div>

        {config === null ? (
          <p className="nota">Carregando...</p>
        ) : bloqueado ? (
          <form className="painel-secao entrada-professor" onSubmit={entrar}>
            <h3>Área do professor</h3>
            <p className="nota">Digite a senha do professor para abrir o painel e os resultados.</p>
            <label className="campo">
              Senha
              <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" autoFocus />
            </label>
            {erroSenha && <p className="erro-campo" role="alert">{erroSenha}</p>}
            <button type="submit" className="botao primario">Entrar</button>
          </form>
        ) : (
        <>
        <section className="painel-secao" aria-labelledby="p-partida">
          <h3 id="p-partida">Partida</h3>
          {!partida ? (
            <p className="nota">Nenhuma partida em andamento. Cadastre os jogadores para começar.</p>
          ) : (
            <>
              <p className="estado-partida">
                {partida.pausada ? <strong>Pausada. </strong> : null}
                {FASES[partida.fase]}
                {emAndamento && t && (
                  <>
                    <br />Vez de <strong>{j.nome}</strong>, rodada {t.rodada + 1} de {M.PERGUNTAS_POR_JOGADOR} ({NOME_DISCIPLINA[t.disciplina]}), resposta {partida.turno + 1} de {partida.plano.length}
                  </>
                )}
              </p>
              {emAndamento && (
                <div className="painel-botoes">
                  {partida.pausada ? (
                    <button type="button" className="botao primario" onClick={() => agir(M.retomar)}>
                      <Icone nome="jogar" /> Retomar
                    </button>
                  ) : (
                    <button type="button" className="botao secundario" onClick={() => { parar(); agir(M.pausar); }}>
                      <Icone nome="pausa" /> Pausar
                    </button>
                  )}
                  {partida.fase === 'lendo' && !partida.pausada && (
                    <button type="button" className="botao contorno" onClick={() => parar()} title="Para a leitura e já começa o tempo">
                      <Icone nome="pular" /> Pular leitura
                    </button>
                  )}
                  <button type="button" className="botao contorno" onClick={() => setConfirmar('reiniciar')}>
                    <Icone nome="reiniciar" /> Reiniciar rodada
                  </button>
                  <button type="button" className="botao contorno" onClick={() => setConfirmar('cancelar')}>
                    <Icone nome="fechar" /> Cancelar e editar jogadores
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {partida && (
          <section className="painel-secao" aria-labelledby="p-alunos">
            <h3 id="p-alunos">Progresso dos alunos</h3>
            <table className="tabela-progresso">
              <thead>
                <tr><th scope="col">Aluno</th><th scope="col">Feitas</th><th scope="col">Acertos</th><th scope="col">Erros</th><th scope="col">Sem resp.</th><th scope="col">Pontos</th></tr>
              </thead>
              <tbody>
                {partida.jogadores.map((jog) => {
                  const r = M.resumoJogador(partida, jog.id);
                  return (
                    <tr key={jog.id} className={emAndamento && j?.id === jog.id ? 'atual' : ''}>
                      <th scope="row"><Avatar indice={jog.avatar} tamanho={28} /> {jog.nome}</th>
                      <td>{r.respondidas}/{M.PERGUNTAS_POR_JOGADOR}</td>
                      <td>{r.acertos}</td>
                      <td>{r.erros}</td>
                      <td>{r.semResposta}</td>
                      <td>{r.pontos.toLocaleString('pt-BR')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        <section className="painel-secao" aria-labelledby="p-regras">
          <h3 id="p-regras">Regras da partida</h3>
          {emAndamento && <p className="nota">Valem a partir da próxima partida, para não mudar as regras no meio do jogo.</p>}
          <Chave ligada={ajustes.bonusRapidez} aoMudar={(v) => atualizar({ bonusRapidez: v })} descricao="Até 50 pontos a mais para quem acerta rápido.">
            Bônus de rapidez
          </Chave>
          <label className="campo">
            Dificuldade das perguntas
            <select value={ajustes.nivel} onChange={(e) => atualizar({ nivel: e.target.value })}>
              <option value="progressivo">Progressiva: fáceis, depois intermediárias, depois difíceis</option>
              <option value="1">Só fáceis (100 pontos)</option>
              <option value="2">Só intermediárias (200 pontos)</option>
              <option value="3">Só difíceis (300 pontos)</option>
            </select>
          </label>
        </section>

        <section className="painel-secao" aria-labelledby="p-som">
          <h3 id="p-som">Voz e sons</h3>
          <Chave ligada={ajustes.narracao} aoMudar={(v) => atualizar({ narracao: v })}>Narração do Sr. Lâmpada</Chave>
          <Chave ligada={ajustes.musica} aoMudar={(v) => atualizar({ musica: v })} descricao="Desligar a música não desliga a narração.">
            Música de fundo
          </Chave>
          <Chave ligada={ajustes.sons} aoMudar={(v) => atualizar({ sons: v })}>Efeitos sonoros</Chave>
          {[
            ['volume', 'Volume geral'],
            ['volumeVoz', 'Voz do Sr. Lâmpada'],
            ['volumeMusica', 'Música'],
            ['volumeEfeitos', 'Efeitos sonoros'],
          ].map(([chave, rotulo]) => (
            <label className="campo" key={chave}>
              {rotulo}: {Math.round(ajustes[chave] * 100)}%
              <input type="range" min="0" max="1" step="0.05" value={ajustes[chave]} onChange={(e) => atualizar({ [chave]: Number(e.target.value) })} />
            </label>
          ))}
          <p className="nota">Enquanto o Sr. Lâmpada fala, a música abaixa sozinha.</p>
          <label className="campo">
            Voz do Sr. Lâmpada
            <select value={opcoes.some((o) => o.id === ajustes.vozId) ? ajustes.vozId : 'auto'} onChange={(e) => atualizar({ vozId: e.target.value })}>
              {opcoes.map((o) => (
                <option key={o.id} value={o.id}>{o.nome}</option>
              ))}
            </select>
          </label>
          {ajustes.vozId === 'auto' && opcoes[0]?.nome.includes('offline') && (
            <label className="campo">
              Jeito da voz
              <select value={ajustes.timbre} onChange={(e) => atualizar({ timbre: e.target.value })}>
                <option value="desenho">Voz de desenho animado (mais aguda e animada)</option>
                <option value="natural">Voz natural</option>
              </select>
            </label>
          )}
          <p className="nota" aria-live="polite">Em uso: {descricao}</p>
          {!opcoes.some((o) => o.id === 'piper') && (
            <p className="nota">A voz offline não está instalada. Para instalar, rode "npm run voz:instalar" no computador do jogo. Enquanto isso, o Microsoft Edge oferece a voz neural Antonio (precisa de internet).</p>
          )}
          {ajustes.vozId?.startsWith('nav:') && (
            <label className="campo">
              Velocidade da fala: {ajustes.velocidade.toFixed(2).replace('.', ',')}
              <input type="range" min="0.7" max="1.3" step="0.05" value={ajustes.velocidade} onChange={(e) => atualizar({ velocidade: Number(e.target.value) })} />
            </label>
          )}
          <button
            type="button"
            className="botao contorno"
            onClick={() => falar([fala('teste')]).then(() => setDescricao(descricaoVozAtual()))}
            disabled={partida?.fase === 'lendo' && !partida.pausada}
            title={partida?.fase === 'lendo' ? 'Espere o Sr. Lâmpada terminar de ler a pergunta' : undefined}
          >
            <Icone nome="volume" /> Testar a voz
          </button>
          {!suportaVoz() && !opcoes.some((o) => o.id === 'piper') && (
            <p className="nota">Este navegador não tem narração por voz. O jogo funciona normalmente com os textos na tela.</p>
          )}
        </section>

        <section className="painel-secao" aria-labelledby="p-acess">
          <h3 id="p-acess">Acessibilidade</h3>
          <Chave ligada={ajustes.tranquilo} aoMudar={(v) => atualizar({ tranquilo: v })} descricao="Menos movimento, sem marcação do tempo, sons mais baixos.">
            Modo Tranquilo
          </Chave>
          <Chave ligada={ajustes.tiqueNoTranquilo} aoMudar={(v) => atualizar({ tiqueNoTranquilo: v })} desabilitada={!ajustes.tranquilo} descricao="Só vale com o Modo Tranquilo ligado.">
            Marcação do tempo no Modo Tranquilo
          </Chave>
          <Chave ligada={ajustes.modo2D} aoMudar={(v) => atualizar({ modo2D: v })} descricao="Para computadores mais lentos.">
            Personagem em 2D
          </Chave>
        </section>

        <section className="painel-secao" aria-labelledby="p-resultados">
          <h3 id="p-resultados">Resultados salvos</h3>
          <button type="button" className="botao contorno" onClick={verResultados}>
            <Icone nome="grafico" /> Ver as últimas partidas
          </button>
          {historico?.carregando && <p className="nota">Carregando...</p>}
          {historico?.erro && <p className="nota" role="alert">{historico.erro}</p>}
          {historico?.lista && historico.lista.length === 0 && <p className="nota">Nenhuma partida salva ainda.</p>}
          {historico?.lista?.length > 0 && (
            <ol className="historico">
              {historico.lista.slice(0, 10).map((p) => (
                <li key={p.id}>
                  <strong>{new Date(p.finalizadaEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</strong>
                  <span>{p.participantes.map((x) => `${x.posicao}º ${x.nome} (${x.pontos.toLocaleString('pt-BR')} pts, ${x.acertos} acertos)`).join(' · ')}</span>
                </li>
              ))}
            </ol>
          )}
          {config?.exigeSenha && passe && (
            <button type="button" className="botao-texto" onClick={() => { guardarPasse(''); setPasse(''); setHistorico(null); }}>
              Sair da área do professor
            </button>
          )}
        </section>
        </>
        )}
      </aside>

      {confirmar === 'reiniciar' && (
        <Dialogo
          titulo="Reiniciar a rodada?"
          confirmar="Reiniciar"
          aoCancelar={() => setConfirmar(null)}
          aoConfirmar={() => { setConfirmar(null); aoReiniciar(); }}
        >
          <p>Os mesmos jogadores começam de novo, com novas perguntas. Os pontos desta partida serão apagados.</p>
        </Dialogo>
      )}
      {confirmar === 'cancelar' && (
        <Dialogo
          titulo="Cancelar a partida?"
          confirmar="Cancelar a partida"
          aoCancelar={() => setConfirmar(null)}
          aoConfirmar={() => { setConfirmar(null); aoCancelar(); }}
        >
          <p>A partida será encerrada sem salvar os pontos. Você volta para a tela de jogadores, com os nomes já preenchidos.</p>
        </Dialogo>
      )}
    </div>
  );
}
