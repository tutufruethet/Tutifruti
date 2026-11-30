(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobile = () => matchMedia('(max-width: 760px)').matches;

  /* ---------- WhatsApp ---------- */
  const PHONE = '5511900000000';
  $$('.js-wa').forEach(a => {
    a.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(a.dataset.msg || 'Oi Skizzes!')}`;
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- clock ---------- */
  const clock = $('.clock');
  const tick = () => { clock.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }); };
  tick(); setInterval(tick, 30000);

  const hasGsap = window.gsap && window.ScrollTrigger;
  if (!hasGsap || reduce) {
    root.classList.add('no-motion');
    $('.loader')?.remove();
    staticLayout();
    if (hasGsap) { /* still place captions properly on resize */ addEventListener('resize', staticLayout); }
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const EASE = 'expo.out';

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const el = $(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: 0, duration: 1.6 });
    }));
  }

  /* ---------- split hero letters ---------- */
  $$('.split').forEach(el => {
    const html = el.innerHTML;
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    el.textContent = '';
    tmp.childNodes.forEach(node => {
      const wrapIn = node.nodeType === 3 ? el : (() => { const n = node.cloneNode(false); el.appendChild(n); return n; })();
      [...node.textContent].forEach(c => {
        const s = document.createElement('span'); s.className = 'ch';
        s.textContent = c === ' ' ? ' ' : c; s.setAttribute('aria-hidden', 'true');
        wrapIn.appendChild(s);
      });
    });
  });
  $('.hero__title').setAttribute('aria-label', 'Ouça o chiado.');

  /* ---------- intro: loader + hero ---------- */
  const chars = $$('.hero__title .ch');
  gsap.set(chars, { yPercent: 115 });
  gsap.set('.hero__burger', { y: 140, scale: 1.18, opacity: 0 });
  gsap.set(['.hero__meta', '.hero__foot', '.nav'], { opacity: 0, y: 20 });

  const counter = { v: 0 };
  const countEl = $('.loader__count');
  const loaded = new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
  const minTime = new Promise(r => setTimeout(r, 1300));
  gsap.to(counter, { v: 92, duration: 1.3, ease: 'power2.out', onUpdate: () => (countEl.textContent = Math.round(counter.v)) });
  Promise.race([Promise.all([loaded, minTime]), new Promise(r => setTimeout(r, 3500))]).then(() => {
    const tl = gsap.timeline();
    tl.to(counter, { v: 100, duration: .35, onUpdate: () => (countEl.textContent = Math.round(counter.v)) })
      .to('.loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' })
      .set('.loader', { display: 'none' })
      .to(chars, { yPercent: 0, duration: 1.1, ease: EASE, stagger: 0.045 }, '-=.55')
      .to('.hero__burger', { y: 0, scale: 1, opacity: 1, duration: 1.6, ease: EASE }, '<.1')
      .to(['.nav', '.hero__meta', '.hero__foot'], { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: .08 }, '<.3')
      .add(() => ScrollTrigger.refresh());
  });

  /* hero scroll-out */
  gsap.to('.hero__burger', { yPercent: 18, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__title .line:first-child', { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__title .line:last-child', { xPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- nav hide on scroll down ---------- */
  const nav = $('.nav');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 200) });

  /* ---------- scroll velocity (shared) ---------- */
  let velocity = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { velocity = s.getVelocity(); } });

  /* ---------- marquee ---------- */
  const mq = gsap.to('.marquee__track', { xPercent: -50, ease: 'none', duration: 22, repeat: -1 });
  gsap.ticker.add(() => {
    const target = 1 + Math.min(Math.abs(velocity) / 400, 5);
    mq.timeScale(gsap.utils.interpolate(mq.timeScale(), velocity < -50 ? -target : target, 0.08));
    velocity *= 0.92;
  });

  /* ---------- words light up ---------- */
  $$('.reveal-words').forEach(p => {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    gsap.to($$('.w', p), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  /* ---------- generic reveals ---------- */
  $$('.display--md, .meta:not(.hero__meta):not(.hero__scroll), .benefits__list li, .quotes li, details, .combo__items li, .dish').forEach(el => {
    if (el.closest('.hero') || el.closest('.anatomy__pin') || el.closest('.footer')) return;
    gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: EASE, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  /* ---------- count up ---------- */
  $$('[data-count]').forEach(el => {
    const end = parseFloat(el.dataset.count); const dec = el.dataset.count.includes('.') ? 2 : 0;
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () =>
      gsap.to(o, { v: end, duration: 1.8, ease: 'expo.out', onUpdate: () => (el.textContent = o.v.toFixed(dec).replace('.', ',')) }) });
  });

  /* ---------- stack geometry helpers ---------- */
  const layersOf = stack => $$('.layer', stack);
  function explodeTargets(pin, stack) {
    const H = pin.clientHeight;
    const ls = layersOf(stack);
    const sTop = stack.offsetTop;
    let top;
    if (isMobile()) { const head = $('.anatomy__head', pin); top = head.offsetTop + head.offsetHeight + 18; }
    else top = H * 0.07;
    const bottom = H * (isMobile() ? 0.97 : 0.95);
    const hs = ls.map(l => l.offsetHeight);
    const sum = hs.reduce((a, b) => a + b, 0);
    const gap = Math.max(-hs[0] * 0.15, (bottom - top - sum) / 4);
    // order top -> bottom is index 4..0
    const res = []; let y = top;
    for (let i = 4; i >= 0; i--) { res[i] = { top: y, h: hs[i], dy: y - (sTop + ls[i].offsetTop) }; y += hs[i] + gap; }
    return res;
  }
  function placeCaptions(pin, targets) {
    $$('.captions li', pin).forEach(li => {
      const t = targets[+li.dataset.c];
      li.style.top = `${t.top + t.h / 2 - li.offsetHeight / 2}px`;
    });
  }

  /* ---------- (2) anatomy: explode + each layer presents itself ---------- */
  const aPin = $('.anatomy__pin'); const aStack = $('.stack--explode');
  const aLayers = layersOf(aStack);
  const words = $$('.anat-words span');
  const caps = $$('.captions li');
  const rots = [-5, 7, -4, 6, -8];
  const xs = [-0.04, 0.05, -0.03, 0.04, -0.05];
  let aT = explodeTargets(aPin, aStack);
  const focus = i => {
    const l = aLayers[i], W = aPin.clientWidth, H = aPin.clientHeight, m = isMobile();
    const lw = l.offsetWidth, lh = l.offsetHeight;
    const s = Math.min((m ? 0.92 : 0.5) * W / lw, (m ? 0.34 : 0.5) * H / lh);
    return { x: W / 2 - (aStack.offsetLeft + l.offsetLeft + lw / 2), y: H * (m ? 0.42 : 0.5) - (aStack.offsetTop + l.offsetTop + lh / 2), s };
  };
  const home = i => ({ x: () => aStack.offsetWidth * xs[i], y: () => aT[i].dy, scale: 1, rotation: rots[i] });
  gsap.set(words, { yPercent: 60, opacity: 0 });
  const atl = gsap.timeline({
    defaults: { ease: 'power3.inOut' },
    scrollTrigger: { trigger: '.anatomy', start: 'top top', end: () => `+=${innerHeight * 6.5}`, pin: aPin, scrub: 1, invalidateOnRefresh: true,
      onRefresh: () => { aT = explodeTargets(aPin, aStack); } }
  });
  [4, 3, 2, 1, 0].forEach((i, k) => atl.to(aLayers[i], { ...home(i), duration: 1 }, k * 0.1));
  atl.to('.stack--explode .shadow', { opacity: 0, duration: .6 }, 0)
     .to('.anatomy__head', { opacity: 0, y: -40, duration: .6 }, 1.1);
  [4, 3, 2, 1, 0].forEach(i => {
    const l = aLayers[i], others = aLayers.filter(o => o !== l);
    const w = words.find(s => +s.dataset.w === i), c = caps.find(li => +li.dataset.c === i);
    const f = () => focus(i);
    atl.addLabel(`p${i}`, '+=0.15')
       .to(l, { x: () => f().x, y: () => f().y, scale: () => f().s, rotation: i % 2 ? -3 : 3, duration: 1 }, `p${i}`)
       .to(others, { opacity: .07, scale: .92, duration: .7 }, `p${i}`)
       .to(w, { yPercent: 0, opacity: 1, duration: .8, ease: 'power3.out' }, `p${i}+=.25`)
       .fromTo(c, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out' }, `p${i}+=.45`)
       .to(l, { rotation: i % 2 ? 3 : -3, scale: () => f().s * 1.07, duration: 1.4, ease: 'sine.inOut' })
       .to(w, { xPercent: i % 2 ? 6 : -6, duration: 1.4, ease: 'none' }, '<')
       .to(l, { ...home(i), duration: .9 })
       .to(w, { yPercent: -60, opacity: 0, duration: .6 }, '<')
       .to(c, { opacity: 0, y: -30, duration: .5 }, '<')
       .to(others, { opacity: 1, scale: 1, duration: .6 }, '<.3');
  });
  atl.to(aLayers, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.2, stagger: .06 }, '+=0.2')
     .to('.stack--explode .shadow', { opacity: 1, duration: .5 }, '<.6')
     .to('.anatomy__head', { opacity: 1, y: 0, duration: .6 }, '<')
     .to({}, { duration: .4 });

  /* ---------- (3) combo parallax ---------- */
  $$('.combo__img').forEach(img => {
    const sp = parseFloat(img.dataset.speed) * (isMobile() ? 0.35 : 1);
    gsap.fromTo(img, { y: () => innerHeight * sp * 0.6 }, { y: () => -innerHeight * sp * 0.6, ease: 'none', scrollTrigger: { trigger: '.combo', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  gsap.from('.combo__shake', { xPercent: -40, opacity: 0, rotation: -10, duration: 1.4, ease: EASE, scrollTrigger: { trigger: '.combo', start: 'top 70%', once: true } });
  gsap.from('.combo__fries', { xPercent: 40, opacity: 0, rotation: 10, duration: 1.4, ease: EASE, scrollTrigger: { trigger: '.combo', start: 'top 70%', once: true } });
  gsap.from('.combo__burger', { scale: .7, opacity: 0, duration: 1.6, ease: EASE, scrollTrigger: { trigger: '.combo', start: 'top 70%', once: true } });

  /* ---------- (5) build: drop from the sky ---------- */
  const bPin = $('.build__pin'); const bStack = $('.stack--build');
  const bLayers = layersOf(bStack);
  const btl = gsap.timeline({
    scrollTrigger: { trigger: '.build', start: 'top top', end: () => `+=${innerHeight * 2.6}`, pin: bPin, scrub: 0.6, invalidateOnRefresh: true }
  });
  const dropFrom = l => -(bStack.offsetTop + l.offsetTop + l.offsetHeight + innerHeight * 0.15);
  gsap.set(bLayers, { y: dropFrom, opacity: 0 });
  gsap.set('.build__cta', { opacity: 0, y: 30 });
  btl.fromTo('.build__title span:first-child', { xPercent: -30 }, { xPercent: 8, ease: 'none', duration: 6 }, 0)
     .fromTo('.build__title span:last-child', { xPercent: 30 }, { xPercent: -8, ease: 'none', duration: 6 }, 0);
  bLayers.forEach((l, i) => {
    const at = i * 1.05 + 0.2;
    btl.set(l, { opacity: 1 }, at)
       .fromTo(l, { y: () => dropFrom(l), scaleY: 1.35, scaleX: .9, rotation: i % 2 ? 6 : -6 },
                  { y: 0, scaleY: 1, scaleX: 1, rotation: 0, ease: 'bounce.out', duration: 1, immediateRender: false }, at)
       .to(bStack, { keyframes: { x: [0, -7, 6, -4, 3, 0], y: [0, 4, -2, 1, 0] }, duration: .25, ease: 'none' }, at + .42);
    if (i === 0) btl.to('.stack--build .shadow', { opacity: 1, duration: .4 }, at + .3);
  });
  btl.to('.build__title', { color: 'rgba(225,6,0,.16)', duration: .6 }, '-=.4')
     .to('.build__cta', { opacity: 1, y: 0, duration: .6, ease: 'power2.out' }, '<')
     .to({}, { duration: .6 });

  /* ---------- footer wordmark ---------- */
  gsap.from('.footer__word span', { yPercent: 100, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub: true } });

  /* ---------- pointer toys (mouse only) ---------- */
  if (fine) {
    root.classList.add('has-cursor');
    const cur = $('.cursor');
    const cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
    addEventListener("pointermove", e => { cur.style.opacity = 1; cx(e.clientX); cy(e.clientY); });
    $$('.btn, .dish').forEach(el => {
      el.addEventListener('pointerenter', () => cur.classList.add('is-big'));
      el.addEventListener('pointerleave', () => cur.classList.remove('is-big'));
    });
    $$('.magnetic').forEach(b => {
      const mx = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1,.4)' });
      const my = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
    $$('.dish').forEach(d => {
      const fig = $('.dish__img', d);
      const rx = gsap.quickTo(fig, 'rotationX', { duration: .8, ease: 'power3' });
      const ry = gsap.quickTo(fig, 'rotationY', { duration: .8, ease: 'power3' });
      d.addEventListener('pointermove', e => { const r = fig.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 14); rx(-((e.clientY - r.top) / r.height - .5) * 14); });
      d.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  /* ---------- canvases: embers + sizzle wave ---------- */
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  const embersC = $('.hero__embers'); const ectx = embersC.getContext('2d');
  const waveC = $('.wave'); const wctx = waveC.getContext('2d');
  let heroVisible = true;
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe($('.hero'));
  const mouse = { x: -999, y: -999 };
  $('.hero').addEventListener('pointermove', e => { const r = embersC.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  let W = 0, H = 0;
  function size() {
    W = embersC.clientWidth; H = embersC.clientHeight;
    embersC.width = W * DPR; embersC.height = H * DPR; ectx.setTransform(DPR, 0, 0, DPR, 0, 0);
    waveC.width = waveC.clientWidth * DPR; waveC.height = waveC.clientHeight * DPR; wctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  size(); addEventListener('resize', size);
  const N = isMobile() ? 34 : 70;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const spawn = (p = {}) => Object.assign(p, { x: rnd(W * .2, W * .8), y: H + rnd(0, H * .4), vx: rnd(-.3, .3), vy: rnd(-1.6, -.5), r: rnd(.6, 2.2), life: 1, decay: rnd(.002, .006), smoke: Math.random() < .18 });
  const parts = Array.from({ length: N }, () => { const p = spawn(); p.y = rnd(H * .3, H); return p; });
  let t0 = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (!heroVisible) return;
    const time = t / 1000;
    ectx.clearRect(0, 0, W, H);
    ectx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14000) { p.vx += dx / 900; p.vy += dy / 1400; }
      p.vx += Math.sin(time * 1.3 + p.y * .01) * .02;
      p.x += p.vx; p.y += p.vy; p.vx *= .98; p.life -= p.decay;
      if (p.life <= 0 || p.y < -20) spawn(p);
      if (p.smoke) {
        const g = ectx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 26);
        g.addColorStop(0, `rgba(245,245,240,${.05 * p.life})`); g.addColorStop(1, 'rgba(245,245,240,0)');
        ectx.fillStyle = g; ectx.beginPath(); ectx.arc(p.x, p.y, p.r * 26, 0, 7); ectx.fill();
      } else {
        const flick = .6 + .4 * Math.sin(time * 12 + p.x);
        ectx.fillStyle = `rgba(225,6,0,${.55 * p.life * flick})`; ectx.beginPath(); ectx.arc(p.x, p.y, p.r * 2.6, 0, 7); ectx.fill();
        ectx.fillStyle = `rgba(245,245,240,${.8 * p.life * flick})`; ectx.beginPath(); ectx.arc(p.x, p.y, p.r * .7, 0, 7); ectx.fill();
      }
    }
    ectx.globalCompositeOperation = 'source-over';
    // sizzle wave
    const ww = waveC.clientWidth, wh = waveC.clientHeight;
    wctx.clearRect(0, 0, ww, wh);
    const amp = (wh / 2 - 2) * (.35 + Math.min(Math.abs(velocity) / 2500, .65));
    wctx.lineWidth = 1.5; wctx.strokeStyle = '#E10600'; wctx.beginPath();
    for (let x = 0; x <= ww; x += 2) {
      const k = x / ww, env = Math.sin(Math.PI * k);
      const y = wh / 2 + env * amp * (Math.sin(k * 40 + time * 9) * .6 + Math.sin(k * 97 - time * 15) * .3 + (Math.random() - .5) * .25);
      x ? wctx.lineTo(x, y) : wctx.moveTo(x, y);
    }
    wctx.stroke();
  }
  requestAnimationFrame(frame);

  /* refresh once fonts/images settle */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  /* ---------- static (reduced motion / no gsap) ---------- */
  function staticLayout() {
    const pin = $('.anatomy__pin'), stack = $('.stack--explode');
    if (!pin) return;
    // show exploded state statically
    const H = pin.clientHeight; const ls = $$('.layer', stack);
    let top = isMobile() ? ($('.anatomy__head').offsetTop + $('.anatomy__head').offsetHeight + 18) : H * .07;
    const hs = ls.map(l => l.offsetHeight); const sum = hs.reduce((a, b) => a + b, 0);
    const gap = Math.max(0, (H * .95 - top - sum) / 4);
    let y = top;
    for (let i = 4; i >= 0; i--) {
      const dy = y - (stack.offsetTop + ls[i].offsetTop);
      ls[i].style.transform = `translateY(${dy}px)`;
      const li = $(`.captions li[data-c="${i}"]`);
      if (li) li.style.top = `${y + hs[i] / 2 - li.offsetHeight / 2}px`;
      y += hs[i] + gap;
    }
  }
})();
