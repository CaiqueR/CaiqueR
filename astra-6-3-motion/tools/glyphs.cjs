// Extrai o contorno vetorial dos caracteres usados no filme (Inter e JetBrains Mono, licença OFL).
// Letra em contorno não sofre hinting nem "pula" de pixel em pixel quando se move devagar.
// uso: node tools/glyphs.cjs <pasta com node_modules/opentype.js>
const path = require('path'), fs = require('fs');
const opentype = require(path.join(process.argv[2] || '.', 'node_modules/opentype.js'));
const OTF = '/usr/share/fonts/opentype/inter/', TTF = '/usr/share/fonts/truetype/jetbrains-mono/';
const BASE = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?-‑–—+/\\|()[]{}<>=_"\'“”‘’@#%&*$×↑→←↗·•✓…áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇºª';
const FONTS = {
  bd: OTF + 'InterDisplay-Bold.otf', sb: OTF + 'InterDisplay-SemiBold.otf',
  md: OTF + 'InterDisplay-Medium.otf', rg: OTF + 'InterDisplay-Regular.otf',
  ui: OTF + 'Inter-Medium.otf', us: OTF + 'Inter-SemiBold.otf',
  mono: TTF + 'JetBrainsMono-Medium.ttf',
};
const r = v => Math.round(v);
const out = {};
for (const [id, file] of Object.entries(FONTS)) {
  const f = opentype.parse(fs.readFileSync(file).buffer.slice(0));
  const U = f.unitsPerEm, K = 1000 / U, g = {}, kern = {};
  const chars = [...new Set(BASE)];
  const glyphs = {};
  for (const ch of chars) {
    const gl = f.charToGlyph(ch); if (!gl || (gl.index === 0)) continue;
    glyphs[ch] = gl;
    const p = gl.getPath(0, 0, 1000); let d = '';
    for (const c of p.commands) {
      if (c.type === 'M') d += `M${r(c.x)} ${r(c.y)}`;
      else if (c.type === 'L') d += `L${r(c.x)} ${r(c.y)}`;
      else if (c.type === 'C') d += `C${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} ${r(c.x)} ${r(c.y)}`;
      else if (c.type === 'Q') d += `Q${r(c.x1)} ${r(c.y1)} ${r(c.x)} ${r(c.y)}`;
      else d += 'Z';
    }
    g[ch] = [Math.round(gl.advanceWidth * K * 10) / 10, d];
  }
  if (id !== 'mono') for (const a in glyphs) for (const b in glyphs) {
    const k = f.getKerningValue(glyphs[a], glyphs[b]) * K; if (Math.abs(k) > .5) kern[a + b] = Math.round(k * 10) / 10;
  }
  const os2 = f.tables.os2;
  out[id] = { cap: (os2.sCapHeight || 0) * K, xh: (os2.sxHeight || 0) * K, asc: f.ascender * K, desc: f.descender * K, g, k: kern };
  console.log(id, 'glyphs', Object.keys(g).length, 'kern pairs', Object.keys(kern).length, 'cap', out[id].cap, 'xh', out[id].xh, 'missing', chars.filter(c => !g[c]).join(''));
}
const js = '// Gerado por tools/glyphs.cjs. Contornos de Inter (OFL) e JetBrains Mono (OFL), em 1000 unidades por em.\n(window.AST ||= {}).GLYPHS = ' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(__dirname, '../src/00-glyphs.js'), js);
console.log('bytes', js.length);
