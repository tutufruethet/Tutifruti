/*
 * Mundos vivos: uma foto + um mapa (R profundidade, G céu/ar, B água/chão) viram uma cena.
 * A câmera marcha pela profundidade (oclusão real) e cada mundo ganha um movimento próprio.
 * Tudo é função do tempo da timeline: o frame N sai sempre igual.
 */
(function () {
  "use strict";

  // foco = ponto de fuga; cy = centro vertical do recorte; dolly = quanto o plano perto cresce;
  // anda = deslocamento lateral/vertical do plano perto; zoom = início e fim do quadro inteiro
  const MUNDOS = {
    ridge:    { id: 1, foco: [0.42, 0.5],  cy: 0.44,  dolly: [0.0, 0.1],   anda: [-0.012, 0.016, 0.0, -0.01], zoom: [1.05, 1.1],   passos: 14 },
    forest:   { id: 2, foco: [0.5, 0.1],   cy: 0.5,   dolly: [0.0, 0.07],  anda: [0.01, -0.014, 0.0, 0.0],    zoom: [1.06, 1.1],   passos: 30 },
    dunes:    { id: 3, foco: [0.55, 0.36], cy: 0.5,   dolly: [0.0, 0.09],  anda: [-0.014, 0.014, 0.0, 0.0],   zoom: [1.05, 1.09],  passos: 18 },
    dusk:     { id: 4, foco: [0.48, 0.5],  cy: 0.53,  dolly: [0.0, 0.06],  anda: [0.0, 0.0, 0.0, 0.0],        zoom: [1.05, 1.09],  passos: 10 },
    aurora:   { id: 5, foco: [0.47, 0.72], cy: 0.55,  dolly: [0.0, 0.08],  anda: [0.012, -0.014, 0.0, 0.0],   zoom: [1.05, 1.09],  passos: 30 },
    city:     { id: 6, foco: [0.55, 0.5],  cy: 0.56,  dolly: [0.0, 0.09],  anda: [-0.012, 0.012, 0.0, 0.0],   zoom: [1.05, 1.09],  passos: 30 },
    lake:     { id: 7, foco: [0.42, 0.5],  cy: 0.45,  dolly: [0.0, 0.07],  anda: [0.0, 0.0, 0.0, 0.0],        zoom: [1.05, 1.09],  passos: 12 },
    milkyway: { id: 8, foco: [0.6, 0.6],   cy: 0.56,  dolly: [0.0, 0.08],  anda: [0.008, -0.01, 0.0, 0.0],    zoom: [1.05, 1.12],  passos: 18 },
    tokyo:    { id: 9, foco: [0.49, 0.47], cy: 0.55,  dolly: [0.0, 0.3],   anda: [0.0, 0.012, 0.0, -0.012],   zoom: [1.03, 1.13],  passos: 48 },
  };

  const VERT = `#version 300 es
  in vec2 a; out vec2 v;
  void main(){ v = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`;

  const FRAG = `#version 300 es
  precision highp float;
  in vec2 v; out vec4 o;
  uniform sampler2D uFoto, uProf;
  uniform vec2 uFoco, uDolly, uZoom; uniform vec4 uAnda;
  uniform float uT, uDur, uCy, uAsp, uVida, uAltura;
  uniform int uId, uPassos;

  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*ruido(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }

  vec3 mapa(vec2 q){ return texture(uProf, clamp(q, .001, .999)).rgb; }
  vec3 foto(vec2 q){
    vec3 c = texture(uFoto, clamp(q, .001, .999)).rgb;
    vec3 b = textureLod(uFoto, clamp(q, .001, .999), 1.6).rgb;
    return clamp(c + (c-b)*.32, 0., 1.);                       // devolve a nitidez que o zoom tira
  }
  // corrente contínua: duas cópias defasadas, uma some enquanto a outra anda
  vec3 corrente(vec2 q, vec2 vel, float per){
    float a = fract(uT/per), b = fract(uT/per+.5);
    vec3 c0 = foto(q - vel*(a-.5)*per), c1 = foto(q - vel*(b-.5)*per);
    return mix(c0, c1, abs(2.*a-1.));
  }

  // acha o ponto da foto que esta posição da tela enxerga, do mais perto para o mais longe
  vec2 camera(vec2 p, float k){
    float z = mix(uZoom.x, uZoom.y, k), dz = mix(uDolly.x, uDolly.y, k);
    vec2 sh = vec2(mix(uAnda.x, uAnda.y, k), mix(uAnda.z, uAnda.w, k));
    vec2 r = p - uFoco; float n = float(uPassos);
    float sAnt = 1., dAnt = 0.; vec2 q = uFoco + r/z;
    for(int i=0;i<=uPassos;i++){
      float s = 1. - float(i)/n;
      vec2 c = uFoco + (r - sh*s)/(z*(1.+dz*s));
      float d = mapa(c).r;
      if(d >= s){
        float e0 = dAnt - sAnt, e1 = d - s;                    // refina entre os dois últimos passos
        float t = clamp(e0/(e0-e1), 0., 1.); if(i==0) t = 1.;
        float sf = mix(sAnt, s, t);
        return uFoco + (r - sh*sf)/(z*(1.+dz*sf));
      }
      sAnt = s; dAnt = d; q = c;
    }
    return q;
  }

  void main(){
    float k = uT/uDur;
    vec2 p = vec2(v.x, uCy + (v.y-.5)*uAltura);
    vec2 q = camera(p, k);
    vec3 m = mapa(q); float prof = m.r, ceu = m.g, chao = m.b;
    float L = uVida; vec3 c;

    if(uId==1){                                                // serra: névoa no vale, luzes acesas
      c = texture(uFoto, q).rgb;                                // sem nitidez extra: a foto é um degradê
      c = mix(c, textureLod(uFoto, q, 3.4).rgb, ceu*smoothstep(.465,.40,q.y)); // alisa a compressão do céu
      float n = fbm(vec2(q.x*5.-uT*.05, q.y*16.));
      float faixa = smoothstep(.5,.6,q.y)*(1.-smoothstep(.62,.86,q.y));
      c = mix(c, vec3(.36,.3,.36), faixa*n*.34*L);
      c += vec3(1.,.55,.22)*ceu*smoothstep(.85,0.,distance(q*vec2(1.5,1.),vec2(.12,.3)))*(.05+.03*sin(uT*.9))*L;
      vec3 b = textureLod(uFoto,q,3.).rgb; float luz = smoothstep(.05,.2,dot(c-b,vec3(.33)))*(1.-ceu);
      c += luz*c*1.4*sin(uT*3.+hash(floor(q*180.))*40.)*L;
    } else if(uId==2){                                         // floresta: névoa que atravessa
      c = foto(q);
      float n = fbm(vec2(q.x*3.2-uT*.11, q.y*4.+uT*.02));
      float n2 = fbm(vec2(q.x*7.-uT*.2, q.y*6.-uT*.03));
      float nev = ceu*smoothstep(.32,.8,n*.72+n2*.36);
      c = mix(c, vec3(.71,.75,.73), clamp(nev*.72*L,0.,.8));
    } else if(uId==3){                                         // dunas: sombra de nuvem e areia fina
      c = foto(q);
      float s = smoothstep(.42,.72,fbm(vec2(q.x*2.1-uT*.12, q.y*2.6-uT*.03)));
      c *= 1. - .3*s*chao*L;
      float areia = smoothstep(.55,.9,fbm(vec2(q.x*9.-uT*.9,q.y*46.)))*chao*smoothstep(.35,.0,prof);
      c = mix(c, vec3(.9,.66,.4), areia*.16*L);
    } else if(uId==4){                                         // oceano: as ondas andam
      float per = 2.6; vec2 w = q;
      float f = mix(150., 26., prof);
      w.x += chao*(.0011+.0042*prof)*sin(q.y*f*2.-uT*2.1+q.x*9.)*L;
      w.y += chao*(.0010+.0058*prof)*sin(q.x*f*.55+uT*1.5+q.y*f)*L;
      vec3 mar = corrente(w, vec2(.006,.021)*(.12+prof)*L, per);
      vec3 ar = corrente(q, vec2(.0055,-.0006)*smoothstep(.505,.40,q.y)*L, 9.);
      c = mix(ar, mar, chao);
      c += chao*vec3(1.,.55,.5)*smoothstep(.55,.95,fbm(vec2(q.x*24.,q.y*90.-uT*1.6)))*smoothstep(.3,.0,abs(q.x-.48))*.1*L;
    } else if(uId==5){                                         // aurora: cortinas ondulando
      vec2 w = q; float n = fbm(vec2(q.x*4.+uT*.16, q.y*1.3-uT*.1));
      w.x += ceu*(n-.5)*.03*L; w.y += ceu*(fbm(vec2(q.x*7.-uT*.22, 3.))-.5)*.03*L;
      vec3 ar = foto(w); vec3 t = foto(q); c = mix(t, ar, ceu);
      float verde = clamp(c.g-c.r*.6-c.b*.25, 0., 1.);
      float raio = fbm(vec2(q.x*13.+uT*.35, q.y*1.1-uT*.14));
      c *= 1. + ceu*verde*(raio*2.1-.85)*L;
    } else if(uId==6){                                         // cidade: nuvens, faróis, janelas
      float alto = smoothstep(.40,.26,q.y); vec3 t = foto(q); // só o céu longe dos prédios anda
      vec3 ar = corrente(q, vec2(.0045,.0003)*alto*L, 8.); c = mix(t, ar, ceu*alto);
      float br = max(c.r,c.g), pista = smoothstep(.28,.62,br)*(1.-ceu)*smoothstep(.66,.74,q.y)*smoothstep(.36,.42,q.x)*(1.-smoothstep(.56,.62,q.x));
      float corre = ruido(vec2(q.y*46.+uT*9.*(q.x<.475?-1.:1.), floor(q.x*70.)));
      c *= 1. + pista*(corre*1.5-.6)*L;
      vec2 cel = floor(q*vec2(230.,150.));
      c *= 1. + (1.-ceu)*(1.-pista)*step(.86,hash(cel))*smoothstep(.2,.5,br)*sin(uT*2.2+hash(cel+7.)*40.)*.5*L;
    } else if(uId==7){                                         // lago: névoa e reflexo
      vec2 w = q; float d = smoothstep(.52,1.,q.y);
      w.x += chao*(.0006+.0042*d)*sin(q.y*mix(420.,120.,d)-uT*2.)*L;
      w.y += chao*(.0004+.0020*d)*sin(q.y*mix(300.,90.,d)+q.x*11.-uT*1.6)*L;
      c = foto(w);
      vec3 nuvem = corrente(q, vec2(.012,.0)*L, 7.);
      c = mix(c, nuvem, ceu*.85);
      float n = fbm(vec2(q.x*3.-uT*.09, q.y*9.));
      c = mix(c, vec3(.93,.9,.93), ceu*smoothstep(.45,.85,n)*.34*L);
    } else if(uId==8){                                         // via láctea: cintila, risca uma estrela
      c = foto(q); vec3 b = textureLod(uFoto,q,3.).rgb;
      float est = smoothstep(.06,.24,dot(c-b,vec3(.33)))*ceu; vec2 cel = floor(q*vec2(170.,110.));
      c += est*c*(.35+1.15*sin(uT*(2.+3.*hash(cel))+hash(cel+3.)*50.))*L;
      vec3 nv = corrente(q, vec2(.008,.0)*L, 8.); c = mix(c, nv, smoothstep(.72,.77,q.y)*(1.-smoothstep(.83,.86,q.y))*.9);
      float t0 = (uT-2.35)/.75; if(t0>0. && t0<1.){
        vec2 a0=vec2(.74,.23), d0=normalize(vec2(-1.,.42)); vec2 h=a0+d0*t0*.36*vec2(1.,uAsp);
        vec2 r=(q-h)/vec2(1.,uAsp); float al=dot(r,-d0), la=length(r+d0*al);
        float ris=smoothstep(.0011,.0,la)*step(0.,al)*smoothstep(.13,.0,al);
        c += vec3(.86,.92,1.)*ris*sin(3.1416*t0)*1.3*L; }
    } else {                                                   // tóquio: chão molhado, letreiros, chuva
      vec2 w = q; float a = smoothstep(.62,1.,q.y);
      w.x += chao*(.0003+.0007*a)*(ruido(vec2(q.x*90.,q.y*210.-uT*3.))-.5)*2.*L;
      w.y += chao*(.0002+.0006*a)*(ruido(vec2(q.x*70.+uT*1.7,q.y*160.))-.5)*2.*L;
      c = foto(w);
      float lum = max(c.r,max(c.g,c.b)), sat = lum-min(c.r,min(c.g,c.b));
      float letreiro = smoothstep(.55,.85,sat)*smoothstep(.62,.95,lum)*(1.-chao)*(1.-smoothstep(.6,.68,q.y));
      float pisca = ruido(vec2(q.x*9.+floor(uT*7.)*3.7, q.y*8.+floor(uT*7.)*1.3));
      c *= 1. + letreiro*(pisca-.45)*.42*L;
      float brilho = smoothstep(.52,.86,fbm(vec2(q.x*34.,q.y*88.-uT*1.4)));
      c += chao*c*brilho*(.35+.4*a)*L;                          // o neon escorre no asfalto
      float chuva = 0.;
      for(int i=0;i<3;i++){ float fi=float(i), e=70.+46.*fi;
        vec2 g=vec2(v.x*e+v.y*e*.05, v.y*(2.4+fi*1.1)+uT*(5.2+fi*1.3)); vec2 id=floor(g); vec2 f=fract(g);
        float r=hash(id+fi*17.); chuva += step(.9,r)*smoothstep(.5,.0,abs(f.x-.5)*2.4)*smoothstep(0.,.35,f.y)*smoothstep(1.,.65,f.y)*(.5-.12*fi); }
      c += vec3(.78,.92,1.)*chuva*.17*L*smoothstep(-.2,.7,1.-prof);
    }

    vec2 u = v-.5; c *= 1. - dot(u,u)*.36;                     // vinheta de lente
    c += (hash(gl_FragCoord.xy*.37+fract(uT*7.13)*91.7)-.5)*.02; // grão: evita faixas no céu
    o = vec4(clamp(c,0.,1.),1.);
  }`;

  const tela = document.getElementById("tela");
  const gl = tela.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true, alpha: false });
  const DUR = 8; // segundos que a câmera leva para fazer o caminho todo (o clipe pode ser mais longo)
  const vars = (window.__hyperframes && window.__hyperframes.getVariables && window.__hyperframes.getVariables()) || {};
  const nome = MUNDOS[vars.mundo] ? vars.mundo : "tokyo";
  const vida = typeof vars.vida === "number" ? vars.vida : 1;
  const M = MUNDOS[nome];
  let U = null;
  let pronto = false;

  function sombreador(tipo, src) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function imagem(src) {
    const im = new Image();
    im.src = src;
    return im.decode().then(() => im);
  }
  function textura(unidade, im, mip) {
    gl.activeTexture(gl.TEXTURE0 + unidade);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  async function montar() {
    const [foto, prof] = await Promise.all([imagem(`assets/foto/${nome}.webp`), imagem(`assets/prof/${nome}.png`)]);
    const pr = gl.createProgram();
    gl.attachShader(pr, sombreador(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sombreador(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = (n) => gl.getUniformLocation(pr, n);
    textura(0, foto, true);
    textura(1, prof, false);
    const asp = foto.naturalWidth / foto.naturalHeight;
    gl.uniform1i(U("uFoto"), 0);
    gl.uniform1i(U("uProf"), 1);
    gl.uniform2fv(U("uFoco"), M.foco);
    gl.uniform2fv(U("uDolly"), M.dolly);
    gl.uniform2fv(U("uZoom"), M.zoom);
    gl.uniform4fv(U("uAnda"), M.anda);
    gl.uniform1f(U("uDur"), DUR);
    gl.uniform1f(U("uCy"), M.cy);
    gl.uniform1f(U("uAsp"), asp);
    gl.uniform1f(U("uAltura"), asp / (16 / 9));
    gl.uniform1f(U("uVida"), vida);
    gl.uniform1i(U("uId"), M.id);
    gl.uniform1i(U("uPassos"), M.passos);
    gl.viewport(0, 0, tela.width, tela.height);
    pronto = true;
    desenhar(0);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  }

  function desenhar(t) {
    if (!pronto) return;
    gl.uniform1f(U("uT"), t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }

  window.__hf = window.__hf || {};
  window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady.mundos = montar();
  window.addEventListener("hf-seek", (e) => desenhar(e.detail.time));
})();
