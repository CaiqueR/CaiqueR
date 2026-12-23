// Ato 1: a busca. Ato 2: o nome. Uma bolinha verde faz a ligação entre tudo.
(() => {
const A = window.AST, { clamp, lerp, inv, hash, E, tw, win, step, S, track, spr, kick, mix, rgba, C, box, circ, glow, disc, at, alpha, clipBox } = A;
const T = A.T;

// ---------- BUSCA ----------
const B = T.busca, OPEN = B + .10, CARD = B + 1.06, CLICK = B + 2.06, COL = B + 2.36;
const PW = 1130, PH = 128, ROW = 98, PAD = 18, CH = PH + ROW * 3 + PAD;
const pw = track([[B, 9], [OPEN, PW, { f: 3, z: .8 }], [COL, 92, { f: 5, z: 1 }]]);
const ph = track([[B, 74], [OPEN, PH, S.snap], [CARD, CH, { f: 3, z: .8 }], [COL, 92, { f: 5, z: 1 }]]);
const typed = 'novo gpt', rest = ' 6.3 astra', FS = 48, RS = 42;
const keyT = [...typed].map((_, i) => B + .60 + i * .05 + (hash(i, 3) - .5) * .024);
const rows = [[' 6.3 astra'], [' o que mudou'], [' vale a pena']];
const rowY = i => 540 - CH / 2 + PH + PAD * .35 + ROW * (i + .5);
const cur1 = A.route(1530, 1150, [[B + 1.10, .56, 1060, rowY(1) + 18, -.16], [B + 1.68, .30, 905, rowY(0) + 14, .12], [CLICK + .2, .5, 1090, 760, .1]]);
const hiY = track([[B, rowY(1)], [B + 1.72, rowY(0), S.tight]]);

const passa = t => E.io2(inv(COL + .06, T.titulo + .02, t));
const cam = track([[B, 1.75], [B + .06, 1.34, S.soft], [CARD, 1.26, S.soft], [CLICK, 1.38, S.soft], [COL, 1, { f: 4.6, z: 1 }]]);
A.busca = (c, t) => {
  if (t >= T.titulo + .02) return; const zc = cam(t); c.save(); c.translate(960, 540); c.scale(zc, zc); c.translate(-960, -540); busca(c, t); c.restore();
};
const busca = (c, t) => {
  const w = pw(t), h = ph(t) - 8 * kick(t, CLICK, 3, .5), x = 960, y = 540, open = spr(t, OPEN, { f: 3, z: .8 }), col = tw(t, COL, .16, E.io2), press = A.pressed(t, CLICK);
  const left = x - w / 2, top = y - h / 2, r = Math.min(h / 2, w / 2, lerp(64, 46, spr(t, CARD)) + 40 * col);
  const xf = passa(t); glow(c, x, y, lerp(760, 620, xf), C.green, (.20 * (1 - spr(t, OPEN, S.slow)) + .10 + .25 * col) * (1 - xf));
  // corpo
  if (w > 14) A.plate(c, x, y, w, h, r, { fill: mix(mix(C.card, C.green, tw(t, COL + .03, .17, E.io2)), C.bright, xf), edge: rgba('#ffffff', .12 * (1 - col)), top: .30 * (1 - col), sh: rgba('#000000', .6 * (1 - xf)), shb: 60, shy: 24 });
  const inA = clamp(open * 1.6 - .5) * (1 - tw(t, COL - .02, .1, E.lin));
  const tx = left + 126, base = top + PH / 2 + FS * .36, n = keyT.filter(k => t >= k).length, full = t >= CLICK + .06;
  let str = typed.slice(0, n), tw0 = n ? A.width(str, FS, 'ui') : 0;
  if (inA > 0) { c.save(); c.beginPath(); box(c, x, y, w, h, r); c.clip(); alpha(c, inA, c => {
    const pop = tw(t, OPEN + .12, .4, E.back); A.icon(c, 'search', left + 74, top + PH / 2, 50 * clamp(pop, .01, 2), C.subD, 2.3);
    // convite, que some na primeira tecla
    const ph0 = win(t, OPEN + .16, OPEN + .3, keyT[0] - .03, keyT[0] + .02); if (ph0 > .01) A.txt(c, 'Pesquise qualquer coisa', tx + 15 + 14 * (1 - tw(t, OPEN + .14, .35)), base, FS, { f: 'ui', col: '#7C7C82', a: ph0 });
    for (let i = 0; i < n; i++) { const p = tw(t, keyT[i], .14, E.out3), o = A.width(typed.slice(0, i), FS, 'ui') + (i ? A.TRK.ui * FS : 0); at(c, tx + o, base, c => A.txt(c, typed[i], 0, 0, FS, { f: 'ui', col: '#fff', a: .3 + .7 * p }), 1, 1); }
    if (full) { const u = t - CLICK - .06; A.letters(c, typed + rest, tx, base, FS, { f: 'ui' }, (q, i) => q.i < typed.length ? { a: 0 } : { a: tw(u, (q.i - typed.length) * .012, .1), dy: 16 * (1 - tw(u, (q.i - typed.length) * .012, .16)), col: mix(C.mint, '#ffffff', tw(u, .1, .2)) }); }
    // sugestões
    const cp = spr(t, CARD); if (cp > .01) { alpha(c, clamp(cp * 1.4), c => { c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(left + 34, top + PH - 1, w - 68, 1.6); });
      const hv = tw(t, B + 1.46, .16) , hy = hiY(t) - (540 - CH / 2) + top; if (hv > 0) { c.fillStyle = mix('#2E2E31', C.green, .85 * press + .32 * inv(CLICK, CLICK + .1, t)); alpha(c, hv, c => { c.fillStyle = mix('#303033', C.green, clamp(tw(t, CLICK - .02, .1))); c.beginPath(); box(c, x, hy, (w - 30) * (1 - .012 * press), (ROW - 8) * (1 - .05 * press), 28); c.fill(); }); }
      rows.forEach(([s], i) => { const p = tw(t, CARD + .05 + i * .05, .42, E.out4); if (p <= 0) return; const ry = top + PH + PAD * .35 + ROW * (i + .5), on = clamp(1 - Math.abs(hiY(t) - rowY(i)) / ROW) * hv, dy = 34 * (1 - p); alpha(c, p, c => {
        A.icon(c, 'search', left + 74, ry + dy, 38, mix('#76767C', '#ffffff', on), 2.3); const b = ry + dy + RS * .36, k = A.txt(c, typed, tx, b, RS, { f: 'ui', col: mix('#8E8E94', '#D8D8DC', on) }); A.txt(c, s, tx + k.w, b, RS, { f: 'us', col: '#fff' });
        A.icon(c, 'upleft', left + w - 78 - 4 * on, ry + dy - 4 * on, 36, mix('#5E5E64', '#ffffff', on), 2.3); }); }); }
  }); c.restore(); }
  // o cursor de texto verde é o primeiro objeto do filme
  const cx = lerp(960, tx + (n ? tw0 + 7 : 0), clamp(open, 0, 1.06)), idle = t > keyT[7] + .3 ? .5 + .5 * Math.cos((t - keyT[7]) * TAU_BLINK) : 1, chh = lerp(74, 58, open), ca = (1 - tw(t, CLICK, .08)) * clamp(idle * 1.8);
  if (ca > 0) { glow(c, cx, lerp(540, top + PH / 2, open), 150, C.bright, .55 * ca * lerp(1, .25, clamp(open))); c.globalAlpha = ca; A.fillBox(c, cx, lerp(540, top + PH / 2, open), lerp(9, 5.5, clamp(open)), chh, 4, mix(C.bright, C.green, .3)); c.globalAlpha = 1; }
  const [mx, my] = cur1(t); A.ring(c, 905, rowY(0) + 14, t, CLICK, C.mint, 90); A.cursor(c, mx, my, { press, a: (1 - tw(t, CLICK + .26, .22, E.lin)), s: 2.5 });
};
const TAU_BLINK = Math.PI * 2 / 1.0;

// ---------- O NOME ----------
const N = T.titulo, NAME = 'GPT-6.3 Astra', SZ = 236, BASE = 586, L = A.lay(NAME, 'sb'), X0 = 960 - L.w * SZ / 2, X1 = X0 + L.w * SZ;
const dotQ = L.L.find(q => q.ch === '.'), RD = SZ * .0785, DX = X0 + (dotQ.x + dotQ.w / 2) * SZ, DY = BASE - RD * .98;
const RUN = BASE + 74, G0 = N + .02, G1 = N + .40, G2 = N + .46, G3 = N + 1.14, LAND = N + 1.72;
const loop = A.flat([[X1 + 60, RUN], [X1 + 104, BASE - 120], [X1 - 120, BASE - 372], [DX + 300, BASE - 440], [DX + 18, BASE - 330], [DX, DY]], 24);
const runX = t => lerp(X0 - 86, X1 + 60, E.sine(clamp((t - G2) / (G3 - G2))) * .72 + .28 * clamp((t - G2) / (G3 - G2)));
// quando a bolinha passa por x
const passT = x => { let a = G2, b = G3; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; runX(m) < x ? a = m : b = m; } return a; };
const WHEN = L.vis.map(q => passT(X0 + (q.x + q.w * .42) * SZ));
A.orbName = t => {   // [x, y, raio, esticar x, esticar y, ângulo]
  if (t < G0) return [960, 540, 46, 1, 1, 0];
  if (t < G1) { const p = (t - G0) / (G1 - G0), ant = win(p, 0, .12, .16, .3), fino = .1 * (1 - ant) * win(p, .1, .3, .7, 1); const e = E.io2(p); return [lerp(960, X0 - 86, e), lerp(540, RUN, E.in2(p)) - 190 * Math.sin(Math.PI * Math.pow(p, .8)), lerp(46, 30, e), 1 + .22 * ant - fino, 1 - .22 * ant + fino, 0]; }
  if (t < G2) { const p = Math.sin(Math.PI * (t - G1) / (G2 - G1)); return [X0 - 86, RUN + 9 * p, 30, 1 + .4 * p, 1 - .34 * p, 0]; }
  if (t < G3) { const v = (runX(t + .004) - runX(t - .004)) / .008; return [runX(t), RUN, 30, 1 + Math.min(.55, v / 5200), 1 - Math.min(.24, v / 11000), 0]; }
  if (t < LAND) { const u = (t - G3) / (LAND - G3), p = u < .5 ? .5 - .5 * Math.pow(1 - 2 * u, 1.55) : .5 + .5 * Math.pow(2 * u - 1, 1.75), q = A.onPath(loop, p), sp = Math.abs(2 * u - 1); return [q[0], q[1], lerp(30, RD, E.io2(u)), 1 + .28 * sp, 1 - .18 * sp, q[2]]; }
  const k = kick(t, LAND, 3.4, .22); return [DX, DY - 16 * Math.abs(kick(t, LAND + .04, 2.1, .3)) + 3 * k, RD * (1 + .5 * Math.exp(-(t - LAND) / .09)), 1 + .34 * k, 1 - .34 * k, 0];
};
const SUB = 'O novo modelo principal do ChatGPT', SUBT = A.tint(SUB, 'ChatGPT', C.bright);
const DIVE = T.mergulho, EYE = A.EYE = { x: 1290, y: 540, r: 152 };
// câmera: deriva lenta para o ponto e, no fim, mergulha nele
A.camName = t => { const z0 = 1 + .035 * E.sine(inv(N, DIVE, t)), p = E.dive(inv(DIVE, DIVE + .62, t)), z = z0 * Math.pow(EYE.r / RD / 1.035, p), sx = lerp(960 + (DX - 960) * z0, EYE.x, E.io3(inv(DIVE, DIVE + .6, t))), sy = lerp(540 + (DY - 540) * z0, EYE.y, E.io3(inv(DIVE, DIVE + .6, t))); return { z, sx, sy, p }; };
A.nome = (c, t) => {
  if (t < COL + .06 || t > DIVE + .95) return; const xf = passa(t); const k = A.camName(t), [ox, oy, or, ex, ey, an] = A.orbName(t), since = t - LAND;
  c.save(); c.translate(k.sx, k.sy); c.scale(k.z, k.z); c.translate(-DX, -DY);
  // luz da bolinha sobre o fundo
  const run = win(t, G1, G2 + .1, G3, LAND), fl = since > 0 ? Math.exp(-since / .17) * inv(0, .05, since) : 0;
  glow(c, ox, oy, 620 + 260 * fl, C.green, (.26 + .2 * run + .55 * fl) * (1 - k.p) * xf);
  if (t > G2 && t < LAND + .1) { // rastro de cometa
    const n = 26; for (let i = n; i > 0; i--) { const q = A.orbName(t - i * .0075), a = (1 - i / n) ** 2 * .34 * inv(G1, G2 + .05, t - i * .0075); if (a > .004) disc(c, q[0], q[1], q[2] * (1 - i / n * .75), rgba(C.bright, a)); } }
  // letras
  const wave = T.onda, vis = L.vis; A.leap(c, NAME, X0, BASE, SZ, t, G2, { when: n => WHEN[n], from: .8, sf: 2.7, sz: .44, cool: .26, skip: '.', mod: (m, q, n, lx, u) => {
    if (q.ch === '.') { m.a = 0; return; } if (q.ch === '-') m.dy -= SZ * .058;
    const d = Math.abs(lx + q.w * SZ / 2 - DX), r = kick(t, LAND + d / 3600, 3.1, .26) * Math.exp(-d / 760); m.dy -= 46 * r; m.sy *= 1 + .06 * r;
    const wv = kick(t, wave + d / 2300, 2.3, .34), wl = Math.exp(-Math.max(0, t - wave - d / 2300) / .2) * inv(0, .05, t - wave - d / 2300); if (t > wave) { m.dy -= 34 * wv; if (wl > .02) { m.col = mix('#ffffff', C.mint, wl * .9); m.glow = SZ * .16 * wl; m.glowCol = rgba(C.bright, .8 * wl); } } } });
  // onda de choque
  for (const [dl, R, w0, a0] of [[0, 560, 10, .8], [.07, 820, 5, .45]]) { const p = (since - dl) / .7; if (p > 0 && p < 1) { c.lineWidth = w0 * (1 - p) ** 1.4 + .2; c.strokeStyle = rgba(C.bright, a0 * (1 - p) ** 1.6); c.beginPath(); circ(c, DX, DY, R * E.out4(p)); c.stroke(); } }
  // faíscas do pouso
  if (since > 0 && since < .6) for (let i = 0; i < 16; i++) { const a = -Math.PI * (.06 + .88 * hash(i, 5)), v = 520 + 620 * hash(i, 6), p = since, x = DX + Math.cos(a) * v * p * (1 - .5 * p), y = DY + Math.sin(a) * v * p * .8 + 1500 * p * p, r = 6.5 * (1 - p / .6) * (.5 + hash(i, 8)); disc(c, x, y, r, mix(C.mint, C.green, p / .5)); }
  // a bolinha
  const breathe = since > 0 ? .5 + .5 * Math.sin(since * 3.2) : 0; if (k.p < .6) glow(c, ox, oy, or * (4.2 + breathe), C.bright, (.5 + .3 * fl) * (1 - k.p * 1.6) * xf);
  at(c, ox, oy, c => { c.fillStyle = mix(C.bright, C.green, clamp(tw(t, DIVE, .4) + (since > 0 ? 0 : 0))); c.beginPath(); circ(c, 0, 0, or); c.fill(); if (fl > .02) disc(c, 0, 0, or, rgba('#ffffff', fl)); }, ex, ey, an);
  A.pixel(c, SUB, 960, BASE + 132, 64, t, N + 1.92, { f: 'md', al: .5, gap: .014, dur: .46, col: '#C9C9CE', tint: SUBT });
  c.restore();
};
Object.assign(A, { NAME, SUB });
})();
