import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

// ── Áreas (viagem rápida) ─────────────────────────────────────────────────────
// Posições e direções vêm das câmeras do COLMAP (ids = final do arquivo em fotos/).
const AREAS = [
  {nome: 'Campo', sub: 'Lateral do gramado', foto: '24'},
  {nome: 'Entrada', sub: 'Pátio amarelo e tendas', foto: '26'},
  {nome: 'Canto do gol', sub: 'Campo, pátio e fachada', foto: '29'},
  {nome: 'Pátio', sub: 'Fachada e piscina', foto: '31'},
  {nome: 'Balanço', sub: 'Mesas e balanço', foto: '34'},
  {nome: 'Varanda', sub: 'Mesas e jardim', foto: '36'},
  {nome: 'Palmeiras', sub: 'Caminho para a área kids', foto: '41'},
  {nome: 'Área kids', sub: 'Brinquedos e piscina', foto: '42'},
];
const START = 2;
const FLOOR_Y = -0.9;
const EYE = 0.9; // altura dos olhos acima do piso, na escala do modelo
const WALK = 1.5, RUN = 3.2; // unidades por segundo
const AERIAL = {eye: new THREE.Vector3(13, 23, -27), target: new THREE.Vector3(-6, FLOOR_Y, 6)};
const BG = new THREE.Color(0x0b0b0c);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const expoOut = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

const $ = s => document.querySelector(s);
const canvas = $('#cena');
const ui = {
  loader: $('#loader'), count: $('#loader-count'), name: $('#ponto-nome'), sub: $('#ponto-sub'),
  idx: $('#ponto-idx'), list: $('#pontos'), hint: $('#dica'), aerial: $('#btn-aerea'),
  stick: $('#joystick'), knob: $('#joystick i'),
};

// ── WebGL ou galeria ──────────────────────────────────────────────────────────
let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias: !coarse, powerPreference: 'high-performance'});
} catch (e) {
  fallback();
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = BG;
scene.fog = new THREE.Fog(BG, 22, 70);
const FOG = {andar: [22, 70], aerea: [200, 400]};
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 600);
camera.rotation.order = 'YXZ';
const orbit = new OrbitControls(camera, canvas);
orbit.enabled = false;
orbit.enableDamping = true;
orbit.maxPolarAngle = Math.PI * 0.47;
orbit.minDistance = 4;
orbit.maxDistance = 60;

// Chão escuro sob o modelo: os buracos viram piso em vez de abismo.
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(400, 64).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({color: 0x141416, fog: true, depthWrite: false}),
);
ground.position.y = FLOOR_Y - 0.02;
ground.renderOrder = -1; // desenhado antes de tudo: nunca cobre o modelo
scene.add(ground);

// ── Estado ────────────────────────────────────────────────────────────────────
const state = {
  mode: 'andar', // 'andar' | 'aerea'
  area: START,
  yaw: 0, pitch: 0, yawT: 0, pitchT: 0,
  tween: null, keys: new Set(), stick: {x: 0, y: 0},
};
let root, views;
const bounds = new THREE.Box3();

// ── Modelo ────────────────────────────────────────────────────────────────────
function mount(gltf) {
  root = gltf.scene;
  views = gltf.parser.json.extras.cameraViews;
  root.traverse(o => {
    if (o.isPoints) {
      o.material.size = 0.02;
      o.material.sizeAttenuation = true;
    }
    if (o.isMesh) o.material.fog = true;
  });
  // Superfícies estimadas cedem para a geometria medida onde as duas se sobrepõem.
  root.getObjectByName('Planos_estimados')?.traverse(o => {
    if (!o.isMesh) return;
    o.material.polygonOffset = true;
    o.material.polygonOffsetFactor = 2;
    o.material.polygonOffsetUnits = 6;
  });
  const pts = root.getObjectByName('Pontos_COLMAP');
  if (pts) pts.visible = false;
  scene.add(root);

  // Limite de caminhada: o piso modelado, com folga.
  ['Planos_estimados', 'Estereo'].forEach(n => { const g = root.getObjectByName(n); if (g) bounds.expandByObject(g); });
  bounds.expandByScalar(1);
  // Vista aérea enquadrada no modelo inteiro.
  const c = bounds.getCenter(new THREE.Vector3()), sz = bounds.getSize(new THREE.Vector3()).length();
  AERIAL.target.set(c.x, FLOOR_Y, c.z);
  AERIAL.eye.set(c.x + sz * 0.32, FLOOR_Y + sz * 0.42, c.z - sz * 0.32);

  for (const a of AREAS) {
    const v = views[a.foto];
    a.pos = new THREE.Vector3(v.eye[0], FLOOR_Y + EYE, v.eye[2]);
    a.yaw = Math.atan2(-v.dir[0], -v.dir[2]);
  }
  buildUI();
  goTo(START, true);
  ui.count.textContent = '100';
  document.documentElement.dataset.ready = 'true';
  setTimeout(() => ui.loader.classList.add('saiu'), reduced ? 0 : 250);
}

