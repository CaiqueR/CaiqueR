// Núcleo: números, molas, cores, formas. Tudo é função pura do tempo: draw(c, t) sempre dá o mesmo quadro.
(() => {
const A = window.AST ||= {};
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const TAU = Math.PI * 2;
const hash = (n, s = 0) => {
  let h = Math.imul((n | 0) + 0x9E37, 0x85EBCA6B) ^ Math.imul((s | 0) + 0x1F35, 0xC2B2AE35);
  h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 15; h = Math.imul(h, 0x165667B1); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
// ruído suave 1D, para derivas que nunca param por completo
const wob = (t, s = 0) => { const i = Math.floor(t), f = t - i, u = f * f * f * (f * (f * 6 - 15) + 10); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };

// ---------- curvas ----------
const E = {
  lin: t => t,
  in2: t => t * t, in3: t => t * t * t, in4: t => t ** 4, in5: t => t ** 5,
  out2: t => 1 - (1 - t) ** 2, out3: t => 1 - (1 - t) ** 3, out4: t => 1 - (1 - t) ** 4, out5: t => 1 - (1 - t) ** 5,
  io2: t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2,
  io3: t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2,
  io4: t => t < .5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2,
  io5: t => t < .5 ? 16 * t ** 5 : 1 - (2 - 2 * t) ** 5 / 2,
  expo: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t),
  sine: t => .5 - Math.cos(Math.PI * t) / 2,
  back: (t, k = 1.6) => 1 + (k + 1) * (t - 1) ** 3 + k * (t - 1) ** 2,
};
const bez = (x1, y1, x2, y2) => {   // cubic-bezier do CSS
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x;
    for (let i = 0; i < 8; i++) { const e = ((ax * t + bx) * t + cx) * t - x, d = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break; t = clamp(t - e / d); }
    return ((ay * t + by) * t + cy) * t; };
};
E.apple = bez(.32, .72, 0, 1);      // folha do iOS: arranca forte, pousa macio
E.swift = bez(.6, 0, .1, 1);        // câmera: acelera e freia firme
E.dive = bez(.72, 0, .24, 1);
E.std = bez(.4, 0, .2, 1);
const tw = (t, t0, d, e = E.out4) => e(clamp((t - t0) / d));
const seg = (t, a, b, e = E.lin) => e(inv(a, b, t));
// sobe em a..b, desce em c..d
const win = (t, a, b, c, d, e = E.io2) => e(inv(a, b, t)) * (1 - e(inv(c, d, t)));

// ---------- molas ----------
const step = (t, f, z) => {
  if (t <= 0) return 0; const w = TAU * f;
  if (z < 1) { const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
  return 1 - Math.exp(-w * t) * (1 + w * t);
};
const S = {
  snap: { f: 3.3, z: .82 }, pop: { f: 3.1, z: .56 }, tight: { f: 4.6, z: .9 }, soft: { f: 2.1, z: .95 },
  glide: { f: 2.5, z: 1 }, slow: { f: 1.25, z: 1 }, wob: { f: 2.5, z: .42 }, big: { f: 1.9, z: .8 }, whip: { f: 2.9, z: .9 },
};
// trilha: [[t0, v0], [t1, v1, mola], ...]. Cada alvo novo soma uma mola, então a velocidade nunca dá salto.
const track = (keys) => t => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (t <= k[0]) break; const s = k[2] || S.snap; v += (k[1] - keys[i - 1][1]) * step(t - k[0], s.f, s.z); } return v; };
const spr = (t, t0, s = S.snap) => step(t - t0, s.f, s.z);
// tranco amortecido: 0, pico, 0
const kick = (t, t0, f = 3, z = .3) => { const x = t - t0; return x <= 0 ? 0 : Math.exp(-z * TAU * f * x) * Math.sin(TAU * f * x); };

// ---------- cor ----------
const hexc = {};
const rgb = h => { if (typeof h !== 'string') return h; return hexc[h] ||= h[0] === '#' ? (h.length === 4 ? [1, 2, 3].map(i => parseInt(h[i] + h[i], 16)) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))) : h.match(/[\d.]+/g).slice(0, 3).map(Number); };
const f2 = v => Math.round(v * 100) / 100;
const mix = (a, b, t) => { t = clamp(t); if (t === 0 && typeof a === 'string') return a; if (t === 1 && typeof b === 'string') return b; const p = rgb(a), q = rgb(b); return `rgb(${f2(lerp(p[0], q[0], t))},${f2(lerp(p[1], q[1], t))},${f2(lerp(p[2], q[2], t))})`; };
const rgba = (h, a) => { const p = rgb(h); return `rgba(${f2(p[0])},${f2(p[1])},${f2(p[2])},${Math.max(0, Math.min(1, a)).toFixed(4)})`; };
const C = {
  black: '#000000', white: '#FFFFFF', ink: '#0A0A0C', text: '#1D1D1F', sub: '#6E6E73', subD: '#98989D', line: '#D2D2D7', fog: '#F5F5F7',
  card: '#1C1C1E', card2: '#2C2C2E', card3: '#3A3A3C',
  green: '#10A37F', deep: '#0B7A5F', bright: '#1FD6A8', mint: '#8CF5D8', ice: '#EAFFF8',
};

