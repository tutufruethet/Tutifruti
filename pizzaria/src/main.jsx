import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './styles.css'
import App from './App.jsx'

const lenis = new Lenis({ autoRaf: true, anchors: { offset: -72 }, lerp: 0.1 })
window.__lenis = lenis

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
