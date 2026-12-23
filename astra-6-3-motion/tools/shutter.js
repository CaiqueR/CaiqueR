// Obturador: desenha vários instantes dentro do mesmo quadro e soma em luz linear (16 bits por canal).
// A tela é dividida em blocos; cada bloco para de receber amostras quando o borrão dele já não muda.
// É o motion blur de uma câmera, não um filtro.
(() => {
const A = window.AST, SH = window.SHUTTER = {};
let cv, c, W, H, K, T, NX, NY, acc, prev, lin, val, out8, dith, cnt, act;
const s2l = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, l2s = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
SH.init = (scale = 1) => {
  K = scale; W = A.W * K; H = A.H * K; T = 40; NX = Math.ceil(W / T); NY = Math.ceil(H / T); cv = document.createElement('canvas'); cv.width = W; cv.height = H; c = cv.getContext('2d', { willReadFrequently: true, alpha: false, colorType: 'float16' });
  acc = new Float32Array(W * H * 3); prev = new Float32Array(W * H * 3); cnt = new Uint8Array(NX * NY); act = new Uint8Array(NX * NY); lin = new Float32Array(65536); val = new Float32Array(65536); const f16 = new Float16Array(1), u16 = new Uint16Array(f16.buffer);
  for (let i = 0; i < 65536; i++) { u16[0] = i; const v = f16[0], k = v > 0 && v < 10 ? Math.min(1, v) : 0; lin[i] = s2l(k); val[i] = k * 255; }
  // linear (0..1, em 65535 passos na raiz) → sRGB em fração de nível, para pontilhar com precisão
  out8 = new Float32Array(65537); for (let i = 0; i <= 65536; i++) out8[i] = l2s((i / 65536) ** 2) * 255;
  let s = 7; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; const n = 128, a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = rnd();
  // ruído quase azul: tira a média da vizinhança
  dith = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let m = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) m += a[((y + j + n) % n) * n + (x + i + n) % n]; dith[y * n + x] = a[y * n + x] - m / 9; }
  const o = [...dith.keys()].sort((p, q) => dith[p] - dith[q]); o.forEach((k, i) => dith[k] = (i + .5) / o.length - .5);
};
// desenha um instante e lê só o retângulo pedido
const shot = (t, x, y, w, h) => { c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.setTransform(K, 0, 0, K, 0, 0); A.draw(c, Math.max(0, t)); c.restore(); const d = c.getImageData(x, y, w, h, { pixelFormat: 'rgba-float16' }).data; return new Uint16Array(d.buffer, d.byteOffset, d.length); };
const tile = k => { const tx = k % NX, ty = k / NX | 0; return [tx * T, ty * T, Math.min(W, tx * T + T), Math.min(H, ty * T + T)]; };
// t: segundo; fps; ângulo do obturador; níveis: 3, 7, 15, 31, 63 amostras
SH.frame = (t, { fps = 60, angle = 200, max = 5 } = {}) => {
  const sh = angle / 360 / fps, a = shot(t, 0, 0, W, H), out = new Uint8ClampedArray(W * H * 4); let draws = 1;
  const plain = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) { const dy = (y & 127) << 7; let i = (y * W + x0) * 4; for (let x = x0; x < x1; x++, i += 4) { const d = dith[dy | (x & 127)]; out[i] = val[a[i]] + d; out[i + 1] = val[a[i + 1]] + d; out[i + 2] = val[a[i + 2]] + d; out[i + 3] = 255; } } };
  if (max === 0) { plain(0, 0, W, H); return { n: 1, data: out, W, H }; }
  const b = shot(t - sh / 4, 0, 0, W, H), e = shot(t + sh / 4, 0, 0, W, H); draws = 3;
  // blocos em que algo mudou entre os três instantes, com um bloco de folga em volta
  const a32 = new Uint32Array(a.buffer, a.byteOffset, a.length / 2), b32 = new Uint32Array(b.buffer, b.byteOffset, b.length / 2), e32 = new Uint32Array(e.buffer, e.byteOffset, e.length / 2), mv = new Uint8Array(NX * NY);
  for (let k = 0; k < NX * NY; k++) { const [x0, y0, x1, y1] = tile(k); scan: for (let y = y0; y < y1; y++) for (let i = (y * W + x0) * 2, z = (y * W + x1) * 2; i < z; i++) if (a32[i] !== b32[i] || a32[i] !== e32[i]) { mv[k] = 1; break scan; } }
  act.fill(0); cnt.fill(1); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (mv[y * NX + x]) for (let j = Math.max(0, y - 1); j <= Math.min(NY - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(NX - 1, x + 1); i++) act[j * NX + i] = 1;
  // compara a média nova com a anterior. Um bloco só sai da lista quando ele e os vizinhos convergiram:
  // as amostras seguintes ficam mais perto das pontas do obturador e podem invadir o bloco ao lado.
  const pend = new Uint8Array(NX * NY), retire = () => { for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const k = y * NX + x; if (!act[k]) continue; let keep = 0; for (let j = Math.max(0, y - 1); j <= Math.min(NY - 1, y + 1) && !keep; j++) for (let i = Math.max(0, x - 1); i <= Math.min(NX - 1, x + 1); i++) if (pend[j * NX + i]) { keep = 1; break; } if (!keep) act[k] = 0; } };
  const check = (k, n) => { const [x0, y0, x1, y1] = tile(k), f = 1 / n; let bad = 0; cnt[k] = n; for (let y = y0; y < y1; y++) for (let i = (y * W + x0) * 3, z = (y * W + x1) * 3; i < z; i++) { const v = out8[Math.sqrt(acc[i] * f) * 65536 | 0], d = v - prev[i]; if (d > 6 || d < -6) bad++; prev[i] = v; } pend[k] = bad > 6 ? 1 : 0; };
  for (let k = 0; k < NX * NY; k++) { if (!act[k]) { plain(...tile(k)); cnt[k] = 0; continue; } const [x0, y0, x1, y1] = tile(k); for (let y = y0; y < y1; y++) for (let i = (y * W + x0) * 4, o = (y * W + x0) * 3, z = (y * W + x1) * 4; i < z; i += 4, o += 3) { prev[o] = val[a[i]]; prev[o + 1] = val[a[i + 1]]; prev[o + 2] = val[a[i + 2]]; acc[o] = lin[a[i]] + lin[b[i]] + lin[e[i]]; acc[o + 1] = lin[a[i + 1]] + lin[b[i + 1]] + lin[e[i + 1]]; acc[o + 2] = lin[a[i + 2]] + lin[b[i + 2]] + lin[e[i + 2]]; } check(k, 3); }
  retire();
  for (let L = 2; L <= max; L++) {
    let bx0 = 1e9, by0 = 1e9, bx1 = 0, by1 = 0; const list = []; for (let k = 0; k < NX * NY; k++) if (act[k]) { const q = tile(k); list.push([k, ...q]); if (q[0] < bx0) bx0 = q[0]; if (q[1] < by0) by0 = q[1]; if (q[2] > bx1) bx1 = q[2]; if (q[3] > by1) by1 = q[3]; }
    if (!list.length) break; const q = 2 ** (L + 1), w = bx1 - bx0, h = by1 - by0;
    for (let j = 1; j < q; j += 2) { const d = shot(t + (j / q - .5) * sh, bx0, by0, w, h); draws++; for (const [, x0, y0, x1, y1] of list) for (let y = y0; y < y1; y++) { let i = ((y - by0) * w + x0 - bx0) * 4, o = (y * W + x0) * 3; for (let x = x0; x < x1; x++, i += 4, o += 3) { acc[o] += lin[d[i]]; acc[o + 1] += lin[d[i + 1]]; acc[o + 2] += lin[d[i + 2]]; } } }
    for (const [k] of list) check(k, q - 1); retire();
  }
  for (let k = 0; k < NX * NY; k++) { if (!cnt[k]) continue; const [x0, y0, x1, y1] = tile(k), f = 1 / cnt[k]; for (let y = y0; y < y1; y++) { const dy = (y & 127) << 7; let i = (y * W + x0) * 4, o = (y * W + x0) * 3; for (let x = x0; x < x1; x++, i += 4, o += 3) { const d = dith[dy | (x & 127)]; out[i] = out8[Math.sqrt(acc[o] * f) * 65536 | 0] + d; out[i + 1] = out8[Math.sqrt(acc[o + 1] * f) * 65536 | 0] + d; out[i + 2] = out8[Math.sqrt(acc[o + 2] * f) * 65536 | 0] + d; out[i + 3] = 255; } } }
  return { n: draws, data: out, W, H };
};
})();
