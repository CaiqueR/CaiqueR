// Empacota o filme para o Motion (player com linha do tempo, comentários e Export). Gera a pasta motion/.
// node tools/motion.cjs
const { serve, open, ROOT } = require('./lib.cjs'), fs = require('fs'), path = require('path');
const OUT = path.join(ROOT, 'motion'), doc = (f, d) => fs.writeFileSync(path.join(OUT, f + '.json'), JSON.stringify(d));
const CAP = [   // [id, nome, início, descrição]
  ['busca', 'A busca', 'busca', 'Um cursor verde abre uma caixa de pesquisa; alguém digita “novo gpt” e o mouse clica em “novo gpt 6.3 astra”.'],
  ['nome', 'O nome', 'titulo', 'A caixa vira uma bolinha verde que corre e faz saltar as letras de GPT-6.3 Astra; ela pousa como o ponto do 6.3. Legenda: O novo modelo principal do ChatGPT.'],
  ['ve', 'Ele vê', 've', 'O ponto vira a íris de um olho, que pisca e vira um vídeo de basquete com a bola rastreada. Texto: Agora ele vê.'],
  ['ouve', 'Ele ouve', 'ouve', 'O vídeo encolhe e vira uma onda de áudio com voz, música e chuva marcadas por setas. Texto: Agora ele ouve. Vídeo e áudio nativos. Direto, sem transcrição.'],
  ['modo', 'Modo persistente', 'modo', 'A onda vira um ajuste com chave; o mouse liga a chave, que vira um relógio de até 24 horas na mesma tarefa, no Codex e na API.'],
  ['codigo', 'Código', 'codigo', 'Os traços do relógio se desenrolam e viram linhas de código, conferidas uma a uma. Texto: Código mais forte.'],
  ['design', 'Design', 'design', 'O mouse arrasta uma divisória e o código vira o site de uma loja de plantas. Texto: Design preferido.'],
  ['cinco', 'Quatro de cinco', 'cinco', 'O site encolhe entre cinco comparações; quatro recebem um sinal verde. Texto: Preferido em quase 4 de cada 5, em teste da OpenAI com 855 prompts de sites contra o GPT-6.2 Astra.'],
  ['uso', 'Três vezes', 'uso', 'Os sinais verdes viram uma seta que cresce até três vezes a barra do GPT-6.2 Astra. Texto: 3× mais uso, nos planos Plus, Pro e Business.'],
  ['onde', 'Onde usar', 'onde', 'A seta dispara, vira um ponto e se divide em três setas até ChatGPT, Codex e API.'],
  ['fim', 'Fechamento', 'fim', 'Os três ícones giram e viram uma estrela; ela abre a pergunta “o que você vai criar?”; o envio vira a assinatura GPT-6.3 Astra. Já disponível.'],
];
(async () => {
  const { s, url } = await serve(async () => {}); const { b, p } = await open(url);
  // letras e pares de fato usados, vendo o filme inteiro
  const { used, T } = await p.evaluate(() => { const A = AST, used = {}, cv = document.createElement('canvas'); cv.width = 192; cv.height = 108; const c = cv.getContext('2d'); for (const f in A.GLYPHS) { const set = used[f] = {}; A.GLYPHS[f].g = new Proxy(A.GLYPHS[f].g, { get: (o, k) => { if (o[k]) set[k] = 1; return o[k]; } }); } for (let t = 0; t <= A.T.DUR; t += 1 / 30) { c.setTransform(.1, 0, 0, .1, 0, 0); A.draw(c, t); } return { used: Object.fromEntries(Object.entries(used).map(([f, o]) => [f, Object.keys(o)])), T: A.T }; });
  await b.close(); s.close();
  global.window = {}; eval(fs.readFileSync(path.join(ROOT, 'src/00-glyphs.js'), 'utf8')); const G = global.window.AST.GLYPHS, sub = {};
  for (const f in G) { const S = new Set([...used[f], ...'0123456789']); if (!used[f].length) continue; const k = {}; for (const q in G[f].k) if ([...q].every(ch => S.has(ch))) k[q] = G[f].k[q]; sub[f] = { cap: G[f].cap, xh: G[f].xh, asc: G[f].asc, desc: G[f].desc, g: Object.fromEntries([...S].filter(ch => G[f].g[ch]).map(ch => [ch, G[f].g[ch]])), k }; }
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
  const js = (f, text) => { if (Buffer.byteLength(text) > 195 * 1024) throw new Error(f + ' passou de 195 KiB'); doc(f, { kind: 'js', text }); console.log(f.padEnd(28), (Buffer.byteLength(text) / 1024).toFixed(1) + ' KiB'); };
  js('shared.js', 'window.W ||= {};\nW.plan = { formato: "um plano só: cada capítulo mostra um trecho de AST.draw(ctx, t)" };\n');
  let n = 1; js(`shared-${n++}-letras.js`, 'window.W ||= {};\n// Inter, Inter Display e JetBrains Mono (licença OFL), em contornos: só as letras usadas\n(window.AST ||= {}).GLYPHS = ' + JSON.stringify(sub) + ';\n');
  for (const f of fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.js') && !f.startsWith('00')).sort()) js(`shared-${n++}-${f.replace(/^\d+-/, '')}`, 'window.W ||= {};\n' + fs.readFileSync(path.join(ROOT, 'src', f), 'utf8'));
  const ends = CAP.map((q, i) => i + 1 < CAP.length ? T[CAP[i + 1][2]] : T.DUR), scenes = CAP.map(([id, name, k, desc], i) => ({ id, name, dur: +(ends[i] - T[k]).toFixed(3), desc }));
  CAP.forEach(([id, name, k], i) => js(`scene-${id}.js`, `// de ${T[k]} s a ${ends[i]} s do filme: um trecho do mesmo plano
const INI = ${T[k]}, FIM = ${ends[i]};
kit.scene('${id}', {
  init(kit) {
    const ground = kit.h('<div class="ground"></div>');
    kit.stage.append(ground);
    this.bg = FX.backdrop(kit, { into: ground, flat: 'var(--ground)', label: '${name}' });
    this.filme = this.bg.paint((c, d) => window.AST.draw(c, d.t));
  },
  render(t) { this.filme({ t: Math.max(INI, Math.min(FIM, INI + t)) }); },
});
`));
  doc('base.css', { kind: 'css', text: '#stage { --ground:#000000; --main:#10A37F; --second:#FFFFFF; --accent:#1FD6A8; color:var(--second); font-family:var(--sans, system-ui, sans-serif) }\n.ground { position:absolute; inset:0; background:var(--ground) }\n@layer film-reset { #stage * { box-sizing:border-box } }\n' });
  const cena = stage => ({ kind: 'json', text: JSON.stringify({ v: 1, stage, prompt: '2', lang: 'pt-BR', look: 'Interface em movimento: um plano só, em preto ou branco, em que uma bolinha verde vira cada coisa da tela', palettes: [['#000000', '#10A37F', '#FFFFFF', '#1FD6A8']], theirs: 1, brand: 'given', width: 1920, height: 1080, fps: 60, background: '#000000', fonts: { sans: { family: 'Inter', or: 'inter-display' } }, scenes }, null, 1) });
  doc('scenes-rough.json', cena('rough')); doc('scenes.json', cena('final')); doc('meta', { v: 1, title: 'GPT-6.3 Astra', updatedAt: new Date().toISOString() }); doc('script', { code: 'window.CUT = kit.scenes();' });
  console.log(scenes.map(q => `${q.id} ${q.dur}`).join(' · '), ' total', scenes.reduce((a, q) => a + q.dur, 0).toFixed(2));
})();
