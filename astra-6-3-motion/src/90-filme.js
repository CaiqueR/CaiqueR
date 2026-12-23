// Montagem: um plano só, sem cortes. A ordem de desenho vai do fundo para a frente.
(() => {
const A = window.AST;
// do ato 5 ao 8 o fundo já é branco
A.papel = (c, t) => { if (t >= A.T.uso + .7 && t < A.T.fim + 1.3) { c.fillStyle = '#fff'; c.fillRect(-10, -10, 1940, 1100); } };
const { E, inv, lerp } = A, T = A.T, HOLD = [[T.ve + .5, T.ouve, .022], [T.ouve + .1, T.modo, .024], [T.modo + .1, T.relogio, .018], [T.relogio + .4, T.codigo, .034], [T.codigo + .5, T.design - .1, .020], [T.design + 1.3, T.cinco, .020], [T.cinco + .3, T.uso, .022], [T.uso + .5, T.onde, .018], [T.onde + .8, T.fim, .018], [T.fim + 3.7, T.DUR, .026]];
A.empurra = t => { let z = 1; for (const [a, b, k] of HOLD) { if (t <= a || t >= b + .34) continue; z += k * E.io2(inv(a, a + .5, t)) * inv(a, b, t) * (1 - E.io3(inv(b - .04, b + .32, t))); } return z; };
A.draw = (c, t) => {
  t = Math.max(0, Math.min(A.T.DUR, t));
  c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, A.W, A.H);
  const z = A.empurra(t); if (z !== 1) { c.translate(960, 540); c.scale(z, z); c.translate(-960, -540); }
  for (const f of ['nome', 'busca', 'claro', 'agora', 'olho', 'etiquetas', 'video', 'ajuste', 'escuro', 'ceu', 'janela', 'relogio', 'tokens', 'manchete5', 'site', 'divisor', 'papel', 'uso', 'onde', 'noite', 'fim']) if (A[f]) A[f](c, t);
  c.restore();
};
})();
