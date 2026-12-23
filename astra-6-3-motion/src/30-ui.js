// Peças de interface: cursor, setas, ícones, etiquetas, estrela. Tudo desenhado para este filme.
(() => {
const A = window.AST, { clamp, lerp, inv, E, TAU, mix, rgba, C, S, spr, zoom, at, onPath, strokePart } = A;

// polígono de cantos arredondados: pts = [x, y, raio]
const poly = (c, pts, r = 1) => { const n = pts.length, p0 = pts[n - 1], a = pts[0]; c.moveTo((p0[0] + a[0]) / 2, (p0[1] + a[1]) / 2); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.arcTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2] ?? r); } c.closePath(); };

// ---------- cursor ----------
const CUR = [[0, 0, .9], [0, 24.6, 1.5], [5.7, 19.4, .8], [9.7, 28.4, 1.4], [14.2, 26.4, 1.4], [10.2, 17.5, .8], [17.9, 17, 1.5]];
const cursor = (c, x, y, { s = 2.3, press = 0, a = 1, rot = 0 } = {}) => {
  if (a <= .01) return; const o = c.globalAlpha; c.globalAlpha = o * clamp(a); c.save(); c.translate(x, y); c.rotate(rot - .02); const k = s * (1 - .13 * press); c.scale(k, k);
  c.lineJoin = 'round'; c.beginPath(); poly(c, CUR); A.shadow(c, 5 / 1, 'rgba(0,0,0,.42)', 2.2); c.lineWidth = 3.6; c.strokeStyle = '#fff'; c.stroke(); A.noShadow(c); c.fillStyle = '#fff'; c.fill(); c.lineWidth = .9; c.fillStyle = '#0b0b0c'; c.fill(); c.restore(); c.globalAlpha = o;
};
// percurso humano: pernas com arranque rápido, curva leve e pouso macio. legs: [t0, duração, x, y, curvatura]
const HAND = A.bez(.34, .02, .12, 1);
const route = (x0, y0, legs) => t => { let x = x0, y = y0; for (const [a, d, tx, ty, bend = 0] of legs) { if (t <= a) break; const p = HAND(clamp((t - a) / d)), dx = tx - x, dy = ty - y, k = Math.sin(Math.PI * p) * bend; const nx = x + dx * p - dy * k, ny = y + dy * p + dx * k; x = p >= 1 ? tx : nx; y = p >= 1 ? ty : ny; if (p < 1) break; } return [x, y]; };
const pressed = (t, ts) => { let v = 0; for (const k of [].concat(ts)) v = Math.max(v, E.out3(inv(k - .09, k, t)) * (1 - E.io2(inv(k + .05, k + .2, t)))); return v; };
const ring = (c, x, y, t, t0, col = C.green, R = 64) => { const p = (t - t0) / .5; if (p <= 0 || p >= 1) return; const e = E.out4(p); c.lineWidth = lerp(9, .5, E.out2(p)); c.strokeStyle = rgba(col, .85 * (1 - p) ** 1.2); c.beginPath(); c.arc(x, y, lerp(8, R, e), 0, TAU); c.stroke(); };

// ---------- setas ----------
const arrow = (c, q, p0, p1, w, col, { head = 1, spread = .72, size = 3.1, cap = 'round' } = {}) => {
  if (p1 - p0 <= .002) return; c.lineCap = cap; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col; strokePart(c, q, p0, p1); if (!head) return;
  const [x, y] = onPath(q, p1), b = onPath(q, Math.max(p0, p1 - Math.min(.5, w * 1.6 / q.len))), an = Math.atan2(y - b[1], x - b[0]), h = w * size * head * clamp((p1 - p0) * q.len / (w * size * 1.4));
  c.beginPath(); c.moveTo(x - Math.cos(an - spread) * h, y - Math.sin(an - spread) * h); c.lineTo(x, y); c.lineTo(x - Math.cos(an + spread) * h, y - Math.sin(an + spread) * h); c.stroke();
};

