import { motion } from 'motion/react'
import CircularText from './reactbits/CircularText'
import CurvedLoop from './reactbits/CurvedLoop'
import DecryptedText from './reactbits/DecryptedText'
import PixelTransition from './reactbits/PixelTransition'
import BounceCards from './reactbits/BounceCards'
import Stack from './reactbits/Stack'
import StickerPeel from './reactbits/StickerPeel'
import BlurText from './reactbits/BlurText'
import ScrollFloat from './reactbits/ScrollFloat'
import ShinyText from './reactbits/ShinyText'
import { ITEMS } from '@/data'
import { useCart } from '@/cart'

/** Rótulo de seção "(nn) — Nome" que se decifra ao entrar na tela (DecryptedText). */
export function Label({ n, children }: { n: string; children: string }) {
  return (
    <div className="label mb-10 flex items-center gap-4 text-ash">
      <DecryptedText
        text={`(${n}) — ${children}`}
        animateOn="view"
        sequential
        revealDirection="start"
        speed={35}
        characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*"
        encryptedClassName="text-ember"
      />
      <span className="hair h-px flex-1 border-t" />
    </div>
  )
}

/** Selo giratório do hero. */
export function Seal() {
  return (
    <CircularText
      text="SMASH • DE • MADRUGADA • BRASA • 22H • "
      spinDuration={18}
      onHover="speedUp"
      size={150}
      fontSize={15}
      fontWeight={800}
      letterSpacing={2}
      color="#f3ece1"
      ring
      ringColor="rgba(243,236,225,.2)"
      className="font-display"
    >
      <span className="block h-4 w-4 rounded-full bg-ember shadow-[0_0_20px_#ff4d1f]" />
    </CircularText>
  )
}

const STICKER = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><circle cx="200" cy="200" r="196" fill="#ff4d1f"/><circle cx="200" cy="200" r="176" fill="none" stroke="#0a0807" stroke-width="4" stroke-dasharray="6 10"/><text x="200" y="168" font-family="Impact, 'Arial Narrow', sans-serif" font-size="92" font-weight="900" text-anchor="middle" fill="#0a0807">22H</text><text x="200" y="250" font-family="Impact, 'Arial Narrow', sans-serif" font-size="58" font-weight="900" text-anchor="middle" fill="#0a0807">ATÉ ACABAR</text><text x="200" y="304" font-family="Georgia, serif" font-style="italic" font-size="34" text-anchor="middle" fill="#0a0807">aberto hoje</text></svg>`)}`

/** Adesivo arrastável que descola (StickerPeel). */
export function Sticker() {
  return (
    <div className="pointer-events-auto absolute right-[6vw] top-[18%] z-20 hidden md:block">
      <StickerPeel imageSrc={STICKER} width={150} rotate={12} peelDirection={-30} finish="gloss" draggable intro swing={0.6} />
    </div>
  )
}

/** Faixa de texto em curva que acelera com o scroll (CurvedLoop). */
export function Loop() {
  return (
    <section className="relative overflow-hidden py-6">
      <CurvedLoop
        marqueeText="Smash de madrugada ✦ Borda de renda ✦ Cheddar escorrendo ✦ Aberto até acabar"
        speed={1.6}
        curveAmount={260}
        shape="arc"
        fontSize={92}
        fontWeight={900}
        color="#f3ece1"
        separator=" ✦ "
        separatorColor="#ff4d1f"
        scrollBoost={3}
        interactive
        className="font-display uppercase"
      />
    </section>
  )
}

const STEPS = [
  { n: '01', t: 'Bola', d: '80g de blend de acém e peito, porcionado na hora. Nada de disco congelado.', img: './img/classico-cut.webp', fit: 'contain' },
  { n: '02', t: 'Esmaga', d: 'Três segundos de pressão na chapa a 180 °C. A borda vira renda.', img: './img/chapa.webp', fit: 'cover' },
  { n: '03', t: 'Derrete', d: 'Cheddar inglês em cima da carne, ainda na chapa. Sem tampa, sem vapor.', img: './img/queijo.webp', fit: 'cover' },
  { n: '04', t: 'Fecha', d: 'Brioche tostado na manteiga, picles da casa e vai pro balcão em segundos.', img: './img/hero-cut.webp', fit: 'contain' },
]

