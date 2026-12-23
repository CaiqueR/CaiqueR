// Ato 8: os três destinos giram, fundem-se na estrela; a estrela abre a última pergunta e assina o filme.
(() => {
const A = window.AST, { clamp, lerp, inv, hash, E, tw, win, step, S, track, spr, kick, mix, rgba, C, box, circ, glow, disc, at, alpha, TAU } = A;
const T = A.T, Z = T.fim, CX = 960, CY = 540;
const FUSE = Z + .82, PILL = Z + 1.42, TYP = Z + 1.72, Q = 'o que você vai criar?', SEND = Z + 3.02, LOCK = SEND + .34;
const keyT = [...Q].map((_, i) => TYP + i * .041 + (hash(i, 23) - .5) * .02);
const SW = 1240, SH = 144, BX = CX + SW / 2 - 72, FS = 58;
// ponto i, em espiral até o centro
const orbit = (i, t) => { const q = A.TILE(i), a0 = Math.atan2(q.y - CY, q.x - CX), r0 = Math.hypot(q.x - CX, q.y - CY), u = inv(A.VIRA(i), FUSE, t), tgt = -Math.PI / 2 + i * TAU / 3 + TAU, e = E.io2(u); const a = lerp(a0, tgt + TAU * .55, e), r = lerp(r0, 118, E.io3(clamp(u * 1.55))) * (1 - E.in4(clamp((u - .5) / .5))); return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; };
const pw = track([[Z, 8], [PILL, SW, { f: 3, z: .78 }], [SEND + .06, 116, { f: 5.4, z: 1 }]]), ph = track([[Z, 90], [PILL, SH, S.snap], [SEND + .06, 116, { f: 5.4, z: 1 }]]);
const cam = track([[Z, 1], [PILL + .02, 1.24, S.soft], [SEND + .02, 1, { f: 4.4, z: 1 }]]);
const mouse = A.route(1700, 1170, [[TYP + .52, .62, BX + 10, CY + 18, -.16], [SEND + .22, .5, 1820, 860, .1]]);
// assinatura final
const NAME = 'GPT-6.3 Astra', NS = 212, GAP = 52, SR = 104, NW = A.width(NAME, NS, 'sb'), TOT = SR * 1.9 + GAP + NW, LX = CX - TOT / 2, STX = LX + SR * .95, STY = 512, NX = LX + SR * 1.9 + GAP, NB = STY + NS * .364;
const starX = track([[SEND, BX], [LOCK, STX, { f: 2.3, z: .84 }]]), starY = track([[SEND, CY], [LOCK, STY, { f: 2.3, z: .84 }]]);

A.noite = (c, t) => { if (t < FUSE - .06) return; const r = lerp(0, 2300, E.io3(inv(FUSE - .06, FUSE + .34, t))); if (r > 2250) { c.fillStyle = '#000'; c.fillRect(-10, -10, 1940, 1100); } else disc(c, CX, CY, r, '#000'); };
A.fim = (c, t) => {
  if (t < Z + .16) return;
  // pontos em órbita, com rastro
  if (t < FUSE + .02) for (let i = 0; i < 3; i++) { for (let k = 12; k > 0; k--) { const [x, y] = orbit(i, t - k * .009); disc(c, x, y, 28 * (1 - k / 13), rgba(C.bright, .16 * (1 - k / 13) * inv(A.VIRA(i), A.VIRA(i) + .12, t))); } if (t >= A.VIRA(i)) { const [x, y] = orbit(i, t); disc(c, x, y, 28, C.green); } }
  const since = t - FUSE; if (since < 0) return;
  // estrela: nasce do choque
  const g1 = spr(t, FUSE, { f: 2.7, z: .5 }), fl = Math.exp(-since / .17), toPill = tw(t, PILL - .10, .16, E.io3);
  if (t < PILL + .12) { const nr = lerp(0, 2300, E.io3(inv(FUSE - .06, FUSE + .34, t))); c.save(); if (nr < 2200) { c.beginPath(); circ(c, CX, CY, nr); c.clip(); }
    glow(c, CX, CY, 980, C.green, (.30 + .5 * fl) * (1 - toPill)); for (const [dl, R, w, a] of [[.02, 760, 12, .9], [.10, 1080, 6, .5]]) { const p = (since - dl) / .75; if (p > 0 && p < 1) { c.lineWidth = w * (1 - p) ** 1.3 + .3; c.strokeStyle = rgba(C.bright, a * (1 - p) ** 1.5); c.beginPath(); circ(c, CX, CY, R * E.out4(p)); c.stroke(); } }
    // raios de luz
    if (since < .7) for (let i = 0; i < 30; i++) { const an = i / 30 * TAU + hash(i, 31) * .16, p = clamp(since / (.38 + .3 * hash(i, 32))), a = E.out3(p) * (300 + 520 * hash(i, 33)), b = E.out3(clamp(p * 1.0 - .22) / .78) * (300 + 520 * hash(i, 33)); if (p >= 1 || a - b < 1) continue; c.strokeStyle = rgba(i % 3 ? C.bright : '#ffffff', .8 * (1 - p)); c.lineWidth = 4.5 * (1 - p) + .8; c.lineCap = 'round'; c.beginPath(); c.moveTo(CX + Math.cos(an) * (70 + b), CY + Math.sin(an) * (70 + b)); c.lineTo(CX + Math.cos(an) * (70 + a), CY + Math.sin(an) * (70 + a)); c.stroke(); }
    c.restore();
    const R = 168 * g1 * (1 - toPill), rot = -2.4 * (1 - spr(t, FUSE, { f: 1.5, z: .8 })) + .5 * toPill; if (R > 3) { if (since > .12) glow(c, CX, CY, R * 2.6, C.bright, .5 * (1 - toPill) * inv(.12, .3, since)); c.save(); c.translate(CX, CY); c.scale(lerp(1, .16, toPill), 1); c.fillStyle = mix(C.bright, '#ffffff', fl * .9); c.beginPath(); A.star(c, 0, 0, R, clamp(since / .16), rot, 40); c.fill(); c.restore(); } }
  // última pergunta
  const col = tw(t, SEND + .10, .18, E.io2), w = pw(t), h = ph(t), right = lerp(CX + w / 2, BX + 58, inv(SEND + .02, SEND + .12, t)), left = right - w, mid = left + w / 2, op = spr(t, PILL, { f: 3, z: .78 }), press = A.pressed(t, SEND);
  c.save(); { const k = cam(t); c.translate(CX, CY); c.scale(k, k); c.translate(-CX, -CY); }
  if (t >= PILL - .06 && t < LOCK) {
    glow(c, CX, CY, 820, C.green, .14 * (1 - col));
    if (w > 16) A.plate(c, mid, CY, w, h, h / 2, { fill: mix(C.card, C.green, col), edge: rgba('#ffffff', .12 * (1 - col)), top: .30 * (1 - col), sh: 'rgba(0,0,0,.6)', shb: 60, shy: 24 });
    const n = keyT.filter(k => t >= k).length, tx = CX - SW / 2 + 66, base = CY + FS * .36, suck = E.in3(inv(SEND + .03, SEND + .20, t));
    c.save(); c.beginPath(); box(c, mid, CY, w, h, h / 2); c.clip(); if (n) A.letters(c, Q.slice(0, n), tx, base, FS, { f: 'ui' }, (q) => ({ a: tw(t, keyT[q.i], .12) * (1 - suck), dx: suck * (BX - tx - q.x * FS) * .7, dy: -8 * suck, sx: 1 - .5 * suck, sy: 1 - .5 * suck })); c.restore();
    const cxr = lerp(CX, tx + (n ? A.width(Q.slice(0, n), FS, 'ui') + 8 : 2), clamp(op, 0, 1.05)), bl = t > keyT[keyT.length - 1] + .3 ? clamp((.5 + .5 * Math.cos((t - keyT[keyT.length - 1]) * TAU)) * 1.8) : 1; c.globalAlpha = bl * (1 - tw(t, SEND, .06)); A.fillBox(c, cxr, CY, lerp(12, 6, clamp(op)), lerp(120, 68, clamp(op)), 4, C.bright); c.globalAlpha = 1;
    // botão enviar
    const b = spr(t, PILL + .16, S.pop) * (1 - .12 * press), on = tw(t, keyT[2], .2); if (b > .01 && t < LOCK) { disc(c, BX, CY, 52 * b, mix('#3A3A3E', C.green, on)); A.icon(c, 'up', BX, CY - 74 * E.in3(inv(SEND + .03, SEND + .16, t)), 64 * b, `rgba(255,255,255,${1 - inv(SEND + .08, SEND + .16, t)})`, 2.8); }
    A.ring(c, BX, CY, t, SEND, C.mint, 130);
  }
  if (t > TYP + .4 && t < SEND + .7) { const [mx, my] = mouse(t); A.cursor(c, mx, my, { press, s: 2.9, a: 1 - tw(t, SEND + .24, .2, E.lin) }); }
  c.restore();
  // assinatura
  if (t >= LOCK) { const u = t - LOCK, k = tw(t, LOCK, .3, E.io2), sx = starX(t), sy = starY(t) - 130 * Math.sin(Math.PI * E.io2(inv(LOCK, LOCK + .5, t))), rot = -TAU * .8 * (1 - spr(t, LOCK, { f: 1.5, z: .85 })) + .05 * Math.sin(u * 1.1), wv = T.brilho, br = Math.exp(-Math.max(0, t - wv) / .3) * inv(wv, wv + .06, t), pulse = 1 + .05 * kick(t, wv, 2.2, .3) + .10 * kick(t, LOCK + .42, 2.6, .3);
    glow(c, lerp(sx, CX, .35 * k), sy, 1000, C.green, .24 * k + .16 * br); glow(c, sx, sy, SR * 2.8, C.bright, (.42 + .3 * br) * k);
    c.fillStyle = mix(C.green, C.bright, .35 * k + .4 * br); c.beginPath(); A.star(c, sx, sy, SR * lerp(.9, 1.06, k) * pulse, k, rot, 58); c.fill();
    A.leap(c, NAME, NX, NB, NS, t, LOCK + .20, { gap: .036, from: .8, sf: 2.6, sz: .46, mod: (m, q, n, lx) => { if (q.ch === '-') m.dy -= NS * .058; if (q.ch === '.' && t > LOCK + .8) m.col = mix(m.col, C.bright, tw(t, LOCK + .8, .4)); const d = (lx - NX) / 2300, w = t - wv - d, wl = w > 0 ? Math.exp(-w / .2) * inv(0, .05, w) : 0; if (w > 0) { m.dy -= 26 * kick(t, wv + d, 2.3, .34); if (wl > .02) { m.col = mix(q.ch === '.' ? C.bright : '#ffffff', C.mint, wl * .9); m.glow = NS * .16 * wl; m.glowCol = rgba(C.bright, .8 * wl); } } } });
    A.pixel(c, 'Já disponível.', CX, NB + 158, 82, t, LOCK + 1.02, { f: 'md', al: .5, col: '#D6D6DB', dur: .5, gap: .022 }); }
};
Object.assign(A.T, { FUSE, PILL, SEND, LOCK });
})();
