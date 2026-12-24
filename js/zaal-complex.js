// Complex, Griend 6-7, Maastricht: de grote zaal. Laadt na zalen.js, gebruikt materiaal 14 en 22.
// Er staan geen maten online. Alles is op foto's afgeleid van mensen, balkonhoogte en luidsprekers en blijft dus een schatting.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 10, Z0 = -15, Z1 = 15, H = 5.9, BY = 2.95, BX0 = 7.1, BZ = [-5.5, 12.4], KZ = [-6, 0, 6, 12]; // balkon rechts: vloer, voorrand, lengte
const KOL = KZ.flatMap(z => S2.map(s => [s * 7.1, z, .26]));
AL.ZALEN.complex = { kaats: 2.6,
  n: 'Complex', stad: 'Maastricht', cap: 1500,
  st: 'Van deze club staan geen maten of capaciteit online. Vorm, lampenlijnen, balkon en bol zijn van foto\'s, alle maten zijn geschat.',
  d: 'Een zwarte club aan de Maas met een roosterplafond, een discobol en de lampen in lange lijnen naar de booth.',
  x: X, z0: Z0, z1: Z1, trim: 5, nok: H, fx: .42, fy: .4, fz: .52, z00: -14.6, fl: [3.8, 6, 5.5, -12], zlk: [1, .88, .72], stH: .8, boil: 'vol', pal: 'cyaan',
  kan: { foh: 0, laser: 1, co2: 1, vuur: 0, scherm: 1, pa: 'plafond', rig: 'huis', boothw: 4 },
  camN: { balkon: 'Balkon', zij: 'Onder het balkon', dak: 'Naast de bol' },
  cams: { foh: [[.7, 2.1, 12.6], [0, 2.9, -9], 68], midden: [[-1.8, 1.78, 4.6], [.3, 3, -11], 80], balkon: [[6.72, BY + 1.35, 9.4], [-1.4, 1.7, -9], 72], zij: [[8.2, 1.8, 1.4], [-1.8, 2.7, -10], 78], dak: [[-2.6, 4.7, 7.5], [.6, 1.9, -8], 78], pit: [[2.2, 1.78, -6], [-.3, 2.5, -13], 82] },
  kol: KOL, vrij: (x, z) => x > 8.55 && z > BZ[0] - .3 && z < BZ[1] + .3,
  mens(P, r) { for (let z = BZ[0] + .4; z < BZ[1] - .3; z += .56) for (const [x, k] of [[BX0 + .45, .85], [BX0 + 1.15, .5], [BX0 + 1.9, .2]]) if (r() < k) P.push([x + r() * .15, BY, z + r() * .1, Math.atan2(-6, -11 - z) + (r() - .5) * .4, r()]); for (let z = BZ[0] + 1; z < BZ[1] - 1; z += 2.1) if (r() < .7) P.push([9.35, 0, z, -Math.PI / 2 + (r() - .5) * .5, r()]); },
  // Hangende luidsprekers: twee hoge kasten naast elkaar, voor en halverwege de zaal
  pa(g, rig) { const s = rig.stage, z = s.z + s.d / 2, kast = (x, y, q, ry) => { const m = new T.Matrix4().makeRotationY(ry), p = (a, b) => { const v = new T.Vector3(a, 0, b).applyMatrix4(m); return [x + v.x, q + v.z]; }; for (const e of S2) { const [a, b] = p(e * .33, 0), [c, d] = p(e * .33, .36); g.box(a, y, b, .63, 1.5, .7, [.02, .02, .022], 0, m); g.box(c, y, d, .56, 1.4, .02, [.05, .05, .054], 8.4, m); } g.box(x, y + .82, q, 1.2, .08, .3, C.steel, 0, m); g.tube([x, y + .85, q], [x, H, q], .035, C.steel, 0, 6); }; for (const k of S2) { kast(k * 4.2, 3.85, z + .1, -k * .12); kast(k * 4.2, 4, 5.4, -k * .1); } for (let i = 0; i < 8; i++) AL.kastje(g, (i - 3.5) * 1.26, .46, z + .55, 1.22, .9, .9); },
  geo(g) {
    const zwart = [.028, .028, .031], wand = [.04, .04, .044], rooster = [.1, .101, .106], zm = 0;
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], kl('#3b3a3a'), 2.1);
    for (const s of S2) { const a = s > 0 ? Z1 : Z0, b = s > 0 ? Z0 : Z1; g.quad([s * X, 0, a], [s * X, 0, b], [s * X, H, b], [s * X, H, a], wand, 22); } for (const [z, s] of [[Z0, 1], [Z1, -1]]) g.quad([-s * X, 0, z], [s * X, 0, z], [s * X, H, z], [-s * X, H, z], z < 0 ? zwart : wand, z < 0 ? 0 : 22);
    // Plafond: zwarte bovenlucht achter metalen roostertegels, met open banen voor de truss
    g.quad([-X, H, Z0], [X, H, Z0], [X, H, Z1], [-X, H, Z1], [.012, .012, .013]);
    for (const [a, b] of [[-9.9, -7], [-5.5, -1.9], [1.9, 5.5], [7, 9.9]]) { for (let x = a; x <= b + .01; x += .145) g.box(x, H - .2, zm, .02, .05, 29.6, rooster); for (let z = Z0 + .2; z < Z1; z += .145) g.box((a + b) / 2, H - .2, z, b - a, .045, .02, rooster); for (let z = Z0 + 1.2; z < Z1; z += 2.4) g.box((a + b) / 2, H - .17, z, b - a, .09, .07, C.steel); for (const x of [a, b]) g.box(x, H - .17, zm, .07, .12, 29.6, C.steel); }
    for (const z of [-9, -3, 3, 9]) g.box(0, H - .1, z, 20, .24, .24, C.dark); for (const s of S2) { g.tube([s * 6.6, H - .42, Z0 + .2], [s * 6.6, H - .42, Z1 - .2], .13, C.alu, 0, 10); for (const z of [-8, -2, 4, 10]) { const c = new T.CylinderGeometry(.26, .2, .1, 18, 1, true); g.add(c.translate(s * 3.7, H - .26, z), C.alu); } }
    // Ronde kolommen, licht geschilderd
    for (const [x, z] of KOL) { const c = new T.CylinderGeometry(.24, .24, H, 24, 1, true); g.add(c.translate(x, H / 2, z), kl('#8b8b8e'), 22); g.box(x, .05, z, .6, .1, .6, C.dark); g.tube([x, 1.05, z], [x, 1.2, z], .255, zwart, 0, 24); }
    // Balkon rechts met spijlenhek, daaronder de bar met verlichte panelen
    { const [a, b] = BZ, m = (a + b) / 2, L = b - a; g.box((BX0 + X) / 2, BY - .14, m, X - BX0, .28, L, [.055, .055, .06]); g.box(BX0, BY - .16, m, .08, .42, L, C.black); for (const [p, q] of [[[BX0 + .05, a], [BX0 + .05, b]], [[BX0 + .05, a + .05], [X - .1, a + .05]], [[BX0 + .05, b - .05], [X - .1, b - .05]]]) { const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .13); for (let i = 0; i <= n; i++) { const t = i / n; g.box(p[0] + (q[0] - p[0]) * t, BY + .5, p[1] + (q[1] - p[1]) * t, .016, 1, .016, C.black); } for (const y of [.08, 1.04]) g.tube([p[0], BY + y, p[1]], [q[0], BY + y, q[1]], y > 1 ? .03 : .016, C.steel, 0, 6); }
      g.box(8.75, .56, m, .4, 1.12, L - .8, [.05, .045, .042]); g.box(8.75, 1.14, m, .62, .06, L - .6, C.steel); g.box(8.53, .1, m, .02, .05, L - 1, [.9, .25, .08], 3); for (let i = 0; i < 7; i++) { const z = a + 1.3 + i * (L - 2.6) / 6, w = i % 2 ? [1.25, .5, .24] : [1.1, .95, .75]; g.box(9.93, 1.6, z, .06, 1.5, 1.7, w, 3); for (let k = 0; k < 3; k++) { g.box(9.82, 1.05 + k * .48, z, .2, .03, 1.7, C.dark); for (let j = 0; j < 9; j++) g.tube([9.8, 1.07 + k * .48, z - .7 + j * .175], [9.8, 1.33 + k * .48, z - .7 + j * .175], .035, j % 3 ? [.08, .05, .02] : [.03, .1, .06], 0, 5); } g.box(8.75, BY - .33, z, .5, .06, .1, [2, 1.3, .7], 3); }
      // Trap naar het balkon achterin
      const n = 15; for (let i = 0; i < n; i++) g.box(9.3, BY - (i + .5) * BY / n, b + .1 + i * .16, 1.2, .05, .2, C.steel); g.tube([8.7, BY + 1, b], [8.7, 1, b + 2.4], .025, C.steel, 0, 6); g.tube([8.7, BY - .1, b], [8.7, 0, b + 2.4], .05, C.dark, 0, 6); }
    // Kriskras houten balken op de linkerwand
    for (const [y, z, l, r] of [[3.1, 6.2, 3.4, .42], [3.5, 7.4, 3.1, -.5], [2.8, 8.6, 3.2, .2], [3.9, 6.8, 2.6, -.16], [3.3, 9.6, 2.9, .75], [3.7, 5.4, 2.5, -.8]]) g.box(-X + .22 + .06 * r, y, z, .14, .14, l, kl('#6c5a48'), 22, new T.Matrix4().makeRotationX(r));
    // Letters COMPLEX op een hekwerk achterin, leesbaar vanaf de booth
    { const LT = { C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], M: [[0, 0, 0, 1], [0, 1, .5, .4], [.5, .4, 1, 1], [1, 1, 1, 0]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .5], [1, .5, 0, .5]], L: [[0, 1, 0, 0], [0, 0, 1, 0]], E: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [0, .5, .8, .5]], X: [[0, 0, 1, 1], [0, 1, 1, 0]] }, W = 'COMPLEX', z = Z1 - 1.7, y = 3.55, b = .34, h = .46, st = .54; [...W].forEach((c, i) => { const x0 = (W.length * st - .2) / 2 - i * st; for (const [p, q, r, s] of LT[c]) g.tube([x0 - p * b, y + q * h, z], [x0 - r * b, y + s * h, z], .032, [2.6, 2.7, 2.9], 3, 7); });
      for (const yy of [3.3, 4.3]) g.tube([-3.4, yy, z + .1], [3.4, yy, z + .1], .03, C.steel, 0, 6); for (let i = 0; i <= 8; i++) g.tube([-3.4 + i * .85, 3.3, z + .1], [-3.4 + i * .85, 4.3, z + .1], .015, C.steel, 0, 5); for (const x of [-3.4, 3.4]) g.tube([x, 3.3, z + .1], [x, H, z + .1], .03, C.steel, 0, 6); }
    // Discobol: losse spiegeltjes
    { const cx = 0, cy = 4.15, cz = 1, R = .58, n = 18, m = 34, P = (i, j) => { const a = i / n * Math.PI, b = j / m * 6.28318; return [cx + Math.sin(a) * Math.cos(b) * R, cy + Math.cos(a) * R, cz + Math.sin(a) * Math.sin(b) * R]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const w = .1 + 1.1 * AL.hash(i, j, 4) ** 3; g.quad(P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1), [w, w * .98, w * .95]); } g.tube([cx, cy + R, cz], [cx, H, cz], .02, C.alu, 0, 6); g.box(cx, cy + R + .12, cz, .16, .22, .16, C.black); }
    // Deuren met groene bordjes
    for (const [x, z, f] of [[-X + .05, -9, 1], [-X + .05, 1.5, 1], [X - .05, -9.5, 1], [-4.6, Z1 - .05, 0], [4.6, Z1 - .05, 0]]) { g.box(x, 1.08, z, f ? .08 : 1.9, 2.16, f ? 1.9 : .08, [.06, .06, .066]); g.box(x - Math.sign(x) * (f ? .06 : 0), 2.42, z - (f ? 0 : .06), f ? .05 : .5, .19, f ? .5 : .05, [.04, .75, .26], 3); }
    // Zwart achterdoek
    { let P = null; for (let i = 0; i <= 118; i++) { const x = -9.4 + i * .16, z = Z0 + .28 + .06 * Math.sin(i * 1.45); if (P) g.quad([P[0], .03, P[1]], [x, .03, z], [x, 5.3, z], [P[0], 5.3, P[1]], [.014, .014, .016], 9); P = [x, z]; } }
  }
};
if (!AL.ZAALOK.includes('complex')) { AL.ZAALOK.push('complex'); Object.defineProperty(AL.ZALEN.complex, 'uit', { get: () => !AL.ZAALOK.includes('complex') }); }
}