/** Como nasce: 4 passos com transição de pixels no hover/toque (PixelTransition). */
export function Process() {
  return (
    <section className="px-site py-sec">
      <Label n="04">Como nasce</Label>
      <ScrollFloat
        effect="float"
        splitBy="chars"
        stagger={0.03}
        scrollStart="top 92%"
        scrollEnd="top 45%"
        containerClassName="!my-0"
        textClassName="display !text-left !leading-[.85] !font-black text-[clamp(3.6rem,12vw,13rem)]"
      >
        Quatro passos
      </ScrollFloat>
      <p className="mt-6 max-w-[34ch] text-paper/70">Passe o mouse (ou toque) em cada passo pra ver a chapa trabalhando.</p>
      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 80, rotate: i % 2 ? 3 : -3 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: 'spring', stiffness: 80, damping: 16, delay: i * 0.1 }}
            data-cursor="Ver"
          >
            <PixelTransition
              aspectRatio="125%"
              gridSize={14}
              pixelColor="#ff4d1f"
              pattern="ripple"
              pixelShape="square"
              animationStepDuration={0.45}
              className="overflow-hidden rounded-[22px] border border-paper/10"
              firstContent={
                <div className="flex h-full w-full flex-col justify-between bg-coal p-6">
                  <span className="display text-[clamp(5rem,9vw,8rem)] text-ember">{s.n}</span>
                  <div>
                    <div className="display text-[clamp(2.4rem,3.6vw,3.4rem)]">{s.t}</div>
                    <p className="mt-2 text-[15px] leading-snug text-paper/70">{s.d}</p>
                  </div>
                </div>
              }
              secondContent={
                <div className="relative h-full w-full bg-ink">
                  <img src={s.img} alt={s.t} className={`h-full w-full ${s.fit === 'cover' ? 'object-cover' : 'object-contain p-4'}`} />
                  <span className="display absolute bottom-5 left-6 text-5xl">{s.t}</span>
                </div>
              }
            />
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/** Do lado: cartas que quicam (BounceCards) + pilha de fotos arrastável (Stack). */
export function Sides() {
  const { add } = useCart()
  const sides = ITEMS.filter(i => !i.burger)
  const photos = ['queijo', 'chapa', 'madrugada', 'fritas', 'shake']
  return (
    <section className="px-site py-sec overflow-hidden">
      <Label n="05">Do lado</Label>
      <div className="grid grid-cols-12 items-center gap-8">
        <div className="col-span-12 min-w-0 lg:col-span-5">
          <h2 className="display text-[clamp(3.6rem,10vw,11rem)]">
            <BlurText text="Nada vem" animateBy="letters" effect="tilt" delay={40} className="block" />
            <span className="ital text-ember">
              <BlurText text="sozinho." animateBy="letters" effect="blur" delay={60} className="block" />
            </span>
          </h2>
          <p className="mt-6 max-w-[32ch] text-paper/75">Fritas de fritura dupla e um shake de caramelo queimado. Passe o mouse nas cartas.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {sides.map(s => (
              <motion.button
                key={s.id}
                onClick={e => add(s, e.currentTarget)}
                className="label rounded-full border border-paper/20 px-5 py-3"
                whileHover={{ scale: 1.06, backgroundColor: '#ff4d1f', color: '#0a0807', borderColor: '#ff4d1f' }}
                whileTap={{ scale: 0.92 }}
                data-hover
              >
                + {s.name} · R$ {s.price}
              </motion.button>
            ))}
          </div>
        </div>
        <div className="col-span-12 flex min-w-0 justify-center lg:col-span-7">
          <BounceCards
            images={['./img/fritas-cut.webp', './img/shake-cut.webp', './img/hero-sq.webp', './img/bacon-sq.webp', './img/picante-sq.webp']}
            containerWidth={620}
            containerHeight={380}
            cardSize={200}
            spread={110}
            rotation={8}
            bounciness={1.4}
            enableHover
            pushDistance={150}
            hoverScale={1.15}
            borderColor="#f3ece1"
            borderWidth={6}
            radius={24}
            shadow
            className="max-w-full scale-[.6] sm:scale-100"
          />
        </div>
      </div>

      <div className="mt-24 grid grid-cols-12 items-center gap-8">
        <div className="order-2 col-span-12 flex min-w-0 justify-center lg:order-1 lg:col-span-6">
          <div className="h-[min(420px,80vw)] w-[min(340px,70vw)]" data-cursor="Arraste">
            <Stack
              cards={photos.map(p => <img key={p} src={`./img/${p}.webp`} alt="" className="h-full w-full object-cover" draggable={false} />)}
              spread={10}
              depth={4}
              radius={22}
              frame={8}
              frameColor="#f3ece1"
              tilt={8}
              autoplay
              autoplayDelay={2800}
              pauseOnHover
              sendToBackOnClick
            />
          </div>
        </div>
        <div className="order-1 col-span-12 min-w-0 lg:order-2 lg:col-span-6">
          <div className="label text-ember"><ShinyText text="Da chapa pro seu feed" color="#ff4d1f" shineColor="#ffd2a6" speed={2.4} /></div>
          <h3 className="display mt-4 text-[clamp(3rem,7vw,7rem)]">Arraste a pilha</h3>
          <p className="mt-4 max-w-[34ch] text-paper/75">Cada foto foi tirada às 2 da manhã, no balcão, com a chapa ainda estalando. Jogue pro lado pra ver a próxima.</p>
        </div>
      </div>
    </section>
  )
}
