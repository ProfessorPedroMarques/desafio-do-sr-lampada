// Sr. Lâmpada em 3D (Three.js). Modelo construído em código, sem arquivos
// externos: leve para computadores escolares e tablets.
import * as THREE from 'three';

const COR = {
  vidro: '#FFF5E2',
  brilho: '#FFC970',
  traco: '#2E4A6B',
  rosca: '#B9CCDA',
  roscaEscura: '#8FA8BC',
  lapis: '#F3C77E',
  faixa: '#CDBFE6',
  madeira: '#F1DDBE',
  grafite: '#4E3D7A',
  bochecha: '#F2B5A3',
  mao: '#FFF3DC',
  boca: '#5A3E5E',
  lingua: '#E99A9A',
  estrela: '#F3BE6A',
};

const EXPRESSOES = {
  boasVindas: { olhos: 'abertos', boca: 'sorriso', sobrancelha: 0, brilho: 0.22 },
  explicando: { olhos: 'abertos', boca: 'falando', sobrancelha: 0.06, brilho: 0.22 },
  comemorando: { olhos: 'felizes', boca: 'aberta', sobrancelha: 0, brilho: 0.6 },
  incentivando: { olhos: 'abertos', boca: 'suave', sobrancelha: -1, brilho: 0.3 },
  explicacao: { olhos: 'abertos', boca: 'falando', sobrancelha: 0.06, brilho: 0.26 },
  final: { olhos: 'felizes', boca: 'aberta', sobrancelha: 0, brilho: 0.65 },
};

export function suportaWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function mat(cor, extra = {}) {
  return new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55, metalness: 0, ...extra });
}

// Raio do bulbo em cada altura (perfil usado no torno).
const PERFIL = [
  [0.3, -0.55], [0.31, -0.45], [0.36, -0.3], [0.5, -0.12], [0.66, 0.08], [0.75, 0.32],
  [0.77, 0.5], [0.73, 0.72], [0.62, 0.92], [0.42, 1.07], [0.2, 1.14], [0.001, 1.16],
];
function raioEm(y) {
  for (let i = 0; i < PERFIL.length - 1; i++) {
    const [r1, y1] = PERFIL[i];
    const [r2, y2] = PERFIL[i + 1];
    if (y >= y1 && y <= y2) return r1 + ((y - y1) / (y2 - y1)) * (r2 - r1);
  }
  return 0.5;
}
// Coloca um elemento do rosto sobre a superfície do bulbo, voltado para fora.
function noRosto(obj, x, y, afastamento = 0.012) {
  const r = raioEm(y);
  const z = Math.sqrt(Math.max(r * r - x * x, 0.01));
  const n = new THREE.Vector3(x, 0, z).normalize();
  obj.position.set(x + n.x * afastamento, y, z + n.z * afastamento);
  obj.lookAt(obj.position.clone().add(n));
  return obj;
}

function formaEstrela(r = 0.22) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const raio = i % 2 === 0 ? r : r * 0.48;
    const p = [Math.cos(a) * raio, Math.sin(a) * raio];
    i === 0 ? s.moveTo(...p) : s.lineTo(...p);
  }
  s.closePath();
  return s;
}

const suave = (atual, alvo, dt, vel = 7) => atual + (alvo - atual) * (1 - Math.exp(-dt * vel));
const easeOutBack = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