// ── Navegação ─────────────────────────────────────────────────────────────────
function shortest(from, to) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function goTo(i, instant = false) {
  const a = AREAS[i];
  const fromAerial = state.mode === 'aerea';
  state.area = i;
  state.mode = 'andar';
  orbit.enabled = false;
  state.yawT = state.yaw = shortest(fromAerial ? a.yaw : state.yaw, a.yaw);
  state.pitchT = state.pitch = -0.12;
  const q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ'));
  const dist = camera.position.distanceTo(a.pos);
  state.tween = instant || reduced ? null : {
    p0: camera.position.clone(), p1: a.pos.clone(), q0: camera.quaternion.clone(), q1,
    t0: performance.now(), dur: THREE.MathUtils.clamp(700 + dist * 160, 900, 2400),
    lift: fromAerial ? 0 : Math.min(dist * 0.3, 2.5),
  };
  if (!state.tween) {
    camera.position.copy(a.pos);
    camera.quaternion.copy(q1);
  }
  updateLabels();
}

function toAerial() {
  if (state.mode === 'aerea') return goTo(nearestArea());
  state.mode = 'aerea';
  const q1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(AERIAL.eye, AERIAL.target, camera.up));
  state.tween = reduced ? null : {p0: camera.position.clone(), p1: AERIAL.eye.clone(), q0: camera.quaternion.clone(), q1, t0: performance.now(), dur: 1600, lift: 0};
  if (!state.tween) finishAerial();
  updateLabels();
}
function finishAerial() {
  camera.position.copy(AERIAL.eye);
  orbit.target.copy(AERIAL.target);
  orbit.enabled = true;
  orbit.update();
}

function nearestArea() {
  let best = 0, d = Infinity;
  AREAS.forEach((a, i) => {
    const di = Math.hypot(a.pos.x - camera.position.x, a.pos.z - camera.position.z);
    if (di < d) { d = di; best = i; }
  });
  return best;
}

