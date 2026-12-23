// Gashouder, staat na de heropening van oktober 2026. Draait na zalen.js. Heeft de types 23 en 24 en vloer 2.4 uit de glsl-patch nodig.
window.AL = window.AL || {};
{
const T = THREE, C = AL.COL, kleur = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, S2 = [-1, 1], TAU = Math.PI * 2;
const R = 26.9, N = 40, ST = TAU / N, BK = 5.2, RW = R + .55, RI = 9.4; // R officieel, 40 vakken geteld en op foto teruggerekend
const p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const D = r => 14 + .6 * (1 - Math.min(1, r / R) ** 2); // onderkant dakplaat, hoogste punt 14,6
const bol = (u, r) => .42 * (1 - (2 * u - 1) ** 2) * Math.max(0, Math.min(1, (r - 9) / 14)); // elk van de 40 dakpanelen bolt tussen de spanten
// Balk tussen twee punten: w breed, h hoog, rechtop
const balk = (g, a, b, w, h, k, t = 0) => {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A).normalize(), s = new T.Vector3(0, 1, 0).cross(d);
  if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize(); const u = d.clone().cross(s).normalize(); s.multiplyScalar(w / 2); u.multiplyScalar(h / 2);
  const q = (P, i, j) => [P.x + s.x * i + u.x * j, P.y + s.y * i + u.y * j, P.z + s.z * i + u.z * j], K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) { const m = K[i], n = K[(i + 1) % 4]; g.quad(q(A, ...m), q(A, ...n), q(B, ...n), q(B, ...m), k, t); }
  for (const P of [A, B]) g.quad(...K.map(v => q(P, ...v)), k, t);
};
const cil = (g, x, y0, y1, z, r, k, t = 0, s = 20) => { const c = new T.CylinderGeometry(r, r, y1 - y0, s, 1, true); g.add(c.translate(x, (y0 + y1) / 2, z), k, t); };
const staal = kleur('#786f61'), roest = kleur('#5d4a3b'), dakk = kleur('#4d2f2b'), steen = kleur('#6c4234'), wand = kleur('#8d8574'), paneel = kleur('#2f241c'), beton = kleur('#8d8472'), zw = [.018, .018, .02];
const gr = Math.PI / 180, PIJP = [[-35, 23.2, .68], [-46, 24, .6]].map(([a, r, d]) => [Math.sin(a * gr) * r, Math.cos(a * gr) * r, d]);
const BAR = [-80 * gr, 80 * gr], ZB = 17.3; // ZB: voorkant van de entreesluis
const inBar = (x, z, m) => BAR.some(a => { const d = x * Math.sin(a) + z * Math.cos(a), t = x * Math.cos(a) - z * Math.sin(a); return d > 21.7 - m && Math.abs(t) < 6.9 + m; });

