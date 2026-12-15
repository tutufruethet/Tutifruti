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
      const { mist, ink, acc } = frag.cores
      g.fillStyle = mist; g.fillRect(0, 0, c.width, c.height)
      g.strokeStyle = ink; g.globalAlpha = 0.25; g.lineWidth = 2
      g.strokeRect(18, 18, c.width - 36, c.height - 36); g.globalAlpha = 1
      g.fillStyle = ink; g.textAlign = 'center'
      g.font = '600 26px "Instrument Sans Variable", sans-serif'
      g.fillText('N É V O A', c.width / 2, 78)
      g.font = 'italic 150px "Instrument Serif", serif'
      g.fillText(frag.nome.toLowerCase(), c.width / 2, 236)
      g.fillStyle = acc; g.fillRect(c.width / 2 - 34, 268, 68, 4)
      g.fillStyle = ink
      g.font = '500 24px "Instrument Sans Variable", sans-serif'
      g.fillText(`Nº ${frag.n} · ${frag.lugar}`, c.width / 2, 322)
      g.globalAlpha = 0.6; g.font = '500 20px "Instrument Sans Variable", sans-serif'
      g.fillText('EAU DE PARFUM', c.width / 2, 362); g.globalAlpha = 1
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
    liquido.current?.color.lerp(alvoCor, k)
    liquido.current?.emissive.lerp(alvoCor, k)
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
      <pointLight ref={luz} position={[0, 0, 2.2]} intensity={6} distance={6} color={frag.cores.acc} />
      {/* vidro */}
      <RoundedBox args={[1.62, 2.1, 0.92]} radius={0.2} smoothness={6}>
        <meshPhysicalMaterial color={frag.cores.mist} roughness={0.04} metalness={0} transparent opacity={0.3}
          clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={2.4} depthWrite={false} side={THREE.DoubleSide} />
      </RoundedBox>
      {/* fundo grosso de vidro */}
      <RoundedBox args={[1.5, 0.22, 0.8]} radius={0.08} position={[0, -0.92, 0]}>
        <meshPhysicalMaterial color="#ffffff" roughness={0.1} transparent opacity={0.35} envMapIntensity={2} clearcoat={1} />
      </RoundedBox>
      {/* líquido */}
      <RoundedBox args={[1.38, 1.5, 0.7]} radius={0.14} smoothness={5} position={[0, -0.22, 0]}>
        <meshPhysicalMaterial ref={liquido} color={frag.cores.acc} emissive={frag.cores.acc} emissiveIntensity={0.22}
          roughness={0.18} transparent opacity={0.95} clearcoat={0.6} envMapIntensity={1.2} />
      </RoundedBox>
      {/* rótulo */}
      <mesh position={[0, -0.12, 0.462]}>
        <planeGeometry args={[1.02, 0.67]} />
        <meshStandardMaterial map={rotulo} roughness={0.85} transparent />
      </mesh>
      {/* gargalo e colarinho */}
      <mesh position={[0, 1.14, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.2, 40]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.3} roughness={0.05} clearcoat={1} envMapIntensity={2} />
      </mesh>
      <mesh position={[0, 1.27, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 48]} />
        <meshStandardMaterial ref={anel} color={frag.cores.acc} metalness={1} roughness={0.28} />
      </mesh>
      {/* tampa (afunda quando borrifa) */}
      <group ref={tampa}>
        <mesh position={[0, 1.62, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.62, 56]} />
          <meshStandardMaterial color="#111111" metalness={0.65} roughness={0.32} envMapIntensity={1.4} />
        </mesh>
        <object3D ref={bico} position={[0, 1.96, 0]} />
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
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <Ambiente />
      <Frasco {...props} />
    </Canvas>
  )
}
