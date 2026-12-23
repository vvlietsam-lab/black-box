// Hemkade 48, Main Hall, Zaandam. Laadt na zalen.js, gebruikt materiaal 14, 15 en 22.
// Officieel: 1.175 m2, 3.000 man staand, bar links en rechts. Overspanning (21 m), lengte (55 m), knik en nok zijn op foto's gemeten.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 10.9, Z0 = -27.5, Z1 = 27.5, KN = 4.8, NOK = 7.8, VAK = 5.5, NIS = [6, 9], NX = 14.2, NH = 2.75; // knik, nok, spantvak, vakken met een bar
const ry = x => NOK - (NOK - KN) * Math.abs(x) / X, L = i => Z0 + i * VAK, BAR = [L(NIS[0]), L(NIS[1])];
// Halve omtrek van een portaalspant: buitenkant langs muur en dak, binnenkant met de ronde hoek
const BU = [], BI = []; { const f = (a, b) => { BU.push(a); BI.push(b); }; f([X - .06, 0], [X - .42, 0]); f([X - .06, 1.8], [X - .58, 1.8]); f([X - .06, 3.1], [X - .74, 3.1]); const A = [X - .74, 3.1], B = [X - 1.05, 4.42], D = [7.6, ry(7.6) - .72]; for (let i = 1; i <= 8; i++) { const t = i / 8, x = (1 - t) ** 2 * A[0] + 2 * t * (1 - t) * B[0] + t * t * D[0], y = (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * B[1] + t * t * D[1], u = Math.min(1, t * 2), w = Math.max(0, t * 2 - 1), bx = X - .06 - w * (X - .06 - 7.6); f([bx, u < 1 ? 3.1 + (KN - 3.1) * u : ry(bx) - .05], [x, y]); } f([4, ry(4) - .05], [4, ry(4) - .5]); f([0, NOK - .05], [0, NOK - .36]); }
AL.ZALEN.hemkade = { kaats: 2.6,
  n: 'Hemkade 48', stad: 'Zaandam', cap: 3000,
  st: 'Oppervlak, capaciteit en lampenlijst van de Main Hall zijn officieel. Breedte, lengte en hoogte zijn op foto\'s gemeten.',
  d: 'Een lange donkere schuur met stalen portaalspanten, vijf lijnen truss en een LED-baan door de nok.',
  x: X, z0: Z0, z1: Z1, trim: 6.15, nok: NOK, dak: x => ry(x) - .1, fx: .34, fy: .45, fz: .8, z00: -26.9, fl: [3.4, 11, 6.4, -22], zlk: [1, .9, .76], stH: 1.1, boil: 'vol', pal: 'ijs',
  kan: { foh: 0, laser: 1, co2: 0, vuur: 0, scherm: 1, pa: 'array', rig: 'huis' },
  camN: { zij: 'Bij de bar', dak: 'Onder de nok' },
  cams: { foh: [[.9, 2.5, 18.5], [-.1, 3.7, -14], 64], midden: [[-2.1, 1.8, 6.6], [.4, 3.8, -18], 80], zij: [[9.6, 1.95, 9.5], [-2.2, 3.5, -12], 76], dak: [[-1.7, 5.4, 15], [.4, 2.6, -8], 78], pit: [[2.6, 1.8, -16.5], [-.4, 3.1, -26], 82] },
  kol: [], vrij: (x, z) => Math.abs(x) > X - 1.15 && Math.abs((z - Z0) / VAK - Math.round((z - Z0) / VAK)) < .12 || AL.hash(Math.round(x * 13), Math.round(z * 13)) > Math.min(1, 1.55 - Math.hypot(x, z + 18) / 52),
  mens(P, r) { for (const s of S2) for (let z = BAR[0] + .5; z < BAR[1] - .4; z += .62) { if (r() < .75) P.push([s * (X + .45 + r() * .25), 0, z + r() * .2, s * Math.PI / 2 + (r() - .5), r()]); if (r() < .26) P.push([s * 13, 0, z, -s * Math.PI / 2, r()]); } },
  pa(g, rig) { const s = rig.stage, z = s.z + s.d / 2; for (const k of S2) { AL.lijnarray(g, k * 7.35, 5, 1.6, k * .05, 6, ry(7.35) - .1); AL.lijnarray(g, k * 6.4, 5.1, Math.max(z, -20) + .3, k * .1, 4, ry(6.4) - .1); } for (let i = 0; i < 12; i++) if (Math.abs(i - 5.5) > 0) AL.kastje(g, (i % 6 - 2.5) * 1.3, i < 6 ? .46 : .46, i < 6 ? z + .6 : z + .6, 1.24, .92, .95);
    for (const o of rig.pa || []) if (o.t === 'baan') { const m = new T.Matrix4().makeRotationX(o.a), p = (x, y, q) => { const v = new T.Vector3(x, y, q).applyMatrix4(m); return [o.x + v.x, o.y + v.y, o.z + v.z]; }; g.box(...p(0, .14, 0), o.w, .22, o.L, [.018, .018, .02], 0, m); for (const k of S2) g.box(...p(k * o.w / 2, .16, 0), .05, .3, o.L, C.alu, 0, m); for (const a of S2) for (const b of S2) { const q = p(a * (o.w / 2 - .12), .3, b * (o.L / 2 - .3)); g.tube(q, [q[0], ry(q[0]) - .3, q[2]], .012, C.alu, 0, 4); g.box(q[0], q[1], q[2], .09, .12, .09, C.steel); } } },
  geo(g) {
    const vloer = kl('#a5a5a2'), spant = kl('#66717f'), band = [.045, .047, .052], wand = [.035, .036, .039], dak = [.052, .053, .056], gord = [.12, .124, .132];
    const spl = (z0, z1, x, y, h, b, c) => g.box(x, y, (z0 + z1) / 2, b, h, z1 - z0, c);
    // Vloer met de smalle tegelstrook in het midden
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], vloer, 2.1); g.box(0, .004, 0, .42, .012, 55, kl('#5b5a57')); for (let z = Z0 + .2; z < Z1; z += .4) g.box(0, .012, z, .42, .004, .015, [.02, .02, .02]);
    // Dak: vierkante zwarte platen op gordingen
    for (const s of S2) { const a = [s * X, KN], n = 6; for (let i = 0; i < 10; i++) for (let k = 0; k < n; k++) { const x0 = s * X * (1 - k / n), x1 = s * X * (1 - (k + 1) / n), p = [x0, ry(x0)], q = [x1, ry(x1)], w = .8 + .4 * AL.hash(i, k, s), z0 = L(i), z1 = L(i + 1), Q = [[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]]; if (s > 0) Q.reverse(); g.quad(...Q, dak.map(v => v * w), 14); }
      for (let k = 1; k < 7; k++) { const x = s * X * (1 - k / 7 * .97); g.box(x, ry(x) - .1, 0, .09, .16, 55, gord); } }
    g.box(0, NOK - .12, 0, .16, .2, 55, gord);
    // Portaalspanten uit een stuk, met flens langs de ronde binnenhoek en een donkere band op ooghoogte
    for (let i = 0; i <= 10; i++) { const z = Math.max(Z0 + .16, Math.min(Z1 - .16, L(i))); for (const s of S2) for (let k = 0; k < BU.length - 1; k++) { const A = BU[k], B = BU[k + 1], D = BI[k + 1], E = BI[k], w = .035, f = .14; for (const e of S2) { const Q = [[s * A[0], A[1], z + e * w], [s * B[0], B[1], z + e * w], [s * D[0], D[1], z + e * w], [s * E[0], E[1], z + e * w]]; if (e * s > 0) Q.reverse(); g.quad(...Q, spant, 22); }
      g.quad([s * E[0], E[1], z - s * f], [s * D[0], D[1], z - s * f], [s * D[0], D[1], z + s * f], [s * E[0], E[1], z + s * f], spant, 22); }
      for (const s of S2) { const x = X - .5; g.box(s * (x + .06), 2.05, z, .66, .3, .3, band); g.box(s * (x + .2), .03, z, .7, .06, .5, band); } }
    // Windverband in twee vakken
    for (const i of [1, 8]) for (const s of S2) for (const q of [0, 1]) { const x0 = s * 9.6, x1 = s * .4; g.tube([x0, ry(x0) - .22, L(i + q)], [x1, ry(x1) - .22, L(i + 1 - q)], .022, gord, 0, 4); }
    // Zijwanden, open naar de bars
    for (const s of S2) { const w = (z0, z1, y0, y1, x = X, c = wand, t = 14) => { const a = s > 0 ? z1 : z0, b = s > 0 ? z0 : z1; g.quad([s * x, y0, a], [s * x, y0, b], [s * x, y1, b], [s * x, y1, a], c, t); }; w(Z0, BAR[0], 0, KN); w(BAR[1], Z1, 0, KN); w(...BAR, NH, KN); g.box(s * X, NH + .08, (BAR[0] + BAR[1]) / 2, .24, .2, BAR[1] - BAR[0], C.dark);
      const [a, b] = BAR, m = (a + b) / 2, D = b - a, xs = [s * X, s * NX].sort((p, q) => p - q); w(a, b, 0, NH, NX, [.05, .048, .05], 0); g.quad([xs[0], 0, b], [xs[1], 0, b], [xs[1], 0, a], [xs[0], 0, a], kl('#6f6e6b'), 2.1); g.quad([xs[0], NH, a], [xs[1], NH, a], [xs[1], NH, b], [xs[0], NH, b], [.03, .03, .032]); for (const [z, e] of [[a, 1], [b, -1]]) g.quad(e > 0 ? [xs[0], 0, z] : [xs[1], 0, z], e > 0 ? [xs[1], 0, z] : [xs[0], 0, z], e > 0 ? [xs[1], NH, z] : [xs[0], NH, z], e > 0 ? [xs[0], NH, z] : [xs[1], NH, z], wand);
      g.box(s * 12.2, .55, m, .5, 1.1, D - 1.2, [.05, .045, .045]); g.box(s * 12.2, 1.12, m, .72, .06, D - 1, C.steel); g.box(s * 11.93, .12, m, .02, .06, D - 1.4, [1.2, .1, .06], 3);
      for (let i = 0; i < 5; i++) { const z = a + 1.8 + i * (D - 3.6) / 4; g.box(s * 13.95, 1.05, z, .46, 2.1, 1.9, C.black); g.box(s * 13.71, 1.1, z, .02, 1.7, 1.7, i % 2 ? [.75, .8, .95] : [1.05, .75, .42], 3); for (let k = 0; k < 4; k++) { g.box(s * 13.68, .45 + k * .43, z, .06, .03, 1.7, C.dark); for (let j = 0; j < 8; j++) g.tube([s * 13.67, .47 + k * .43, z - .72 + j * .2], [s * 13.67, .73 + k * .43, z - .72 + j * .2], .035, j % 3 ? [.06, .14, .05] : [.25, .12, .04], 0, 5); } g.tube([s * 12.2, 2.1, z], [s * 12.2, NH, z], .01, C.black, 0, 4); const c = new T.ConeGeometry(.2, .2, 14, 1, true); g.add(c.translate(s * 12.2, 2.14, z), C.black); g.box(s * 12.2, 2.05, z, .12, .03, .12, [3, 2, 1], 3); }
      // Glazen bouwstenen en rode borden naast de bar, brandslang, deuren
      for (const z of [BAR[0] - 1.6, BAR[1] + 1.6]) { g.box(s * (X - .04), 1.5, z, .06, 1.5, 1.5, kl('#8fa4ab'), 15); g.box(s * (X - .06), 2.5, z, .08, .3, .34, [1.6, .16, .05], 3); }
      for (const z of [-13.8, -2.8]) { for (const q of S2) g.box(s * (X - .05), 1.08, z + q * .5, .08, 2.16, .97, [.055, .057, .062]); g.box(s * (X - .1), 1.05, z, .05, .06, 1.7, C.alu); g.box(s * (X - .08), 2.42, z, .06, .2, .52, [.04, .75, .26], 3); }
      g.tube([s * (X - 1.3), 4.25, Z0], [s * (X - 1.3), 4.25, Z1], .1, C.alu, 0, 8); }
    // Kopse kanten: achter het podium vlak zwart, achterin de entree
    for (const [z, s] of [[Z0, 1], [Z1, -1]]) { g.quad([-s * X, 0, z], [s * X, 0, z], [s * X, KN, z], [-s * X, KN, z], z < 0 ? [.016, .016, .018] : wand, z < 0 ? 0 : 14); g.quad([-s * X, KN, z], [s * X, KN, z], [0, NOK, z], [0, NOK, z], z < 0 ? [.016, .016, .018] : wand); }
    for (const x of [-5.4, 5.4]) { for (const q of S2) g.box(x + q * .75, 1.2, Z1 - .06, 1.45, 2.4, .1, [.055, .057, .062]); g.box(x, 2.68, Z1 - .08, .62, .22, .06, [.04, .75, .26], 3); } g.box(0, 1.5, Z1 - .1, 5, 3, .12, [.028, .028, .03]); for (const q of S2) g.box(q * 2.55, 1.5, Z1 - .14, .1, 3, .2, C.alu); g.box(0, 3.05, Z1 - .14, 5.2, .1, .2, C.alu);
    { let P = null; for (let i = 0; i <= 110; i++) { const x = -8.8 + i * .16, z = Z0 + .5 + .07 * Math.sin(i * 1.45); if (P) g.quad([P[0], .03, P[1]], [x, .03, z], [x, 5.1, z], [P[0], 5.1, P[1]], [.015, .015, .017], 9); P = [x, z]; } g.tube([-8.8, 5.14, Z0 + .5], [8.8, 5.14, Z0 + .5], .03, C.steel, 0, 5); }
  }
};
if (!AL.ZAALOK.includes('hemkade')) { AL.ZAALOK.push('hemkade'); Object.defineProperty(AL.ZALEN.hemkade, 'uit', { get: () => !AL.ZAALOK.includes('hemkade') }); }
}
