import { useEffect, useRef, useState } from 'react';
import { criarSrLampada } from '../tres-d/sr-lampada-3d.js';
import { srLampadaSVG } from '../tres-d/sr-lampada-2d.js';
import { aoMudarFala, estaFalando, aoMudarEspera, estaEsperandoVoz } from '../audio/narrador.js';
import { nivelDaVoz } from '../audio/mixer.js';
import { Pincelada } from './Graficos.jsx';

/**
 * Sr. Lâmpada em 3D, com a pincelada de luz atrás e a cabeça iluminada.
 * Se o aparelho não tiver 3D (ou o professor escolher o modo leve), mostra
 * a versão 2D, que também brilha.
 * - A boca e a luz da cabeça acompanham a narração automaticamente.
 * - celebrar: mude o valor (ex.: número da rodada) para uma breve
 *   comemoração de luz.
 */
export function SrLampada({ estado = 'boasVindas', tranquilo = false, modo2D = false, celebrar = null, className = '' }) {
  const ref = useRef(null);
  const instancia = useRef(null);
  const [sem3D, setSem3D] = useState(modo2D);
  const [falando, setFalando] = useState(estaFalando());
  const [esperando, setEsperando] = useState(estaEsperandoVoz());

  useEffect(() => aoMudarFala(setFalando), []);
  useEffect(() => aoMudarEspera(setEsperando), []);

  useEffect(() => {
    if (modo2D) {
      setSem3D(true);
      return undefined;
    }
    let inst = null;
    try {
      inst = criarSrLampada(ref.current, { estado, tranquilo });
    } catch (e) {
      console.warn('Sr. Lâmpada 3D indisponível; usando 2D.', e);
    }
    instancia.current = inst;
    setSem3D(!inst);
    if (inst) {
      inst.definirFonteDeVoz(nivelDaVoz);
      if (estaFalando()) inst.definirFalando(true);
    }
    const desligar = aoMudarFala((v) => inst?.definirFalando(v));
    return () => {
      desligar();
      inst?.destruir();
      instancia.current = null;
    };
    // O modelo é criado uma vez por tela; estado e modo mudam pelos efeitos abaixo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo2D]);

  useEffect(() => {
    instancia.current?.definirEstado(estado);
  }, [estado]);

  useEffect(() => {
    instancia.current?.definirTranquilo(tranquilo);
  }, [tranquilo]);

  useEffect(() => {
    if (celebrar !== null && celebrar !== undefined) instancia.current?.celebrar();
  }, [celebrar]);

  return (
    <div className={`sr-lampada ${className} ${falando ? 'falando' : ''} estado-${estado}`}>
      <Pincelada />
      <div className="sr-3d" ref={ref} hidden={sem3D} />
      {sem3D && <div className="sr-2d" role="img" aria-label="Sr. Lâmpada" dangerouslySetInnerHTML={{ __html: srLampadaSVG(estado) }} />}
      {esperando && (
        <span className="sr-espera" role="status">
          <span className="pontinhos" aria-hidden="true"><i /><i /><i /></span> Só um instante
        </span>
      )}
    </div>
  );
}