AL.ZALEN.gashouder = {
  n: 'Gashouder', stad: 'Amsterdam', cap: 3500,
  st: 'Doorsnee (53,8 m), hoogte (14,5 m), de 40 dakvakken en de entreesluis van 22 m zijn officieel, de overige maten zijn van foto\'s gemeten.',
  d: 'Volledig rond. Veertig stalen spanten lopen naar de kooi in het midden, boven een ring van bakstenen bogen.',
  x: R, z0: -R, z1: R, trim: 12.2, nok: 13.4, fx: .8, fy: .976, fz: .8, z00: -24.6, fl: [7.2, 8.6, 12.6, -17.2], R,
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' }, regie: [0, 11.2],
  kol: PIJP.map(q => [q[0], q[1], q[2]]),
  in: (x, z, m = .8) => Math.hypot(x, z) < R - m && !(z > ZB - m && Math.abs(x) < 16 + m) && !inBar(x, z, m),
  dak: (x, z) => D(Math.hypot(x, z)) - .8,
  vrij: (x, z) => (z > ZB - 1.4 && Math.abs(x) < 17) || inBar(x, z, .9),
  geo(g) {
    const doosR = (a, t, r, y, w, h, d, c, q = 0) => g.box(Math.sin(a) * r + Math.cos(a) * t, y, Math.cos(a) * r - Math.sin(a) * t, w, h, d, c, q, new T.Matrix4().makeRotationY(a)); // t = langs de wand, r = afstand tot het midden
    // Vloer: gladde beton zonder naden, met de dunne cirkel rond het midden
    for (let i = 0; i < N; i++) { const a = i * ST, b = a + ST; for (const [r0, r1] of [[.01, 13], [13, R + 1.3]]) g.quad(p(a, r1, 0), p(b, r1, 0), p(b, r0, 0), p(a, r0, 0), kleur('#8b8a84'), 2.4); g.quad(p(a, 8.33, .006), p(b, 8.33, .006), p(b, 8.29, .006), p(a, 8.29, .006), [.05, .05, .05]); }
    for (let i = 0; i < N; i++) {
      const a0 = (i - .5) * ST, ac = i * ST, U = u => a0 + u * ST, k = Math.abs(i > 20 ? i - 40 : i), re = i > 20;
      // Metselwerk: pijlers op de vakgrens, ertussen een segmentboog. Om en om een diepe deurnis en een dichtgemetselde nis
      const u0 = .115, u1 = 1 - u0, sp = 3.55, kr = 4.4, m = 10, boog = u => { const q = (u - .5) / (.5 - u0); return sp + (kr - sp) * Math.sqrt(Math.max(0, 1 - q * q)); }, deurnis = i % 2 === 0, Rn = R + (deurnis ? 1.05 : .32), ub = n => u0 + (u1 - u0) * n / m;
      for (const [q, r] of [[0, u0], [u1, 1]]) g.quad(p(U(q), R, 0), p(U(r), R, 0), p(U(r), R, BK), p(U(q), R, BK), steen, 24);
      for (let n = 0; n < m; n++) { const a = U(ub(n)), b = U(ub(n + 1)), ya = boog(ub(n)), yb = boog(ub(n + 1)); g.quad(p(a, R, ya), p(b, R, yb), p(b, R, BK), p(a, R, BK), steen, 24); g.quad(p(a, R, ya), p(b, R, yb), p(b, Rn, yb), p(a, Rn, ya), steen, 24); g.quad(p(a, Rn, 0), p(b, Rn, 0), p(b, Rn, yb), p(a, Rn, ya), deurnis ? steen.map(v => v * .75) : steen, 24); }
      for (const q of [u0, u1]) g.quad(p(U(q), R, 0), p(U(q), Rn, 0), p(U(q), Rn, sp), p(U(q), R, sp), steen, 24);
      const a = U(0), b = U(1), w = .0125, v = .021;
      // Steunbeer met schuine voet
      g.quad(p(a - w, R - .16, 0), p(a + w, R - .16, 0), p(a + w, R - .16, 4.7), p(a - w, R - .16, 4.7), steen, 24); g.quad(p(a - w, R - .16, 4.7), p(a + w, R - .16, 4.7), p(a + w, R, 5), p(a - w, R, 5), steen, 24); g.quad(p(a - v, R - .42, 0), p(a + v, R - .42, 0), p(a + w, R - .17, 1), p(a - w, R - .17, 1), steen, 24);
      for (const s of S2) { g.quad(p(a + s * w, R - .16, 0), p(a + s * w, R, 0), p(a + s * w, R, 5), p(a + s * w, R - .16, 4.7), steen, 24); g.quad(p(a + s * v, R - .42, 0), p(a + s * v, R, 0), p(a + s * w, R, 1), p(a + s * w, R - .17, 1), steen, 24); }
      // Stalen richel boven op het metselwerk
      g.quad(p(a, R - .06, BK), p(b, R - .06, BK), p(b, RW, BK + .1), p(a, RW, BK + .1), roest, 13); g.quad(p(a, R - .06, BK - .22), p(b, R - .06, BK - .22), p(b, R - .06, BK), p(a, R - .06, BK), roest, 13); g.quad(p(a, R - .06, BK - .22), p(b, R - .06, BK - .22), p(b, R, BK - .22), p(a, R, BK - .22), roest);
      // Vulling: luchtkast met pijp, houten poort of zwarte stalen boogdeur. Achter de sluis en de bars blijft het metselwerk zichtbaar
      const kast = k >= 12 ? k % 2 === 0 : k === 6 || k === 10, sluis = k <= 3;
      if (!sluis && kast) { doosR(ac, 0, R + .3, 1.95, 3.05, 3.9, .7, zw); for (let y = 0; y < 4; y++) for (let x = -3; x <= 3; x++) doosR(ac, x * .4, R - .06, 2.75 + y * .26, .3, .2, .03, [.05, .05, .055]); doosR(ac, 0, R - .07, 1.2, 2.9, .04, .04, C.dark); const q = p(ac + .02, R - .25, 0); cil(g, q[0], 3.9, 5.32, q[2], .27, zw, 0, 14); g.tube([q[0], 5.25, q[2]], p(ac + .02, RW, 5.8), .27, zw, 0, 14); }
      else if (!sluis && k === 4 && !re) { doosR(ac, 0, Rn - .12, 1.9, 3, 3.8, .1, kleur('#5b2a1a')); for (let x = -5; x <= 5; x++) doosR(ac, x * .27, Rn - .19, 1.9, .02, 3.7, .02, C.black); }
      else if (!sluis && deurnis) { const W = 1.05, h = 2.55, n = 8, f = t => p(ac + Math.cos(t) * W / Rn, Rn - .16, h + Math.sin(t) * W); doosR(ac, 0, Rn - .12, h / 2, W * 2, h, .08, zw); for (let j = 0; j < n; j++) g.quad(f(Math.PI * j / n), f(Math.PI * (j + 1) / n), p(ac, Rn - .16, h), p(ac, Rn - .16, h - .01), zw); doosR(ac, 0, Rn - .22, 1.05, 1.7, .05, .04, C.alu); doosR(ac, 0, R - .03, 4.68, .5, .18, .05, [.04, .75, .26], 3); }
      // Stalen wand met schulprand langs het dak
      const s6 = 6, top = u => D(RW) + bol(u, RW); for (let n = 0; n < s6; n++) { const q = n / s6, r = (n + 1) / s6; g.quad(p(U(q), RW, BK), p(U(r), RW, BK), p(U(r), RW, top(r)), p(U(q), RW, top(q)), wand, 23); }
      // Donker akoestisch paneel, met de lichte schuine plaat eronder
      { const q0 = .23, q1 = .77, rp = RW - .16, yo = 7.55, bo = u => rp + .12 * Math.sin((u - q0) / (q1 - q0) * Math.PI); for (let n = 0; n < 6; n++) { const q = q0 + (q1 - q0) * n / 6, r = q0 + (q1 - q0) * (n + 1) / 6; g.quad(p(U(q), bo(q), yo), p(U(r), bo(r), yo), p(U(r), bo(r), top(r) - .75), p(U(q), bo(q), top(q) - .75), paneel, 23.4); g.quad(p(U(q), bo(q), top(q) - .75), p(U(r), bo(r), top(r) - .75), p(U(r), RW, top(r) - .75), p(U(q), RW, top(q) - .75), paneel); }
        for (const q of [q0, q1]) g.quad(p(U(q), rp, yo), p(U(q), RW, yo), p(U(q), RW, top(q) - .75), p(U(q), rp, top(q) - .75), paneel);
        g.quad(p(U(.07), R + .2, BK + .08), p(U(.93), R + .2, BK + .08), p(U(q1), rp + .03, yo), p(U(q0), rp + .03, yo), wand, 13); for (const [x, y] of [[.07, q0], [.93, q1]]) g.quad(p(U(x), R + .2, BK + .08), p(U(x), RW, BK + .08), p(U(y), RW, yo), p(U(y), rp + .03, yo), wand, 13); }
      // Dakpanelen
      const RR = [1.6, 5.5, RI, 13.5, 18, 22.6, RW]; for (let j = 0; j < 6; j++) { const r0 = RR[j], r1 = RR[j + 1], f = j < 2 ? 1 : 4, h = (u, r) => p(U(u), r, D(r) + bol(u, r)), c = dakk.map(v => v * (j < 2 ? .8 : 1)); for (let n = 0; n < f; n++) g.quad(h(n / f, r1), h((n + 1) / f, r1), h((n + 1) / f, r0), h(n / f, r0), c, 23); }
      // Spant op de vakgrens: geklonken ligger, schoor van twee U-profielen, stijl op het metselwerk
      const rh = 16.8, ond = r => D(r) - .78, M2 = new T.Matrix4().makeRotationY(a), H0 = ond(rh) - .14;
      balk(g, p(a, RI, D(RI) - .44), p(a, RW, D(RW) - .44), .05, .66, staal, 13); balk(g, p(a, RI, D(RI) - .78), p(a, RW, D(RW) - .78), .3, .05, staal, 13); balk(g, p(a, RI, D(RI) - .1), p(a, RW, D(RW) - .1), .26, .05, staal, 13);
      for (let r = 11; r < 26; r += 2.5) doosR(a, 0, r, D(r) - .44, .22, .64, .03, staal);
      for (const s of S2) balk(g, p(a + s * .16 / rh, rh, H0), p(a + s * .16 / R, R - .02, 10), .07, .2, staal, 13); for (let j = 0; j < 3; j++) { const t = .2 + j * .3, r = rh + (R - rh) * t, y = H0 + (10 - H0) * t; balk(g, p(a - .16 / r, r, y), p(a + .16 / r, r, y), .16, .05, roest); } doosR(a, 0, rh, H0 + .04, .46, .34, .8, staal, 13);
      { const yt = D(RW) - .1; for (const [r, x, z] of [[R + .02, .3, .05], [R + .36, .3, .05], [R + .19, .04, .3]]) doosR(a, 0, r, (BK + .1 + yt) / 2, x, yt - BK - .1, z, staal, 13); doosR(a, 0, R + .02, 9.9, .5, .75, .16, staal, 13); for (const s of S2) balk(g, p(a + s * .62 / R, R + .06, BK + .12), p(a, R + .06, BK + 1.35), .1, .1, staal, 13); }
      // Vaste zaalverlichting: spot op de schoorvoet, spot onder de ligger, strijklicht onder de stijl en op de pijler
      doosR(a, 0, R - .36, 9.74, .16, .16, .2, C.black); doosR(a, 0, R - .48, 9.72, .13, .13, .05, [2.6, 2.9, 3.4], 6); doosR(a, 0, 19.5, ond(19.5) - .12, .15, .2, .15, C.black); doosR(a, 0, 19.5, ond(19.5) - .24, .11, .04, .11, [1.5, 2.2, 3.6], 6); for (const s of S2) doosR(a, s * .32, R + .1, BK + .75, .12, .2, .12, C.black); doosR(a, 0, R - .22, 4.95, .14, .2, .14, C.black);
      // Windverband tussen de stijlen en koppelringen in het dak
      g.tube(p(a, R + .12, BK + .4), p(b, R + .12, 9.7), .018, roest, 0, 4); g.tube(p(b, R + .09, BK + .4), p(a, R + .09, 9.7), .018, roest, 0, 4); for (const r of [13.2, 21.2]) balk(g, p(a, r, D(r) - .5), p(b, r, D(r) - .5), .09, .12, staal, 13); balk(g, p(a, RI, D(RI) - .5), p(b, RI, D(RI) - .5), .12, .9, roest, 13); balk(g, p(a, 5.5, D(5.5) - .1), p(b, 5.5, D(5.5) - .1), .16, .14, zw);
      // Dunne binnenribben en trekstangen naar de kooi
      balk(g, p(a, 1.6, D(1.6) - .16), p(a, RI, D(RI) - .16), .15, .26, staal, 13); if (i % 5 === 0) for (const s of S2) g.tube(p(a, 1.28, 11), p(a + s * ST * 2, RI, D(RI) - .75), .014, roest, 0, 4);
    }
    // Kooi in het midden
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, b = a + TAU / 32, y = D(0) - .42; g.quad(p(a, 1.68, y), p(b, 1.68, y), p(b, 1.02, y), p(a, 1.02, y), staal, 13); g.quad(p(a, 1.68, y), p(b, 1.68, y), p(b, 1.68, y + .5), p(a, 1.68, y + .5), staal, 13); g.quad(p(a, 1.02, y), p(b, 1.02, y), p(b, 1.02, y + .5), p(a, 1.02, y + .5), zw); for (const h of [10.75, 11.25]) balk(g, p(a, 1.25, h), p(b, 1.25, h), .1, .16, roest, 13); g.quad(p(a, 1.7, D(0) + .02), p(b, 1.7, D(0) + .02), p(b, .01, D(0) + .1), p(a, .01, D(0) + .1), zw); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; balk(g, p(a, 1.25, 10.75), p(a, 1.25, D(0) - .4), .07, .12, roest, 13); }
    // Twee oude gaspijpen naast de entree
    for (const [x, z, r] of PIJP) { cil(g, x, .7, 14.15, z, r, beton, 13, 28); for (let y = 2.6; y < 14; y += 1.9) cil(g, x, y, y + .09, z, r + .035, beton.map(v => v * .7), 0, 28); g.box(x, .36, z, r * 2 + .75, .72, r * 2 + .75, beton, 10); }
    // Matzwarte entreesluis van 22 m met zijkasten en het balkon erop
    { const gp = [.03, .03, .032], led = [2.1, 1.75, 1.2], H = 4, DK = 2.95, X = 13, rand = x => Math.sqrt(R * R - x * x) + .35;
      for (let i = -13; i < 13; i++) g.quad([i, DK, ZB], [i + 1, DK, ZB], [i + 1, DK, rand(i + 1)], [i, DK, rand(i)], C.dark);
      g.quad([-X, 0, ZB], [X, 0, ZB], [X, H, ZB], [-X, H, ZB], gp, 12); g.quad([-X, DK, ZB + .1], [X, DK, ZB + .1], [X, H, ZB + .1], [-X, H, ZB + .1], C.black); g.box(0, H + .02, ZB + .05, X * 2, .05, .16, C.black); for (const s of S2) g.quad([s * X, 0, ZB], [s * X, 0, rand(X)], [s * X, H, rand(X)], [s * X, H, ZB], gp, 12);
      for (const x of [-8.8, -2.9, 0, 2.9, 8.8]) { g.box(x, 1.16, ZB - .035, 1.86, 2.32, .06, [.05, .062, .06]); g.box(x, 1.16, ZB - .075, .03, 2.28, .02, C.black); for (const s of S2) g.box(x + s * .46, 1.05, ZB - .11, .74, .05, .05, C.alu); g.box(x, 2.62, ZB - .05, .34, .13, .05, [.1, 1.1, .5], 3); }
      for (const x of [-10, -7.2, -6.25, -5.3, -4.35, -1.45, 1.45, 4.35, 5.3, 6.25, 7.2, 10]) g.box(x, 1.42, ZB - .04, .045, 2.7, .05, led, 3);
      for (const s of S2) { const x = s * 13.1; g.box(x, .55, ZB - .9, 5.2, 1.1, .7, gp, 12); g.box(x, 1.13, ZB - .9, 5.3, .06, .85, C.dark); for (let i = 0; i < 5; i++) g.box(x - 2 + i, .55, ZB - 1.27, .035, .7, .03, led, 3); }
      // Rood kruis en blauwe pijl naar beneden, zoals op de foto
      const rd = [3, .16, .08], bl = [.7, 1.5, 3]; for (const s of S2) { const m = new T.Matrix4().makeRotationZ(s * .785); g.box(11.6, 3.05, ZB - .05 - (s > 0 ? .012 : 0), .95, .055, .03, rd, 3, m); g.box(-11.6 + s * .17, 2.92, ZB - .05, .5, .055, .04, bl, 3, m); } g.box(11.6, 3.72, ZB - .05, .6, .05, .04, rd, 3); g.box(-11.6, 3.2, ZB - .05, .055, .85, .04, bl, 3); g.box(-11.6, 3.72, ZB - .05, .5, .05, .04, bl, 3);
      // Glazen liftkooi
      for (const x of S2) for (const z of S2) g.box(12.2 + x * 1.1, 4.6, ZB + 1.7 + z * 1.1, .07, 3.3, .07, C.steel); g.box(12.2, 6.2, ZB + 1.7, 2.3, .1, 2.3, C.dark); for (const y of [3.6, 5]) for (const s of S2) { g.box(12.2, y, ZB + 1.7 + s * 1.1, 2.1, .05, .05, C.steel); g.box(12.2 + s * 1.1, y, ZB + 1.7, .05, .05, 2.1, C.steel); } }
    // Lange zwarte bar met luifel en prijsschermen
    for (const a of BAR) { const b = (t, r, ...o) => doosR(a, t, r, ...o); b(0, 22.4, .56, 13, 1, .8, zw, 12); b(0, 22.4, 1.1, 13.2, .07, 1, kleur('#8d8c88')); b(0, 21.98, .05, 12.9, .035, .03, [2.1, 1.6, .9], 3); for (const r of [21.7, 22.5]) b(0, r, 2.98, 14, .07, .07, zw); b(0, 21.65, 2.86, 14, .1, .03, [.3, .06, .02], 3); for (let t = -7; t <= 7; t++) b(t, 22.1, 2.98, .04, .05, .78, zw); for (const t of [-6.3, -2.1, 2.1, 6.3]) b(t, 22.5, 1.5, .07, 2.9, .07, zw);
      for (const t of [-4.2, 0, 4.2]) { b(t, 24.2, 2.35, 1.6, .7, .06, zw); for (let y = 0; y < 4; y++) for (let x = -1; x < 2; x++) b(t + x * .5, 24.15, 2.58 - y * .15, .36, .05, .02, [1.9, .5, .16], 3); } for (const t of [-5, -2.5, 2.5, 5]) { for (let i = -2; i < 3; i++) b(t + i * .12, 22.3, 1.28, .03, .3, .03, C.alu); b(t + .8, 22.6, 1.34, .5, .36, .06, C.alu); } }
  },
  mens(P, r) { for (let x = -11.6; x < 11; x += .62) for (const z of [ZB + .55, ZB + 1.35]) if (r() < .6) P.push([x + r() * .15, 2.95, z + r() * .2, Math.PI + (r() - .5) * .4, r()]); }
};
// De lichtpunten van het zaallicht staan hier niet in een raster maar op de veertig schoorvoeten
const zet = AL.zetZaal; AL.zetZaal = id => { const q = zet(id); if (AL.HALL.id === 'gashouder') { AL.FLOODS.length = 0; for (let i = 0; i < N; i++) AL.FLOODS.push(p((i - .5) * ST, R - .52, 9.7)); } return q; };
}
