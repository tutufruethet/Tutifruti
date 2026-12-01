import { motion } from 'motion/react'
import CircularText from './reactbits/CircularText'
import CurvedLoop from './reactbits/CurvedLoop'
import DecryptedText from './reactbits/DecryptedText'
import PixelTransition from './reactbits/PixelTransition'
import BounceCards from './reactbits/BounceCards'
import Stack from './reactbits/Stack'
import StickerPeel from './reactbits/StickerPeel'
import BlurText from './reactbits/BlurText'
import ShinyText from './reactbits/ShinyText'
import FallingText from './reactbits/FallingText'
import CardSwap, { Card } from './reactbits/CardSwap'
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
      <h2 className="display text-[clamp(3.6rem,12vw,13rem)]">
        <BlurText text="Quatro passos" animateBy="letters" effect="tilt" delay={45} className="block" />
      </h2>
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

/** Joga os ingredientes: palavras que caem com física e podem ser arrastadas (FallingText). */
export function Toss() {
  return (
    <section className="px-site py-sec">
      <Label n="06">Ingredientes</Label>
      <div className="grid grid-cols-12 items-end gap-6">
        <h2 className="display col-span-12 min-w-0 text-[clamp(3.4rem,9vw,10rem)] lg:col-span-8">
          <BlurText text="Joga tudo" animateBy="letters" effect="drift" delay={40} className="block" />
          <span className="ital text-ember"><BlurText text="na chapa." animateBy="letters" effect="blur" delay={50} className="block" /></span>
        </h2>
        <p className="col-span-12 min-w-0 max-w-[30ch] text-paper/70 lg:col-span-4">Role até aqui e os ingredientes despencam. Arraste com o mouse ou o dedo.</p>
      </div>
      <div className="mt-10 h-[min(62vh,560px)] overflow-hidden rounded-[28px] border border-paper/10 bg-coal" data-cursor="Arraste">
        <FallingText
          text="Brioche Smash Cheddar Picles Cebola Bacon Jalapeño Chipotle Manteiga Flor-de-sal Pepper-jack Barbecue Fogo"
          highlightWords={['Smash', 'Cheddar', 'Fogo', 'Bacon']}
          trigger="scroll"
          variant="tiles"
          gravity={0.9}
          bounciness={0.35}
          draggable
          fontSize="clamp(1.4rem, 3.2vw, 3rem)"
          accentColor="#ff4d1f"
          theme="dark"
          backgroundColor="transparent"
          className="h-full font-display font-black uppercase"
        />
      </div>
    </section>
  )
}

const NIGHT = [
  { h: '22h', t: 'A chapa acende', d: 'Ferro a 180 °C, primeira bola de carne às 22h01.', img: './img/chapa.webp' },
  { h: '00h', t: 'Começa a fila', d: 'Quem sai do bar, quem sai do plantão, quem só tava com fome.', img: './img/madrugada.webp' },
  { h: '02h', t: 'Pico da noite', d: 'Cheddar escorrendo, Picante saindo em dupla.', img: './img/queijo.webp' },
  { h: '04h', t: 'Acabou a carne', d: 'Ou acabou a noite. O que vier primeiro.', img: './img/hero-cut.webp' },
]

/** A noite da chapa: cartas que trocam sozinhas (CardSwap). */
export function Night() {
  const small = typeof window !== 'undefined' && innerWidth < 520
  return (
    <section className="px-site py-sec overflow-hidden">
      <Label n="09">A noite</Label>
      <div className="grid grid-cols-12 items-center gap-10">
        <div className="col-span-12 min-w-0 lg:col-span-5">
          <h2 className="display text-[clamp(3.4rem,9vw,9.6rem)]">
            <BlurText text="Uma noite" animateBy="letters" effect="tilt" delay={45} className="block" />
            <span className="ital text-ember"><BlurText text="na chapa." animateBy="letters" effect="blur" delay={55} className="block" /></span>
          </h2>
          <p className="mt-6 max-w-[32ch] text-paper/70">Das 22h até a carne acabar. As cartas passam sozinhas; arraste pra adiantar.</p>
        </div>
        <div className="relative col-span-12 flex min-h-[420px] min-w-0 items-center justify-center lg:col-span-7" data-cursor="Arraste">
          <CardSwap width={small ? 250 : 380} height={small ? 330 : 460} cardDistance={small ? 22 : 46} verticalDistance={small ? 30 : 56} delay={3200} pauseOnHover draggable skewAmount={5} theme="dark" cardRadius={26}>
            {NIGHT.map(n => (
              <Card key={n.h} customClass="overflow-hidden border border-paper/15 bg-coal">
                <div className="relative h-full w-full">
                  <img src={n.img} alt="" className={`absolute inset-0 h-full w-full ${n.img.includes('cut') ? 'object-contain p-8' : 'object-cover'} opacity-80`} draggable={false} />
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_35%,rgba(10,8,7,.92))]" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="display text-[5.5rem] leading-[.8] text-ember">{n.h}</div>
                    <div className="display mt-2 text-4xl">{n.t}</div>
                    <p className="mt-2 text-[15px] leading-snug text-paper/75">{n.d}</p>
                  </div>
                </div>
              </Card>
            ))}
          </CardSwap>
        </div>
      </div>
    </section>
  )
}
