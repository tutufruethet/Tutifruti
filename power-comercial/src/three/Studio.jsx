import React, { useMemo, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { mulberry32 } from '../lib/anim';
import { dotTexture } from './textures';

RectAreaLightUniformsLib.init();

// Estúdio virtual só para reflexos: softboxes em faixa sobre fundo preto.
function buildEnvScene() {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x000000);
  const strip = (w, h, intensity, pos, look) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(...look);
    s.add(m);
  };
  strip(14, 2.2, 5, [0, 9, 3], [0, 0, 0]);        // teto
  strip(1.1, 16, 7, [-9, 1, 4], [0, 0, 0]);        // faixa esquerda (chave)
  strip(0.5, 16, 4, [9, 0, -1], [0, 0, 0]);        // faixa direita (recorte)
  strip(0.35, 16, 2.5, [5, 0, 9], [0, 0, 0]);      // filete frontal
  strip(20, 0.4, 1.6, [0, -6, 6], [0, 0, 0]);      // linha de chão
  strip(30, 14, 0.04, [0, 0, -14], [0, 0, 0]);     // fundo quase preto (cor da sombra fria)
  return s;
}

export const Environment = ({ intensity, exposure }) => {
  const { gl, scene } = useThree();
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromScene(buildEnvScene(), 0.035);
    pmrem.dispose();
    return rt.texture;
  }, [gl]);
  scene.environment = env;
  scene.environmentIntensity = intensity;
  scene.background = null;
  if (!scene.fog) scene.fog = new THREE.Fog(0x050506, 26, 52);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = exposure;
  return null;
};

export const Lights = ({ L }) => {
  const sweep = useRef();
  const rim = useRef();
  const key = useRef();
  useLayoutEffect(() => {
    sweep.current.lookAt(L.sweepTarget[0], L.sweepTarget[1], L.sweepTarget[2]);
    rim.current.lookAt(0, 0, 0);
    key.current.target.position.set(0, 0, 0);
    key.current.target.updateMatrixWorld();
  });
  return (
    <>
      {/* ambiente frio bem baixo: sombra nunca preta chapada */}
      <hemisphereLight args={[0x9fb3c8, 0x05060a, 0.06 * L.key]} />
      <spotLight
        ref={key}
        position={[-9, 12, 12]}
        angle={0.42}
        penumbra={0.9}
        intensity={70 * L.key}
        decay={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-radius={6}
        shadow-camera-near={4}
        shadow-camera-far={60}
      />
      <rectAreaLight ref={rim} args={[0xdfe6ff, 7 * L.rim, 2.2, 16]} position={L.rimPos} />
      <rectAreaLight ref={sweep} args={[0xffffff, L.sweep * 0.22, L.sweepW, 22]} position={L.sweepPos} />
    </>
  );
};

// Chão espelhado escuro (recebe sombra, reflete as faixas do estúdio).
export const Floor = ({ y = -6.4, visible = 1 }) => {
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: 0x020203, metalness: 0.2, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.22 }),
    [],
  );
  mat.transparent = visible < 1;
  mat.opacity = visible;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} material={mat} receiveShadow visible={visible > 0.001}>
      <circleGeometry args={[60, 96]} />
    </mesh>
  );
};

// Fitas metálicas: fatias de cilindro aberto, como as curvas da referência.
export const Ribbons = ({ f, amount }) => {
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({
      color: 0xb4b8be, metalness: 1, roughness: 0.14, side: THREE.DoubleSide, transparent: true,
    }),
    [],
  );
  mat.opacity = amount;
  const bands = [
    { r: 10, h: 1.7, t0: 0, tl: 6.283, pos: [2.5, -1.5, -11], rot: [0.62, 0.0, 0.85], spin: 0.0012 },
    { r: 14, h: 0.9, t0: 0, tl: 6.283, pos: [-4, 1.5, -17], rot: [0.5, 0.3, -0.75], spin: -0.0009 },
  ];
  return (
    <group visible={amount > 0.001}>
      {bands.map((b, i) => (
        <mesh key={i} position={b.pos} rotation={[b.rot[0], b.rot[1] + f * b.spin, b.rot[2]]} rotation-order="ZXY" material={mat}>
          <cylinderGeometry args={[b.r, b.r, b.h, 256, 1, true, b.t0, b.tl]} />
        </mesh>
      ))}
    </group>
  );
};

// Anéis finos ao redor do cartão no hero shot.
export const Rings = ({ f, amount }) => {
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: 0xd7dadf, metalness: 1, roughness: 0.18, transparent: true }),
    [],
  );
  mat.opacity = amount * 0.7;
  const s = 0.94 + 0.06 * amount;
  return (
    <group visible={amount > 0.001} scale={[s, s, s]}>
      <mesh rotation={[1.42 + f * 0.0008, 0.12, f * 0.004]} material={mat}>
        <torusGeometry args={[9.2, 0.016, 16, 360]} />
      </mesh>
      <mesh position={[0, 0, -5]} rotation={[1.5, -0.3 + f * 0.0015, 0.12 - f * 0.0012]} material={mat}>
        <torusGeometry args={[10.8, 0.011, 16, 360]} />
      </mesh>
      <mesh position={[0, 0, -4]} rotation={[0.25, 0.15 - f * 0.0012, 0.5]} material={mat}>
        <torusGeometry args={[12.6, 0.009, 16, 360, Math.PI * 1.3]} />
      </mesh>
    </group>
  );
};

// Poeira de luz sutil (posições fixas por seed, deriva em função do frame).
export const Particles = ({ f, amount, count = 420 }) => {
  const base = useMemo(() => {
    const r = mulberry32(42);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (r() - 0.5) * 34;
      arr[i * 3 + 1] = (r() - 0.5) * 20;
      arr[i * 3 + 2] = (r() - 0.5) * 26 - 2;
    }
    return arr;
  }, [count]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const mat = useMemo(
    () => new THREE.PointsMaterial({
      size: 0.06, map: dotTexture(), transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, color: 0xdfe3ea, sizeAttenuation: true,
    }),
    [],
  );
  const pos = geo.attributes.position.array;
  for (let i = 0; i < count; i++) {
    const ph = i * 1.37;
    pos[i * 3] = base[i * 3] + Math.sin(f * 0.01 + ph) * 0.25;
    pos[i * 3 + 1] = ((base[i * 3 + 1] + f * 0.012 + 10) % 20) - 10;
    pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(f * 0.008 + ph) * 0.2;
  }
  geo.attributes.position.needsUpdate = true;
  mat.opacity = 0.55 * amount;
  return <points geometry={geo} material={mat} visible={amount > 0.001} />;
};

// Câmera dirigida pelo frame (mutação síncrona antes do render).
export const CameraRig = ({ cam }) => {
  const { camera } = useThree();
  camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
  camera.up.set(0, 1, 0);
  if (cam.roll) camera.up.set(Math.sin(cam.roll), Math.cos(cam.roll), 0);
  camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
  if (camera.fov !== cam.fov) {
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 200;
    camera.updateProjectionMatrix();
  }
  return null;
};
