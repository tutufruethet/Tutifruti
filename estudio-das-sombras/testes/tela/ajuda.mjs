// Apoio dos testes no navegador: servidor próprio com dados temporários, navegador do computador e auditoria da tela.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const APP = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const FALSO = JSON.stringify([process.execPath, join(APP, 'testes', 'auxiliares', 'claude-falso.mjs')]);
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export async function ate(f, ms = 15_000, oque = 'condição') { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) throw new Error(`Tempo esgotado: ${oque}`); await espera(60); } }

export async function navegador(args = []) {
  const f = [process.env.ESTUDIO_NAVEGADOR, '/opt/pw-browsers/chromium'].find((x) => x && existsSync(x)); if (f) return chromium.launch({ executablePath: f, args });
  for (const channel of ['chrome', 'msedge']) try { return await chromium.launch({ channel, args }); } catch { /* tenta o próximo */ }
  throw new Error('Os testes de tela precisam do Chrome ou do Edge instalado. Dá para apontar outro com ESTUDIO_NAVEGADOR.');
}

let porta = 21_000 + (process.pid % 900) * 12;
/** Servidor de verdade, em processo próprio, só com dados temporários. */
export async function servidor(env = {}) {
  const dados = mkdtempSync(join(tmpdir(), 'estudio-tela-')), pedida = (porta += 12); let p = null, base = '';
  const abre = async (mais = {}) => {
    rmSync(join(dados, 'sessao.json'), { force: true }); let saida = '';
    p = spawn(process.execPath, ['--no-warnings', join(APP, 'dist', 'servidor.mjs')], { cwd: APP, windowsHide: true, env: { ...process.env, ESTUDIO_DADOS: dados, ESTUDIO_PORTA: String(pedida), ESTUDIO_CLAUDE_BIN: '/nao/existe', ...env, ...mais } }); p.stderr.on('data', (d) => (saida += d));
    await ate(() => { if (p.exitCode !== null) throw new Error(`O servidor não abriu. ${saida}`); try { const s = JSON.parse(readFileSync(join(dados, 'sessao.json'), 'utf8')); base = `http://127.0.0.1:${s.porta}`; return true; } catch { return false; } }, 15_000, 'servidor de teste'); return base;
  };
  const para = (sinal = 'SIGTERM') => new Promise((ok) => { if (!p || p.exitCode !== null || p.signalCode) return ok(); p.once('exit', () => ok()); p.kill(sinal); });
  await abre(); return { get base() { return base; }, dados, abre, para, async fim() { await para(); rmSync(dados, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } };
}

/** Corre dentro da página: contraste, alvos de toque, imagens, rolagem lateral e controles cobertos. */
function auditoria(movel) {
  const ruins = [], rgb = (s) => { const m = (s.match(/[\d.]+/g) ?? []).map(Number); return m.length < 3 ? null : [m[0], m[1], m[2], m.length > 3 ? m[3] : 1]; }, lum = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }, sobre = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const visto = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }), nome = (el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).join('.')}` : ''} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 34)}"`;
  if (document.documentElement.scrollWidth > innerWidth + 1) ruins.push(`rolagem lateral: ${document.documentElement.scrollWidth} em ${innerWidth}`);
  for (const i of document.images) if (visto(i) && i.loading !== 'lazy' && (!i.complete || !i.naturalWidth)) ruins.push(`imagem não abriu: ${i.src}`);
  const fundo = (el) => { const c = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none' && !s.backgroundImage.startsWith('url("data')) return null; const x = rgb(s.backgroundColor); if (x && x[3] > 0) { c.push(x); if (x[3] === 1) return c.reverse().reduce((b, a) => sobre(a, b)); } if (e.matches('.palco,.menu')) return null; } return null; };
  for (const el of document.querySelectorAll('body *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !visto(el) || el.closest(':disabled,[aria-hidden=true],svg,.demo-previa')) continue; const s = getComputedStyle(el), b = fundo(el), t = rgb(s.color); if (!b || !t) continue;
    let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); const c = sobre([t[0], t[1], t[2], t[3] * o], b), [x, y] = [lum(c), lum(b)].sort((m, n) => n - m), r = (x + 0.05) / (y + 0.05), px = parseFloat(s.fontSize), grande = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700); if (r < (grande ? 3 : 4.5)) ruins.push(`contraste ${r.toFixed(2)}: ${nome(el)}`);
  }
  const dentro = (el) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null; for (let e = el.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll|hidden)/.test(s.overflowX + s.overflowY)) { const q = e.getBoundingClientRect(); if (x < q.left || x > q.right || y < q.top || y > q.bottom) return null; } } return { x, y, r }; };
  for (const el of document.querySelectorAll('button,a[href],input,select,textarea,summary')) {
    if (!visto(el) || el.type === 'file' || el.closest('.mundo,[aria-hidden=true]') || el.disabled) continue; const alvo = el.matches('input[type=checkbox],input[type=radio]') ? el.closest('label') ?? el : el, d = dentro(alvo); if (!d) continue;
    const linha = getComputedStyle(el).display === 'inline'; if (!linha && (d.r.width < 24 || d.r.height < 24)) ruins.push(`alvo pequeno ${Math.round(d.r.width)}x${Math.round(d.r.height)}: ${nome(el)}`);
    if (movel && !linha && el.matches('.topo *,.salas *,.barra-diretor *,.acoes *,.veredito *,.menu nav *,.novo>footer *') && (d.r.width < 36 || d.r.height < 40)) ruins.push(`botão principal pequeno para o dedo ${Math.round(d.r.width)}x${Math.round(d.r.height)}: ${nome(el)}`);
    const h = document.elementFromPoint(d.x, d.y); if (h && !alvo.contains(h) && !h.contains(alvo) && !(h.closest('.folha') && !alvo.closest('.folha')) && !h.closest('.avisos')) ruins.push(`coberto por ${nome(h)}: ${nome(el)}`);
  }
  return [...new Set(ruins)];
}

