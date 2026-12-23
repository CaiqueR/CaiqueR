// Ato 4: a chave liga, o botão dela vira relógio e o céu gira 24 horas.
(() => {
const A = window.AST, { clamp, lerp, inv, hash, E, tw, win, step, S, track, spr, kick, mix, rgba, C, box, circ, glow, disc, at, alpha, TAU } = A;
const T = A.T, M = T.modo, R = T.relogio, K = T.codigo, SET = A.SET, TG = A.TG;

// ---------- a chave ----------
const CL = A.CLK2 = M + 1.06, kL = TG.x - (TG.w - TG.h) / 2, kR = TG.x + (TG.w - TG.h) / 2;
const knobX = track([[M, kL], [CL + .02, kR, { f: 3.4, z: .72 }]]);
const cur = A.route(1640, 1170, [[M + .38, .56, TG.x + 14, TG.y + 20, -.14], [CL + .22, .5, 1560, 900, .1]]);
A.ajuste = (c, t) => {
  if (t < M + .1 || t > R + .55) return; const on = tw(t, CL, .22, E.io2), press = A.pressed(t, CL);
  A.pixel(c, 'Modo persistente', SET.x - SET.w / 2 + 88, SET.y + 31, 88, t, M + .22, { dark: false, dur: .42, gap: .018 });
  const g = spr(t, M + .16, S.snap); if (g > 0) { c.fillStyle = mix('#D9D9DE', C.green, on); c.beginPath(); const w = lerp(TG.h * .8, TG.w, g), l = lerp(kL, TG.x, g); box(c, l, TG.y, w, TG.h * clamp(g, 0, 1.05), 64); c.fill(); }
  // botão: durante o toque ele estica, como no sistema
  if (t < R + .02) { const p0 = A.bolinha(t); if (p0.m >= 1) { const x = knobX(t), w = 110 + 26 * press; c.save(); A.shadow(c, 16, 'rgba(0,0,0,.22)', 6); c.fillStyle = '#fff'; c.beginPath(); box(c, x + (t < CL ? 13 : -13) * press, TG.y, w, 110, 55); c.fill(); c.restore(); } else { c.save(); A.shadow(c, 16 * p0.m, `rgba(0,0,0,${.22 * p0.m})`, 6); disc(c, p0.x, p0.y, p0.r, p0.col); c.restore(); } }
  const [mx, my] = cur(t); A.ring(c, TG.x + 14, TG.y + 20, t, CL, C.green, 120); A.cursor(c, mx, my, { press, s: 2.9, a: 1 - tw(t, CL + .34, .2, E.lin) });
};

// ---------- o relógio ----------
const CX = 960, CY = 540, RO = 344, NT = 72, A0 = R + .56, A1 = R + 3.02; A.CK = { CX, CY, RO, NT, A0, A1 };
const prog = A.prog24 = t => { const u = inv(A0, A1, t); return E.io2(u) * .75 + u * .25; };
const cx = track([[R, kR], [R + .02, CX, { f: 2.4, z: .86 }]]), cy = track([[R, TG.y], [R + .02, CY, { f: 2.4, z: .86 }]]);
const rOut = track([[R, 55], [R + .04, RO, { f: 2.5, z: .7 }]]), rIn = track([[R, 0], [R + .10, RO - 9, { f: 2.6, z: .74 }]]);
const STARS = Array.from({ length: 190 }, (_, i) => ({ r: 400 + 860 * Math.sqrt(hash(i, 11)), a: hash(i, 12) * TAU, w: .8 + 2.2 * hash(i, 13) ** 2.4, b: .25 + .75 * hash(i, 14), m: hash(i, 15) < .28 }));
// posições fixas do 24h, iguais nas duas técnicas (rolar e pixelizar)
const NSZ = 296, GS = A.GLYPHS.sb.g, adv = d => GS[d][0] / 1000 * NSZ, DW = Math.max(...[...'0123456789'].map(adv)) * .97, HW = A.width('h', 150, 'md'), NX = -(HW + 6) / 2, HXX = NX + DW + 10 + HW / 2;
const NUM24 = [['2', CX + NX - DW / 2 + (DW - adv('2')) / 2 * .85, NSZ, 'sb', '#fff'], ['4', CX + NX + DW / 2 - (DW - adv('4')) / 2 * .85, NSZ, 'sb', '#fff'], ['h', CX + HXX, 150, 'md', C.subD]];
const STEPS = [[2, 'Pesquisa'], [6, 'Plano'], [10, 'Código'], [14, 'Testes'], [18, 'Ajustes'], [22, 'Revisão']];
// céu: a mesma exposição longa que desenha rastros de estrela em torno de um ponto
A.ceu = (c, t) => {
  if (t < R + .3 || t > K + .7) return; const p = prog(t), ina = tw(t, R + .35, .6, E.io2), out = E.io3(inv(K - .05, K + .5, t)), rot = p * 1.15 + (t - R) * .012, len = .02 + p * .62;
  c.lineCap = 'round'; for (const s of STARS) { const r = s.r * (1 + .35 * out), a1 = s.a + rot + out * .5, a0 = a1 - len * (.55 + .45 * s.b); const al = (.10 + .42 * s.b) * ina * (1 - out); if (al < .01) continue; c.lineWidth = s.w; c.strokeStyle = rgba(s.m ? C.bright : '#ffffff', al * .55); c.beginPath(); c.arc(CX, CY, r, a0, a1); c.stroke(); disc(c, CX + Math.cos(a1) * r, CY + Math.sin(a1) * r, s.w * .95, rgba(s.m ? C.mint : '#ffffff', al * 1.3)); }
};
A.escuro = (c, t) => { if (t < R || t > T.design + 3) return; const r = lerp(56, 2400, E.io3(inv(R, R + .46, t))); if (r >= 2390) { c.fillStyle = '#000'; c.fillRect(-10, -10, 1940, 1100); } else disc(c, cx(t), cy(t), r, '#000'); };
A.relogio = (c, t) => {
  if (t < R || t > K + .9) return; const x = cx(t), y = cy(t), p = prog(t), tk = E.io2(inv(R + .30, R + .52, t)), done = kick(t, A1 + .02, 2.6, .3), pulse = 1 + .035 * done, out = E.in3(inv(K - .10, K + .10, t));
  // anel branco que sai do botão
  if (tk < 1) { const a = rOut(t), b = Math.max(0, Math.min(rIn(t), a - 3)); c.fillStyle = rgba('#ffffff', 1 - tk); c.beginPath(); circ(c, x, y, a); if (b > 0) { c.moveTo(x + b, y); c.arc(x, y, b, 0, TAU, true); } c.fill(); }
  glow(c, CX, CY, 760, C.green, (.05 + .20 * p + .25 * Math.max(0, done)) * tk * (1 - out));
  // traços
  if (tk > 0 && t < K) for (let i = 0; i < NT; i++) { const q = A.tick(i, t); c.save(); c.translate(CX, CY); c.rotate(q.a); c.scale(pulse, pulse); c.globalAlpha = tk; c.fillStyle = q.col; c.beginPath(); A.rr(c, -q.w / 2, -RO - q.pop, q.w, lerp(8, q.h, tk) + q.pop, q.w / 2); c.fill(); c.restore(); }
  // cabeça do arco
  const ha = -Math.PI / 2 + p * TAU, hx = CX + Math.cos(ha) * (RO - 17), hy = CY + Math.sin(ha) * (RO - 17), hv = win(t, A0 - .06, A0 + .06, A1 + .05, A1 + .3); if (hv > 0) { glow(c, hx, hy, 170, C.bright, .75 * hv); disc(c, hx, hy, 25 * spr(t, A0 - .06, S.pop) * hv, '#fff'); disc(c, hx, hy, 14 * hv, C.green); }
  // número
  const nv = tw(t, R + .34, .35, E.out3), NO = K - .10; if (t > NO) { const b = CY + 104; for (const [s, x, z, f, col] of NUM24) A.pixel(c, s, x, b, z, t, NO + (f === 'md' ? .05 : 0), { f, dir: -1, dur: .3, gap: 0, al: .5, col }); }
  else if (nv > 0) { const v = p * 24, two = E.io3(inv(8.9, 10.1, v)), sc = lerp(.8, 1, spr(t, R + .34, S.pop)) * (1 + .05 * done); at(c, CX, CY, c => { c.globalAlpha = nv; const x0 = lerp(-DW * .5, 0, two); A.roll(c, v, x0 + NX, 104, NSZ, { digits: 2, trim: true, al: .5, f: 'sb', snug: 1 }); A.txt(c, 'h', x0 + HXX, 104, 150, { f: 'md', col: C.subD, al: .5 }); c.globalAlpha = 1; }, sc); }
  const tx = 1 - out; A.rise(c, 'até', CX, CY - 152, 50, t, R + .62, { al: .5, f: 'md', col: C.subD, out: K - .12 }); A.rise(c, 'na mesma tarefa', CX, CY + 190, 50, t, R + .72, { al: .5, f: 'md', col: '#E5E5EA', out: K - .12 });
  // etapas em volta
  STEPS.forEach(([h, s], i) => { let t0 = A0; { let a = A0, b = A1; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; prog(m) * 24 < h ? a = m : b = m; } t0 = a; } const e = E.in3(inv(K - .16 + i * .012, K + .02 + i * .012, t)), g = spr(t, t0, S.pop) * (1 - e); if (g <= .01) return; const an = h / 24 * TAU - Math.PI / 2, rx = Math.cos(an), ry = Math.sin(an), live = 1 - inv(t0 + .28, t0 + .5, t);
    c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = rgba(C.bright, .9 * g); c.beginPath(); c.moveTo(CX + rx * (RO + 16), CY + ry * (RO + 16)); c.lineTo(CX + rx * (RO + 16 + 34 * g), CY + ry * (RO + 16 + 34 * g)); c.stroke();
    A.chip(c, s, CX + rx * (RO + 62), CY + ry * (RO + 74), { size: 46, s: g, al: rx > .1 ? 0 : 1, bg: mix('#1F1F22', C.green, live), fg: '#fff', h: 1.75, pad: .75 }); });
  const pr = spr(t, A1 + .02, S.pop) * (1 - E.in3(inv(K - .12, K + .04, t))); if (pr > .01) A.chip(c, 'Pronto', CX, CY - RO - 78, { size: 50, s: pr, bg: C.green, ic: 'check', h: 1.75, pad: .75 });
  A.rise(c, 'No Codex e na API', CX, 1000, 44, t, R + 1.5, { al: .5, f: 'md', col: C.subD, out: K - .14 });
};
A.tick = (i, t) => { const p = prog(t) * NT, a = i / NT * TAU, on = clamp(p - i), big = i % 18 === 0, u = clamp((p - i) / 5); return { a, w: big ? 9 : 7, h: big ? 44 : 34, pop: on > 0 && t < A1 + .4 ? 13 * Math.sin(Math.PI * u) * (1 - u) * 1.6 : 0, col: on > 0 ? mix(C.mint, mix('#0E8C6D', C.bright, i / NT), clamp(u * 1.4)) : big ? '#5A5A60' : '#333338' }; };
})();