// ---------- formas ----------
// retângulo de canto contínuo (superelipse); quando não há sobra de lado, vira círculo/pílula exatos
const rr = (c, x, y, w, h, r, sm = 1) => {
  if (w <= 0 || h <= 0) return;
  const m = Math.min(w, h) / 2; r = clamp(r, 0, m);
  if (r < .4) { c.rect(x, y, w, h); return; }
  const k = clamp((m / r - 1) / .5287) * sm, e = r * (1 + .5287 * k), q = 2 * -Math.log(1 - .2928932 / (1 + .5287 * k)) / Math.LN2;   // 2/n
  const N = clamp(Math.ceil(Math.sqrt(e) * 1.9), 7, 72), px = [], py = [];
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI / 2; px.push(e * (1 - Math.pow(Math.sin(a), q))); py.push(e * (1 - Math.pow(Math.cos(a), q))); }
  // canto sup. esq.: de (0,e) a (e,0)
  c.moveTo(x + px[N] + 0, y + e);
  const X = x + w, Y = y + h;
  // sup. esq. — parametriza de baixo (0,e) para cima (e,0)
  for (let i = N; i >= 0; i--) c.lineTo(x + px[i], y + py[i]);
  for (let i = 0; i <= N; i++) c.lineTo(X - px[i], y + py[i]);
  for (let i = N; i >= 0; i--) c.lineTo(X - px[i], Y - py[i]);
  for (let i = 0; i <= N; i++) c.lineTo(x + px[i], Y - py[i]);
  c.closePath();
};
const box = (c, cx, cy, w, h, r, sm) => rr(c, cx - w / 2, cy - h / 2, w, h, r, sm);
const circ = (c, x, y, r) => { if (r <= 0) return; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); };
const zoom = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
const shadow = (c, blur, color, oy = 0, ox = 0) => { const z = zoom(c); c.shadowBlur = blur * z; c.shadowColor = color; c.shadowOffsetX = ox * z; c.shadowOffsetY = oy * z; };
const noShadow = c => { c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; c.shadowOffsetX = c.shadowOffsetY = 0; };
const fillBox = (c, cx, cy, w, h, r, col, sm) => { c.fillStyle = col; c.beginPath(); box(c, cx, cy, w, h, r, sm); c.fill(); };
const disc = (c, x, y, r, col) => { if (r <= 0) return; c.fillStyle = col; c.beginPath(); circ(c, x, y, r); c.fill(); };
// luz radial suave (queda quadrática, sem borda visível)
const glow = (c, x, y, r, col, a = 1, k = 1) => {
  if (r <= 0 || a <= .002) return; const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 10; i++) { const u = i / 10, v = Math.pow(1 - u * u, 2.2 * k) * (1 - u * .25); g.addColorStop(u, rgba(col, a * v)); }
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
};
const at = (c, x, y, f, sx = 1, sy = sx, rot = 0) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx || 1e-6, sy || 1e-6); f(c); c.restore(); };
const clipBox = (c, cx, cy, w, h, r, f) => { c.save(); c.beginPath(); box(c, cx, cy, w, h, r); c.clip(); f(c); c.restore(); };
const alpha = (c, a, f) => { if (a <= .003) return; const o = c.globalAlpha; c.globalAlpha = o * clamp(a); f(c); c.globalAlpha = o; };

// ---------- caminhos com comprimento (setas, trajetórias) ----------
const flat = (pts, n = 28) => {   // spline Catmull-Rom centrípeta por pontos → polilinha com comprimento acumulado
  const P = []; const g = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let j = 0; j < n; j++) { const t = j / n, a = t * t, b = a * t; P.push([0, 1].map(d => .5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * a + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * b))); } }
  P.push(pts[pts.length - 1].slice()); return meas(P);
};
const cub = (a, b, c2, d, n = 60) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; P.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c2[k] + t * t * t * d[k])); } return meas(P); };
const meas = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, len: L[L.length - 1] }; };
const onPath = (q, p) => { const s = clamp(p) * q.len; let i = 1; while (i < q.L.length - 1 && q.L[i] < s) i++; const a = q.P[i - 1], b = q.P[i], d = q.L[i] - q.L[i - 1] || 1, f = (s - q.L[i - 1]) / d; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
const strokePart = (c, q, p0, p1) => { const s0 = clamp(p0) * q.len, s1 = clamp(p1) * q.len; if (s1 - s0 < .01) return false; const a = onPath(q, p0), b = onPath(q, p1); c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 0; i < q.P.length; i++) if (q.L[i] > s0 && q.L[i] < s1) c.lineTo(q.P[i][0], q.P[i][1]); c.lineTo(b[0], b[1]); c.stroke(); return true; };

Object.assign(A, { clamp, lerp, inv, TAU, hash, wob, E, bez, tw, seg, win, step, S, track, spr, kick, rgb, mix, rgba, C, rr, box, circ, zoom, shadow, noShadow, fillBox, disc, glow, at, clipBox, alpha, flat, cub, meas, onPath, strokePart });
})();
