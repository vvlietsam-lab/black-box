// Awakenings Area X, Beekse Bergen (juli 2026): donkere hal met verdiepte vloer en draaiarmen met LED-panelen. Laadt na zalen.js.
// Armen en panelen zijn uit een foto teruggerekend met een truss van 33 cm als maat. De hal eromheen, de vloer en de dj-plek zijn geschat.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 22, XP = 13, XV = 10.2, Z0 = -32, Z1 = 28, YN = 14.6, YR = 9, VH = .8, DEK = [-28.4, -23.4, 1.2], YA = 5.3, PW = 2, PH = 6.7;
// Armen: binnenpunt x, z, richting naar buiten (graden, 0 = naar buiten, + = naar het publiek), lengte
const ARM = [[-2.5, -2, 135, 15], [2.9, -2, 66, 14], [-3.7, -4.6, 180, 16.5], [8.8, -3.3, 2, 11.5], [9.2, -6.8, -2, 11], [-8.2, -19.4, 178, 12], [-2.4, -21, 238, 9], [5.4, -19.2, 0, 14.8], [3.9, -21, -38, 12.5]].map(([x, z, h, L]) => { const a = h * PI / 180, u = [Math.cos(a), Math.sin(a)]; return { x, z, u, L, p: (f, y) => [x + u[0] * f, y, z + u[1] * f] }; });
const ry = x => Math.abs(x) < XP ? YN : YN - (YN - YR) * (Math.abs(x) - XP) / (X - XP);
const LAMP = []; for (let i = -3; i <= 3; i++) for (let j = -4; j <= 4; j++) LAMP.push([i * 3.6, YN - .3, j * 6 - 2]);
AL.AWKX = { ARM, YA, PW, PH, DEK, X, Z0, Z1, YN, ry }; AL.AKOE.awkx = { m: 'zwart', vol: .9, leeg: 1.7 };
AL.ZALEN.awkx = {
  LAMP, n: 'Awakenings, Area X', stad: 'Hilvarenbeek', cap: 4000,
  st: 'De armen, LED-panelen en lichtlijnen zijn van een foto uit 2026 teruggerekend, met de dikte van de truss als maat. De hal zelf, de diepte van de vloer, de dj-plek en de aantallen lampen zijn geschat.',
  d: 'Een pikdonkere hal op Awakenings met een verdiepte vloer. Hoge LED-panelen op lange armen vormen een gang naar de dj, met lichtlijnen die van de zijkanten naar binnen steken.',
  x: X, z0: Z0, z1: Z1, muurX: X, trim: 13.2, nok: YN, dak: x => ry(x) - .3, fx: .9, fy: 1.1, fz: .9, z00: -30, fl: [6, 9, 8, -22], cr: 1.3, zlk: [.95, .97, 1],
  groot: 26, ver: 130, bundel: 52, demp: .022, doek: 40, nevel: .0088, kaats: 1.3, ledMax: 420, ledbasis: .5, schermbasis: 1.5, drone: 12.5, regie: [0, 21.5], start: [0, 4], boil: 'geen',
  kan: { foh: 1, laser: 1, co2: 1, vuur: 0, scherm: 1, pa: 'array', rig: 'productie', boothw: 6 }, vast: { type: 'kop', x: 0, z: -25.9, w: 11, d: 5, h: DEK[2], boiler: 'geen', marge: 0 },
  camN: { foh: 'Midden in de gang', balkon: 'Verhoging links', zij: 'Verhoging rechts', dak: 'Boven de armen' },
  cams: { foh: [[.3, 2.25, 13.4], [.5, 6.45, -2.6], 56], pit: [[1.8, 1.84, -16.6], [-.5, 4.2, -26], 88], midden: [[-1.4, 1.86, 3], [.6, 5.2, -14], 84], balkon: [[-15.6, 3.1, 14], [1.5, 5.4, -10], 72], dj: [[1.3, 3.7, -27.4], [-.3, 5.2, -4], 84], booth: [[2, 3.1, -27.6], [-.3, 2.2, -23.6], 66], zij: [[17.4, 2.7, 6.5], [-3, 5.4, -12], 80], dak: [[-7, 12.9, 20], [1.5, 5.6, -8], 74] },
  in: (x, z, m = .5) => Math.abs(x) < XV - .3 - m && z > DEK[1] + 1.9 + m && z < 26.5 - m, vrij: (x, z) => z > 24.6 && Math.abs(x) < 3,
  loop(p, loopt) { const m = loopt ? .7 : .4; p.x = Math.max(-X + m, Math.min(X - m, p.x)); p.z = Math.max(Z0 + 1 + m, Math.min(Z1 - m, p.z)); const ax = Math.abs(p.x), v = p.z < DEK[1] && ax < 5.6 ? DEK[2] : ax > XV ? VH : ax > XV - .7 ? VH / 2 : 0; if (loopt) p.y = Math.max(p.y, v + 1.65); else p.y = Math.max(v + .5, Math.min(ry(p.x) - .7, p.y)); },
  mens(L, r) { for (const s of S2) { for (let z = -20; z < 24; z += .62) for (let i = 0; i < 13; i++) if (r() < .84 - i * .05) L.push([s * (XV + .55 + i * .64 + r() * .3), VH, z + r() * .3, Math.atan2(-s * (10 + i), -25 - z) + (r() - .5) * .7, r()]); for (let i = 0; i < 8; i++) L.push([s * (2.6 + r() * 2.4), DEK[2], -27.8 + r() * 2.6, (r() - .5) * .8, r()]); } },
  pa(g) { for (const s of S2) { AL.lijnarray(g, s * 7.6, 9.6, -22.6, s * -.12, 9, YN - .3); AL.lijnarray(g, s * 12, 8.4, 3.4, s * -.25, 6, YN - .3); } for (let i = 0; i < 12; i++) AL.kastje(g, (i - 5.5) * 1.42, .5, DEK[1] + .72, 1.34, .98, .95); },
  geo(g) { const vloer = kl('#2e2f33'), doek = [.05, .052, .058], naad = [.12, .125, .135], alu = kl('#3c4046'), plaf = [.05, .052, .058], zwart = [.024, .024, .027], hout = kl('#3a3733');
    g.quad([-XV, 0, Z1], [XV, 0, Z1], [XV, 0, Z0], [-XV, 0, Z0], vloer, 2);
    // Verhoging links en rechts met een tree en een hek dat om de zes meter open is
    for (const s of S2) { const q = (a, b, c, d, k, t) => s > 0 ? g.quad(a, b, c, d, k, t) : g.quad(b, a, d, c, k, t); q([s * XV, VH, Z1], [s * X, VH, Z1], [s * X, VH, Z0], [s * XV, VH, Z0], hout, 33.5); g.box(s * (XV + .02), VH / 2, (Z0 + Z1) / 2, .06, VH, Z1 - Z0, zwart, 5); g.box(s * (XV - .35), VH / 4, 2, .7, VH / 2, 46, hout, 43); g.box(s * (XV - .02), VH - .04, 2, .05, .05, 46, [.35, .36, .38]); for (let z = -20; z < 24; z += 8) g.rail([s * (XV + .12), VH, z], [s * (XV + .12), VH, z + 5.6], 1.05, C.alu, 1.4); }
    // Tentdoek met spanten: rechte wand, schuin dak, vlak midden
    const vak = 5, n = Math.round((Z1 - Z0) / vak); for (let i = 0; i < n; i++) { const a = Z0 + i * vak, b = a + vak; for (const s of S2) { const w = (x0, y0, x1, y1, k) => { const P = [[s * x0, y0, a], [s * x0, y0, b], [s * x1, y1, b], [s * x1, y1, a]]; if (s > 0) P.reverse(); g.quad(...P, k, 9); }; w(X, 0, X, YR, doek); w(X, YR, XP, YN, plaf); } g.quad([-XP, YN, a], [XP, YN, a], [XP, YN, b], [-XP, YN, b], plaf, 9); }
    for (let i = 0; i <= n; i++) { const z = Math.max(Z0 + .15, Math.min(Z1 - .15, Z0 + i * vak)); for (const s of S2) { g.box(s * (X - .14), YR / 2, z, .22, YR, .16, alu, 22); const dx = X - XP, dy = YN - YR, L = Math.hypot(dx, dy); g.box(s * (X + XP) / 2, (YN + YR) / 2 - .16, z, L, .26, .16, alu, 22, new T.Matrix4().makeRotationZ(-s * Math.atan2(dy, dx))); } g.box(0, YN - .15, z, XP * 2, .26, .16, alu, 22); }
    for (const x of [16, 19]) for (const s of S2) g.box(s * x, ry(x) - .12, (Z0 + Z1) / 2, .1, .12, Z1 - Z0, alu, 22); for (const x of [-10.8, -5.4, 0, 5.4, 10.8]) g.box(x, YN - .1, (Z0 + Z1) / 2, .08, .1, Z1 - Z0, alu, 22);
    for (const [z, e] of [[Z0, 1], [Z1, -1]]) { const P = [[-X, 0], [X, 0], [X, YR], [XP, YN], [-XP, YN], [-X, YR]]; const Q = e > 0 ? P : P.map(p => [-p[0], p[1]]); for (let i = 1; i < 5; i++) g.quad([...Q[0], z], [...Q[i], z], [...Q[i + 1], z], [...Q[i + 1], z].map((v, j) => j === 1 ? v + 1e-4 : v), doek, 9); for (let x = -19.5; x <= 19.6; x += 4.9) g.box(x, ry(x) / 2, z + e * .1, .1, ry(x), .1, naad, 22); for (const y of [4.4, 9]) g.box(0, y, z + e * .12, X * 2, .09, .09, naad, 22); }
    // Puntjes in het plafond: warm en koud door elkaar
    const r = AL.rng(12); for (let i = 0; i < 7; i++) for (let j = 0; j < 17; j++) { const x = (i - 3) * 3.55 + (j % 2 ? .9 : -.9), z = Z0 + 2.4 + j * 3.4 + (r() - .5) * .3; if (Math.abs(x) > XP - .4) continue; g.tube([x, YN - .5, z], [x, YN, z], .02, zwart, 0, 4); g.box(x, YN - .55, z, .09, .08, .09, (i + j) % 3 ? [5.4, 2.5, 1.1] : [3, 3.6, 4.8], 3); }
    // Kast van de panelen, met dwarsbuis en twee staalkabels naar het dak
    for (const A of ARM) { const h = Math.atan2(-A.u[1], A.u[0]), m = new T.Matrix4().makeRotationY(h), c = A.p(PW / 2 + .1, YA + .3 + PH / 2); g.box(...c, PW + .12, PH + .12, .16, zwart, 0, m); for (const y of [YA + .3, YA + PH + .34]) { const q = A.p(PW / 2 + .1, y); g.box(...q, PW + .2, .08, .22, C.steel, 0, m); } for (const f of [.4, PW - .2]) { const q = A.p(f, YA + PH + .3); g.tube(q, [q[0], ry(q[0]), q[2]], .014, C.alu, 0, 4); g.box(q[0], q[1] + .5, q[2], .2, .34, .2, zwart); } }
    // Deuren, nooduitgangen, bar achterin
    for (const s of S2) for (const z of [-14, 12]) { g.box(s * (X - .12), VH + 1.2, z, .08, 2.4, 2, [.03, .03, .034], 12); g.box(s * (X - .2), VH + 2.72, z, .06, .24, .62, [.05, .8, .28], 3); g.box(s * (X - 1.6), VH + .55, z + 6, .7, 1.1, 5.4, zwart, 5); g.box(s * (X - 1.97), VH + 1, z + 6, .02, .04, 5.2, [.4, .55, 1], 3); g.box(s * (X - 1.62), VH + 1.13, z + 6, .9, .06, 5.6, kl('#4c4137'), 33); }
    // Podium
    { const [a, b, h] = DEK, w = 5.6; g.quad([-w, h, b], [w, h, b], [w, h, a], [-w, h, a], [.045, .045, .05], 43); g.quad([-w, 0, b], [w, 0, b], [w, h, b], [-w, h, b], zwart, 9); for (const s of S2) { const P = [[s * w, 0, a], [s * w, 0, b], [s * w, h, b], [s * w, h, a]]; if (s > 0) P.reverse(); g.quad(...P, zwart, 9); g.rail([s * w, h, a], [s * w, h, b - .1], 1.05, C.alu, 1.6); for (let i = 0; i < 4; i++) g.box(s * (w + .2 + i * .3), (h - i * .28) / 2, a + 1, .3, h - i * .28, 1.2, hout, 43); } g.rail([-XV + .8, 0, b + 1.75], [XV - .8, 0, b + 1.75], 1.1, C.alu, 1.1); }
  }
};
if (!AL.ZAALOK.includes('awkx')) { AL.ZAALOK.push('awkx'); Object.defineProperty(AL.ZALEN.awkx, 'uit', { get: () => !AL.ZAALOK.includes('awkx') }); }
}
