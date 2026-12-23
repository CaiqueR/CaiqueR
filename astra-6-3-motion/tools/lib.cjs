// Servidor local + navegador para desenhar quadros do filme.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const sources = () => fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.js')).sort();
const serve = (onFrame) => new Promise(res => {
  const s = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x');
    if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)); q.on('end', async () => { try { await onFrame(u, Buffer.concat(b)); r.end('ok'); } catch (e) { r.statusCode = 500; r.end(String(e)); } }); return; }
    if (u.pathname === '/') { r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').replace('<!--SCRIPTS-->', [...sources().map(f => `<script src="/src/${f}"></script>`), '<script src="/tools/shutter.js"></script>'].join('\n'))); return; }
    const f = path.join(ROOT, u.pathname); if (f.startsWith(ROOT) && fs.existsSync(f)) { r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'application/octet-stream'); r.end(fs.readFileSync(f)); } else { r.statusCode = 404; r.end(); }
  }); s.listen(0, '127.0.0.1', () => res({ s, url: `http://127.0.0.1:${s.address().port}/` }));
});
const open = async url => { const b = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox', '--js-flags=--max-old-space-size=4096'] }); const p = await b.newPage(); p.on('pageerror', e => console.error('ERRO NA PÁGINA', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | '))); p.on('console', m => { if (m.type() !== 'log' || process.env.LOG) console.error('[página]', m.text()); }); await p.goto(url); return { b, p }; };
module.exports = { serve, open, ROOT };
