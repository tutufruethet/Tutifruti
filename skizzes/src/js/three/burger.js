import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial,
  SphereGeometry, CylinderGeometry, BoxGeometry, InstancedMesh, Object3D, HemisphereLight,
  DirectionalLight, PointLight, ACESFilmicToneMapping, SRGBColorSpace, Color,
} from 'three';

const noise = (x, y) => Math.sin(x * 12.9898 + y * 78.233) * 0.5 + Math.sin(x * 3.1 + y * 1.7) * 0.5;

function bunTop() {
  const g = new SphereGeometry(1.55, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
  g.scale(1, 0.66, 1);
  const m = new Mesh(g, new MeshPhysicalMaterial({ color: '#d4832a', roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.6, sheen: 0.4, sheenColor: new Color('#ffcf8a') }));
  // gergelim
  const seed = new SphereGeometry(0.045, 8, 6); seed.scale(1, 0.5, 1.9);
  const seeds = new InstancedMesh(seed, new MeshStandardMaterial({ color: '#fff1cf', roughness: 0.6 }), 70);
  const o = new Object3D();
  for (let i = 0; i < 70; i++) {
    const phi = Math.acos(1 - Math.random() * 0.75), th = Math.random() * Math.PI * 2;
    o.position.set(1.56 * Math.sin(phi) * Math.cos(th), 1.56 * 0.66 * Math.cos(phi), 1.56 * Math.sin(phi) * Math.sin(th));
    o.lookAt(o.position.clone().multiplyScalar(2)); o.rotateZ(Math.random() * 3);
    o.updateMatrix(); seeds.setMatrixAt(i, o.matrix);
  }
  const grp = new Group(); grp.add(m, seeds);
  const base = new Mesh(new CylinderGeometry(1.55, 1.5, 0.12, 64), new MeshStandardMaterial({ color: '#f1c27d', roughness: 0.9 }));
  base.position.y = -0.04; grp.add(base);
  return grp;
}

function bunBottom() {
  const g = new CylinderGeometry(1.52, 1.42, 0.5, 64, 2);
  return new Mesh(g, new MeshPhysicalMaterial({ color: '#cf7d27', roughness: 0.55, sheen: 0.3 }));
}

function patty() {
  const g = new CylinderGeometry(1.7, 1.66, 0.36, 96, 3);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const a = Math.atan2(z, x), r = Math.hypot(x, z);
    if (r > 0.5) {
      const k = 1 + 0.05 * Math.sin(a * 7) + 0.03 * noise(a, y);
      p.setXYZ(i, x * k, y + 0.03 * Math.sin(a * 13 + y * 9), z * k);
    }
  }
  g.computeVertexNormals();
  return new Mesh(g, new MeshStandardMaterial({ color: '#4a2412', roughness: 0.95, metalness: 0.05 }));
}

function cheese() {
  const g = new BoxGeometry(3.15, 0.06, 3.15, 40, 1, 40);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const r = Math.hypot(x, z);
    const over = Math.max(0, r - 1.5);
    const drip = over * over * (1.1 + 0.8 * Math.sin(Math.atan2(z, x) * 5));
    p.setY(i, y - Math.min(drip * 1.2, 0.38 + 0.12 * Math.sin(x * 4 + z * 3)));
  }
  g.computeVertexNormals();
  const m = new Mesh(g, new MeshPhysicalMaterial({ color: '#f2b705', roughness: 0.35, clearcoat: 0.6, emissive: '#6b3d00', emissiveIntensity: 0.25 }));
  m.rotation.y = Math.PI / 4;
  return m;
}

function lettuce() {
  const g = new CylinderGeometry(1.78, 1.78, 0.1, 160, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const a = Math.atan2(z, x), r = Math.hypot(x, z);
    if (r > 0.3) {
      const k = 1 + 0.07 * Math.sin(a * 14) + 0.04 * Math.sin(a * 5);
      p.setXYZ(i, x * k, y + 0.12 * Math.sin(a * 9) * (r / 1.78), z * k);
    }
  }
  g.computeVertexNormals();
  return new Mesh(g, new MeshStandardMaterial({ color: '#5fae3a', roughness: 0.6 }));
}