// ── Interface ─────────────────────────────────────────────────────────────────
function buildUI() {
  ui.list.innerHTML = '';
  AREAS.forEach((a, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span class="n">(${String(i + 1).padStart(2, '0')})</span> ${a.nome}`;
    b.addEventListener('click', () => goTo(i));
    li.append(b);
    ui.list.append(li);
  });
}

function updateLabels() {
  const a = AREAS[state.area];
  const aerea = state.mode === 'aerea';
  const novo = aerea ? 'Vista aérea' : a.nome;
  if (ui.name.textContent === novo) return;
  ui.name.textContent = novo;
  ui.sub.textContent = aerea ? 'Gire e aproxime. Escolha uma área para descer.' : a.sub;
  ui.idx.textContent = aerea ? '(00)' : `(${String(state.area + 1).padStart(2, '0')})`;
  const t = $('#titulo');
  t.classList.remove('entra');
  void t.offsetWidth;
  t.classList.add('entra');
  [...ui.list.querySelectorAll('button')].forEach((b, i) => b.toggleAttribute('aria-current', !aerea && i === state.area));
  ui.aerial.textContent = aerea ? 'Voltar ao chão ↓' : 'Vista aérea ↗';
  ui.aerial.setAttribute('aria-pressed', String(aerea));
  document.documentElement.dataset.modo = state.mode;
  [scene.fog.near, scene.fog.far] = FOG[state.mode];
}

// ── Entrada: olhar (arrastar), joystick, teclado ─────────────────────────────
let dragged = false;
const look = new Map();
canvas.addEventListener('pointerdown', e => {
  if (state.mode !== 'andar') return;
  look.set(e.pointerId, {x: e.clientX, y: e.clientY});
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  const p = look.get(e.pointerId);
  if (!p || state.mode !== 'andar') return;
  const k = coarse ? 0.006 : 0.0042;
  state.yawT += (e.clientX - p.x) * k;
  state.pitchT = THREE.MathUtils.clamp(state.pitchT + (e.clientY - p.y) * k, -1.3, 1.3);
  p.x = e.clientX; p.y = e.clientY;
  if (!dragged) { dragged = true; ui.hint.classList.add('some'); }
});
const release = e => look.delete(e.pointerId);
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

// Joystick (toque): empurrar = andar; mais longe do centro = mais rápido.
let stickId = null, stickC = null;
ui.stick.addEventListener('pointerdown', e => {
  stickId = e.pointerId;
  const r = ui.stick.getBoundingClientRect();
  stickC = {x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2};
  ui.stick.setPointerCapture(e.pointerId);
  moveStick(e);
});
ui.stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => {
  if (e.pointerId !== stickId) return;
  stickId = null;
  state.stick.x = state.stick.y = 0;
  ui.knob.style.transform = '';
};
ui.stick.addEventListener('pointerup', endStick);
ui.stick.addEventListener('pointercancel', endStick);
function moveStick(e) {
  let dx = (e.clientX - stickC.x) / stickC.r, dy = (e.clientY - stickC.y) / stickC.r;
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  state.stick.x = dx; state.stick.y = -dy;
  ui.knob.style.transform = `translate(${dx * stickC.r * 0.6}px, ${dy * stickC.r * 0.6}px)`;
  if (!dragged) { dragged = true; ui.hint.classList.add('some'); }
}

addEventListener('keydown', e => {
  if (e.target.closest?.('input,select,textarea,summary')) return;
  const k = e.key.toLowerCase();
  if (/^[1-8]$/.test(k)) return goTo(Number(k) - 1);
  if (k === 'v') return toAerial();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  state.keys.add(k);
  if ('wasd'.includes(k) && !dragged) { dragged = true; ui.hint.classList.add('some'); }
});
addEventListener('keyup', e => state.keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => state.keys.clear());

ui.aerial.addEventListener('click', toAerial);
for (const [id, name] of [['cam-planos', 'Planos_estimados'], ['cam-pontos', 'Pontos_COLMAP'], ['cam-estereo', 'Estereo']]) {
  $('#' + id).addEventListener('change', e => { const g = root?.getObjectByName(name); if (g) g.visible = e.target.checked; });
}
$('#cam-chao').addEventListener('change', e => { ground.visible = e.target.checked; });

// ── Carregamento ──────────────────────────────────────────────────────────────
function fallback() {
  document.documentElement.dataset.semWebgl = 'true';
  $('#galeria').innerHTML = AREAS.map((a, i) => `<figure><img src="fotos/tour/${a.foto}.webp" alt="${a.nome}" loading="lazy"><figcaption><span class="n">(${String(i + 1).padStart(2, '0')})</span> ${a.nome}</figcaption></figure>`).join('');
  ui.loader.classList.add('saiu');
}

if (location.protocol === 'file:') {
  ui.count.textContent = '—';
  $('#loader-msg').textContent = 'Abra por um servidor local: py -m http.server 8000';
} else {
  // Ao lado da página (servidor local, hospedagem) ou como asset do artefato no Claude.
  const fontes = ['./VR-Arena-revisado.glb', '/_blob/987983d388ab5e920a1e471c04fc9024'];
  const carregar = i => new GLTFLoader().load(fontes[i], mount, e => {
    if (e.total) ui.count.textContent = String(Math.min(99, Math.floor(e.loaded / e.total * 100)));
  }, err => {
    if (i + 1 < fontes.length) return carregar(i + 1);
    console.error(err);
    $('#loader-msg').textContent = 'O modelo não abriu neste navegador.';
    fallback();
  });
  carregar(0);
}

// ── Laço ──────────────────────────────────────────────────────────────────────
const fwd = new THREE.Vector3(), side = new THREE.Vector3();
let last = performance.now(), bob = 0, areaCheck = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  if (root) {
    const tw = state.tween;
    if (tw) {
      const t = Math.min(1, (now - tw.t0) / tw.dur), e = expoOut(t);
      camera.position.lerpVectors(tw.p0, tw.p1, e);
      camera.position.y += Math.sin(Math.PI * e) * tw.lift;
      camera.quaternion.slerpQuaternions(tw.q0, tw.q1, expoOut(Math.min(1, t * 1.25)));
      if (t >= 1) {
        state.tween = null;
        if (state.mode === 'aerea') finishAerial();
      }
    } else if (state.mode === 'andar') {
      const K = state.keys;
      const turn = (K.has('arrowleft') || K.has('q') ? 1 : 0) - (K.has('arrowright') || K.has('e') ? 1 : 0);
      state.yawT += turn * 1.8 * dt;
      const s = reduced ? 1 : 1 - Math.pow(0.00005, dt); // suavização independente de FPS
      state.yaw += (state.yawT - state.yaw) * s;
      state.pitch += (state.pitchT - state.pitch) * s;

      let mv = (K.has('w') || K.has('arrowup') ? 1 : 0) - (K.has('s') || K.has('arrowdown') ? 1 : 0) + state.stick.y;
      let st = (K.has('d') ? 1 : 0) - (K.has('a') ? 1 : 0) + state.stick.x;
      const mag = Math.hypot(mv, st);
      if (mag > 1) { mv /= mag; st /= mag; }
      const speed = K.has('shift') || Math.hypot(state.stick.x, state.stick.y) > 0.92 ? RUN : WALK;
      fwd.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
      side.set(-fwd.z, 0, fwd.x);
      camera.position.addScaledVector(fwd, mv * speed * dt).addScaledVector(side, st * speed * dt);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, bounds.min.x, bounds.max.x);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, bounds.min.z, bounds.max.z);
      // Passo: leve balanço só enquanto anda.
      const moving = Math.min(1, Math.hypot(mv, st));
      bob += dt * speed * 5.5 * moving;
      const targetY = FLOOR_Y + EYE + (reduced ? 0 : Math.sin(bob) * 0.012 * moving);
      camera.position.y += (targetY - camera.position.y) * Math.min(1, dt * 10);
      camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');

      // O nome da área acompanha onde você está.
      if ((areaCheck += dt) > 0.3) {
        areaCheck = 0;
        const n = nearestArea();
        if (n !== state.area) { state.area = n; updateLabels(); }
      }
    } else if (orbit.enabled) {
      orbit.update();
    }
  }
  renderer.render(scene, camera);
});

// Gancho de teste: posiciona a câmera sem depender do FPS.
window.__tour = {state, AREAS, camera, goTo, toAerial, bounds};