// ---------- ícones (caixa de 24, centro em 0,0) ----------
const st = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; };
const ln = (c, pts) => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
const checkQ = A.meas([[-6.4, .4], [-2, 4.9], [6.6, -4.8]]);
const I = {
  search: (c, col, w = 2.3) => { st(c, w, col); c.beginPath(); c.arc(-1.7, -1.7, 6.6, 0, TAU); c.moveTo(3.2, 3.2); c.lineTo(8.4, 8.4); c.stroke(); },
  upleft: (c, col, w = 2.2) => { st(c, w, col); c.beginPath(); ln(c, [[6, 6], [-5.4, -5.4]]); ln(c, [[-5.8, 3.2], [-5.8, -5.8], [3.2, -5.8]]); c.stroke(); },
  up: (c, col, w = 2.6) => { st(c, w, col); c.beginPath(); ln(c, [[0, 7], [0, -6.6]]); ln(c, [[-5.6, -1.2], [0, -7], [5.6, -1.2]]); c.stroke(); },
  check: (c, col, w = 2.8, p = 1) => { st(c, w, col); strokePart(c, checkQ, 0, p); },
  dash: (c, col, w = 2.8) => { st(c, w, col); c.beginPath(); ln(c, [[-5, 0], [5, 0]]); c.stroke(); },
  chat: (c, col, w = 2.1) => { st(c, w, col); c.beginPath(); c.moveTo(-4.6, 6.3); c.arc(0, -.6, 8.3, Math.PI * .69, Math.PI * 2.52); c.lineTo(-8.1, 8.6); c.closePath(); c.stroke(); for (const x of [-3.5, 0, 3.5]) { c.beginPath(); c.arc(x, -.6, 1.18, 0, TAU); c.fillStyle = col; c.fill(); } },
  term: (c, col, w = 2.3) => { st(c, w, col); c.beginPath(); ln(c, [[-7, -5], [-1.6, 0], [-7, 5]]); ln(c, [[1.2, 5.4], [7.6, 5.4]]); c.stroke(); },
  braces: (c, col, w = 2.2) => { st(c, w, col); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 3.6, -8); c.bezierCurveTo(s * 7.2, -8, s * 5.2, -1.6, s * 8.6, 0); c.bezierCurveTo(s * 5.2, 1.6, s * 7.2, 8, s * 3.6, 8); c.stroke(); } },
  lr: (c, col, w = 2.5) => { st(c, w, col); c.beginPath(); ln(c, [[-4.2, -4.6], [-8.6, 0], [-4.2, 4.6]]); ln(c, [[4.2, -4.6], [8.6, 0], [4.2, 4.6]]); c.stroke(); },
  plus: (c, col, w = 2.4) => { st(c, w, col); c.beginPath(); ln(c, [[-6, 0], [6, 0]]); ln(c, [[0, -6], [0, 6]]); c.stroke(); },
};
const icon = (c, name, x, y, size, col, w, p) => at(c, x, y, c => I[name](c, col, w, p), size / 24);

// ---------- etiqueta ----------
const chip = (c, str, x, y, { size = 34, fg = '#fff', bg = C.card2, s = 1, a = 1, al = .5, f = 'us', pad = .72, h = 1.95, ic, icCol, border, r, dot } = {}) => {
  const w = A.width(str, size, f) + size * pad * 2 + (ic || dot ? size * 1.12 : 0), hh = size * h; if (s <= .01 || a <= .01) return { w, h: hh };
  const cx = x + w * (.5 - al); A.alpha(c, a, c => at(c, cx, y, c => { c.fillStyle = bg; c.beginPath(); A.box(c, 0, 0, w, hh, r ?? hh / 2); c.fill(); if (border) { c.lineWidth = 1.6; c.strokeStyle = border; c.stroke(); }
    let tx = -w / 2 + size * pad; if (ic) { icon(c, ic, tx + size * .36, 0, size * .98, icCol || fg, 3); tx += size * 1.12; } if (dot) { A.disc(c, tx + size * .28, 0, size * .24, dot); tx += size * .86; }
    A.txt(c, str, tx, size * .355, size, { f, col: fg }); }, s)); return { w, h: hh, x: cx };
};

// ---------- estrela de 5 pontas arredondada (a marca deste filme) ----------
const starPolar = (() => { const R = 1, r = .53, V = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; V.push([Math.cos(a) * q, Math.sin(a) * q, i % 2 ? .13 : .2]); }
  // achata em polilinha com arcos nos cantos
  const P = [], n = 10; for (let i = 0; i < n; i++) { const p = V[i], a = V[(i + n - 1) % n], b = V[(i + 1) % n], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv;
    const th = Math.acos(u[0] * v[0] + u[1] * v[1]), d = p[2] / Math.tan(th / 2); const s = [p[0] + u[0] * d, p[1] + u[1] * d], e = [p[0] + v[0] * d, p[1] + v[1] * d]; for (let j = 0; j <= 12; j++) { const t = j / 12, w = 1 - t; P.push([w * w * s[0] + 2 * w * t * p[0] + t * t * e[0], w * w * s[1] + 2 * w * t * p[1] + t * t * e[1]]); } }
  const N = 240, T = []; for (let k = 0; k < N; k++) { const a = -Math.PI / 2 + k / N * TAU, dx = Math.cos(a), dy = Math.sin(a); let best = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const s = (p[0] * ey - p[1] * ex) / den, m = (p[0] * dy - p[1] * dx) / den; if (s > 0 && m >= -1e-6 && m <= 1 + 1e-6) best = Math.max(best, s); } T.push(best); } return T; })();
// k: 0 círculo de raio r0, 1 estrela de raio R
const star = (c, x, y, R, k = 1, rot = 0, r0 = R) => { const N = starPolar.length; for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i / N * TAU + rot, r = lerp(r0, starPolar[i] * R, k); const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };

// vidro escuro/claro: preenchimento, fio de borda e luz no alto, como nos materiais do sistema
const plate = (c, cx, cy, w, h, r, { fill = C.card, edge = 'rgba(255,255,255,.12)', top = .16, sh, shy = 0, shb = 0, lw = 1.5 } = {}) => {
  c.save(); c.beginPath(); A.box(c, cx, cy, w, h, r); if (sh) A.shadow(c, shb, sh, shy); c.fillStyle = fill; c.fill(); A.noShadow(c);
  if (edge) { c.lineWidth = lw; const g = c.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); g.addColorStop(0, rgba('#ffffff', top)); g.addColorStop(.35, edge); g.addColorStop(1, edge); c.strokeStyle = g; c.beginPath(); A.box(c, cx, cy, w - lw, h - lw, Math.max(0, r - lw / 2)); c.stroke(); } c.restore();
};
Object.assign(A, { poly, cursor, route, pressed, ring, arrow, I, icon, chip, star, starPolar, plate });
})();