/** Contraste do texto que fica sobre a imagem do menu, medido nos pixels. */
async function contrasteSobreImagem(p) {
  const itens = await p.evaluate(() => { const l = []; for (const el of document.querySelectorAll('.menu .titulo span,.menu .lado p,.menu .lado .texto')) { const r = el.getBoundingClientRect(), s = getComputedStyle(el), px = parseFloat(s.fontSize); if (r.width && el.checkVisibility()) { const g = document.createRange(); g.selectNodeContents(el); const q = g.getBoundingClientRect(); l.push({ t: el.textContent.slice(0, 30), c: s.color.match(/[\d.]+/g).map(Number), x: q.left, y: q.top, w: q.width, h: q.height, min: px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5 }); } } return l; });
  const st = await p.addStyleTag({ content: '.menu .titulo span,.menu .lado p,.menu .lado .texto{color:transparent!important}.menu .lado svg,.menu .lado i{opacity:0!important}*{transition:none!important}' }), foto = (await p.screenshot()).toString('base64'); await st.evaluate((e) => e.remove());
  return p.evaluate(async ({ foto, itens }) => { const i = new Image(); i.src = `data:image/png;base64,${foto}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const k = i.width / innerWidth, f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, L = (r, a, b) => 0.2126 * f(r) + 0.7152 * f(a) + 0.0722 * f(b); const ruins = [];
    for (const q of itens) { const x = Math.max(0, Math.round(q.x * k)), y = Math.max(0, Math.round(q.y * k)), w = Math.min(i.width - x, Math.round(q.w * k)), h = Math.min(i.height - y, Math.round(q.h * k)); if (w < 2 || h < 2) continue; const d = g.getImageData(x, y, w, h).data, ls = []; for (let n = 0; n < d.length; n += 16) ls.push([L(d[n], d[n + 1], d[n + 2]), d[n], d[n + 1], d[n + 2]]); ls.sort((a, b) => a[0] - b[0]); const m = ls[Math.floor(ls.length * 0.97)], al = q.c[3] ?? 1, t = L(...[0, 1, 2].map((n) => q.c[n] * al + m[n + 1] * (1 - al))), r = (Math.max(t, m[0]) + 0.05) / (Math.min(t, m[0]) + 0.05); if (r < q.min) ruins.push(`contraste ${r.toFixed(2)} sobre a imagem: "${q.t}"`); } return ruins; }, { foto, itens });
}

export class Teste {
  constructor(grupo, b, fotos) { this.grupo = grupo; this.b = b; this.fotos = fotos; this.itens = []; this.erros = []; this.fora = []; this.abertas = []; if (fotos) mkdirSync(fotos, { recursive: true }); }
  ok(oque, certo, detalhe = '') { this.itens.push({ oque, ok: !!certo, detalhe: certo ? '' : String(detalhe).slice(0, 700) }); }
  igual(oque, a, b) { const x = JSON.stringify(a), y = JSON.stringify(b); this.ok(oque, x === y, `veio ${x?.slice(0, 260)}, esperava ${y?.slice(0, 260)}`); }
  async tela(w, h, { toque = false, calmo = false } = {}) {
    // Foto nítida no computador usa a escala da tela, e não a emulada: a emulação do Chromium corta páginas isoladas pela metade.
    const nitida = this.fotos && !toque, b = nitida ? await navegador(['--force-device-scale-factor=2', `--window-size=${w},${h}`]) : this.b; if (nitida) this.abertas.push(b);
    const c = await b.newContext({ ...(nitida ? { viewport: null } : { viewport: { width: w, height: h }, deviceScaleFactor: this.fotos ? 2 : 1 }), hasTouch: toque, isMobile: toque || undefined, reducedMotion: calmo ? 'reduce' : 'no-preference', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', acceptDownloads: true }), p = await c.newPage(); if (nitida) { const d = await c.newCDPSession(p), { windowId } = await d.send('Browser.getWindowForTarget'), [x, y] = await p.evaluate(() => [innerWidth, innerHeight]); await d.send('Browser.setWindowBounds', { windowId, bounds: { width: w + (w - x), height: h + (h - y) } }); await espera(150); } p.setDefaultTimeout(9000); p.movel = toque; this.abertas.push(c);
    p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !this.surdo) this.erros.push(`${m.type()}: ${m.text().slice(0, 220)}`); }); p.on('pageerror', (e) => this.erros.push(`exceção: ${e.message.slice(0, 260)}`)); p.on('request', (r) => { const u = new URL(r.url()); if (!['data:', 'blob:', 'about:'].includes(u.protocol) && u.hostname !== '127.0.0.1') this.fora.push(r.url()); }); return p;
  }
  /** Espera as transições curtas terminarem, para medir e fotografar a tela parada. */
  async assenta(p) { await p.evaluate(() => Promise.race([new Promise((r) => setTimeout(r, 1500)), Promise.all(document.getAnimations().filter((a) => a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {})))]).then(() => {})); }
  async audita(p, onde) { await this.assenta(p); const r = [...await p.evaluate(auditoria, p.movel), ...(await p.locator('.menu').count() ? await contrasteSobreImagem(p) : [])]; this.ok(`${onde}: contraste, alvos, imagens e nada coberto`, !r.length, r.slice(0, 6).join(' | ')); }
  async foto(p, nome) { if (!this.fotos) return; await espera(80); await this.assenta(p); await p.screenshot({ path: join(this.fotos, `${nome}.png`) }); }
  async sai(s) { for (const c of this.abertas) await c.close().catch(() => {}); await s.fim(); }
  fecha() { this.ok('nenhum erro ou aviso no console', !this.erros.length, [...new Set(this.erros)].slice(0, 4).join(' | ')); this.ok('nenhum pedido saiu deste computador', !this.fora.length, [...new Set(this.fora)].slice(0, 4).join(' ')); }
}
/** Pedido à API com a sessão da própria tela. */
export const api = (p, m, c, d) => p.evaluate(async ({ m, c, d }) => { const r = await fetch(`/api/${c}`, { method: m, headers: m === 'GET' ? {} : { 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(d ?? {}) }); return r.json(); }, { m, c, d });
export const ficha = (p) => p.evaluate(() => { const f = document.querySelector('.ficha'), t = (s) => f?.querySelector(s)?.textContent.trim() ?? ''; return { nome: t('.cabeca h2'), cargo: t('.cabeca p'), estado: t('.cabeca .situacao'), missao: t('.bloco p'), regra: t('.regra p') }; });
/** A mesma procura que o aplicativo faz, sem repetir a regra aqui. */
export async function acharClaude() { const { build } = await import('esbuild'), r = await build({ entryPoints: [join(APP, 'servidor', 'conexao.ts')], bundle: true, platform: 'node', format: 'esm', write: false }); return (await import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].contents).toString('base64')}`)).acharClaude(); }
