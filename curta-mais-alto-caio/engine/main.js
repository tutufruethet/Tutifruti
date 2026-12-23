const F = require('./film'), P1 = require('./part1'); let P2 = { SH2: [] }; try { P2 = require('./part2'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } let cap = null; try { cap = require('./captions'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
const SH = P1.SH1.concat(P2.SH2);
function frame(ctx, t) { ctx.reset ? ctx.reset() : 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, F.W, F.H); F.G.mode = 'draw'; F.G.lw = 8.5; F.G.s = 1; let s = SH[0]; for (const q of SH) if (t >= q[0] - 1e-6) s = q; s[1](ctx, t); ctx.setTransform(1, 0, 0, 1, 0, 0); if (cap && !process.env.NOCAP) cap.draw(ctx, t); }
module.exports = { frame, SH };
