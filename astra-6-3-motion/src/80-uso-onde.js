// Ato 6: os quatro selos viram uma seta que cresce três vezes. Ato 7: a seta se divide em três destinos.
(() => {
const A = window.AST, { clamp, lerp, inv, hash, E, tw, win, step, S, track, spr, kick, mix, rgba, C, box, circ, glow, disc, at, alpha, TAU } = A;
const T = A.T, U = T.uso, N = T.onde, Z = T.fim;
// ---------- 3x ----------
const X0 = 150, ONE = 540, GY = 726, GH = 136, OY = 566, OH = 84;
const P1 = U + .50, P2 = U + 1.02, P3 = U + 1.46;
const len = track([[U, 0], [P1, ONE, { f: 3, z: .72 }], [P2, ONE * 2, { f: 3, z: .66 }], [P3, ONE * 3, { f: 3, z: .60 }]]);
const pan = t => 1920 * E.swift(inv(N + .10, N + .74, t)); A.panX = pan;
const SHOT = N + .02, DOT = N + .60, FLY = A.bez(.5, 0, .16, 1), OX = 716, OYY = 540;
// seta em bloco, com ponta; y centrado em 0. a: cauda, b: ponta
const block = (c, a, b, h, hk) => { const w = Math.max(1, b - a), k = hk > .02 && w > h * .9 ? hk : 0, hh = h * 1.58 * k, hw = 110 * k, e = b - hw * .68, bw = Math.max(1, e - a), bh = Math.min(h, bw), r = bh / 2, r2 = r * Math.max(.06, 1 - clamp(k) * 1.4);
  c.roundRect(a, -bh / 2, bw, bh, [r, r2, r2, r]); if (k) A.poly(c, [[b - hw, -hh / 2, 13 * k], [b + 5 * k, 0, 12 * k], [b - hw, hh / 2, 13 * k]]); };
A.uso = (c, t) => {
  if (t < U || t > N + .9) return; c.save(); c.translate(-pan(t), 0);
  const L = len(t), out = N + .02;
  // marcas de medida: 1x, 2x, 3x
  [1, 2, 3].forEach((k, i) => { const tk = [P1, P2, P3][i], g = tw(t, tk + .02, .3, E.out4); if (g <= 0) return; const x = X0 + ONE * k; c.strokeStyle = '#D9D9DE'; c.lineWidth = 3; c.setLineDash([3, 12]); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, GY + 96); c.lineTo(x, lerp(GY + 96, OY - 58, g)); c.stroke(); c.setLineDash([]); });
  // barra anterior
  const og = spr(t, P1 + .04, { f: 3, z: .8 }); if (og > .01) { A.fillBox(c, X0 + ONE * og / 2, OY, ONE * og, OH, 42, '#E3E3E8'); c.save(); c.beginPath(); box(c, X0 + ONE * og / 2, OY, ONE * og, OH, 42); c.clip(); A.txt(c, 'GPT-6.2 Astra', X0 + 40, OY + 16, 44, { f: 'us', col: '#5E5E64', a: tw(t, P1 + .14, .2) }); c.restore(); }
  // selos que voam e se juntam
  A.OKT.forEach(([i], n) => { const q = A.selo(i, U), ti = U + .015 + n * .055, p = E.io3(inv(ti, ti + .40, t)); if (p >= 1) return; const x = lerp(q.x, X0 + GH / 2, p), y = lerp(q.y, GY, p) - 150 * Math.sin(Math.PI * p) * (1 - .25 * n); if (p < .35) disc(c, x, y, q.r + 7 * (1 - p / .35), `rgba(255,255,255,${1 - p / .35})`); disc(c, x, y, lerp(q.r, 44, p), C.green); if (p < .3) A.icon(c, 'check', x, y + 1, 46, `rgba(255,255,255,${1 - p / .3})`, 3.4); });
  // a seta: cresce em três empurrões; no fim recua e dispara
  const born = inv(U + .36, P1, t), wind = win(t, N - .16, N - .02, N, N + .08), hp = FLY(inv(SHOT, SHOT + .50, t)), tp = FLY(inv(SHOT + .10, SHOT + .58, t)), yp = E.io3(inv(SHOT + .10, SHOT + .54, t)), b = lerp(X0 + Math.max(L, GH * E.out3(born) * .9) - 46 * wind, 1920 + OX + 31, hp), a = lerp(X0, 1920 + OX - 31, tp);
  if (born > 0 && t < DOT) { const v = clamp((len(t + .008) - len(t - .008)) / .016 / 9000, -.2, .3), hk = E.back(tw(t, P1 + .02, .3, E.lin)); c.save(); c.translate(0, lerp(GY, OYY, yp)); c.scale(1, 1 - v * .42 + .10 * wind); c.beginPath(); block(c, a, b, lerp(GH * lerp(.7, 1, born), 62, yp), clamp(hk, 0, 1.2) * (born >= 1 ? 1 : 0) * (1 - E.io2(inv(.55, .95, tp)))); const g = c.createLinearGradient(X0, 0, X0 + ONE * 3, 0); g.addColorStop(0, '#0C8F70'); g.addColorStop(.5, C.green); g.addColorStop(1, '#17C598'); c.fillStyle = yp > 0 ? mix('#13B48C', C.green, yp) : g; if (yp > 0 && yp < .4) { c.fillStyle = g; } c.fill(); c.clip();
    [P1, P2, P3, P3 + .95].forEach(q => { const p = (t - q) / .55; if (p <= 0 || p >= 1) return; const x = lerp(X0 - 200, X0 + ONE * 3 + 100, E.out3(p)); const gl = c.createLinearGradient(x - 200, 0, x + 60, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.8, `rgba(255,255,255,${.42 * (1 - p)})`); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(x - 200, -120, 260, 240); });
    A.txt(c, 'GPT-6.3 Astra', X0 + 48 + (a - X0), 21, 60, { f: 'us', col: '#fff', a: tw(t, P1 + .12, .2) * (1 - inv(SHOT, SHOT + .14, t)) }); c.restore(); }
  // número e frase
  const BY = 384, SZ = 292, n = 1 + E.io3(inv(P2 - .02, P2 + .16, t)) + E.io3(inv(P3 - .02, P3 + .16, t)), show = tw(t, P1 - .04, .2), bump = .10 * kick(t, P2 + .02, 3, .35) + .16 * kick(t, P3 + .02, 3, .32), nw = A.width('3', SZ, 'sb'), xw = A.width('×', SZ * .86, 'sb');
  if (show > 0) { const pw = (nw + xw + 14) / 2; at(c, X0 + pw - 6, BY - SZ * .36, c => { c.globalAlpha = show; A.roll(c, n, -pw, SZ * .36, SZ, { digits: 1, al: 0, col: C.green, snug: 0, tight: 1 }); A.txt(c, '×', -pw + nw + 6, SZ * .36 - 4, SZ * .86, { f: 'sb', col: C.green }); c.globalAlpha = 1; }, (1 + bump) * lerp(.6, 1, spr(t, P1 - .04, S.pop))); }
  A.leap(c, 'mais uso', X0 + nw + xw + 62, BY, SZ, t, P1 + .16, { dark: false, gap: .036, from: .7 });
  A.rise(c, 'nos planos Plus, Pro e Business', X0 + 4, 940, 58, t, P3 + .22, { f: 'md', col: C.sub, gap: .006 });
  c.restore();
};

// ---------- onde usar ----------
const TX = 1130, TS = 196, TYS = [232, 540, 848], HIT = [N + .98, N + 1.10, N + 1.22];
const Q = TYS.map(y => A.cub([OX + 34, OYY], [OX + 176, OYY], [TX - TS / 2 - 190, y], [TX - TS / 2 - 26, y], 70));
const DEST = [['ChatGPT', 'chat', 'Plus, Pro, Business, Edu e Enterprise'], ['Codex', 'term', 'Nos mesmos planos'], ['API', 'braces', 'gpt-6.3-astra']];
A.TILE = i => ({ x: TX, y: TYS[i] }); const VIRA = A.VIRA = i => Z + .25 + i * .03;
A.onde = (c, t) => {
  if (t < N + .08 || t > Z + .5) return; const px = 1920 - pan(t), out = Z - .10; c.save(); c.translate(px, 0);
  if (t < out) { A.leap(c, 'Onde', 146, 512, 214, t, N + .56, { dark: false, gap: .036, from: .7 }); A.leap(c, 'usar', 146, 712, 214, t, N + .70, { dark: false, gap: .036, from: .7 }); } else { A.pixel(c, 'Onde', 146, 512, 214, t, out, { dark: false, dir: -1, dur: .28, gap: .012 }); A.pixel(c, 'usar', 146, 712, 214, t, out + .03, { dark: false, dir: -1, dur: .28, gap: .012 }); }
  Q.forEach((q, i) => { for (let k = 0; k < 4; k++) { const u = (t - HIT[i] - .34 - k * .62) / .62; if (u <= 0 || u >= 1 || t > Z - .2) continue; const [px2, py2] = A.onPath(q, E.io2(u)); disc(c, px2, py2, 5 * Math.sin(Math.PI * u) + 1.5, rgba('#ffffff', .95 * Math.min(1, 6 * u, 6 * (1 - u)))); } });
  // bolinha de onde saem as setas: é o que sobrou da seta grande
  const og = t >= DOT ? 1 + .35 * kick(t, DOT - .02, 3.2, .28) : 0, ov = 1 - tw(t, Z - .02, .16, E.io2);
  Q.forEach((q, i) => { const p1 = E.io3(inv(N + .64 + i * .11, HIT[i], t)), p0 = E.in3(inv(Z - .16, Z + .10, t)); if (p1 > 0 && p0 < 1) A.arrow(c, q, p0, p1, 13, C.green, { size: 2.7 }); });
  if (og > .01) disc(c, OX + 20 * kick(t, DOT - .02, 3, .3), OYY, 31 * og * (t > Z ? ov : 1), C.green);
  // destinos
  DEST.forEach(([s, ic, sub], i) => { const h = HIT[i], g = spr(t, N + .34 + i * .07, S.pop), hit = tw(t, h, .12), k = kick(t, h, 3.1, .3), x = TX + 34 * k + 260 * (1 - spr(t, N + .30 + i * .07, S.snap)), y = TYS[i], col = E.io3(inv(Z + i * .03, VIRA(i), t)); if (g <= .01) return;
    const sz = lerp(TS * Math.min(g, 1.08), 56, col), r = lerp(56, 28, col); if (t < VIRA(i)) { c.save(); if (hit > 0) A.shadow(c, 50 * (1 - col), `rgba(0,0,0,${.24 * hit * (1 - col)})`, 20); A.fillBox(c, x, y, sz * (1 - .05 * k), sz * (1 + .04 * k), r, mix(mix('#EDEDF1', C.ink, hit), C.green, col)); c.restore(); A.icon(c, ic, x, y, 112 * g * (1 - col), mix('#C2C2C9', '#ffffff', hit), 2.1); A.ring(c, x - TS / 2, y, t, h, C.green, 120); }
    const lx = TX + TS / 2 + 46, o2 = Z - .12 + i * .02; if (t < o2) A.leap(c, s, lx, y + 16, 118, t, h + .02, { dark: false, gap: .024, from: .6 }); else A.pixel(c, s, lx, y + 16, 118, t, o2, { dark: false, dir: -1, dur: .24, gap: .01 });
    A.rise(c, sub, lx + 4, y + 72, i === 2 ? 38 : 36, t, h + .26, { f: i === 2 ? 'mono' : 'md', col: C.sub, out: o2, gap: .007 }); });
  c.restore();
};
})();