export function criarSrLampada(container, { estado = 'boasVindas', tranquilo = false } = {}) {
  if (!suportaWebGL()) return null;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.35, 8.2);
  camera.lookAt(0, 0.2, 0);

  cena.add(new THREE.HemisphereLight('#FFF8EC', '#C9D6E2', 1.5));
  const luzPrincipal = new THREE.DirectionalLight('#FFFFFF', 1.7);
  luzPrincipal.position.set(2.5, 3, 4);
  cena.add(luzPrincipal);
  const luzLavanda = new THREE.DirectionalLight('#E8E1F2', 0.7);
  luzLavanda.position.set(-3, 1, 2);
  cena.add(luzLavanda);

  const raiz = new THREE.Group();
  cena.add(raiz);
  const corpo = new THREE.Group();
  raiz.add(corpo);
  const cabeca = new THREE.Group();
  cabeca.position.y = 0.55;
  corpo.add(cabeca);

  // Bulbo
  const pontos = new THREE.SplineCurve(PERFIL.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48);
  const matVidro = mat(COR.vidro, { roughness: 0.3, emissive: COR.brilho, emissiveIntensity: 0.22 });
  cabeca.add(new THREE.Mesh(new THREE.LatheGeometry(pontos, 56), matVidro));

  // Reflexo no vidro
  const reflexo = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.035, 8, 24, Math.PI * 0.32),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.85 })
  );
  noRosto(reflexo, -0.42, 0.78, 0.0);
  reflexo.rotation.z += 1.35;
  cabeca.add(reflexo);

  // Topete: o filamento cursivo da logo vira um cachinho
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.1, 0), new THREE.Vector3(0.0, 1.3, 0.02), new THREE.Vector3(0.1, 1.44, 0.04),
    new THREE.Vector3(0.24, 1.4, 0.05), new THREE.Vector3(0.26, 1.27, 0.04), new THREE.Vector3(0.15, 1.24, 0.03),
    new THREE.Vector3(0.12, 1.32, 0.02),
  ]);
  const matTraco = mat(COR.traco, { roughness: 0.6 });
  cabeca.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 64, 0.036, 10), matTraco));
  const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), matTraco);
  ponta.position.copy(curva.getPoint(1));
  cabeca.add(ponta);

  // Rosto
  const rosto = new THREE.Group();
  cabeca.add(rosto);
  const geoOlho = new THREE.SphereGeometry(1, 20, 16);
  const olhos = [-0.24, 0.24].map((x) => {
    const g = new THREE.Group();
    const o = new THREE.Mesh(geoOlho, matTraco);
    o.scale.set(0.085, 0.115, 0.045);
    const luz = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), new THREE.MeshBasicMaterial({ color: '#fff' }));
    luz.position.set(0.03, 0.045, 0.04);
    g.add(o, luz);
    noRosto(g, x, 0.5);
    rosto.add(g);
    return g;
  });
  const olhosFelizes = [-0.24, 0.24].map((x) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.024, 8, 18, Math.PI), matTraco);
    noRosto(m, x, 0.47);
    rosto.add(m);
    return m;
  });
  const sobrancelhas = [-0.24, 0.24].map((x) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.12, 4, 8), matTraco);
    noRosto(m, x, 0.7);
    m.rotateZ(Math.PI / 2);
    m.userData.base = m.rotation.clone();
    m.userData.lado = Math.sign(x);
    rosto.add(m);
    return m;
  });
  const matBochecha = new THREE.MeshBasicMaterial({ color: COR.bochecha, transparent: true, opacity: 0.7 });
  [-0.44, 0.44].forEach((x) => rosto.add(noRosto(new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), matBochecha), x, 0.3)));

  const bocas = {
    sorriso: noRosto(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.027, 8, 24, Math.PI), matTraco), 0, 0.27),
    suave: noRosto(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.026, 8, 20, Math.PI), matTraco), 0, 0.25),
    falando: noRosto(new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), mat(COR.boca)), 0, 0.22),
    aberta: (() => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.CircleGeometry(0.16, 28, Math.PI, Math.PI), mat(COR.boca, { side: THREE.DoubleSide })));
      const lingua = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20, Math.PI, Math.PI), mat(COR.lingua));
      lingua.position.set(0, -0.125, 0.004);
      lingua.scale.y = -0.6;
      g.add(lingua);
      return noRosto(g, 0, 0.27);
    })(),
  };
  // Arcos do toro apontam para cima por padrão: girar para virar sorriso.
  bocas.sorriso.rotateZ(Math.PI);
  bocas.suave.rotateZ(Math.PI);
  bocas.falando.scale.y = 1.2;
  Object.values(bocas).forEach((b) => rosto.add(b));

  // Rosca da lâmpada
  const rosca = new THREE.Group();
  rosca.add(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.42, 32), mat(COR.roscaEscura)));
  [-0.02, -0.15, -0.28].forEach((y) => {
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.045, 10, 36), mat(COR.rosca, { roughness: 0.4 }));
    anel.rotation.x = Math.PI / 2;
    anel.position.y = y;
    rosca.add(anel);
  });
  rosca.position.y = -0.18;
  corpo.add(rosca);

  // Lápis
  const lapis = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.75, 6), mat(COR.lapis, { flatShading: true }));
  lapis.position.y = -0.78;
  corpo.add(lapis);
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.306, 0.306, 0.07, 6), mat(COR.faixa, { flatShading: true }));
  faixa.position.y = -0.46;
  corpo.add(faixa);
  const madeira = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.36, 6), mat(COR.madeira, { flatShading: true }));
  madeira.rotation.x = Math.PI;
  madeira.position.y = -1.335;
  corpo.add(madeira);
  const grafite = new THREE.Mesh(new THREE.ConeGeometry(0.102, 0.122, 6), mat(COR.grafite, { flatShading: true }));
  grafite.rotation.x = Math.PI;
  grafite.position.y = -1.455;
  corpo.add(grafite);

  // Braços
  const bracos = [-1, 1].map((lado) => {
    const ombro = new THREE.Group();
    ombro.position.set(lado * 0.31, -0.62, 0);
    const braco = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.38, 4, 10), matTraco);
    braco.position.y = -0.24;
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), mat(COR.mao));
    mao.position.y = -0.5;
    ombro.add(braco, mao);
    corpo.add(ombro);
    ombro.userData.lado = lado;
    return ombro;
  });

  // Sombra suave no chão
  const tela = document.createElement('canvas');
  tela.width = tela.height = 128;
  const ctx = tela.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(46,74,107,0.28)');
  grad.addColorStop(1, 'rgba(46,74,107,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tela), transparent: true, depthWrite: false })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -1.53;
  raiz.add(sombra);

  // Estrelas de recompensa
  const geoEstrela = new THREE.ExtrudeGeometry(formaEstrela(), { depth: 0.07, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 });
  geoEstrela.center();
  const estrelas = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(geoEstrela, mat(COR.estrela, { roughness: 0.35, emissive: COR.estrela, emissiveIntensity: 0.25, transparent: true }));
    m.visible = false;
    raiz.add(m);
    return m;
  });
  const POS_ESTRELAS = [[-1.15, 1.2], [1.15, 1.45], [1.3, 0.55], [-1.3, 0.35], [-0.7, 2.0], [0.65, 2.05]];

  // ---------- Estado e animação ----------
  let estadoAtual = estado;
  let modoTranquilo = tranquilo;
  const prefereMenosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const calmo = () => modoTranquilo || prefereMenosMovimento.matches;

  const relogio = new THREE.Clock();
  let inicioEstado = 0;
  let proximaPiscada = 3;
  let rodando = false;
  let visivel = true;
  let ultimoQuadro = 0;
  let quietoDesde = 0;
  let falaExterna = false;

  function aplicarExpressao() {
    const ex = EXPRESSOES[estadoAtual];
    olhos.forEach((o) => (o.visible = ex.olhos === 'abertos'));
    olhosFelizes.forEach((o) => (o.visible = ex.olhos === 'felizes'));
    Object.entries(bocas).forEach(([nome, b]) => (b.visible = nome === ex.boca));
  }

  function alvosBracos(s) {
    const a = calmo() ? 0 : 1;
    switch (estadoAtual) {
      case 'boasVindas':
        return [-0.35, s < 3 ? 2.35 + 0.35 * Math.sin(s * 7) * a : 0.35];
      case 'explicando':
        return [-0.95 - 0.15 * Math.sin(s * 2.2) * a, 0.35];
      case 'comemorando':
      case 'final':
        return [-2.55, 2.55];
      case 'incentivando':
        return [-0.35, 1.0];
      case 'explicacao':
        return [-0.35, 1.75];
      default:
        return [-0.35, 0.35];
    }
  }

  function mostrarEstrelas() {
    const total = calmo() ? 1 : estadoAtual === 'final' ? 6 : 3;
    estrelas.forEach((m, i) => {
      m.visible = i < total;
      m.userData.atraso = i * 0.12;
      m.position.set(POS_ESTRELAS[i][0], POS_ESTRELAS[i][1], 0.2);
      m.scale.setScalar(0.001);
      m.material.opacity = 1;
    });
  }

  function quadro(agora) {
    if (!rodando) return;
    const t = relogio.getElapsedTime();
    const dt = Math.min(t - ultimoQuadro, 0.05);
    ultimoQuadro = t;
    const s = t - inicioEstado;
    const a = calmo() ? 0 : 1;
    const ex = EXPRESSOES[estadoAtual];

    // Respiração discreta
    corpo.scale.y = 1 + 0.012 * Math.sin(t * 1.6) * a;

    // Piscar
    if (ex.olhos === 'abertos' && t > proximaPiscada) {
      const p = t - proximaPiscada;
      const sy = p < 0.14 ? 0.15 : 1;
      olhos.forEach((o) => (o.scale.y = sy));
      if (p > 0.14) proximaPiscada = t + 3 + Math.random() * 2.5;
    }

    // Boca falando: alterna devagar enquanto o narrador fala
    // A boca acompanha o narrador enquanto ele fala (falaExterna) e, sem
    // narração, mexe por alguns segundos nos estados de explicação.
    if (ex.boca === 'falando' || (falaExterna && ex.olhos === 'abertos')) {
      const falando = falaExterna || (ex.boca === 'falando' && s < 3.6);
      const aberta = falando && Math.sin(t * 11) > -0.2;
      Object.entries(bocas).forEach(([nome, b]) => (b.visible = nome === (aberta ? 'falando' : ex.boca === 'falando' ? 'suave' : ex.boca)));
    }

    // Sobrancelhas
    sobrancelhas.forEach((m) => {
      m.position.y = suave(m.position.y, 0.7 + (ex.sobrancelha > 0 ? ex.sobrancelha : 0), dt);
      const alvoZ = m.userData.base.z + (ex.sobrancelha < 0 ? -m.userData.lado * 0.32 : 0);
      m.rotation.z = suave(m.rotation.z, alvoZ, dt);
    });

    // Braços
    const [alvoE, alvoD] = alvosBracos(s);
    bracos[0].rotation.z = suave(bracos[0].rotation.z, alvoE, dt, 8);
    bracos[1].rotation.z = suave(bracos[1].rotation.z, alvoD, dt, 8);
    bracos[1].rotation.x = suave(bracos[1].rotation.x, estadoAtual === 'incentivando' ? -0.9 : 0, dt, 6);

    // Cabeça
    let inclinaZ = 0;
    let inclinaX = 0;
    if (estadoAtual === 'explicando') inclinaZ = 0.09 * Math.sin(s * 1.5) * a;
    if (estadoAtual === 'incentivando') inclinaX = 0.13 * Math.sin(s * 3.2) * Math.exp(-s * 0.9) * a;
    if (estadoAtual === 'explicacao') inclinaZ = -0.08 * a;
    if (estadoAtual === 'boasVindas') inclinaZ = 0.05 * Math.sin(s * 1.2) * a;
    cabeca.rotation.z = suave(cabeca.rotation.z, inclinaZ, dt, 5);
    cabeca.rotation.x = suave(cabeca.rotation.x, inclinaX, dt, 8);

    // Pulinho de comemoração e volta completa no resultado final
    let y = 0;
    if ((estadoAtual === 'comemorando' || estadoAtual === 'final') && s < 1.3) {
      y = Math.abs(Math.sin(s * Math.PI * 2.3)) * 0.22 * (1 - s / 1.3) * a;
    }
    corpo.position.y = suave(corpo.position.y, y, dt, 18);
    if (estadoAtual === 'final' && a && s < 1.6) {
      const p = Math.min(s / 1.6, 1);
      raiz.rotation.y = (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2) * Math.PI * 2;
    } else {
      raiz.rotation.y = suave(raiz.rotation.y % (Math.PI * 2), 0, dt, 6);
    }

    // A lâmpada "acende" ao acertar
    matVidro.emissiveIntensity = suave(matVidro.emissiveIntensity, ex.brilho, dt, 4);

    // Estrelas
    let estrelasAtivas = false;
    estrelas.forEach((m, i) => {
      if (!m.visible) return;
      const p = s - m.userData.atraso;
      if (p < 0) return;
      estrelasAtivas = true;
      const entrada = Math.min(p / 0.5, 1);
      m.scale.setScalar(Math.max(0.001, a ? easeOutBack(entrada) : entrada));
      m.position.y = POS_ESTRELAS[i][1] + p * 0.12 * a;
      m.rotation.y = p * 1.6 * a;
      if (p > 2.2) m.material.opacity = Math.max(0, 1 - (p - 2.2) / 0.8);
      if (p > 3.0) m.visible = false;
    });

    renderer.render(cena, camera);

    // No Modo Tranquilo, para de desenhar quando tudo assentou.
    const assentado = s > 4 && !estrelasAtivas && !falaExterna;
    if (calmo() && assentado) {
      if (!quietoDesde) quietoDesde = t;
      if (t - quietoDesde > 0.6) {
        rodando = false;
        return;
      }
    } else quietoDesde = 0;

    requestAnimationFrame(quadro);
  }

  function iniciar() {
    if (rodando || !visivel || document.hidden) return;
    rodando = true;
    ultimoQuadro = relogio.getElapsedTime();
    requestAnimationFrame(quadro);
  }

  function redimensionar() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(cena, camera);
  }

  const ro = new ResizeObserver(redimensionar);
  ro.observe(container);
  const io = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel) iniciar();
    else rodando = false;
  });
  io.observe(container);
  const aoMudarAba = () => (document.hidden ? (rodando = false) : iniciar());
  document.addEventListener('visibilitychange', aoMudarAba);

  function definirEstado(nome) {
    if (!EXPRESSOES[nome]) return;
    estadoAtual = nome;
    inicioEstado = relogio.getElapsedTime();
    quietoDesde = 0;
    estrelas.forEach((m) => (m.visible = false));
    aplicarExpressao();
    if (nome === 'comemorando' || nome === 'final') mostrarEstrelas();
    iniciar();
  }

  aplicarExpressao();
  bracos[0].rotation.z = -0.35;
  bracos[1].rotation.z = 0.35;
  redimensionar();
  definirEstado(estado);

  return {
    definirEstado,
    definirFalando(v) {
      falaExterna = !!v;
      quietoDesde = 0;
      if (!v) aplicarExpressao();
      iniciar();
    },
    definirTranquilo(v) {
      modoTranquilo = v;
      quietoDesde = 0;
      iniciar();
    },
    destruir() {
      rodando = false;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', aoMudarAba);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
