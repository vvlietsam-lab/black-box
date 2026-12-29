// Hangar DS (Espace DS), Bordeaux. Laadt na zalen.js en shows-ahoy.js. Zaal 24 x 27 m van het ontruimingsplan, de rest van stills van avonden in de zaal, zie ref/hangards.md.
// Assen: z- = wand achter het podium, x+ = rechts vanuit het publiek (kant van de gang en de bar naast het podium).
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 12, Z0 = -13.5, Z1 = 13.5, Y = 7, TR = 6.4, XT = 5.3, ZF = -8.9, GX = 9.9, GZ = -3.3; // muren, plafond, trussen (hoogte, zijlijn, voortruss), gang rechts
const DK = { x: 6.3, z0: -11.95, z1: -8.6, h: 1.2 }, TV = [7.7, ZF], TA = [7, -12.3]; // podium, voorste en achterste torens
AL.HGDS = { X, Z0, Z1, Y, TR, XT, ZF, DK, TV, TA }; AL.AKOE.hangards = { m: 'staal', vol: .95, leeg: 1.9 };
// Vierkante truss tussen twee punten: vier buizen en zigzag op vier vlakken
const truss = AL.HGDS.truss = (g, a, b, w, k, t = 0, vak = .5) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(); d.divideScalar(L); const u = Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), s = d.clone().cross(u).normalize(), v = s.clone().cross(d).normalize(), h = w / 2, p = (i, f) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4]; return A.clone().addScaledVector(d, f * L).addScaledVector(s, q[0] * h).addScaledVector(v, q[1] * h).toArray(); }, n = Math.max(1, Math.round(L / vak)); for (let i = 0; i < 4; i++) { g.tube(p(i, 0), p(i, 1), .025, k, t, 5); for (let j = 0; j < n; j++) g.tube(p(i + j % 2, j / n), p(i + 1 - j % 2, (j + 1) / n), .011, k, t, 3); } };
// Letters van het doek voor de dj-tafel, als strepen in een vak van 1 x 1
const LT = { H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], A: [[0, 0, .5, 1], [.5, 1, 1, 0]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, .5], [1, .5, .5, .5]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .45], [1, .45, 0, .45], [.55, .45, 1, 0]], D: [[0, 0, 0, 1], [0, 1, .8, 1], [.8, 1, 1, .8], [1, .8, 1, .2], [1, .2, .8, 0], [.8, 0, 0, 0]], S: [[1, 1, 0, 1], [0, 1, 0, .5], [0, .5, 1, .5], [1, .5, 1, 0], [1, 0, 0, 0]] };
const tekst = (g, s, x, y, z, b, h, sp, d, k, t) => { for (const c of s) { if (LT[c]) for (const [x0, y0, x1, y1] of LT[c]) { const P = [x + x0 * b, y + y0 * h], Q = [x + x1 * b, y + y1 * h], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / L * d / 2, (Q[1] - P[1]) / L * d / 2]; g.quad([P[0] - u[0] + u[1], P[1] - u[1] - u[0], z], [Q[0] + u[0] + u[1], Q[1] + u[1] - u[0], z], [Q[0] + u[0] - u[1], Q[1] + u[1] + u[0], z], [P[0] - u[0] - u[1], P[1] - u[1] + u[0], z], k, t); } x += c === ' ' ? sp * .55 : sp; } };
AL.ZALEN.hangards = {
  n: 'Hangar DS', stad: 'Bordeaux', cap: 700,
  st: 'De zaal is 24 bij 27 meter volgens het ontruimingsplan en 700 man is de capaciteit die de verhuurder opgeeft. Hoogte, podium, trussen en lampen zijn opgemeten van beelden van avonden in de zaal.',
  d: 'Een zwarte bedrijfshal in Bordeaux-Nord met drie lange trussen vol schuine lichtbalken boven de vloer en een podium dat bijna in het publiek staat.',
  x: X, z0: Z0, z1: Z1, trim: TR, nok: Y, dak: () => Y, fx: .55, fy: .55, fz: .48, z00: -12.4, fl: [4.8, 5.4, 6.92, -9], cr: 1.35, zlk: [1, .94, .84], kop: .74,
  groot: 14, ver: 80, bundel: 34, demp: .034, doek: 28, nevel: .0105, kaats: 1.7, ledMax: 420, drone: 6.2, start: [0, 2], boil: 'geen',
  kan: { foh: 0, laser: 1, co2: 0, vuur: 0, scherm: 1, pa: 'array', rig: 'productie', boothw: 3.7 }, vast: { type: 'kop', x: 0, z: (DK.z0 + DK.z1) / 2, w: DK.x * 2, d: DK.z1 - DK.z0, h: DK.h, boiler: 'geen', marge: 0 },
  kol: [...S2.flatMap(s => [[s * TV[0], TV[1], .3], [s * TA[0], TA[1], .3]])],
  camN: { foh: 'Achterin, hoog', pit: 'Voor het podium', midden: 'Tussen het publiek', balkon: 'Achter bij de bar', zij: 'Naast het podium', dak: 'Tussen de trussen' },
  cams: { foh: [[0, 5.4, 11.8], [0, 3.35, -12], 43], pit: [[.3, 3.3, -.6], [0, 3, -11], 52], midden: [[3.3, 2.05, 4.6], [.9, 4.1, -10], 58], balkon: [[-8.6, 2.5, 11.6], [1.2, 3.4, -9], 72], dj: [[-1.5, 3.15, -11.5], [.5, 2.7, 6], 82], booth: [[1.7, 3, -10.9], [-.3, 2.2, -8.9], 64], zij: [[-10.6, 2.6, -5.4], [1.5, 2.9, -10.4], 74], dak: [[3.1, 6, 8.4], [-.8, 2.6, -9], 74] },
  in: (x, z, m = .5) => x > -X + m && x < (z > GZ - m ? GX : X) - m && z > Z0 + m && z < Z1 - m,
  vrij: (x, z) => (x > 9.2 && z < -7.4) || z > 12.7 || (Math.abs(Math.abs(x) - 7.5) < 1.5 && z < -7.1 && z > -9.6),
  loop(p, loopt) { const m = loopt ? .7 : .4; p.z = Math.max(Z0 + m, Math.min(Z1 - m, p.z)); p.x = Math.max(-X + m, Math.min((p.z > GZ - m ? GX : X) - m, p.x)); const v = Math.abs(p.x) < DK.x && p.z > DK.z0 && p.z < DK.z1 ? DK.h : 0; if (loopt) p.y = Math.max(p.y, v + 1.65); else p.y = Math.max(v + .5, Math.min(Y - .3, p.y)); },
  // Publiek tot tegen de truss voor het podium, erachter langs en een paar man op het podium zelf
  mens(L, r) { const zet = (x, y, z, b = .6) => { const X1 = x + (r() - .5) * .22, Z = z + (r() - .5) * .2; L.push([X1, y, Z, Math.atan2(-X1, -9.6 - Z) + (r() - .5) * b, r()]); }; for (let z = -7.6; z < -6.7; z += .5) for (let x = -4.8; x < 4.9; x += .52) if (r() < .95) zet(x, 0, z); for (let x = -6; x < 6.1; x += .55) for (const z of [-12.35, -12.85]) if (r() < .8) zet(x, 0, z); for (const s of S2) for (const [x, z] of [[4.3, -10.9], [4.9, -10.2], [4.1, -10], [5.5, -11], [3.6, -11.3]]) if (r() < .8) zet(s * x, DK.h, z, .9); },
  // Tops aan de voorste torens en monitoren op palen zijn gezien. De subs zijn een aanname
  pa(g) { const m = a => new T.Matrix4().makeRotationY(a); for (const s of S2) { for (const [y, q] of [[3.75, -.3], [4.6, -.3]]) AL.kastje(g, s * 6.95, y, ZF + .35, .72, .78, .6, m(s * q)); for (let i = 0; i < 2; i++) for (const y of [.46, 1.38]) AL.kastje(g, s * (7.15 + i * 1.24), y, -8.1, 1.2, .9, .9); g.tube([s * 2.35, DK.h, -9.1], [s * 2.35, DK.h + 1.15, -9.1], .025, C.black, 0, 6); AL.kastje(g, s * 2.35, DK.h + 1.52, -9.1, .46, .76, .46, m(PI - s * -.9)); } },
  geo(g) { const muur = [.026, .026, .028], blok = [.034, .034, .037], plaf = [.036, .035, .036], staal = [.05, .05, .054], vloer = kl('#4a4947'), W = (a, b, y0 = 0, y1 = Y, k = muur, t = 14) => g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], k, t);
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], vloer, 2); g.quad([-X, Y, Z0], [X, Y, Z0], [X, Y, Z1], [-X, Y, Z1], plaf, 0);
    W([-X, Z0], [X, Z0]); W([-X, Z1], [-X, Z0]); W([X, Z0], [X, GZ]); W([X, GZ], [GX, GZ]); W([GX, GZ], [GX, Z1]); W([GX, Z1], [-X, Z1]);
    // Cellenplafond: raster van latten met ronde inbouwspots
    for (let x = -11.4; x < X; x += 1.2) g.box(x, Y - .02, 0, .035, .04, Z1 - Z0, [.02, .02, .021]); for (let z = -12.9; z < Z1; z += 1.2) g.box(0, Y - .02, z, 2 * X, .04, .035, [.02, .02, .021]);
    for (const x of [-9, -2.6, 2.6, 9]) for (const z of [-9.6, -4.8, 0, 4.8, 9.6]) { const c = new T.CylinderGeometry(.16, .16, .03, 14); g.add(c.translate(x > 5 && z > GZ ? 8.4 : x, Y - .05, z), [.9, .82, .68], 6); }
    // Zwart geverfde betonblokken achter het podium en pilasters langs de zijmuren
    for (let i = 0; i < 5; i++) g.box(0, 1.2 + i * 1.2, Z0 + .02, 2 * X, .03, .03, blok); for (let i = 0; i < 12; i++) g.box(-11 + i * 2, 3.5, Z0 + .02, .03, Y, .03, blok);
    for (const z of [-7, -1, 5.1, 9.7]) { g.box(-X + .14, Y / 2, z, .28, Y, .36, blok); if (z < GZ) g.box(X - .14, Y / 2, z, .28, Y, .36, blok); else g.box(GX - .1, Y / 2, z, .2, Y, .36, blok); }
    // Witte dubbele deur achter de dj, nooddeur links met bordje
    for (const q of [-1.05, 0]) g.box(q + .02, 1.2, Z0 + .06, 1, 2.4, .05, [.3, .31, .32]); g.box(0 - .5, 2.7, Z0 + .07, .42, .16, .05, [.8, .1, .03], 3);
    g.box(-X + .05, 1.15, -9.6, .06, 2.3, 1.2, [.3, .32, .34]); for (const [x, z, a] of [[-X + .07, -9.6, 1], [3.2, Z1 - .07, 0], [-3.4, Z1 - .07, 0], [GX - .07, 1.8, 1]]) g.box(x, 2.62, z, a ? .05 : .52, .2, a ? .52 : .05, [.05, .8, .3], 3);
    // Bar rechts naast het podium: toog, verlichte achterwand met flessen, luifel
    g.box(10.15, .55, -10.6, .5, 1.1, 5, [.03, .03, .032], 12); g.box(10.1, 1.12, -10.6, .72, .05, 5.1, [.09, .09, .1], 5); g.box(11, 2.55, -10.6, 2, .22, 5.2, [.03, .03, .032]); g.box(11.2, 2.42, -10.6, .1, .04, 4.6, [.9, .66, .4], 3); g.quad([X - .1, .9, -12.9], [X - .1, .9, -8.3], [X - .1, 2.35, -8.3], [X - .1, 2.35, -12.9], [.13, .09, .055], 3);
    for (const y of [1.15, 1.6, 2.05]) { g.box(X - .25, y, -10.6, .24, .03, 4.5, staal); for (let i = 0; i < 24; i++) g.box(X - .25, y + .14, -12.6 + i * .175, .06, .24, .06, [[.24, .08, .02], [.03, .12, .05], [.2, .2, .22]][i * 7 % 3], 5); }
    // Achterwand: doorgangen naar entree en bar, verlichte luiken op ooghoogte en twee schermen erboven
    for (const [x, w] of [[4.1, 2.4], [-3.4, 1.8]]) { g.box(x, 1.15, Z1 - .06, w, 2.3, .06, [.008, .008, .009]); g.box(x, 2.36, Z1 - .08, w + .2, .1, .08, staal); } for (const [x, w] of [[6.2, .8], [7.5, .9], [8.9, 1.1], [-5.6, .9], [-7.1, .9]]) { g.box(x, 2.05, Z1 - .05, w + .14, .84, .05, staal); g.box(x, 2.05, Z1 - .08, w, .7, .03, [1.15, 1, .62], 3); g.box(x, 1.84, Z1 - .11, w, .05, .03, [.1, .08, .05]); for (let i = 0; i < 4; i++) g.box(x - w * .36 + i * w * .24, 1.97, Z1 - .11, .06, .22, .03, [.05, .07, .05]); g.box(x, 1.58, Z1 - .2, w + .3, .05, .4, staal); }
    for (const x of [8.9, -.4]) { g.box(x, 3.3, Z1 - .1, 1.35, .8, .07, C.black); g.box(x, 3.3, Z1 - .145, 1.27, .72, .02, [.32, .62, .85], 3); }
    // Torens: zwart ingepakt tot 2,8 m, daarboven open truss. Hijspunten van de trussen
    for (const [x, z, w] of [[TV[0], TV[1], .4], [TA[0], TA[1], .3]]) for (const s of S2) { g.box(s * x, 1.4, z, w, 2.8, w, [.02, .02, .022]); g.box(s * x, .04, z, w + .5, .08, w + .5, staal); truss(g, [s * x, 2.8, z], [s * x, TR - .15, z], w - .06, C.alu); }
    for (const s of S2) truss(g, [s * TA[0], TR - .3, TA[1]], [s * TV[0], TR - .3, TV[1]], .28, C.alu);
  }
};
if (!AL.ZAALOK.includes('hangards')) { AL.ZAALOK.push('hangards'); Object.defineProperty(AL.ZALEN.hangards, 'uit', { get: () => !AL.ZAALOK.includes('hangards') }); }
// Eigen podium: deel van 12,6 x 3,35 m met hek achter, trappen op de voorhoeken, trusskooi rond de dj en een lage truss als dranghek
const oud = AL.stageGeo; AL.stageGeo = (rig, on) => { if (AL.HALL.id !== 'hangards') return oud(rig, on); const g = new AL.Geo(), D = DK, h = D.h, d = D.z1 - D.z0, zm = (D.z0 + D.z1) / 2; rig.booth = { x: 0, z: D.z1 - 1, f: 0, y: on.podium ? h : 0 };
  if (on.podium) { g.box(0, h - .05, zm, D.x * 2, .1, d, C.deck, 5); g.box(0, h / 2 - .05, zm, D.x * 2 - .1, h - .1, d - .1, C.black); g.box(0, h - .06, D.z1, D.x * 2, .12, .03, C.alu); for (let i = -3; i < 3; i++) g.rail([i * 2 + .08, h, D.z0 + .06], [i * 2 + 1.92, h, D.z0 + .06], 1.1, C.alu, 1.84);
    for (const s of S2) { g.rail([s * (D.x - .05), h, D.z0 + .1], [s * (D.x - .05), h, D.z1 - .1], 1.1, C.alu, 1.6); for (let i = 0; i < 5; i++) g.box(s * 5.65, h - (i + 1) * h / 6, D.z1 + .15 + i * .26, 1.1, .05, .28, C.alu); for (const q of [5.08, 6.22]) g.rail([s * q, h, D.z1], [s * q, .1, D.z1 + 1.35], 1, C.alu, 1); } }
  if (on.booth && on.podium) { for (const s of S2) { truss(g, [s * 2.85, h + 1, D.z1 - .05], [s * 2.85, h + 1, D.z1 - 2.2], .29, C.alu, 50); for (const z of [D.z1 - .15, D.z1 - 2.05]) truss(g, [s * 2.85, h, z], [s * 2.85, h + .86, z], .29, C.alu, 50); } truss(g, [-2.6, h + 1, D.z1 - 2.45], [1.4, h + 1, D.z1 - 2.45], .29, C.alu, 50); for (const x of [-2.4, 1.25]) truss(g, [x, h, D.z1 - 2.45], [x, h + .86, D.z1 - 2.45], .29, C.alu, 50);
    // Het doek van de zaal voor de tafel
    const z = D.z1 + .03; g.box(0, 1.52, z, 3.84, 1.42, .02, [.012, .03, .05]); tekst(g, 'HANGAR DS', -1.6, 1.72, z + .025, .27, .27, .375, .045, [.3, .36, .42], 3); for (const [y, w] of [[1.42, 1.9], [1.24, 1.2]]) for (let i = 0; i < Math.round(w / .1); i++) if (i % 9 !== 8) g.box(-w / 2 + (i + .5) * .1, y, z + .02, .06, y > 1.3 ? .1 : .06, .006, [.16, .19, .23], 3); }
  if (on.hek) { truss(g, [-4.9, .9, -8.12], [4.9, .9, -8.12], .29, C.alu, 50); for (const x of [-4.7, -2.35, 0, 2.35, 4.7]) g.box(x, .38, -8.12, .3, .76, .3, C.black); }
  const q = AL.HGDS.decor[rig.decor]; if (q) q(g, rig); return g.build(); };
AL.HGDS.decor = {};
}