function tomato() {
  const grp = new Group();
  const mat = new MeshPhysicalMaterial({ color: '#d8341c', roughness: 0.3, clearcoat: 0.8 });
  [[-0.62, 0.1], [0.68, -0.2], [0, 0.75]].forEach(([x, z]) => {
    const t = new Mesh(new CylinderGeometry(0.78, 0.78, 0.15, 48), mat);
    t.position.set(x, 0, z); grp.add(t);
  });
  return grp;
}

export function createBurger(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 3.2, 11);
  camera.lookAt(0, 0.4, 0);

  scene.add(new HemisphereLight('#ffe2b8', '#2a1406', 0.9));
  const key = new DirectionalLight('#fff1dc', 2.6); key.position.set(4, 6, 5); scene.add(key);
  const rim = new PointLight('#ff5a1f', 40, 20); rim.position.set(-4, 2, -3); scene.add(rim);
  const fill = new PointLight('#f2b705', 8, 15); fill.position.set(3, -2, 4); scene.add(fill);

  // base → topo
  const layers = [
    { obj: bunBottom(), y: 0 },
    { obj: lettuce(), y: 0.3 },
    { obj: tomato(), y: 0.42 },
    { obj: patty(), y: 0.66 },
    { obj: cheese(), y: 0.87 },
    { obj: bunTop(), y: 0.94 },
  ];
  const burger = new Group();
  layers.forEach((l, i) => { l.obj.position.y = l.y; l.spin = (i % 2 ? 1 : -1) * (0.3 + i * 0.08); burger.add(l.obj); });
  burger.position.y = -0.6;
  scene.add(burger);

  const state = { progress: 0, mx: 0, my: 0, tx: 0, ty: 0, running: false, offsetX: 0, offsetY: 0 };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // no desktop o burger fica à direita, longe do texto
    state.offsetX = w >= 900 ? -2.1 : 0;
    state.offsetY = w >= 900 ? 0 : 1.15;
    camera.position.z = w < 600 ? 15 : 11;
    camera.updateProjectionMatrix();
  }

  let raf = 0, t0 = performance.now();
  function frame(now) {
    const t = (now - t0) / 1000;
    state.mx += (state.tx - state.mx) * 0.08;
    state.my += (state.ty - state.my) * 0.08;
    const p = state.progress;
    const ex = Math.sin(Math.min(p, 1) * Math.PI); // 0 → 1 → 0: explode e remonta
    layers.forEach((l, i) => {
      l.obj.position.y = l.y + ex * (i - 2.5) * 0.62 + ex * 0.5;
      l.obj.rotation.y = ex * l.spin * 2 + (i === 4 ? Math.PI / 4 : 0);
      l.obj.rotation.x = ex * 0.25 * Math.sin(i * 1.7);
    });
    burger.rotation.y = t * 0.25 + p * Math.PI * 2 + state.mx * 0.4;
    burger.rotation.x = 0.12 + state.my * 0.15 + ex * 0.15;
    burger.position.y = -0.6 + state.offsetY + Math.sin(t * 1.3) * 0.08;
    burger.position.x = -state.offsetX * (1 - ex * 0.35);
    renderer.render(scene, camera);
    if (state.running) raf = requestAnimationFrame(frame);
  }

  const api = {
    setProgress(p) { state.progress = p; },
    pointer(x, y) { state.tx = x; state.ty = y; },
    start() { if (!state.running) { state.running = true; raf = requestAnimationFrame(frame); } },
    stop() { state.running = false; cancelAnimationFrame(raf); },
    resize,
    renderOnce() { frame(performance.now()); },
  };
  resize();
  window.addEventListener('resize', resize);
  return api;
}
