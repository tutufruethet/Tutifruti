import { useEffect, useRef } from 'react'

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r; vec2 q=uv; q.x*=r.x/r.y;
  vec2 w=vec2(fbm(q*2.+vec2(0.,-t*.25)),fbm(q*2.+vec2(5.2,-t*.3)));
  float f=fbm(q*1.6+w*1.4+vec2(m.x*.3,-t*.18));
  float heat=smoothstep(.95,0.,uv.y)*f;
  heat+=.25*smoothstep(.35,0.,distance(uv,vec2(.5+m.x*.15,.0)))*f;
  vec3 ink=vec3(.106,.082,.067);
  vec3 col=mix(ink,vec3(.42,.09,.03),smoothstep(.15,.55,heat));
  col=mix(col,vec3(.85,.3,.08),smoothstep(.5,.85,heat));
  col=mix(col,vec3(1.,.72,.35),smoothstep(.8,1.05,heat)*.8);
  float g=h(gl_FragCoord.xy+fract(t))*.05;
  gl_FragColor=vec4(col+g-.025,1.);
}`

/** Brasa viva: shader fbm num triângulo de tela cheia. Pausa fora da tela, para em reduced-motion. */
export default function Embers() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const gl = c.getContext('webgl', { antialias: false, alpha: false })
    if (!gl) return
    const sh = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const pr = gl.createProgram()
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(pr)
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(pr, 'r')
    const uT = gl.getUniformLocation(pr, 't')
    const uM = gl.getUniformLocation(pr, 'm')

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobile = window.matchMedia('(max-width: 800px)').matches
    const scale = mobile ? 0.5 : 0.75 // brasa é suave: renderiza menor e estica
    let raf = 0
    let visible = false
    const mouse = [0, 0]
    const tm = [0, 0]

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5) * scale
      c.width = Math.max(1, c.clientWidth * dpr)
      c.height = Math.max(1, c.clientHeight * dpr)
      gl.viewport(0, 0, c.width, c.height)
      gl.uniform2f(uR, c.width, c.height)
    }
    const draw = (time) => {
      mouse[0] += (tm[0] - mouse[0]) * 0.05
      gl.uniform1f(uT, reduce ? 12 : time / 1000)
      gl.uniform2f(uM, mouse[0], mouse[1])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (visible && !reduce) raf = requestAnimationFrame(draw)
    }
    const onMove = (e) => (tm[0] = e.clientX / window.innerWidth - 0.5)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(draw)
    })
    resize()
    draw(12000)
    io.observe(c)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    c.classList.add('is-on')
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])
  return <canvas ref={ref} className="embers" aria-hidden="true" />
}
