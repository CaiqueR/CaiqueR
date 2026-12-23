// Ato 5: os 72 traços do relógio desenrolam e viram código; a divisória arrasta e o código vira site; o site vira cinco testes.
(() => {
const A = window.AST, { clamp, lerp, inv, hash, E, tw, win, step, S, track, spr, kick, mix, rgba, C, box, circ, glow, disc, at, alpha, TAU, plate } = A;
const T = A.T, K = T.codigo, D = T.design, F = T.cinco, U = T.uso, { CX, CY, RO, NT } = A.CK;
const WX = 960, WY = 652, WW = 1330, WH = 716, BARH = 66;   // janela
const MWW = 326, MHH = 175.5, MYY = 352;   // miniaturas
const HB = 196, HS = 142;   // manchete

// ---------- código ----------
const g1 = C.bright, g2 = C.mint, w0 = '#F5F5F7', d0 = '#6E6E76', s0 = '#B9B9C0';
const LINES = [   // [recuo, [trecho, cor], ...]
  [0, ['<', d0], ['section', g1], ['class', s0], ['=', d0], ['"capa"', g2], ['>', d0]],
  [1, ['<', d0], ['nav', g1], ['>', d0]],
  [2, ['<', d0], ['Logo', g1], ['nome', s0], ['=', d0], ['"muda"', g2], ['/>', d0]],
  [2, ['<', d0], ['a', g1], ['>', d0], ['Plantas', w0], ['</', d0], ['a', g1], ['>', d0], ['<', d0], ['a', g1], ['>', d0], ['Vasos', w0], ['</', d0], ['a', g1], ['>', d0]],
  [1, ['</', d0], ['nav', g1], ['>', d0]],
  [1, ['<', d0], ['h1', g1], ['>', d0], ['Verde em casa.', w0], ['</', d0], ['h1', g1], ['>', d0]],
  [1, ['<', d0], ['p', g1], ['>', d0], ['Plantas que vivem bem com você.', w0], ['</', d0], ['p', g1], ['>', d0]],
  [1, ['<', d0], ['button', g1], ['>', d0], ['Comprar', w0], ['</', d0], ['button', g1], ['>', d0]],
  [1, ['<', d0], ['Planta', g1], ['folhas', s0], ['=', d0], ['{9}', g2], ['cresce', s0], ['/>', d0]],
  [0, ['</', d0], ['section', g1], ['>', d0]],
];
const MS = 38, MW = MS * .6, LHc = 58, LX = WX - WW / 2 + 128, LY = WY - WH / 2 + BARH + 62;
const TOK = []; const SPACED = new Set([s0]);
LINES.forEach(([ind, ...ts], li) => { let col = ind * 2; ts.forEach(([s, k], i) => { if (i && (SPACED.has(k) || s === '/>' || (s === '<' && i > 1))) col++; TOK.push({ s, k, li, x: LX + col * MW, y: LY + li * LHc, w: s.length * MW }); col += s.length; }); });
const NK = TOK.length;
const END = { x: TOK[NK - 1].x + TOK[NK - 1].w + 8, y: TOK[NK - 1].y - MS * .34 };
// janela: a face do relógio alarga e vira janela
const ww = track([[K, RO * 2], [K + .04, WW, { f: 2.5, z: .8 }], [F, MWW, { f: 2.7, z: .84 }]]), wh = track([[K, RO * 2], [K + .04, WH, { f: 2.5, z: .8 }], [F, MHH, { f: 2.7, z: .84 }]]);
const wr = track([[K, RO], [K + .04, 40, { f: 2.6, z: 1 }], [F, 24, { f: 2.7, z: .84 }]]), wy = track([[K, CY], [K + .04, WY, { f: 2.5, z: .8 }], [F, MYY, { f: 2.7, z: .8 }]]);
const tokT = i => K + .02 + i / NK * .46;

A.janela = (c, t) => {
  if (t < K - .02 || t > D + 1.5) return; const wx = WX, y = wy(t), a = tw(t, K, .2, E.io2);
  plate(c, wx, y, ww(t), wh(t), wr(t), { fill: mix('#000000', '#121214', a), edge: rgba('#ffffff', .11 * a), top: .26 * a, sh: rgba('#000000', .8 * a), shb: 80, shy: 40 });
  const top = y - wh(t) / 2, left = wx - ww(t) / 2, ca = tw(t, K + .22, .3); if (ca > 0) alpha(c, ca, c => { for (let i = 0; i < 3; i++) disc(c, left + 44 + i * 30, top + BARH / 2 + 2, 9 * spr(t, K + .24 + i * .04, S.pop), '#3A3A3E'); A.txt(c, 'capa.html', wx, top + BARH / 2 + 11, 27, { f: 'mono', col: '#8E8E94', al: .5 }); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(left, top + BARH, ww(t), 1.5); for (let i = 0; i < LINES.length; i++) { const t0 = K + 1.72 + i * .055, k = spr(t, t0, S.pop), y1 = LY + i * LHc; A.txt(c, String(i + 1), LX - 40, y1, 27, { f: 'mono', col: '#55555C', al: 1, a: tw(t, K + .3 + i * .03, .2) * (1 - tw(t, t0, .1)) }); const fl = win(t, t0 - .02, t0 + .05, t0 + .06, t0 + .4); if (fl > 0) { c.fillStyle = rgba(C.green, .20 * fl); c.beginPath(); A.rr(c, left + 14, y1 - 41, ww(t) - 28, 56, 14); c.fill(); } if (k > .02) A.icon(c, 'check', LX - 50, y1 - 11, 36 * k, C.bright, 3.2, tw(t, t0, .16)); } });
};
// traços → barras → texto
A.tokens = (c, t) => {
  if (t < K || t > D + 1.5) return; const RT = K + .72;
  for (let i = 0; i < Math.max(NK, NT); i++) { const j = Math.min(NK - 1, i), k = TOK[j], src = Math.min(NT - 1, Math.floor(i * NT / Math.max(NK, NT))), q = A.tick(src, K), t0 = tokT(i), u = (t - t0) / .52, p = E.io3(clamp(u)), tx = RT + k.li * .045 + (k.x - LX) / 5200;
    if (t > tx) { if (i < NK) A.pixel(c, k.s, k.x, k.y, MS, t, tx, { f: 'mono', col: k.k, dur: .26, gap: .006 }); continue; }
    const r0 = RO - q.h / 2 + 46 * Math.sin(Math.PI * clamp(u * 1.6)) * (1 - p), ax = CX + Math.sin(q.a) * r0, ay = CY - Math.cos(q.a) * r0, bx = k.x + k.w / 2, by = k.y - MS * .34;
    let ra = Math.PI / 2 + Math.round((q.a - Math.PI / 2) / Math.PI) * Math.PI; const bend = Math.sin(Math.PI * p) * 90; const nx = -(by - ay), ny = bx - ax, nl = Math.hypot(nx, ny) || 1;
    c.save(); c.translate(lerp(ax, bx, p) + nx / nl * bend, lerp(ay, by, p) + ny / nl * bend); c.rotate(lerp(q.a, ra, E.io2(clamp(u * 1.3)))); c.fillStyle = mix(q.col, k.k, p); const w = lerp(q.w, 17, p), h = lerp(q.h, Math.max(12, k.w - 5), p); c.beginPath(); box(c, 0, 0, w, h, w / 2); c.fill(); c.restore(); }
};
// ---------- a divisória: o cursor de texto verde vira alça ----------
const GRAB = D, OFF = D + 1.22, HY0 = WY;
const DR = A.bez(.42, .02, .34, 1);
const divX = A.divX = t => { if (t < D) return 1826; const p = clamp((t - D) / (OFF - D)); return lerp(1826, -110, .62 * DR(p) + .38 * E.io2(p)); };
const flyA = D - .70, flyB = D - .24;
const mouse = A.route(1500, 1190, [[D - .62, .56, 1826 + 12, HY0 + 16, -.2]]);
A.divisor = (c, t) => {
  if (t < K + .9 || t > OFF + .02) return; const f = E.io3(inv(flyA, flyB, t)), x = t < D ? lerp(END.x, 1826, f) : divX(t), y = lerp(END.y, HY0, f) - 230 * Math.sin(Math.PI * f), blink = t < flyA ? (Math.sin((t - K) * TAU * 1.1) > -.2 ? 1 : 0) : 1, press = tw(t, D - .1, .1), g = spr(t, flyA, { f: 3, z: .7 }), ex = tw(t, D - .30, .26, E.io3);
  if (ex > 0) { const h = 560 * 2 * ex; c.fillStyle = C.green; c.fillRect(x - 4, HY0 - h, 8, h * 2); }
  if (g > .02) glow(c, x, y, 150 * g, C.bright, .4 * (1 - inv(D + .1, D + .5, t)));
  c.globalAlpha = blink * tw(t, K + .95, .1); c.save(); A.shadow(c, 26 * clamp(g), `rgba(0,0,0,${.35 * clamp(g)})`, 8); const w = lerp(5, 104, g), h = lerp(40, 104, g) * (1 - .06 * press), v = t > D ? (divX(t + .004) - divX(t - .004)) / .008 : 0; A.fillBox(c, x, y, w * (1 + Math.min(.3, Math.abs(v) / 9000)) * (1 - .06 * press), h, w / 2, C.green); c.restore(); c.globalAlpha = 1;
  if (g > .5) A.icon(c, 'lr', x, y, 58 * clamp(g), '#fff', 2.7);
  if (t < D) { const [mx, my] = mouse(t); A.cursor(c, mx, my, { s: 2.9, press }); } else A.cursor(c, x + 12, y + 16, { s: 2.9, press });
};

// ---------- o site ----------
const leafP = (L, W) => { const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(W * .9, -L * .18, W * .95, -L * .66, 0, -L); p.bezierCurveTo(-W * .95, -L * .66, -W * .9, -L * .18, 0, 0); return p; };
const LEAF = [   // x do talo, altura do talo, inclinação, comprimento, largura, tom, atraso
  [-6, 150, -1.18, 190, 92, 0, .20], [8, 170, 1.12, 196, 94, 1, .12], [-10, 250, -.78, 210, 100, 2, .28], [10, 262, .74, 214, 98, 0, .24], [-6, 330, -.36, 214, 96, 1, .40], [8, 340, .40, 210, 92, 2, .36], [0, 392, .02, 220, 96, 0, .5], [-20, 96, -1.5, 150, 74, 2, .06], [20, 104, 1.5, 150, 74, 0, .02]];
const TON = [['#13B48C', '#0D8A6B'], ['#0F9A78', '#0A7159'], ['#22CDA0', '#109C79']];
const plant = (c, x, y, s, g, t) => at(c, x, y, c => {
  LEAF.forEach(([lx, h, an, L, W, tn, dl], i) => { const p = clamp((g - dl * .8) / .5), e = p <= 0 ? 0 : E.back(p, 1.5); if (p <= 0) return; const sway = Math.sin(t * 1.7 + i * 1.3) * .022, a = an * lerp(.3, 1, E.out3(p)) + sway, hh = h * E.out3(clamp(p * 1.3)), bx = lx + Math.sin(an) * 30 * p;
    c.strokeStyle = '#0B7A5F'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx * .4, 6); c.quadraticCurveTo(lx * .5, -hh * .6, bx, -hh); c.stroke();
    c.save(); c.translate(bx, -hh); c.rotate(a); c.scale(e, e); const pt = leafP(L, W); c.fillStyle = TON[tn][0]; c.fill(pt); c.save(); c.clip(pt); c.fillStyle = TON[tn][1]; c.fillRect(0, -L, W, L); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * .92); for (let k = 1; k < 5; k++) { const yy = -L * (.12 + k * .165); c.moveTo(0, yy); c.lineTo(W * .62, yy - L * .15); c.moveTo(0, yy); c.lineTo(-W * .62, yy - L * .15); } c.stroke(); c.restore(); c.restore(); });
  // vaso
  c.fillStyle = '#F2F2F4'; c.beginPath(); A.poly(c, [[-104, 0, 14], [104, 0, 14], [80, 168, 30], [-80, 168, 30]]); c.fill(); c.save(); c.clip(); c.fillStyle = '#DEDEE3'; c.fillRect(26, 0, 100, 200); c.fillStyle = '#FFFFFF'; c.fillRect(-120, 0, 240, 34); c.fillStyle = '#EDEDF0'; c.fillRect(26, 0, 100, 34); c.restore();
}, s);
const leafLogo = (c, x, y, s) => at(c, x, y, c => { c.fillStyle = C.green; c.save(); c.rotate(.5); c.fill(leafP(26, 15)); c.restore(); c.save(); c.rotate(-.75); c.fillStyle = C.bright; c.fill(leafP(20, 12)); c.restore(); }, s);
// conteúdo da janela clara, em coordenadas do tamanho cheio (1330 x 716), centro em 0,0
A.pagina = (c, t, g, mini = 0) => {
  const x0 = -WW / 2, y0 = -WH / 2, a = 1 - mini; c.fillStyle = '#fff'; c.fillRect(x0, y0, WW, WH);
  c.fillStyle = '#F5F5F7'; c.fillRect(x0, y0, WW, BARH); for (let i = 0; i < 3; i++) disc(c, x0 + 44 + i * 30, y0 + BARH / 2 + 1, 9, '#D2D2D7'); A.fillBox(c, 0, y0 + BARH / 2, 420, 40, 20, '#E8E8ED'); A.txt(c, 'loja muda', 0, y0 + BARH / 2 + 9, 25, { f: 'ui', col: '#6E6E73', al: .5 });
  const ny = y0 + BARH + 66, lx = x0 + 74; leafLogo(c, lx + 12, ny + 8, 1.35); A.txt(c, 'muda', lx + 44, ny + 11, 40, { f: 'bd', col: C.text }); ['Plantas', 'Vasos', 'Cuidados'].forEach((s, i) => A.txt(c, s, -250 + i * 142, ny + 9, 27, { f: 'ui', col: '#6E6E73' }));
  // palco da planta
  const px = 384, py = 142, bg = E.back(clamp(g * 1.6), 1.2); disc(c, px, 44, 252 * clamp(bg, 0, 1.1), '#E1F6EE'); c.save(); c.beginPath(); c.rect(x0, y0 + BARH, WW, WH - BARH); c.clip(); plant(c, px, py + 14, .665, g, t); c.restore();
  A.txt(c, 'Verde', lx - 4, -4, 148, { f: 'bd', col: C.text }); A.txt(c, 'em casa.', lx - 4, 130, 148, { f: 'bd', col: C.text });
  A.txt(c, 'Plantas que vivem bem com você.', lx, 197, 32, { f: 'ui', col: '#6E6E73' }); A.fillBox(c, lx + 116, 276, 232, 78, 39, C.green); A.txt(c, 'Comprar', lx + 116, 287, 32, { f: 'us', col: '#fff', al: .5 });
};
// quatro outras páginas, em miniatura (318 x 214)
const ROTA = (() => { const a = A.cub([50, 64], [134, 50], [50, 8], [96, -8]), b = A.cub([96, -8], [138, -26], [128, -56], [86, -62]); return A.meas([...a.P, ...b.P.slice(1)]); })();
const MINI = [   // desenhadas para 336 x 181
  (c, t) => { c.fillStyle = '#0E0E10'; c.fillRect(-172, -110, 344, 220); disc(c, 62, 4, 66, '#1D1D21'); disc(c, 62, 4, 50, C.green); c.save(); c.translate(62, 4); c.rotate(t * 2.6); c.fillStyle = 'rgba(255,255,255,.22)'; for (const s of [0, Math.PI]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 50, s, s + .55); c.closePath(); c.fill(); } c.restore(); disc(c, 62, 4, 17, '#0E0E10'); disc(c, 62, 4, 6, '#fff'); A.txt(c, 'Vinil', -132, -8, 50, { f: 'bd', col: '#fff' }); for (let i = 0; i < 9; i++) A.fillBox(c, -128 + i * 11, 24, 6, 9 + 26 * Math.abs(Math.sin(t * 5.2 + i * 1.7 + hash(i, 41) * 4)), 3, i < 5 ? C.bright : '#4A4A50'); A.txt(c, 'Tocar', -132, 68, 19, { f: 'us', col: '#8E8E94' }); },
  (c) => { c.fillStyle = '#F5F5F7'; c.fillRect(-172, -110, 344, 220); A.txt(c, 'Casa Norte', -140, -54, 25, { f: 'bd', col: C.text }); for (const [x, y, w, h, k] of [[-68, 20, 144, 104, '#C9C9CF'], [74, -10, 124, 44, C.green], [42, 46, 60, 52, '#1D1D1F'], [106, 46, 60, 52, '#DADADF']]) A.fillBox(c, x, y, w, h, 10, k); c.fillStyle = '#A9A9B1'; c.beginPath(); A.poly(c, [[-126, 84, 2], [-92, 22, 4], [-66, 58, 4], [-44, 34, 4], [-6, 84, 2]]); c.save(); c.beginPath(); box(c, -68, 20, 144, 104, 10); c.clip(); c.beginPath(); A.poly(c, [[-140, 100, 2], [-96, 16, 6], [-66, 56, 4], [-42, 28, 6], [10, 100, 2]]); c.fill(); disc(c, -28, -8, 12, '#fff'); c.restore(); },
  null,
  (c, t) => { c.fillStyle = C.green; c.fillRect(-172, -110, 344, 220); A.txt(c, 'Corra', -138, -24, 58, { f: 'bd', col: '#fff' }); A.txt(c, 'mais.', -138, 28, 58, { f: 'bd', col: '#0A4E3D' }); A.fillBox(c, -100, 60, 78, 28, 14, '#fff'); A.txt(c, 'Treinar', -100, 65, 15, { f: 'us', col: C.green, al: .5 }); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 9; c.beginPath(); c.moveTo(50, 64); c.bezierCurveTo(134, 50, 50, 8, 96, -8); c.bezierCurveTo(138, -26, 128, -56, 86, -62); c.stroke(); disc(c, 86, -62, 11, '#fff'); disc(c, 50, 64, 11, '#0A4E3D'); const u = (t * .42) % 1, q = A.onPath(ROTA, E.io2(u)); disc(c, q[0], q[1], 9 * win(u, 0, .08, .9, 1), '#0A4E3D'); },
  (c) => { c.fillStyle = '#fff'; c.fillRect(-172, -110, 344, 220); A.txt(c, 'Notas', -138, -40, 40, { f: 'bd', col: C.text }); [[232, '#D2D2D7'], [258, '#E3E3E8'], [214, '#E3E3E8'], [244, '#E3E3E8'], [150, '#E3E3E8']].forEach(([w, k], i) => { c.fillStyle = k; c.beginPath(); A.rr(c, -138, -18 + i * 20, w, 9, 4.5); c.fill(); }); },
];
const SLOT = i => 960 + (i - 2) * 351, OKT = [0, 1, 3, 2].map((s, n) => [s, F + .62 + n * .15]);
A.site = (c, t) => {
  if (t < D - .02 || t > U + .7) return; const dx = t < OFF ? divX(t) : -200; c.save(); if (dx > 0) { c.beginPath(); c.rect(dx, -10, 2200, 1100); c.clip(); } c.fillStyle = '#fff'; c.fillRect(-10, -10, 1940, 1100);
  // manchete
  if (t < F - .06) A.txt(c, 'Design preferido.', 960, HB, HS, { col: C.text, al: .5 }); else if (t < F + .5) A.pixel(c, 'Design preferido.', 960, HB, HS, t, F - .06, { dark: false, al: .5, dir: -1, dur: .3, gap: .010 });
  const g = inv(D + .42, D + 1.75, t), w = ww(t), h = wh(t), r = wr(t), m = spr(t, F, { f: 2.7, z: .84 });
  // miniaturas que saem de trás da janela
  for (const i of [0, 4, 1, 3, 2]) { const s = spr(t, F + .10 + .05 * (2 - Math.abs(i - 2)) * 0 + .06 * Math.abs(i - 2), { f: 2.5, z: .74 }), x = lerp(960, SLOT(i), i === 2 ? 1 : s), okt = OKT.find(o => o[0] === i), ok = okt ? spr(t, okt[1], S.pop) : 0, lift = okt ? -16 * spr(t, okt[1], S.pop) : 0, dim = okt ? 0 : tw(t, F + 1.16, .3), oi = U - .02 + .035 * i, z = 1 - E.in3(inv(oi, oi + .24, t)); if (i !== 2 && t < F + .06) continue; if (z <= .01) continue;
    at(c, x, wy(t) + lift, c => { const W = i === 2 ? w : MWW, H = i === 2 ? h : MHH, rr = i === 2 ? r : 24; c.save(); c.beginPath(); box(c, 0, 0, W, H, rr); A.shadow(c, lerp(110, 46, m), `rgba(0,0,0,${lerp(.20, .16, m)})`, lerp(46, 18, m)); c.fillStyle = '#fff'; c.fill(); A.noShadow(c); c.clip(); if (i === 2) { const k = Math.max(W / WW, H / WH); c.scale(k, k); A.pagina(c, t, g, m); } else MINI[i](c, t); if (dim > 0) { c.fillStyle = `rgba(255,255,255,${.62 * dim})`; c.fillRect(-W / 2, -H / 2, W, H); } c.restore(); c.lineWidth = lerp(1.5, 1.2, m); c.strokeStyle = 'rgba(0,0,0,.10)'; c.beginPath(); box(c, 0, 0, W, H, rr); c.stroke(); if (ok > .02) { c.lineWidth = 6 * Math.min(1, ok); c.strokeStyle = C.green; c.beginPath(); box(c, 0, 0, W + 10, H + 10, rr + 5); c.stroke(); } }, z); }
  // selos
  if (t < U) OKT.forEach(([i, t0]) => { const s = spr(t, t0, S.pop); if (s <= .01) return; const q = A.selo(i, t); disc(c, q.x, q.y, q.r + 7, '#fff'); disc(c, q.x, q.y, q.r, C.green); A.icon(c, 'check', q.x, q.y + 1, 46 * s, '#fff', 3.4, tw(t, t0 + .06, .22)); A.ring(c, q.x, q.y, t, t0, C.green, 96); });
  const ds = spr(t, F + 1.18, S.pop) * (1 - E.in3(inv(U - .05, U + .1, t))); if (ds > .02) { disc(c, SLOT(4), MYY + MHH / 2, 43 * ds, '#fff'); disc(c, SLOT(4), MYY + MHH / 2, 36 * ds, '#C7C7CC'); A.icon(c, 'dash', SLOT(4), MYY + MHH / 2, 44 * ds, '#fff', 3.4); }
  const s1 = 'Preferido em quase 4 de cada 5', o = U - .14; if (t < o) A.leap(c, s1, 960, 698, 120, t, F + .34, { dark: false, al: .5, gap: .020, from: .6, tint: { ...A.tint(s1, '4 de cada 5', C.green) } }); else A.pixel(c, s1, 960, 698, 120, t, o, { dark: false, dir: -1, al: .5, dur: .28, gap: .006, tint: A.tint(s1, '4 de cada 5', C.green) });
  A.rise(c, 'Teste da OpenAI com 855 prompts de sites, contra o GPT-6.2 Astra', 960, 796, 44, t, F + .95, { al: .5, f: 'md', col: C.sub, out: U - .14, gap: .006 });
  c.restore();
};
A.selo = (i, t) => { const okt = OKT.find(o => o[0] === i); const s = spr(t, okt[1], S.pop); return { x: SLOT(i), y: wy(t) - 16 * s + MHH / 2, r: 36 * s }; }; A.OKT = OKT;
A.manchete5 = (c, t) => { if (t < K + .4 || t > D + 1.3) return; A.leap(c, 'Código mais forte.', 960, HB, HS, t, K + .50, { al: .5, gap: .026, from: .8 }); };
})();
