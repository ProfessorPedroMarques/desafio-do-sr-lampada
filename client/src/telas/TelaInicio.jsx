import { useState } from 'react';
import { SrLampada } from '../componentes/SrLampada.jsx';
import { Topo, Dialogo } from '../componentes/Basicos.jsx';
import { Icone } from '../componentes/Graficos.jsx';
import { falar, parar } from '../audio/narrador.js';
import { fala } from '../audio/falas.js';

const PASSOS = [
  'O professor escreve o nome de até 5 jogadores.',
  'O Sr. Lâmpada chama um jogador por vez.',
  'Cada pergunta tem 20 segundos. O tempo começa depois que eu leio a pergunta.',
  'Matemática e Português se revezam. Cada jogador responde 10 perguntas.',
  'Acertar vale 100, 200 ou 300 pontos, conforme a dificuldade. Responder rápido pode dar um bônus.',
];

export function TelaInicio({ ajustes, atualizar, abrirPainel, aoComecar, partidaEmAndamento, aoContinuar, erroBanco, carregando, aoTentarDeNovo }) {
  const [comoJogar, setComoJogar] = useState(false);

  function abrirComoJogar() {
    setComoJogar(true);
    falar([fala('comoJogar')]);
  }

  return (
    <div className="tela tela-inicio">
      <Topo ajustes={ajustes} atualizar={atualizar} abrirPainel={abrirPainel} />
      <main className="inicio-corpo">
        <div className="inicio-texto">
          <h1 className="titulo-jogo">Desafio do Sr.&nbsp;Lâmpada</h1>
          <p className="subtitulo">Vamos aprender brincando?</p>
          {erroBanco ? (
            <div className="aviso" role="alert">
              <p>Não consegui carregar as perguntas. Confira se o servidor do jogo está ligado.</p>
              <button type="button" className="botao contorno" onClick={aoTentarDeNovo}>
                <Icone nome="reiniciar" /> Tentar de novo
              </button>
            </div>
          ) : (
            <div className="inicio-acoes">
              {partidaEmAndamento && (
                <button type="button" className="botao primario grande" onClick={aoContinuar}>
                  <Icone nome="jogar" /> Continuar a partida
                </button>
              )}
              <button type="button" className={`botao grande ${partidaEmAndamento ? 'secundario' : 'primario'}`} onClick={aoComecar} disabled={carregando}>
                <Icone nome={partidaEmAndamento ? 'mais' : 'jogar'} /> {carregando ? 'Carregando perguntas' : partidaEmAndamento ? 'Nova partida' : 'Começar'}
              </button>
              <button type="button" className="botao contorno grande" onClick={abrirComoJogar}>
                <Icone nome="ajuda" /> Como jogar
              </button>
            </div>
          )}
        </div>
        <SrLampada estado="boasVindas" tranquilo={ajustes.tranquilo} modo2D={ajustes.modo2D} className="inicio-sr" />
      </main>
      {comoJogar && (
        <Dialogo
          titulo="Como jogar"
          confirmar="Entendi"
          cancelar="Fechar"
          aoConfirmar={() => { parar(); setComoJogar(false); }}
          aoCancelar={() => { parar(); setComoJogar(false); }}
        >
          <ol className="passos">
            {PASSOS.map((p) => <li key={p}>{p}</li>)}
          </ol>
        </Dialogo>
      )}
    </div>
  );
}
