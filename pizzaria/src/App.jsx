import { useState } from 'react'
import Loader from './components/Loader.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import VideoHero from './components/VideoHero.jsx'
import Marquee from './components/Marquee.jsx'
import Manifesto from './components/Manifesto.jsx'
import Cardapio from './components/Cardapio.jsx'
import Forno from './components/Forno.jsx'
import ComoPedir from './components/ComoPedir.jsx'
import Faq from './components/Faq.jsx'
import Final from './components/Final.jsx'
import FloatingCta from './components/FloatingCta.jsx'
import Cursor from './components/Cursor.jsx'

export default function App() {
  const [ready, setReady] = useState(false)
  return (
    <>
      <Loader onDone={() => setReady(true)} />
      <Header />
      <main>
        <VideoHero ready={ready} />
        <Hero ready={ready} />
        <Marquee accent="Forno a lenha" double />
        <Manifesto />
        <Cardapio />
        <Forno />
        <ComoPedir />
        <Faq />
      </main>
      <Final />
      <FloatingCta />
      <Cursor />
    </>
  )
}
