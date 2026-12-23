// Texto: letras em contorno, com as duas animações pedidas — "salto luminoso" e "pixelização".
(() => {
const A = window.AST, { clamp, lerp, inv, hash, E, step, mix, rgba, C, zoom, at } = A, G = A.GLYPHS;
const gp = {}, glyph = (f, ch) => gp[f + ch] ||= new Path2D(G[f].g[ch] ? G[f].g[ch][1] : '');
const lays = new Map();
// espaçamento padrão por fonte: título aperta, interface fica solta
const TRK = { bd: -.026, sb: -.024, md: -.018, rg: -.014, ui: -.008, us: -.01, mono: 0 };
const lay = (str, f = 'sb', trk = TRK[f]) => {
  const key = f + '|' + trk + '|' + str; let l = lays.get(key); if (l) return l;
  const F = G[f], L = []; let x = 0, prev = '';
  [...str].forEach((ch, i) => { const g = F.g[ch] || F.g['?']; x += (F.k[prev + ch] || 0) / 1000; L.push({ ch, x, w: g[0] / 1000, i }); x += g[0] / 1000 + trk; prev = ch; });
  const vis = L.filter(l => l.ch !== ' '); vis.forEach((l, i) => l.n = i);
  l = { L, vis, w: L.length ? x - trk : 0, n: vis.length, str, f, trk }; lays.set(key, l); return l;
};
const width = (str, size, f, trk) => lay(str, f, trk).w * size;
const whole = new Map();
const line = (str, f, trk) => { const l = lay(str, f, trk), k = f + '|' + l.trk + '|' + str; let p = whole.get(k); if (!p) { p = new Path2D(); for (const q of l.L) if (q.ch !== ' ') p.addPath(glyph(f, q.ch), new DOMMatrix([1, 0, 0, 1, q.x * 1000, 0])); whole.set(k, p); } return p; };
// texto parado. al: 0 esquerda, .5 centro, 1 direita. y é a linha de base.
const txt = (c, str, x, y, size, { f = 'sb', trk, col = '#fff', al = 0, a = 1 } = {}) => {
  const l = lay(str, f, trk), x0 = x - l.w * size * al; if (a <= .003) return { x: x0, w: l.w * size };
  const o = c.globalAlpha; c.globalAlpha = o * clamp(a); c.save(); c.translate(x0, y); c.scale(size / 1000, size / 1000); c.fillStyle = col; c.fill(line(str, f, trk)); c.restore(); c.globalAlpha = o; return { x: x0, w: l.w * size };
};
// texto letra a letra: fn(letra, i) → {dx, dy, sx, sy, r, a, col} em pixels
const letters = (c, str, x, y, size, o, fn) => {
  const f = o.f || 'sb', l = lay(str, f, o.trk), x0 = x - l.w * size * (o.al || 0), s = size / 1000;
  for (const q of l.vis) { const m = fn(q, q.n, x0 + q.x * size, l) || {}; const a = m.a ?? 1; if (a <= .003) continue;
    const g = c.globalAlpha; c.globalAlpha = g * clamp(a); c.save(); const cx = x0 + (q.x + q.w / 2) * size, cy = y - (m.py ?? 0) * size;
    c.translate(cx + (m.dx || 0), cy + (m.dy || 0)); if (m.r) c.rotate(m.r); c.scale((m.sx ?? 1) * s || 1e-6, (m.sy ?? 1) * s || 1e-6); c.translate(-q.w * 500, (m.py ?? 0) * 1000);
    if (m.glow) { const z = zoom(c); c.shadowBlur = m.glow * z / s; c.shadowColor = m.glowCol; c.fillStyle = m.col || o.col || '#fff'; c.fill(glyph(f, q.ch)); if (m.glow2) { c.shadowBlur = m.glow2 * z / s; c.fill(glyph(f, q.ch)); } c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; }
    c.fillStyle = m.col || o.col || '#fff'; c.fill(glyph(f, q.ch)); c.restore(); c.globalAlpha = g; }
  return { x: x0, w: l.w * size };
};

// ---------- SALTO LUMINOSO ----------
// Cada letra salta de baixo, passa do ponto, assenta; nasce quase branca de tão quente e esfria até a cor do texto.
// when: segundo em que a letra n salta — número (atraso por letra) ou função(n, x)
const leap = (c, str, x, y, size, t, t0, o = {}) => {
  const gap = o.gap ?? .035, when = typeof o.when === 'function' ? o.when : n => t0 + n * gap, dark = o.dark ?? true, col = o.col || (dark ? '#fff' : C.text);
  const hot = dark ? C.ice : C.bright, warm = dark ? C.mint : C.green, out = o.out ?? 1e9, f = o.f || 'sb';
  if (t < t0 - .5) return;
  const l = lay(str, f, o.trk), x0 = x - l.w * size * (o.al || 0);
  // feixe de luz que cada letra puxa do chão
  for (const q of l.vis) { if (q.ch === o.skip) continue; const u = t - when(q.n, x0 + q.x * size); if (u <= 0 || u > .75) continue; const k = Math.exp(-u / .2) * inv(0, .05, u); if (k < .01) continue;
    const bx = x0 + (q.x + q.w * .5) * size, bw = q.w * size * .62, h = size * (1.15 + .5 * E.out3(inv(0, .3, u))), g = c.createLinearGradient(0, y + size * .1, 0, y + size * .1 - h);
    g.addColorStop(0, rgba(C.green, 0)); g.addColorStop(.16, rgba(dark ? C.bright : C.green, .5 * k)); g.addColorStop(.5, rgba(dark ? C.green : C.bright, .22 * k)); g.addColorStop(1, rgba(C.green, 0));
    c.fillStyle = g; c.fillRect(bx - bw / 2, y + size * .1 - h, bw, h); }
  letters(c, str, x, y, size, { ...o, col }, (q, n, lx) => {
    const u = t - when(n, lx); if (u <= 0) return { a: 0 };
    const sp = step(u, o.sf ?? 2.55, o.sz ?? .46), v = (step(u + .012, o.sf ?? 2.55, o.sz ?? .46) - sp) / .012, dy = size * (o.from ?? .95) * (1 - sp);
    const st = clamp(v * .022, -.12, .3), h = Math.exp(-u / (o.cool ?? .24)), g = h * inv(0, .04, u);
    let cl = h > .55 ? mix(warm, hot, (h - .55) / .45) : mix(col, warm, h / .55); if (o.tint && o.tint[q.i]) cl = h > .55 ? cl : mix(o.tint[q.i], warm, h / .55);
    const m = { dy, sx: 1 - st * .5, sy: 1 + st, a: inv(0, .05, u), col: cl };
    if (g > .02) { m.glow = size * .2 * (.4 + g); m.glowCol = rgba(dark ? C.bright : C.green, g * (dark ? .95 : .6)); if (dark) m.glow2 = size * .5 * (.3 + g); }
    if (o.mod) o.mod(m, q, n, lx, u);
    if (u > 0 && t > out) { const e = clamp((t - out - n * .018) / .2); m.a *= 1 - E.in2(e); m.dy -= size * .35 * E.in3(e); }
    return m;
  });
  return { x: x0, w: l.w * size };
};

// ---------- PIXELIZAÇÃO ----------
// A frase inteira é medida numa grade; cada letra vai de blocos grandes a blocos finos até virar contorno.
const LV = [.2, .145, .105, .075, .052, .034], grids = new Map(); let pc;
const grid = (str, f, trk, cell) => {
  const l = lay(str, f, trk), key = f + '|' + l.trk + '|' + str + '|' + cell; let g = grids.get(key); if (g) return g;
  const padX = .06, top = 1.0, H = 1.34, cols = Math.ceil((l.w + padX * 2) / cell) + 1, rows = Math.ceil(H / cell);
  if (!pc) { pc = document.createElement('canvas'); pc.width = 1600; pc.height = 64; pc.c = pc.getContext('2d', { willReadFrequently: true }); }
  if (pc.width < cols) pc.width = cols; if (pc.height < rows) pc.height = rows;
  const c = pc.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pc.width, pc.height); const k = 1 / cell / 1000; c.setTransform(k, 0, 0, k, padX / cell, top / cell); c.fillStyle = '#000'; c.fill(line(str, f, trk));
  const d = c.getImageData(0, 0, cols, rows).data, on = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const a = d[(r * cols + q) * 4 + 3] / 255; if (a > .1) on.push([q * cell - padX, r * cell - top, a, r * 977 + q]); }
  // cada célula pertence à letra cujo meio está mais perto
  const mid = l.vis.map(v => v.x + v.w / 2); for (const e of on) { const cx = e[0] + cell / 2; let b = 0, bd = 9; mid.forEach((m, i) => { const D = Math.abs(m - cx) - l.vis[i].w / 2; if (D < bd) { bd = D; b = i; } }); e.push(b); }
  g = { on, cell }; grids.set(key, g); return g;
};
// dir 1: entra; dir -1: sai. Devolve a caixa da frase.
const pixel = (c, str, x, y, size, t, t0, o = {}) => {
  const f = o.f || 'sb', dark = o.dark ?? true, col = o.col || (dark ? '#fff' : C.text), dur = o.dur ?? .42, gap = o.gap ?? .02, dir = o.dir ?? 1, l = lay(str, f, o.trk), x0 = x - l.w * size * (o.al || 0);
  const order = o.order || (n => n), hotA = dark ? C.mint : C.bright, hotB = C.green;
  if (dir > 0 && t <= t0) return { x: x0, w: l.w * size };
  const st = l.vis.map((q, n) => { const p = clamp((t - t0 - order(n, l.n) * gap) / dur); return dir > 0 ? p : 1 - p; });
  if (st.every(p => p <= 0)) return { x: x0, w: l.w * size };
  const lv = st.map(p => p <= 0 ? -1 : p >= 1 ? 99 : Math.min(LV.length - 1, Math.floor(p * LV.length)));
  if (lv.every(v => v === 99) && !o.tint) { txt(c, str, x0, y, size, { f, trk: o.trk, col, a: o.a ?? 1 }); return { x: x0, w: l.w * size }; }
  const o0 = c.globalAlpha; c.globalAlpha = o0 * (o.a ?? 1);
  for (let L = 0; L < LV.length; L++) { if (!lv.includes(L)) continue; const g = grid(str, f, o.trk, LV[L]), w = LV[L] * size, by = new Map();
    for (const e of g.on) { const n = e[4]; if (lv[n] !== L) continue; const p = st[n] * LV.length - L, h = hash(e[3], L * 31 + 7), thr = lerp(.62, .3, L / 5);
      if (e[2] < thr - .18 * p) continue; if (L === 0 && h > p * 1.12) continue;
      const base = o.tint && o.tint[l.vis[n].i] || col, hh = hash(e[3], 91), k = hh < lerp(.85, .0, inv(0, 4.2, L + p)) ? (hh < .28 ? hotA : hotB) : base;
      let q = by.get(k); if (!q) by.set(k, q = new Path2D()); q.rect(x0 + e[0] * size, y + e[1] * size, w, w); }
    for (const [k, p] of by) { c.fillStyle = k; c.fill(p); } }
  const s = size / 1000; l.vis.forEach((q, n) => { if (lv[n] !== 99) return; c.save(); c.translate(x0 + q.x * size, y); c.scale(s, s); c.fillStyle = o.tint && o.tint[q.i] || col; c.fill(glyph(f, q.ch)); c.restore(); });
  c.globalAlpha = o0; return { x: x0, w: l.w * size };
};
// cores por trecho: tint('texto', 'trecho', cor)
const tint = (str, part, col) => { const i = str.indexOf(part), r = {}; for (let k = 0; k < part.length; k++) r[i + k] = col; return r; };

