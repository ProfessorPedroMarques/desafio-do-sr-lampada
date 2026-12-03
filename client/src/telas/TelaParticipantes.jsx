import { useEffect, useRef, useState } from 'react';
import { Topo, Dialogo } from '../componentes/Basicos.jsx';
import { Avatar, AVATARES, Icone, nomeDoAvatar } from '../componentes/Graficos.jsx';
import { SrLampada } from '../componentes/SrLampada.jsx';
import { MAX_JOGADORES, NOME_MAXIMO, PERGUNTAS_POR_JOGADOR, TEMPO_PADRAO, validarJogadores, limparNome } from '../jogo/motor.js';
import { salvarRascunho } from '../estado/armazenamento.js';
import { preparar } from '../audio/narrador.js';
import { falaDaVez, falasDaApresentacao } from '../audio/falas.js';

const NOME_NIVEL = { progressivo: 'Progressivo (fácil até difícil)', 1: 'Só fáceis', 2: 'Só intermediárias', 3: 'Só difíceis' };

/** Garante um avatar diferente para cada jogador (há mais avatares que jogadores). */
function avataresUnicos(lista) {
  const usados = new Set();
  return lista.map((j) => {
    let a = Number.isInteger(j.avatar) && j.avatar >= 0 && j.avatar < AVATARES.length ? j.avatar : 0;
    if (usados.has(a)) a = AVATARES.findIndex((_, k) => !usados.has(k));
    usados.add(a);
    return { ...j, avatar: a };
  });
}

/** Galeria de avatares: cada bichinho só pode ser de um jogador. */
function Galeria({ indiceJogador, jogadores, aoEscolher, aoFechar }) {
  const ref = useRef(null);
  const jogador = jogadores[indiceJogador];
  useEffect(() => {
    const anterior = document.activeElement;
    ref.current?.querySelector('[aria-checked="true"]')?.focus();
    const tecla = (e) => e.key === 'Escape' && aoFechar();
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
      anterior?.focus?.();
    };
  }, [aoFechar]);
  return (
    <div className="fundo-dialogo" onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="dialogo galeria" role="dialog" aria-modal="true" aria-labelledby="titulo-galeria" ref={ref}>
        <h2 id="titulo-galeria">Escolha o avatar {jogador.nome.trim() ? `de ${jogador.nome.trim()}` : `do jogador ${indiceJogador + 1}`}</h2>
        <div className="grade-avatares" role="radiogroup" aria-label="Avatares">
          {AVATARES.map((a, k) => {
            const dono = jogadores.findIndex((j, x) => x !== indiceJogador && j.avatar === k);
            const escolhido = jogador.avatar === k;
            return (
              <button
                key={a.nome}
                type="button"
                role="radio"
                aria-checked={escolhido}
                disabled={dono >= 0}
                className={`opcao-avatar ${escolhido ? 'escolhido' : ''}`}
                onClick={() => aoEscolher(k)}
              >
                <Avatar indice={k} tamanho={84} />
                <span>{a.nome}</span>
                {dono >= 0 && <small>Já é de {jogadores[dono].nome.trim() || `Jogador ${dono + 1}`}</small>}
              </button>
            );
          })}
        </div>
        <div className="dialogo-acoes">
          <button type="button" className="botao contorno" onClick={aoFechar}>Fechar</button>
        </div>
      </div>
    </div>
  );
}

