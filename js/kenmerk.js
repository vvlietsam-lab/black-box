// Het kenmerk van elke zaal doet mee in de show: lichtlijnen op de echte bouwdelen (kolommen, spanten, kraanbanen, trechters, loges) en de schermring in de stadions.
// De plekken komen uit het zaalmodel. Dat er licht op zit is een eigen ontwerp, behalve bij de kolommen van Elementenstraat. Laadt na alle zalen en voor show en engine-uitbreidingen.
{
const Z = AL.ZALEN, S2 = [-1, 1], TAU = Math.PI * 2, reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const lijn = (a, b, k, s = 1, big = 1.5) => ({ a, b, k: ((k % 7) + 7) % 7, s, big });
const deel = (a, b, n, s, big, k0 = 0) => reeks(n, i => { const f = t => a.map((v, j) => v + (b[j] - v) * t); return [lijn(f((i + .03) / n), f((i + .97) / n), i + k0, s, big)]; });
const staand = (P, y0, y1, big, dx = 0) => P.map((p, i) => lijn([p[0] - Math.sign(p[0]) * dx, y0, p[1]], [p[0] - Math.sign(p[0]) * dx, y1, p[1]], i >> 1, Math.sign(p[0]) || 1, big));
const boog = (P, z, k, s, big) => P.slice(1).map((p, i) => lijn([...P[i], z], [...p, z], k, s, big));
const K = {
  afas: () => ['de loges', S2.flatMap(s => [...deel([s * 17.62, 4.28, -7], [s * 17.62, 4.28, 19], 7, s, 1.3), ...deel([s * 21, 6.34, -6.4], [s * 21, 6.34, 18.4], 7, -s, 1.3)])],
  paleis12: () => ['de gouden dakspanten', S2.flatMap(s => [...deel([s * 33.3, 10.9, -42.5], [s * 33.3, 10.9, 42.5], 7, s, 2.6), ...deel([s * 4.4, 19.4, -42.5], [s * 4.4, 19.4, 42.5], 7, -s, 2.6)])],
  gelre: () => ['de liggers langs het dak', S2.flatMap(s => [...deel([s * 43.7, 17.1, -53], [s * 43.7, 17.1, 53], 7, s, 3), ...deel([s * 10.5, 22.7, -60], [s * 10.5, 22.7, 60], 7, -s, 3)])],
  brabant: () => ['de dwarsspanten', reeks(6, i => { const z = -31.7 + i * 16.34; return [...S2.flatMap(s => [lijn([s * .5, 11.9, z], [s * 20, 11.9, z], i, s, 2.4), lijn([s * 20.4, 11.9, z], [s * 40, 11.9, z], i, -s, 2.4), lijn([s * 40.1, .4, z], [s * 40.1, 11.6, z], i, s, 2.4)])]; })],
  ahoy: () => ['de zware dakspanten', reeks(11, i => { const z = -39.4 + i * 8.93; return S2.map(s => lijn([s * .4, 22.3, z], [s * 18.6, 22.3, z], i, i % 2 ? s : -s, 2.6)); })],
  werkspoor: () => ['de kraanbanen en de kolommen', [...S2.flatMap(s => deel([s * 11.6, 9.2, -39], [s * 11.6, 9.2, 64], 7, s, 2.2)), ...staand(Z.werkspoor.kol, .5, 9, 2, .9)]],
  sugar: () => ['het betonnen raster', [...staand(Z.sugar.kol, .4, 5.3, .8, .28), ...Z.sugar.kol.filter(k => k[0] > 0).map((k, i) => lijn([-6.3, 5.4, k[1]], [6.3, 5.4, k[1]], i, i % 2 ? 1 : -1, .8))]],
  hemkade: () => ['de portaalspanten', reeks(9, i => { const z = -22 + i * 5.5; return S2.flatMap(s => [lijn([s * 9.95, .4, z], [s * 9.95, 3.7, z], i, s, .9), lijn([s * 8.9, 4.65, z], [s * .3, 6.85, z], i, s, .9)]); })],
  complex: () => ['de kolommen', staand(Z.complex.kol, .3, 5.3, 1.7, .32)],
  taets: () => ['de kolommen en de lage spanten', [...staand(Z.taets.kol, .4, 5.7, 2, .3), ...reeks(6, i => { const z = -31 + (i + 1) * 73 / 7; return S2.map(s => lijn([s * .5, 5.82, z], [s * 9.6, 5.82, z], i, -s, 1.8)); })]],
  arena: () => ['het stalen kader boven het veld', S2.flatMap(s => [...reeks(14, i => { const f = t => [s * 35.5, 21.5 + 3 * (1 - t * t), 1 + t * 53.5]; return [lijn(f(i / 7 - 1), f((i + .94) / 7 - 1), i, s, 3.4)]; }), ...reeks(7, i => { const f = t => [t * 35.5, 21.5 + 3 * (1 - t * t), 1 + s * 53.5]; return [lijn(f(i / 3.5 - 1), f((i + .94) / 3.5 - 1), i, -s, 3.4)]; })])],
  klok: () => ['de kraanbanen en de kolommen', [...S2.flatMap(s => deel([s * 6.05, 5.95, -20], [s * 6.05, 5.95, 30], 7, s, 1.8)), ...staand(Z.klok.kol.slice(0, 14), .3, 5.7, 1.7, .2)]],
  maassilo: () => ['de graantrechters', reeks(5, i => S2.flatMap(s => { const x = s * 4.4, z = -22.9 + (i + .5) * 4.4, y = 3.98, r = .6, P = [[-r, -r], [r, -r], [r, r], [-r, r]]; return P.flatMap((p, j) => { const q = P[(j + 1) % 4], w = 2.05 / r; return [lijn([x + p[0], y, z + p[1]], [x + q[0], y, z + q[1]], i, s, 1.4), ...(j % 2 ? [] : [lijn([x + p[0], y, z + p[1]], [x + p[0] * w, 5.08, z + p[1] * w], i, -s, 1.2)])]; }); }))],
  basis: () => ['de balken onder het plafond', [-9.85, -6.45, -3.05, .35, 3.75].map((z, i) => lijn([-1.5, 3.03, z], [1.6, 3.03, z], i, i % 2 ? 1 : -1, .7))],
  melk: () => ['de betonnen kolommen', reeks(12, i => S2.map(s => lijn([s * 7.72, .4, -32.75 + i * 5.95], [s * 7.72, 5.9, -32.75 + i * 5.95], i, s, 1.1)))],
  verk2: () => { const P = [[19.1, .4], [19.1, 4.4], [16.8, 7.95], [12.4, 11], [6.7, 13], [0, 13.85], [-6.7, 13], [-12.4, 11], [-16.8, 7.95], [-19.1, 4.4], [-19.1, .4]]; return ['de tentbogen', reeks(8, i => boog(P, -34.9 + i * 9.97, i, i % 2 ? 1 : -1, 1.9))]; },
  thuisloods: () => { const P = reeks(9, i => { const a = .12 + (Math.PI - .24) * i / 8; return [[Math.cos(a) * 5.05, Math.sin(a) * 5.35 + .12]]; }); return ['de bogen van de loods', reeks(6, i => boog(P, -12.5 + i * 5, i, i % 2 ? 1 : -1, 1.1))]; },
  thuissecret: () => ['de masten en de tentbanen', [...S2.flatMap(s => deel([s * 4.5, .5, .3], [s * 4.5, 8.6, .3], 4, s, .8)), ...reeks(12, i => { const a = (i + .5) / 12 * TAU, s = Math.cos(a) > 0 ? 1 : -1; return deel([s * 4.5 + Math.cos(a) * .8, 8.2, Math.sin(a) * .8], [Math.cos(a) * 12.4, 3.5, Math.sin(a) * 12.4], 2, i % 2 ? 1 : -1, .7, i); })]],
  thuisbuiten: () => { const Q = AL.TEMPEL, y = typeof Q.ring === 'number' ? Q.ring : 4.2, h = Q.h || 7; return ['de houten tempel', Q.P.flatMap((p, i) => { const s = i % 2 ? 1 : -1, n = Q.P[(i + 1) % Q.P.length], r = (a, f) => Q.c.map((v, j) => a[j] + (v - a[j]) * f), a = r(p, .03), b = r(n, .03), m = r(p, .88); return [lijn([a[0], .3, a[1]], [a[0], y - .3, a[1]], i, s, 1.1), lijn([a[0], y - .25, a[1]], [b[0], y - .25, b[1]], i, -s, 1), lijn([a[0], y - .15, a[1]], [m[0], y + (h - y) * .82, m[1]], i, s, 1)]; })]; },
  verk1: () => ['de bomen om het veld', Z.verk1.kol.flatMap((k, i) => [0, 1, 2].map(j => { const a = j / 3 * TAU, r = .75; return lijn([k[0] + Math.cos(a) * r, 2.4, k[1] + Math.sin(a) * r], [k[0] + Math.cos(a) * r, 7.5, k[1] + Math.sin(a) * r], i, i % 2 ? 1 : -1, 1.6); }))],
  gashouder: () => { const p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; return ['de veertig dakspanten', reeks(20, i => { const a = i / 20 * TAU; return [lijn(p(a, 10, 13.5), p(a, 17.5, 13.35), i, 1, 1.7), lijn(p(a, 17.9, 13.34), p(a, 25.6, 13.1), i, -1, 1.7)]; })]; },
  steelyard: () => { const P = [[23.75, .4], [23.75, 3.2], [22.2, 6.8], [19.7, 10], [16.2, 12.8], [12.1, 15.3], [7.4, 17.15], [2.4, 18.2]], Q = [...P, ...P.slice().reverse().map(([x, y]) => [-x, y])]; return ['de stalen bogen', reeks(8, i => boog(Q, -33.8 + i * 11.25 + .1, i, i % 2 ? 1 : -1, 1.7))]; },
  sofi: () => ['het ovale scherm', reeks(Z.sofi.ring.length / 2, i => { const s = Z.sofi.ring[i], t = [Math.cos(s.ry) * s.w / 2.1, -Math.sin(s.ry) * s.w / 2.1]; return [lijn([s.c[0] - t[0], 36.1, s.c[2] - t[1]], [s.c[0] + t[0], 36.1, s.c[2] + t[1]], i, i % 2 ? 1 : -1, 3.2)]; })],
  bernabeu: () => ['de schermring', Z.bernabeu.ring.map((s, i) => { const t = [Math.cos(s.ry) * s.w / 2.1, -Math.sin(s.ry) * s.w / 2.1], y = s.c[1] - s.h / 2 - .55; return lijn([s.c[0] - t[0], y, s.c[2] - t[1]], [s.c[0] + t[0], y, s.c[2] + t[1]], i, i % 2 ? 1 : -1, 3); })]
};
for (const id in K) { const q = Z[id]; if (!q || q.paal) continue; const [n, P] = K[id](); q.kenmerk = n; q.paal = P; } if (Z.elementen) Z.elementen.kenmerk = 'de lichtkolommen';
AL.LAYERS.palen = 'Zaaldelen';

// Lampen op de schermring van de stadions, naar binnen over het veld
for (const [z, n] of [['sofi', 24], ['bernabeu', 24]]) { const R = Z[z].ring, m = z === 'sofi' ? R.length / 2 : R.length; Z[z].hoogLamp = reeks(n, i => { const s = R[Math.floor((i + .5) * m / n)], nx = Math.sin(s.ry), nz = Math.cos(s.ry), y = s.c[1] - s.h / 2 - 1.1, c = [s.c[0] + nx * 1.1, s.c[2] + nz * 1.1], h = Math.min(2.4, s.w * .4); return [{ a: [c[0] - nz * h, y, c[1] + nx * h], b: [c[0] + nz * h, y, c[1] - nx * h], k: i % 7 }]; }); }

// Per beurt van 16 tellen: beeld, een lichtgolf die rondloopt, klappen om en om, en weer beeld
const E = AL.Engine.prototype, voer = E.submit, frac = v => v - Math.floor(v);
E.submit = function (st) { const M = this.man || AL.app && AL.app.show && AL.app.show.man, solo = M && M.zaal, b = AL.U.uBeat.value, oud = st.led;
  if (solo) { const kl = st.screen && st.screen.a || [1, 1, 1]; st.led = q => { if (!q.paal) return { c: [0, 0, 0], g: 0, m: 0, a: .3 }; const v = Math.floor(b / 8) % 3, li = q.paal < 0 ? 0 : 1, g = v === 0 ? Math.pow(Math.max(0, Math.cos((q.k / 7 - frac(b / 2)) * TAU)), 5) * 1.4 + .1 : v === 1 ? ((q.k + Math.floor(b)) % 2 === li ? 1.4 * Math.exp(-frac(b) * 1.8) + .06 : .06) : 1.4 * Math.exp(-frac(b) * 2.2) + .08; return { c: li ? kl : [.92, .95, 1], g, m: 0, a: .3 }; }; for (let i = 0; i < this.heads.n; i++) this.heads.i[i] = 0; }
  try { voer.call(this, st); } finally { st.led = oud; }
  const ring = AL.HALL.q.ring; if (!Array.isArray(ring) || !this.rig.ringOp) return; const van = this.rig.screens.length - ring.length, n = AL.HALL.id === 'sofi' ? ring.length / 2 : ring.length, fase = solo ? 1 + Math.floor(b / 8) % 2 : Math.floor(b / 16) % 4; if (fase === 0 || fase === 3) return; const g0 = st.screen ? Math.max(st.screen.g, solo ? .8 : 0) : 0;
  for (let i = 0; i < ring.length; i++) { const m = this.matS[van + i]; if (!m) continue; const u = (i % n) / n, w = fase === 1 ? Math.max(Math.pow(Math.max(0, 1 - frac(u - b / 8) * 2.6), 1.5), Math.pow(Math.max(0, 1 - frac(u + .5 - b / 8) * 2.6), 1.5)) : (Math.floor(u * 8) + Math.floor(b)) % 2 ? Math.exp(-frac(b) * 2.4) : .04; m.uniforms.uMode.value = 14; m.uniforms.uGain.value = g0 * w * 1.7; } };
}
