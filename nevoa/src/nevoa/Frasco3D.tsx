import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { MotionValue } from 'motion/react'
import type { Fragrancia } from './dados'

export type Origem = { x: number; y: number; ok: boolean }

type Props = {
  frag: Fragrancia
  progresso: MotionValue<number>
  borrifando: React.RefObject<boolean>
  origem: React.RefObject<Origem>
  ativo: boolean
  reduzido: boolean
}

/** Vidro: soma só a cor dos reflexos e mantém o alfa, então o site atrás aparece pelo vidro. */
const VIDRO = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const

/** Caixa arredondada (no lugar do RoundedBox do drei, para não puxar loaders pesados). */
function RoundedBox({ args, radius, smoothness = 4, position, children }: { args: [number, number, number]; radius: number; smoothness?: number; position?: [number, number, number]; children: React.ReactNode }) {
  const geo = useMemo(() => new RoundedBoxGeometry(args[0], args[1], args[2], smoothness, radius), [args[0], args[1], args[2], radius, smoothness])
  return <mesh geometry={geo} position={position}>{children}</mesh>
}

/** Reflexos de estúdio gerados na hora (sem HDR baixado). */
function Ambiente() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl)
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    return () => { env.dispose(); pm.dispose(); scene.environment = null }
  }, [gl, scene])
  return null
}

