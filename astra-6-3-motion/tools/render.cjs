// Renderiza o filme inteiro (ou um trecho) sem trilha de áudio.
// node tools/render.cjs saida/astra.mp4 [--de 0] [--ate 47.2] [--escala 1] [--crf 11] [--navegadores 4] [--mestre]
// --mestre grava sem perda (RGB) para montar trechos; sem ele sai o MP4 final.
const { serve, open } = require('./lib.cjs'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const av = process.argv.slice(2), out = path.resolve(av.shift()), opt = { de: 0, ate: null, escala: 1, crf: 11, navegadores: Math.min(4, os.cpus().length), mestre: false, niveis: 5 };
while (av.length) { const k = av.shift().replace(/^--/, ''); if (k === 'mestre') opt.mestre = true; else if (k in opt) opt[k] = +av.shift(); else throw new Error('opção desconhecida: ' + k); }
(async () => {
  const FPS = 60, t00 = Date.now(), pend = new Map(), wait = []; let next = 0, first = 0, last = 0, wrote = 0, samples = 0, ff, dead = null;
  const flush = async () => { while (pend.has(first + wrote)) { const b = pend.get(first + wrote); pend.delete(first + wrote); wrote++; if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (wrote % 120 === 0 || first + wrote === last) { const s = (Date.now() - t00) / 1000, n = last - first; console.log(`${wrote}/${n} quadros  ${(wrote / s).toFixed(2)} por segundo  faltam ${Math.round((n - wrote) / (wrote / s))} s  amostras ${(samples / wrote).toFixed(1)}`); } } while (wait.length && pend.size < 40) wait.shift()(); };
  let chain = Promise.resolve();
  const { s, url } = await serve(async (u, b) => { if (dead) throw dead; const n = +u.searchParams.get('n'); samples += +u.searchParams.get('s'); pend.set(n, b); chain = chain.then(flush); if (pend.size >= 40 && n !== first + wrote) await new Promise(r => wait.push(r)); });
  const W = 1920 * opt.escala, H = 1080 * opt.escala, tmp = out.replace(/(\.\w+)$/, '.parcial$1'); fs.mkdirSync(path.dirname(out), { recursive: true });
  const br = await Promise.all(Array.from({ length: opt.navegadores }, () => open(url))); const dur = await br[0].p.evaluate(() => AST.T.DUR);
  first = next = Math.round(opt.de * FPS); last = Math.round((opt.ate ?? dur) * FPS);
  // passa por 12 bits com difusão de erro e zonas mortas curtas: sem isso os degradês escuros viram faixas
  const enc = opt.mestre ? ['-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast'] :
    ['-vf', 'format=gbrp12le,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+lanczos:sws_dither=ed,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(opt.crf), '-profile:v', 'high', '-x264-params', 'aq-mode=3:aq-strength=1.6:deblock=-2,-2:no-dct-decimate=1:deadzone-inter=4:deadzone-intra=4', '-g', '60', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart'];
  ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-an', ...enc, tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg saiu com ' + c)) : r())); ff.stdin.on('error', e => { dead = e; });
  await Promise.all(br.map(async ({ p }) => { await p.exposeFunction('proximo', () => next < last ? next++ : -1); await p.evaluate(async ({ K, L }) => { SHUTTER.init(K); for (;;) { const n = await proximo(); if (n < 0) return; const r = SHUTTER.frame(n / 60, { max: L }); const q = await fetch(`/f?n=${n}&s=${r.n}`, { method: 'POST', body: r.data.buffer }); if (!q.ok) throw new Error('gravação falhou no quadro ' + n + ': ' + await q.text()); } }, { K: opt.escala, L: opt.niveis }); }));
  await chain; await flush(); ff.stdin.end(); await done; fs.renameSync(tmp, out); for (const { b } of br) await b.close(); s.close();
  console.log(`${out}  ${(fs.statSync(out).size / 1e6).toFixed(1)} MB  em ${Math.round((Date.now() - t00) / 1000)} s`);
})().catch(e => { console.error('ERRO', e); process.exit(1); });
