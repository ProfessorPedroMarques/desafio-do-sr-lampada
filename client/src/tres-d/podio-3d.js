// Pódio 3D do ranking final: blocos com cantos arredondados, números e
// título em letras 3D (Fredoka), medalhas e estrelas. Anima uma vez e para.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { carregarFonte3D } from './fonte-3d.js';
import { suportaWebGL } from './sr-lampada-3d.js';

// Coluna de cada colocado: 1º no centro, 2º à esquerda, 3º à direita.
const COLUNAS = [
  { x: 0, altura: 2.0, cor: '#F5CB8A', medalha: '#EFB65C' },
  { x: -2.6, altura: 1.45, cor: '#CFE0EF', medalha: '#C3CED8' },
  { x: 2.6, altura: 1.0, cor: '#EFD2BF', medalha: '#D9A784' },
];
const ROXO = '#4E3D7A';

const material = (cor, extra = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...extra });
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

function formaEstrela(r = 0.2) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const raio = i % 2 === 0 ? r : r * 0.48;
    i === 0 ? s.moveTo(Math.cos(a) * raio, Math.sin(a) * raio) : s.lineTo(Math.cos(a) * raio, Math.sin(a) * raio);
  }
  return s;
}

/**
 * colocados: [{ posicao }] na ordem do ranking (no máximo 3 usados).
 * aoPosicionar(pontos): devolve, em pixels, o topo de cada coluna para
 * posicionar nomes e avatares em HTML (texto real, legível e acessível).
 */
export function criarPodio(container, { colocados, titulo = 'PARABÉNS!', tranquilo = false, aoPosicionar }) {
  if (!suportaWebGL()) return null;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(0, 3.6, 11);
  camera.lookAt(0, 2.25, 0);
  cena.add(new THREE.HemisphereLight('#FFF8EC', '#C9D6E2', 1.6));
  const luz = new THREE.DirectionalLight('#FFFFFF', 1.6);
  luz.position.set(3, 6, 6);
  cena.add(luz);

  const calmo = tranquilo || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const usados = COLUNAS.slice(0, Math.min(3, colocados.length));

  // Chão suave
  const chao = new THREE.Mesh(new THREE.CircleGeometry(5.9, 48), material('#F3EEE4', { roughness: 1 }));
  chao.rotation.x = -Math.PI / 2;
  cena.add(chao);

  const blocos = usados.map((c) => {
    const g = new THREE.Group();
    g.position.x = c.x;
    const caixa = new THREE.Mesh(new RoundedBoxGeometry(2.2, c.altura, 1.6, 4, 0.14), material(c.cor));
    caixa.position.y = c.altura / 2;
    g.add(caixa);
    const medalha = new THREE.Group();
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 40), material(c.medalha, { metalness: 0.15, roughness: 0.35 }));
    disco.rotation.x = Math.PI / 2;
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 10, 40), material('#FFFFFF', { roughness: 0.4 }));
    medalha.add(disco, aro);
    medalha.position.set(0, c.altura + 0.55, 0.2);
    g.add(medalha);
    g.userData = { altura: c.altura, medalha };
    cena.add(g);
    return g;
  });

  // Estrelas ao redor do primeiro lugar
  const estrelas = [];
  if (!calmo) {
    const geo = new THREE.ExtrudeGeometry(formaEstrela(), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
    geo.center();
    [[-1.0, 3.3], [1.1, 3.6], [0.2, 4.1]].forEach(([x, y], i) => {
      const m = new THREE.Mesh(geo, material('#F3BE6A', { emissive: '#F3BE6A', emissiveIntensity: 0.25 }));
      m.position.set(x, y, 0.4);
      m.scale.setScalar(0.001);
      m.userData.atraso = 1.3 + i * 0.15;
      cena.add(m);
      estrelas.push(m);
    });
  }

  // Letras e números 3D (quando a fonte carregar)
  const textos = [];
  carregarFonte3D()
    .then((fonte) => {
      const fazer = (texto, tamanho, cor) => {
        const geo = new TextGeometry(texto, { font: fonte, size: tamanho, depth: tamanho * 0.22, curveSegments: 6, bevelEnabled: true, bevelThickness: tamanho * 0.04, bevelSize: tamanho * 0.025, bevelSegments: 2 });
        geo.center();
        return new THREE.Mesh(geo, material(cor, { roughness: 0.45 }));
      };
      blocos.forEach((b, i) => {
        const num = fazer(String(colocados[i].posicao), 0.62, ROXO);
        num.position.set(0, b.userData.altura / 2, 0.86);
        num.scale.setScalar(1.1);
        b.add(num);
      });
      const t = fazer(titulo, 0.72, ROXO);
      t.position.set(0, 5.25, -0.6);
      cena.add(t);
      textos.push(t);
      desenhar();
    })
    .catch(() => {
      /* Sem fonte 3D: o pódio continua sem os números em relevo. */
    });

  const relogio = new THREE.Clock();
  let rodando = false;

  function posicionarRotulos() {
    if (!aoPosicionar) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    const pontos = blocos.map((b) => {
      const v = new THREE.Vector3(b.position.x, b.userData.altura * b.scale.y + 1.0, 0).project(camera);
      return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
    });
    aoPosicionar(pontos);
  }

  function desenhar() {
    renderer.render(cena, camera);
  }

  function quadro() {
    if (!rodando) return;
    const t = relogio.getElapsedTime();
    // Blocos sobem do 3º para o 1º
    blocos.forEach((b, i) => {
      const ordem = blocos.length - 1 - i;
      const p = calmo ? 1 : Math.min(1, Math.max(0, (t - ordem * 0.35) / 0.8));
      b.scale.y = Math.max(0.001, easeOut(p));
      b.userData.medalha.visible = p > 0.95;
      b.userData.medalha.rotation.y = calmo ? 0 : Math.max(0, 1.8 - t) * 1.2;
    });
    estrelas.forEach((m) => {
      const p = Math.min(1, Math.max(0, (t - m.userData.atraso) / 0.5));
      m.scale.setScalar(Math.max(0.001, easeOut(p)));
      m.rotation.y = Math.max(0, 3 - t) * 0.8;
    });
    posicionarRotulos();
    desenhar();
    if (t > 3.2 || calmo) {
      rodando = false; // anima uma vez e para
      return;
    }
    requestAnimationFrame(quadro);
  }

  function redimensionar() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    // Em telas estreitas, afasta a câmera para caber o pódio inteiro.
    camera.position.z = w / h < 1.35 ? 11.5 * (1.35 / (w / h)) : 11.5;
    camera.lookAt(0, 2.25, 0);
    camera.updateProjectionMatrix();
    posicionarRotulos();
    desenhar();
  }

  const ro = new ResizeObserver(redimensionar);
  ro.observe(container);
  redimensionar();
  rodando = true;
  requestAnimationFrame(quadro);

  return {
    destruir() {
      rodando = false;
      ro.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