/** Rótulo do frasco desenhado num canvas (vira textura). */
function useRotulo(frag: Fragrancia) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 640; c.height = 420
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  }, [])
  useEffect(() => {
    let vivo = true
    const desenhar = () => {
      if (!vivo) return
      const c = tex.image as HTMLCanvasElement
      const g = c.getContext('2d')!
      const { ink, acc } = frag.cores
      const W = c.width, H = c.height
      g.fillStyle = '#f3f1ec'; g.fillRect(0, 0, W, H)
      // textura de papel: ruído bem leve
      for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.035})`; g.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5) }
      g.fillStyle = ink; g.textAlign = 'center'
      g.font = '500 24px "Instrument Sans Variable", sans-serif'
      g.fillText('N É V O A', W / 2, 74)
      g.font = 'italic 150px "Instrument Serif", serif'
      g.fillText(frag.nome.toLowerCase(), W / 2, 232)
      g.fillStyle = ink; g.globalAlpha = 0.55; g.fillRect(W * 0.22, 272, W * 0.56, 2); g.globalAlpha = 1
      g.fillStyle = acc; g.fillRect(W / 2 - 4, 269, 8, 8)
      g.fillStyle = ink
      g.font = '500 22px "Instrument Sans Variable", sans-serif'
      g.fillText('E A U   D E   P A R F U M', W / 2, 326)
      g.globalAlpha = 0.55; g.font = '400 18px "Instrument Sans Variable", sans-serif'
      g.fillText(`Nº ${frag.n} · ${frag.lugar}`, W / 2, 364); g.globalAlpha = 1
      tex.needsUpdate = true
    }
    desenhar()
    document.fonts?.ready.then(desenhar)
    return () => { vivo = false }
  }, [frag, tex])
  return tex
}

function Frasco({ frag, progresso, borrifando, origem, reduzido }: Omit<Props, 'ativo'>) {
  const grupo = useRef<THREE.Group>(null)
  const tampa = useRef<THREE.Group>(null)
  const bico = useRef<THREE.Object3D>(null)
  const liquido = useRef<THREE.MeshPhysicalMaterial>(null)
  const anel = useRef<THREE.MeshStandardMaterial>(null)
  const luz = useRef<THREE.PointLight>(null)
  const giro = useRef({ atual: 0, alvo: 0 })
  const mouse = useRef({ x: 0, y: 0 })
  const rotulo = useRotulo(frag)
  const { viewport, camera, size } = useThree()
  // líquido: acento clareado, como nas fotos de referência; o anel e a luz usam o acento puro
  const corLiquido = useMemo(() => '#' + new THREE.Color(frag.cores.acc).lerp(new THREE.Color(frag.cores.mist), 0.16).getHexString(), [frag])
  const alvoLiq = useMemo(() => new THREE.Color(corLiquido), [corLiquido])
  const alvoCor = useMemo(() => new THREE.Color(frag.cores.acc), [frag])
  const v = useMemo(() => new THREE.Vector3(), [])

  // a cada troca de fragrância o frasco dá uma volta
  const primeira = useRef(true)
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return }
    giro.current.alvo += Math.PI * 2
  }, [frag])

  useEffect(() => {
    const f = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', f, { passive: true })
    return () => window.removeEventListener('pointermove', f)
  }, [])

  const mobile = size.width < 768
  const escala = mobile ? Math.min(0.62, viewport.width / 4.6) : Math.min(1, viewport.width / 3.6)

  useFrame((state, dt) => {
    const g = grupo.current
    if (!g) return
    const k = 1 - Math.pow(0.0015, dt) // lerp independente de fps
    const gr = giro.current
    gr.atual += (gr.alvo - gr.atual) * (reduzido ? 1 : k * 0.9)
    const p = progresso.get()
    const t = state.clock.elapsedTime
    // NãoCodei 08: objeto que gira com a rolagem
    const alvoY = gr.atual + p * Math.PI * 1.5 + mouse.current.x * 0.35
    g.rotation.y += (alvoY - g.rotation.y) * k
    g.rotation.x += (mouse.current.y * 0.12 - g.rotation.x) * k
    g.rotation.z += ((borrifando.current ? -0.12 : 0) - g.rotation.z) * k
    g.position.y = reduzido ? 0 : Math.sin(t * 0.8) * 0.06
    if (tampa.current) {
      const alvo = borrifando.current ? -0.07 : 0
      tampa.current.position.y += (alvo - tampa.current.position.y) * Math.min(1, k * 2.5)
    }
    liquido.current?.color.lerp(alvoLiq, k)
    liquido.current?.emissive.lerp(alvoLiq, k)
    anel.current?.color.lerp(alvoCor, k)
    luz.current?.color.lerp(alvoCor, k)
    // projeta o bico na tela para o borrifo nascer dele
    if (bico.current) {
      bico.current.getWorldPosition(v)
      v.project(camera)
      origem.current.x = (v.x + 1) / 2 * size.width
      origem.current.y = (1 - v.y) / 2 * size.height
      origem.current.ok = true
    }
  })

  return (
    <group ref={grupo} scale={escala} position={[0, mobile ? 1.12 : -0.42, 0]}>
      <pointLight ref={luz} position={[0, 0.2, 2.4]} intensity={3.5} distance={6} color={frag.cores.acc} />
      {/* vidro cristal: só soma reflexos (aditivo), então funciona sobre qualquer fundo do site */}
      <RoundedBox args={[1.7, 1.9, 0.9]} radius={0.07} smoothness={4}>
        <meshPhysicalMaterial color="#000000" roughness={0.02} metalness={0} clearcoat={1} clearcoatRoughness={0.02}
          envMapIntensity={3.2} {...VIDRO} />
      </RoundedBox>
      {/* parede interna: dá a espessura do vidro grosso */}
      <RoundedBox args={[1.54, 1.72, 0.74]} radius={0.05} smoothness={3} position={[0, 0.04, 0]}>
        <meshPhysicalMaterial color="#000000" roughness={0.04} clearcoat={1} envMapIntensity={1.4}
          {...VIDRO} />
      </RoundedBox>
      {/* fundo grosso de vidro */}
      <RoundedBox args={[1.56, 0.26, 0.76]} radius={0.04} smoothness={3} position={[0, -0.8, 0]}>
        <meshPhysicalMaterial color={frag.cores.mist} roughness={0.05} clearcoat={1} transparent opacity={0.16} envMapIntensity={1.5} depthWrite={false} />
      </RoundedBox>
      {/* líquido translúcido */}
      <RoundedBox args={[1.5, 1.38, 0.7]} radius={0.04} smoothness={3} position={[0, -0.0, 0]}>
        <meshPhysicalMaterial ref={liquido} color={corLiquido} emissive={corLiquido} emissiveIntensity={0.16}
          roughness={0.06} clearcoat={1} clearcoatRoughness={0.04} transparent opacity={0.95} envMapIntensity={0.8} depthWrite={false} />
      </RoundedBox>
      {/* tubinho do borrifador */}
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 1.56, 10]} />
        <meshStandardMaterial color="#cfd8dc" roughness={0.5} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {/* rótulo de papel, deslocado para a direita como na foto */}
      <mesh position={[0.2, 0.04, 0.4535]}>
        <planeGeometry args={[0.94, 0.62]} />
        <meshStandardMaterial map={rotulo} roughness={0.9} />
      </mesh>
      {/* gargalo de vidro e anel metálico na cor do acento */}
      <mesh position={[0, 1.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.16, 40]} />
        <meshPhysicalMaterial color="#000000" roughness={0.03} clearcoat={1} envMapIntensity={2.6} {...VIDRO} />
      </mesh>
      <mesh position={[0, 1.17, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.16, 56]} />
        <meshStandardMaterial ref={anel} color={frag.cores.acc} metalness={1} roughness={0.2} />
      </mesh>
      {/* tampa (afunda quando borrifa) */}
      <group ref={tampa}>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.5, 64]} />
          <meshPhysicalMaterial color="#0b0b0b" metalness={0.2} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={1.6} />
        </mesh>
        <object3D ref={bico} position={[0, 1.76, 0]} />
      </group>
    </group>
  )
}

export function Frasco3D({ ativo, ...props }: Props) {
  return (
    <Canvas
      className="!absolute inset-0 z-20"
      style={{ pointerEvents: 'none' }}
      dpr={[1, typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches ? 1.75 : 1.4]}
      frameloop={ativo ? 'always' : 'never'}
      camera={{ position: [0, 0.2, 9.6], fov: 30 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 5, 3]} intensity={1.6} />
      <Ambiente />
      <Frasco {...props} />
    </Canvas>
  )
}