// texto que surge subindo com desfoque de escala (legendas menores, sem roubar a cena)
const rise = (c, str, x, y, size, t, t0, o = {}) => { const gap = o.gap ?? .012, out = o.out ?? 1e9; if (t < t0) return; letters(c, str, x, y, size, o, (q, n) => { const p = E.out4(clamp((t - t0 - n * gap) / (o.dur ?? .45))), e = E.in2(clamp((t - out - n * gap * .5) / .18)); return { a: p * (1 - e), dy: size * .55 * (1 - p) - size * .3 * e, col: o.tint && o.tint[q.i] }; }); };

// número que troca de dígito como no sistema: sai para cima, entra de baixo, curto e com esmaecimento
const roll = (c, v, x, y, size, o = {}) => {
  const f = o.f || 'sb', digits = o.digits || 2, F = G[f], adv = d => F.g[d][0] / 1000 * size, dw = Math.max(...[...'0123456789'].map(adv)) * (o.tight ?? .97), col = o.col || '#fff', w = dw * digits, x0 = x - w * (o.al ?? .5);
  for (let i = 0; i < digits; i++) { const p = 10 ** (digits - 1 - i), raw = v / p, base = Math.floor(raw + 1e-6); let fr = 0;
    if (p === 1) fr = raw - base; else { const low = (v / (p / 10)) % 10; fr = low > 9 ? low - 9 : 0; }
    fr = E.io4(clamp(fr)); const cx = x0 + dw * (i + .5);
    for (const [k, off] of [[base, -fr], [base + 1, 1 - fr]]) { const vis = 1 - Math.abs(off); if (vis <= .02) continue; if (o.trim && i < digits - 1 && k <= 0) continue; const d = String(((k % 10) + 10) % 10), nud = (dw - adv(d)) / 2 * (i < digits - 1 ? .85 : -.85) * (o.snug ?? 1);
      c.save(); const oa = c.globalAlpha; c.globalAlpha = oa * vis ** 2 * (o.a ?? 1); c.translate(cx + nud, y + off * size * .30 - size * .36); const sc = lerp(.8, 1, vis); c.scale(size / 1000 * sc, size / 1000 * sc); c.translate(-F.g[d][0] / 2, 360); c.fillStyle = col; c.fill(glyph(f, d)); c.restore(); c.globalAlpha = oa; } }
  return { x: x0, w, dw };
};
Object.assign(A, { glyph, lay, width, txt, letters, leap, pixel, tint, rise, roll, TRK });
})();
