// Ato 3: o ponto do 6.3 é a íris de um olho. O olho pisca e vira vídeo; o vídeo vira áudio.
(() => {
const A = window.AST, { clamp, lerp, inv, hash, E, tw, win, step, S, track, spr, kick, mix, rgba, C, box, circ, glow, disc, at, alpha, TAU, wob } = A;
const T = A.T, V = T.ve, P = T.pisca, O = T.ouve, M = T.modo, EYE = A.EYE, X = EYE.x, Y = EYE.y;
const TX = 138, TS = 214, LH = 213, T1 = 540 - LH + TS * .364 + 4;   // três linhas empilhadas

// fundo branco que nasce atrás da íris
A.claro = (c, t) => { if (t < V || t > T.relogio + .8) return; const k = A.camName(t), r = lerp(0, 2350, E.io3(inv(V, V + .40, t))); if (r > 2300) { c.fillStyle = '#fff'; c.fillRect(-10, -10, 1940, 1100); return; } disc(c, k.sx, k.sy, r, '#fff'); };

const lidQ = {}; const lid = (W, a) => { const k = `${W.toFixed(1)}|${a.toFixed(2)}`; return A.cub([-W, 0], [-W * .44, -a / .75], [W * .44, -a / .75], [W, 0], 48); };
const openE = track([[V, 1.55], [V + .1, 1, { f: 2.6, z: .5 }], [V + .98, .12, { f: 9, z: 1 }], [V + 1.06, 1.04, { f: 4.2, z: .62 }], [P, 0, { f: 8, z: 1 }]]);
const gx = track([[V, 0], [V + .52, -84, S.tight], [V + 1.04, 46, S.tight], [V + 1.5, 0, S.tight]]), gy = track([[V, 0], [V + .52, 4, S.tight], [V + 1.04, -16, S.tight], [V + 1.5, 0, S.tight]]);
const LW = 344;
A.olho = (c, t) => {
  if (t < V || t > P + .16) return; const k = A.camName(t), into = tw(t, V + .02, .3), sh = tw(t, P + .015, .1, E.io2);
  const x = k.sx + gx(t), y = k.sy + gy(t), r = lerp(18.53 * k.z, 36, sh), op = Math.max(0, openE(t)), au = 206 * op, al = 176 * op;
  const lp = tw(t, V + .10, .42, E.io3);
  c.save(); if (lp > .02) { c.beginPath(); const W = LW * lerp(1.7, 1, lp), u = lid(W, au * lerp(1.5, 1, lp) + 8), d = lid(W, -al * lerp(1.5, 1, lp) - 8); u.P.forEach((p, i) => i ? c.lineTo(X + p[0], Y + p[1]) : c.moveTo(X + p[0], Y + p[1])); [...d.P].reverse().forEach(p => c.lineTo(X + p[0], Y + p[1])); c.closePath(); if (sh < .5) c.clip(); }
  disc(c, x, y, r, C.green);
  if (into > 0 && sh < 1) { alpha(c, into * (1 - sh), c => { // íris: anel escuro, raios, brilho interno
      const g = c.createRadialGradient(x, y, r * .3, x, y, r); g.addColorStop(0, '#2BD9AE'); g.addColorStop(.55, C.green); g.addColorStop(.86, '#0C8467'); g.addColorStop(1, '#086350'); disc(c, x, y, r, g);
      c.lineCap = 'round'; for (let i = 0; i < 54; i++) { const a = i / 54 * TAU + hash(i, 2) * .06, r0 = r * (.46 + .05 * hash(i, 3)), r1 = r * (.66 + .24 * hash(i, 4)); c.strokeStyle = i % 2 ? 'rgba(140,245,216,.30)' : 'rgba(5,70,54,.32)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke(); } });
    const pu = spr(t, V + .16, S.pop) * (1 - sh), pr = r * lerp(.40, .47, spr(t, V + .5, S.pop)); disc(c, x + gx(t) * .06, y + gy(t) * .06, pr * pu, C.ink);
    const hl = spr(t, V + .26, S.pop) * (1 - sh); disc(c, x - r * .30, y - r * .34, r * .15 * hl, '#fff'); disc(c, x + r * .27, y + r * .30, r * .06 * hl, 'rgba(255,255,255,.9)'); }
  c.restore();
  if (lp > 0) { c.save(); c.translate(X, Y); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = C.ink; c.lineWidth = 17; const W = LW * lerp(1.7, 1, lp), f = lerp(1.5, 1, lp); for (const s of [1, -1]) { const q = lid(W, (s > 0 ? au : -al) * f), h = lp / 2; A.strokePart(c, q, .5 - h, .5 + h); } c.restore(); }
  if (sh > .5) disc(c, x, y, r, C.green);
};

// ---------- manchete à esquerda ----------
A.agora = (c, t) => {
  if (t < V + .15 || t > M + .6) return; const o = { dark: false, gap: .034, from: .7, cool: .28 }, out = M - .16;
  const L3 = T1 + LH * 2, ln = (str, y, t0, n0) => { if (t < out) A.leap(c, str, TX, y, TS, t, t0, o); else A.pixel(c, str, TX, y, TS, t, out + n0 * .02, { dark: false, dir: -1, dur: .3, gap: .012 }); };
  ln('Agora', T1, V + .24, 0); ln('ele', T1 + LH, V + .42, 2);
  if (t < O + .02) A.leap(c, 'vê.', TX, L3, TS, t, V + .54, { ...o, col: C.green }); else if (t < O + .3) A.pixel(c, 'vê.', TX, L3, TS, t, O + .02, { dark: false, dir: -1, dur: .22, gap: .02, col: C.green });
  if (t > O + .16) { if (t < out) A.pixel(c, 'ouve.', TX, L3, TS, t, O + .16, { dark: false, dur: .44, gap: .05, col: C.green }); else A.pixel(c, 'ouve.', TX, L3, TS, t, out + .06, { dark: false, dir: -1, dur: .3, gap: .012, col: C.green }); }
};

// ---------- vídeo ----------
const OP = P + .085, W0 = 1010, H0 = 640, FL = 226, HX = 306, HY = -84, BAR = 266, BR = 36;
// física da bola: queda, quique, arco, rede, barra
const b0 = OP + .02, b1 = b0 + .34, b2 = b1 + .86, b3 = b2 + .40, BX = -286, FY = FL - BR;
const H1 = FY + 196, H2 = HY + 196, q2 = b2 - b1, gr = 2 * ((Math.sqrt(H1) + Math.sqrt(H2)) / q2) ** 2, v1 = -Math.sqrt(2 * gr * H1);
A.bola = t => {
  if (t < b1) { const u = Math.max(0, (t - b0) / (b1 - b0)); return [lerp(0, BX, u), -90 * 4 * u * (1 - u) * .5 + FY * u * u, BR]; }
  if (t < b2) { const u = t - b1; return [lerp(BX, HX, u / q2), FY + v1 * u + gr * u * u / 2, BR]; }
  const u = clamp((t - b2) / (b3 - b2)); return [HX + 5 * Math.sin(u * 7) * (1 - u), lerp(HY, BAR - 10, .35 * u + .65 * u * u), lerp(BR, 15, E.io2(inv(.45, 1, u)))];
};
// caixa que vai de linha a vídeo, a pílula de áudio e a cartão de ajuste
const SET = A.SET = { x: 960, y: 540, w: 1240, h: 236, r: 72 };
const bw = track([[P, LW * 2], [OP, W0, { f: 3.1, z: .74 }], [O + .06, 1030, S.snap], [M, SET.w, { f: 2.9, z: .82 }]]);
const bh = track([[P, 17], [OP + .015, H0, { f: 3.1, z: .74 }], [O + .06, 254, { f: 3, z: .72 }], [M, SET.h, { f: 2.9, z: .82 }]]);
const bx = track([[P, X], [M, SET.x, { f: 2.7, z: .86 }]]), by = track([[P, Y], [M, SET.y, { f: 2.7, z: .86 }]]);
const NB = 47, SP = 20, bxi = i => (i - (NB - 1) / 2) * SP, A0 = O + .62, A1 = O + 3.26, PX0 = bxi(0), PX1 = bxi(NB - 1);
const headX = t => t < b3 ? A.bola(t)[0] : t < A0 ? lerp(HX, PX0, E.io3(inv(b3 + .10, A0 - .04, t))) : lerp(PX0, PX1, inv(A0, A1, t));
const wave = (i, t) => {   // fala, música, chuva: três desenhos de som bem diferentes
  const s = i / NB * 3, k = Math.floor(s), f = s - k; let v = 0;
  const voz = (.22 + .78 * Math.pow(Math.abs(Math.sin(i * .62 + 1.1)), 1.3)) * (.55 + .45 * Math.sin(t * 9 + i * .9 + hash(i) * 3)) + .1;
  const bt = (t * 2.3) % 1, mus = (i % 4 === 0 ? .95 : i % 2 ? .38 : .62) * (.55 + .45 * Math.exp(-bt * 3.2)) * (1 - .12 * (i % 3));
  const chu = .20 + .30 * hash(i, Math.floor(t * 15)) * .6 + .30 * hash(i, 99) * .6;
  const w = (a, b, m) => lerp(a, b, E.io2(m)); v = k === 0 ? w(voz, mus, inv(.82, 1, f)) : k === 1 ? w(mus, chu, inv(.82, 1, f)) : chu; return clamp(v, .06, 1);
};
const bracket = (c, x, y, s, l, r) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(x + a * s, y + b * (s - l)); c.lineTo(x + a * s, y + b * (s - r)); c.quadraticCurveTo(x + a * s, y + b * s, x + a * (s - r), y + b * s); c.lineTo(x + a * (s - l), y + b * s); c.stroke(); } };
A.caixa = t => ({ x: bx(t), y: by(t), w: bw(t), h: Math.max(4, bh(t)) });
A.video = (c, t) => {
  if (t < P + .07 || t > T.relogio + .5) return; const q = A.caixa(t), aud = E.io2(inv(O + .04, O + .26, t)), set = E.io2(inv(M + .02, M + .26, t)), r = Math.min(q.h / 2, lerp(lerp(58, 127, spr(t, O + .06)), SET.r, set));
  const hit = kick(t, b3, 3.2, .3), y0 = q.y + 12 * hit;
  A.plate(c, q.x, y0, q.w, q.h, r, { fill: mix('#0B0B0D', '#F2F2F7', set), edge: null, sh: `rgba(0,0,0,${.30 * (1 - set * .9)})`, shb: 90, shy: 40 });
  if (t > M + .55) return;
  c.save(); c.beginPath(); box(c, q.x, y0, q.w, q.h, r); c.clip(); c.translate(q.x, y0);
  const [bax, bay, bar] = A.bola(t), vis = 1 - aud, slide = (1 - spr(t, O + .06, { f: 3, z: .9 }));
  if (vis > .01) alpha(c, vis, c => {
    // quadra: parede, chão, luz
    const g = c.createLinearGradient(0, -320, 0, FL); g.addColorStop(0, '#17171B'); g.addColorStop(1, '#101013'); c.fillStyle = g; c.fillRect(-540, -340, 1080, 700); c.fillStyle = '#1C1C21'; c.fillRect(-540, FL, 1080, 200); c.fillStyle = '#2B2B31'; c.fillRect(-540, FL, 1080, 3); glow(c, -120, -330, 760, '#ffffff', .075);
    const ap = spr(t, OP + .1, S.soft); c.save(); c.translate(120 * (1 - ap), 0);
    // sombra da bola no chão
    const hgt = clamp((FY - bay) / 480); if (t < b2 + .3) { c.fillStyle = `rgba(0,0,0,${.55 * (1 - hgt * .7)})`; c.beginPath(); c.ellipse(bax, FL + 16, 46 * (1 - .5 * hgt), 9 * (1 - .5 * hgt), 0, 0, TAU); c.fill(); }
    // tabela e poste, vistos de lado
    const sw = kick(t, b2 + .02, 2.6, .16); c.lineCap = 'round'; c.strokeStyle = '#3A3A41'; c.lineWidth = 16; c.beginPath(); c.moveTo(452, FL); c.lineTo(452, -60); c.lineTo(404, -118); c.stroke(); c.strokeStyle = '#F5F5F7'; c.lineWidth = 13; c.beginPath(); c.moveTo(392 + 3 * sw, -232); c.lineTo(392 + 3 * sw, -66); c.stroke();
    // aro de trás, rede, aro da frente
    const rim = f => { c.strokeStyle = C.bright; c.lineWidth = 9; c.beginPath(); c.ellipse(HX, HY + 4 * sw, 62, 13, 0, f ? 0 : Math.PI, f ? Math.PI : TAU); c.stroke(); }; c.beginPath(); c.strokeStyle = C.bright; c.lineWidth = 9; c.moveTo(368, HY); c.lineTo(390, HY); c.stroke(); rim(false);
    const inN = win(t, b2 - .02, b2 + .08, b2 + .12, b2 + .26), net = f => { c.strokeStyle = f ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.4)'; c.lineWidth = 3.4; const L = 92 + 16 * inN; for (let i = 0; i < 5; i++) { const u = i / 4 * 2 - 1, a = 58 * u, b = (34 + 10 * inN) * u + 26 * sw; c.beginPath(); c.moveTo(HX + a, HY + 6); c.quadraticCurveTo(HX + a * (.92 + .5 * inN), HY + L * .5, HX + b, HY + L); c.stroke(); } for (const v of [.36, .7]) { c.beginPath(); c.moveTo(HX - lerp(58, 34, v) - 12 * inN + 12 * sw * v, HY + L * v); c.quadraticCurveTo(HX + 12 * sw * v, HY + L * v + 9, HX + lerp(58, 34, v) + 12 * inN + 12 * sw * v, HY + L * v); c.stroke(); } }; net(false);
    // trajetória pontilhada
    for (let i = 0; i < 24; i++) { const s = b1 + .05 + i * .034; if (s > t - .03 || s > b2) continue; const p = A.bola(s), fa = 1 - inv(b2 + .25, b2 + .55, t); disc(c, p[0], p[1], 5.2 * E.back(clamp((t - s) / .16)), rgba('#ffffff', .55 * fa)); }
    // bola com costura
    c.restore(); if (t < b3) at(c, bax, bay, c => { disc(c, 0, 0, bar, C.green); c.save(); c.beginPath(); circ(c, 0, 0, bar); c.clip(); const sa = clamp(tw(t, b0 + .05, .2)) * (1 - inv(b2 + .2, b3, t)); c.strokeStyle = rgba('#05503E', .75 * sa); c.lineWidth = 3.4; c.beginPath(); c.moveTo(-bar, 0); c.lineTo(bar, 0); c.moveTo(0, -bar); c.lineTo(0, bar); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * bar * 1.35, 0, bar * .95, 0, TAU); c.stroke(); } c.restore(); }, 1 - .16 * kick(t, b1, 4, .5) * -1.4, 1 - .3 * kick(t, b1, 4, .5));
    c.save(); c.translate(120 * (1 - ap), 0); if (t > b2 - .06 && t < b2 + .34) net(true); rim(true); c.restore();
    // rastreador
    const ta = win(t, b1 + .10, b1 + .22, b2 + .16, b2 + .3); if (ta > 0) { const pr = A.bola(t - .012), zs = lerp(2.1, 1, spr(t, b1 + .10, S.pop)); c.lineWidth = 5; c.strokeStyle = rgba('#ffffff', ta); c.lineCap = 'round'; bracket(c, pr[0], pr[1], 58 * zs, 22, 12); A.chip(c, 'bola', pr[0] - 74, pr[1] - 40, { size: 34, s: spr(t, b1 + .18, S.pop), a: ta, al: 1, bg: '#fff', fg: C.ink, h: 1.7, pad: .6 }); }
    const ck = spr(t, b2 + .05, S.pop); if (ck > 0) A.chip(c, 'cesta', HX - 104 - 26 * (1 - ck), HY - 92, { size: 40, s: ck, al: 1, bg: C.green, fg: '#fff', ic: 'check', h: 1.8 });
  });
  // barra de progresso → onda de áudio
  const bs = spr(t, OP + .2, S.soft), yb = lerp(BAR, 0, spr(t, O + .06, { f: 3, z: .72 })), gone = E.io3(inv(M - .02, M + .2, t)); if (bs > 0 && gone < 1) {
    const hx = headX(t), imp = O + .02, full = PX1 - PX0 + 10;
    if (t < imp + .3) { const a = (1 - inv(imp + .08, imp + .3, t)) * bs; c.fillStyle = `rgba(255,255,255,${.22 * a})`; c.beginPath(); box(c, 0, yb, full, 8, 4); c.fill(); const pr = t < b3 ? lerp(PX0, HX, inv(OP + .1, b3, t)) : HX; c.fillStyle = rgba('#ffffff', .95 * a); c.beginPath(); A.rr(c, PX0 - 5, yb - 4, pr - PX0, 8, 4); c.fill(); }
    for (let i = 0; i < NB; i++) { const x = bxi(i), g = spr(t, imp + Math.abs(x - HX) / 2600, { f: 2.8, z: .5 }) * (1 - E.in3(inv(M - .16 + i * .003, M + .06 + i * .003, t))); if (g <= .004) continue; const near = Math.exp(-(((x - hx) / 70) ** 2)) * inv(A0, A0 + .1, t), H = Math.max(8, 196 * wave(i, t) * g * (.82 + .3 * near)), on = t > A0 ? clamp((hx - x) / 10 + .5) : 0; c.fillStyle = mix(mix('#6A6A70', C.bright, on), C.mint, near * .8); c.beginPath(); box(c, x, yb, 10, H, 5); c.fill(); }
    if (t > b3 - .02) { const hy = yb - 0, rr = lerp(15, 17, 1); glow(c, hx, hy, 120, C.bright, .5 * (1 - gone)); }
  }
  c.restore();
  if (t > b3 && t < M + .55) { const z = A.bolinha(t); disc(c, z.x, z.y, z.r, z.col); }
};
// a bolinha depois do vídeo: cabeça de leitura e, em seguida, o botão da chave
A.TG = { x: SET.x + SET.w / 2 - 176, y: SET.y, w: 214, h: 128, k: 55 };
A.bolinha = t => { const q = A.caixa(t), m = E.io3(inv(M, M + .40, t)), kx = A.TG.x - (A.TG.w - A.TG.h) / 2; const yb = lerp(BAR, 0, spr(t, O + .06, { f: 3, z: .72 })), x0 = q.x + headX(Math.min(t, A1)), y0 = q.y + yb + 12 * kick(t, b3, 3.2, .3) * (1 - m); return { x: lerp(x0, kx, m), y: lerp(y0, A.TG.y, m) - 70 * Math.sin(Math.PI * m), r: lerp(16 + 5 * kick(t, b3, 3, .3), A.TG.k, spr(t, M + .08, { f: 3, z: .7 })), col: mix(C.bright, '#ffffff', inv(M + .16, M + .36, t)), m }; };

// ---------- etiquetas do áudio e legenda ----------
A.etiquetas = (c, t) => {
  if (t < O || t > M + .4) return; const q = A.caixa(t), D = (A1 - A0) / 3;
  [['voz', -2 / 3], ['música', 0], ['chuva', 2 / 3]].forEach(([s, u], i) => { const t0 = A0 + D * i + .06, p = spr(t, t0, S.pop) * (1 - E.in3(inv(M - .2 + i * .03, M - .02 + i * .03, t))); if (p <= .01) return; const x = X + u * 470, y = Y - 250, live = 1 - inv(t0 + D, t0 + D + .15, t);
    A.chip(c, s, x, y + 24 * (1 - p), { size: 44, s: p, bg: mix(C.ink, C.green, live), fg: '#fff', h: 1.75, pad: .75 }); const ap = tw(t, t0 + .06, .26, E.out3) * p; if (ap > 0) A.arrow(c, A.meas([[x, y + 50], [x, y + 96]]), 0, ap, 6, mix(C.ink, C.green, live), { size: 2.5 }); });
  const ov = E.in3(inv(M - .12, M + .06, t)), y = Y + 236; A.rise(c, 'Vídeo e áudio nativos.', X, y, 62, t, O + .66, { al: .5, col: C.text, out: M - .14 }); A.rise(c, 'Direto, sem transcrição.', X, y + 70, 46, t, O + .94, { al: .5, f: 'md', col: C.sub, out: M - .1 });
};
Object.assign(A.T, { b1, b2, b3, A0, A1 });
})();