export function TelaParticipantes({ ajustes, atualizar, abrirPainel, rascunhoInicial, aoIniciar, aoVoltar }) {
  const [jogadores, setJogadores] = useState(() => avataresUnicos(rascunhoInicial?.length ? rascunhoInicial : [{ nome: '', avatar: 0 }]));
  const [erros, setErros] = useState({});
  const [duplicados, setDuplicados] = useState(null);
  const [galeria, setGaleria] = useState(null);
  const refs = useRef([]);
  const focarEm = useRef(null);

  useEffect(() => salvarRascunho(jogadores), [jogadores]);
  useEffect(() => {
    if (focarEm.current !== null) {
      refs.current[focarEm.current]?.focus();
      focarEm.current = null;
    }
  });

  function adicionar() {
    if (jogadores.length >= MAX_JOGADORES) return;
    const usados = new Set(jogadores.map((j) => j.avatar));
    const avatar = AVATARES.findIndex((_, i) => !usados.has(i));
    focarEm.current = jogadores.length;
    setJogadores([...jogadores, { nome: '', avatar: Math.max(0, avatar) }]);
  }

  function remover(i) {
    setJogadores(jogadores.filter((_, k) => k !== i));
    setErros({});
    focarEm.current = Math.max(0, i - 1);
  }

  function mudar(i, parcial) {
    setJogadores(jogadores.map((j, k) => (k === i ? { ...j, ...parcial } : j)));
    if (erros[i]) setErros({ ...erros, [i]: null });
  }

  // Adianta a voz com os nomes enquanto o professor digita: quando a partida
  // começar, o Sr. Lâmpada já sabe falar o nome de cada criança.
  function prepararVozDosNomes(i) {
    const nome = limparNome(jogadores[i]?.nome);
    const todos = jogadores.map((j) => limparNome(j.nome)).filter(Boolean);
    if (!nome) return;
    preparar([falaDaVez(nome), falasDaApresentacao(todos)[1]], 'agora');
  }

  function escolherAvatar(i, a) {
    if (jogadores.some((j, k) => k !== i && j.avatar === a)) return;
    mudar(i, { avatar: a });
    setGaleria(null);
  }

  function comecar(ignorarDuplicados = false) {
    const lista = jogadores.map((j) => ({ ...j, nome: limparNome(j.nome) }));
    const v = validarJogadores(lista);
    if (!v.ok) {
      const novos = {};
      v.erros.forEach((e) => e.indice !== null && (novos[e.indice] = e.motivo));
      setErros(novos);
      const primeiro = v.erros.find((e) => e.indice !== null);
      if (primeiro) refs.current[primeiro.indice]?.focus();
      return;
    }
    if (v.duplicados.length && !ignorarDuplicados) {
      setDuplicados(v.duplicados);
      return;
    }
    aoIniciar(lista);
  }

  const vagas = Array.from({ length: MAX_JOGADORES }, (_, i) => i);

  return (
    <div className="tela tela-participantes">
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel} />
      <main className="participantes-corpo">
        <div className="participantes-cabeca">
          <SrLampada estado="boasVindas" tranquilo={ajustes.tranquilo} modo2D={ajustes.modo2D} className="sr-pequeno" />
          <div>
            <h1>Quem vai participar do desafio?</h1>
            <p className="subtitulo">Vamos conhecer nossos jogadores!</p>
          </div>
        </div>

        <form className="vagas" onSubmit={(e) => { e.preventDefault(); comecar(); }} noValidate>
          {vagas.map((i) => {
            const j = jogadores[i];
            if (!j) {
              return (
                <div className="vaga vazia" key={i}>
                  <span className="vaga-rotulo">Jogador {i + 1}</span>
                  <button type="button" className="botao contorno" onClick={adicionar} disabled={i !== jogadores.length}>
                    <Icone nome="mais" /> Adicionar
                  </button>
                </div>
              );
            }
            const idErro = `erro-${i}`;
            return (
              <div className={`vaga ${erros[i] ? 'com-erro' : ''}`} key={i}>
                <span className="vaga-rotulo">Jogador {i + 1}</span>
                <button type="button" className="avatar-botao" onClick={() => setGaleria(i)} title="Escolher avatar">
                  <Avatar indice={j.avatar} tamanho={84} titulo={`Avatar do jogador ${i + 1}: ${nomeDoAvatar(j.avatar)}`} />
                  <span className="avatar-legenda">
                    {nomeDoAvatar(j.avatar)}
                    <span className="avatar-trocar">Trocar avatar</span>
                  </span>
                </button>
                <label className="sr-only" htmlFor={`nome-${i}`}>Nome do jogador {i + 1}</label>
                <input
                  id={`nome-${i}`}
                  ref={(el) => (refs.current[i] = el)}
                  className="campo-nome"
                  value={j.nome}
                  maxLength={NOME_MAXIMO}
                  placeholder="Nome do aluno"
                  autoComplete="off"
                  aria-invalid={!!erros[i]}
                  aria-describedby={erros[i] ? idErro : undefined}
                  onChange={(e) => mudar(i, { nome: e.target.value })}
                  onBlur={() => prepararVozDosNomes(i)}
                />
                {erros[i] && <span className="erro-campo" id={idErro}>{erros[i]}</span>}
                <button type="button" className="botao-texto" onClick={() => remover(i)}>
                  <Icone nome="lixeira" /> Remover
                </button>
              </div>
            );
          })}

          <div className="participantes-rodape">
            <ul className="resumo-regras" aria-label="Regras desta partida">
              <li>{PERGUNTAS_POR_JOGADOR} perguntas para cada jogador</li>
              <li>{TEMPO_PADRAO} segundos por pergunta</li>
              <li>Nível: {NOME_NIVEL[ajustes.nivel]}</li>
              <li>Bônus de rapidez: {ajustes.bonusRapidez ? 'ligado' : 'desligado'}</li>
            </ul>
            <div className="participantes-acoes">
              <button type="button" className="botao contorno" onClick={aoVoltar}>Voltar</button>
              <button type="submit" className="botao primario grande" disabled={jogadores.length === 0}>
                <Icone nome="jogar" /> Começar a aventura
              </button>
            </div>
          </div>
        </form>
      </main>

      {galeria !== null && jogadores[galeria] && (
        <Galeria indiceJogador={galeria} jogadores={jogadores} aoEscolher={(a) => escolherAvatar(galeria, a)} aoFechar={() => setGaleria(null)} />
      )}

      {duplicados && (
        <Dialogo
          titulo="Nomes repetidos"
          confirmar="Continuar assim"
          cancelar="Corrigir os nomes"
          aoCancelar={() => {
            setDuplicados(null);
            refs.current[duplicados[0][1]]?.focus();
          }}
          aoConfirmar={() => {
            setDuplicados(null);
            comecar(true);
          }}
        >
          <p>
            {duplicados.map(([a, b]) => `Jogador ${a + 1} e jogador ${b + 1} têm o mesmo nome (${limparNome(jogadores[a].nome)}).`).join(' ')}
          </p>
          <p>Se forem crianças diferentes, você pode continuar: os avatares ajudam a diferenciar.</p>
        </Dialogo>
      )}
    </div>
  );
}
