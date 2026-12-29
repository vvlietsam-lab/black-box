// Awakenings Area Y, Beekse Bergen: de grote donkere tent. Aluminium portaalspanten om de 5 meter met zwart tentdoek. Laadt na zalen.js; het decor per jaar staat in shows-awky.js.
// Nok 12,5 m, dakhelling 21 graden en de hoogte van de zijtrussen zijn uit een foto van 2023 gerekend (truss van 33 cm als maat). Lengte en breedte geschat.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 20, XK = 18.9, Z0 = -42, Z1 = 33, YG = 4.3, YK = 5.3, YN = 12.5, VAK = 5, DEK = [-39.6, -32.8, 1.5];
const ry = x => { const a = Math.abs(x); return a > XK ? YG + (YK - YG) * (X - a) / (X - XK) : YN - (YN - YK) * a / XK; };
const LAMP = []; for (const x of [-12, 0, 12]) for (let z = -37; z < 32; z += 10) LAMP.push([x, ry(x) - .5, z]);
AL.AWKY = { X, Z0, Z1, YN, DEK, ry }; AL.AKOE.awky = { m: 'zwart', vol: .8, leeg: 1.4 };
// 2024 heeft dikkere rook en een foh dichter op de torens, zoals op de foto
const rigN = () => { const E = AL.app && AL.app.E; return E && E.rig && E.rig.decor || ''; }, FOH2 = [[-3.6, 2.35, -13], [1.2, 5.3, -34], 58];
const CAMS = { foh: [[.2, 2.3, 12], [0, 6.2, -7], 53], pit: [[2.8, 1.84, -26.6], [-.8, 4.4, -37], 90], midden: [[-3.4, 1.86, -8], [.8, 4.8, -32], 82], balkon: [[-3.6, 3.6, 26], [.4, 5, -8], 62], dj: [[1.5, 4.1, -38.9], [-.4, 5, -12], 84], booth: [[2.2, 3.4, -38.4], [-.2, 2.6, -34], 66], zij: [[13.6, 2, -9], [-3.4, 5.4, -31], 80], dak: [[-5.4, 9.4, 14], [.8, 4.4, -22], 72] };
AL.ZALEN.awky = {
  LAMP, n: 'Awakenings, Area Y', stad: 'Hilvarenbeek', cap: 6000,
  st: 'De nokhoogte, de helling van het dak, de vakmaat van de spanten en de truss-kaders zijn uit een foto van 2023 gerekend, met de dikte van de truss als maat. Lengte en breedte van de tent, het podium en de aantallen lampen zijn geschat.',
  d: 'De hardste tent van Awakenings: 75 meter zwart doek op aluminium spanten. In 2023 hangen er truss-kaders achter elkaar boven de vloer, in 2024 staan er steigertorens in dikke witte rook.',
  x: X, z0: Z0, z1: Z1, muurX: X, trim: 10.4, nok: YN, dak: x => ry(x) - .3, fx: .8, fy: .9, fz: 1, z00: -38, fl: [6, 9, 8, -28], cr: 1.25, zlk: [.95, 1, 1],
  groot: 30, ver: 150, bundel: 55, demp: .02, doek: 34, get nevel() { return rigN() === 'awky24' ? .0118 : .0082; }, ledbasis: .75, schermbasis: 1.1, kaats: 1.3, ledMax: 420, drone: 10.4, regie: [0, 19.5], start: [0, -2], boil: 'geen',
  kan: { foh: 1, laser: 1, co2: 1, vuur: 0, scherm: 1, pa: 'array', rig: 'productie', boothw: 7 }, vast: { type: 'kop', x: 0, z: -36.2, w: 17, d: 6.8, h: DEK[2], boiler: 'geen', marge: 0 },
  camN: { foh: 'Midden in de tent', balkon: 'Achterin, bij de regie', zij: 'Zijkant van de tent', dak: 'Onder de nok' },
  get cams() { return rigN() && rigN() !== 'awky23' ? { ...CAMS, foh: FOH2 } : CAMS; },
  in: (x, z, m = .5) => Math.abs(x) < X - 1.6 - m && z > DEK[1] + 1.9 + m && z < Z1 - 1.5 - m, vrij: (x, z) => (Math.abs(x) > 14.6 && z > 14 && z < 30),
  loop(p, loopt) { const m = loopt ? .9 : .5; p.x = Math.max(-X + m, Math.min(X - m, p.x)); p.z = Math.max(Z0 + m, Math.min(Z1 - m, p.z)); const v = p.z < DEK[1] && Math.abs(p.x) < 8.6 ? DEK[2] : 0; if (loopt) p.y = Math.max(p.y, v + 1.65); else p.y = Math.max(v + .5, Math.min(ry(p.x) - .8, p.y)); },
  mens(L, r) { for (const s of S2) { for (let i = 0; i < 12; i++) L.push([s * (4.8 + r() * 3.2), DEK[2], -39 + r() * 4.6, (r() - .5) * .8, r()]); for (let i = 0; i < 26; i++) L.push([s * (15.2 + r() * .8), 0, 14.6 + r() * 14, s * PI / 2 + (r() - .5), r()]); } },
  pa(g, rig) { const j = rig.decor; if (j === 'awky24') for (const s of S2) { AL.lijnarray(g, s * 7.4, 7.6, -30.6, s * -.1, 13, ry(7.4) - .3); } else for (const s of S2) AL.lijnarray(g, s * 9.6, 8, -31.6, s * -.1, 10, ry(9.6) - .3); for (const s of S2) AL.lijnarray(g, s * 14.8, 6.1, -30.6, s * -.3, 6, ry(14.8) - .3); for (const s of S2) AL.lijnarray(g, s * 12.6, 6.8, 2, s * -.2, 5, ry(12.6) - .3); for (let i = 0; i < 16; i++) for (const y of i < 5 || i > 10 ? [.5, 1.46] : [.5]) AL.kastje(g, (i - 7.5) * 1.4, y, DEK[1] + .7, 1.34, .94, .95); },
  geo(g) { const doek = [.23, .24, .26], alu = kl('#8b9197'), gord = kl('#6d7378'), plaat = kl('#3b3c3e'), zwart = [.024, .024, .027], kabel = [.03, .03, .033];
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], plaat, 43);
    const P = [[X, 0], [X, YG], [XK, YK], [0, YN]], n = (Z1 - Z0) / VAK;
    // Doek per vak: wand, knik en twee dakbanen
    for (let i = 0; i < n; i++) { const a = Z0 + i * VAK, b = a + VAK; for (const s of S2) for (let j = 0; j < 3; j++) { const [x0, y0] = P[j], [x1, y1] = P[j + 1], m = j === 2 ? 3 : 1; for (let k = 0; k < m; k++) { const f = k / m, h = (k + 1) / m, q = t => [s * (x0 + (x1 - x0) * t), y0 + (y1 - y0) * t], A = q(f), B = q(h), w = .85 + .3 * AL.hash(i, j * 3 + k, s), Q = [[...A, a], [...A, b], [...B, b], [...B, a]]; if (s > 0) Q.reverse(); g.quad(...Q, doek.map(v => v * w), 31); } } }
    // Portaalspanten: kokerprofiel met een lip, voetplaat, trekstang in de nok
    const balk = (a, b, z, w, h, c) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); g.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, L, h, w, c, 22, new T.Matrix4().makeRotationZ(Math.atan2(b[1] - a[1], b[0] - a[0]))); };
    for (let i = 0; i <= n; i++) { const z = Math.max(Z0 + .2, Math.min(Z1 - .2, Z0 + i * VAK)); for (const s of S2) { for (let j = 0; j < 3; j++) { const q = p => [s * (p[0] - (p[0] ? .16 : 0)), p[1] - (j ? .16 : 0)]; balk(q(P[j]), q(P[j + 1]), z, .13, .28, alu); } g.box(s * (X - .2), .03, z, .6, .06, .5, C.steel); balk([s * 2.6, ry(2.6) - .3], [0, YN - 1.55], z, .05, .05, gord); } g.box(0, YN - .5, z, .16, .9, .16, alu, 22); }
    // Gordingen en windverband
    for (const s of S2) { for (const x of [4.7, 9.4, 14.1, 18.9]) g.box(s * x, ry(x) - .14, (Z0 + Z1) / 2, .09, .1, Z1 - Z0, gord, 22); for (const i of [1, 7, 13]) for (const q of [0, 1]) { const a = Z0 + (i + q) * VAK, b = Z0 + (i + 1 - q) * VAK; g.tube([s * 18.6, ry(18.6) - .2, a], [s * 9.4, ry(9.4) - .2, b], .014, gord, 0, 4); g.tube([s * 9.4, ry(9.4) - .2, a], [s * .3, ry(.3) - .2, b], .014, gord, 0, 4); } }
    // Kopgevels met staanders
    for (const [z, e] of [[Z0, 1], [Z1, -1]]) { const Q = [[-X, 0], [X, 0], [X, YG], [XK, YK], [0, YN], [-XK, YK], [-X, YG]].map(p => [p[0] * e, p[1]]); for (let i = 1; i < 6; i++) g.quad([...Q[0], z], [...Q[i], z], [...Q[i + 1], z], [...Q[i + 1], z], e > 0 ? [.05, .052, .058] : doek, e > 0 ? 9 : 31); for (let x = -15; x <= 15; x += 5) g.box(x, ry(x) / 2, z + e * .12, .14, ry(x), .14, alu, 22); g.box(0, 4.3, z + e * .13, X * 2, .12, .1, alu, 22); }
    // Uitgangen, bars langs de zijkant achterin, kabels in de nok
    for (const s of S2) { for (const z of [-19.5, 5.5]) { g.box(s * (X - .1), 1.25, z, .06, 2.5, 2.4, [.028, .028, .031], 12); g.box(s * (X - .22), 2.8, z, .06, .24, .62, [.05, .8, .28], 3); } g.box(s * 16.6, .56, 22, .6, 1.12, 14, zwart, 12); g.box(s * 16.5, 1.15, 22, .85, .06, 14.2, kl('#4c4137'), 33); g.box(s * 16.28, 1.02, 22, .02, .04, 13.8, [.5, .5, .56], 3); for (let i = 0; i < 6; i++) { g.box(s * 19, 1, 16 + i * 2.4, .6, 1.95, 1.2, C.black); g.box(s * 18.68, 1.1, 16 + i * 2.4, .02, 1.5, 1, [.42, .5, .6], 6.7); } g.tube([s * .5, YN - .6, Z0 + 1], [s * .5, YN - .6, Z1 - 1], .05, kabel, 0, 5); g.tube([s * 9.2, ry(9.2) - .34, Z0 + 1], [s * 9.2, ry(9.2) - .34, Z1 - 1], .04, kabel, 0, 5); }
    // Podium met zwarte rok, trap en hek
    { const [a, b, h] = DEK, w = 8.6; g.quad([-w, h, b], [w, h, b], [w, h, a], [-w, h, a], [.045, .045, .05], 43); g.quad([-w, 0, b], [w, 0, b], [w, h, b], [-w, h, b], zwart, 9); for (const s of S2) { const Q = [[s * w, 0, a], [s * w, 0, b], [s * w, h, b], [s * w, h, a]]; if (s > 0) Q.reverse(); g.quad(...Q, zwart, 9); g.rail([s * w, h, a], [s * w, h, b - .1], 1.05, C.alu, 1.6); for (let i = 0; i < 5; i++) g.box(s * (w + .2 + i * .3), (h - i * .28) / 2, a + 1, .3, h - i * .28, 1.2, [.07, .07, .075], 43); } g.rail([-17, 0, b + 1.8], [17, 0, b + 1.8], 1.1, C.alu, 1.1); g.quad([-17, 0, Z0 + 1], [-w - 2.4, 0, Z0 + 1], [-w - 2.4, 5, Z0 + 1], [-17, 5, Z0 + 1], zwart, 9); g.quad([w + 2.4, 0, Z0 + 1], [17, 0, Z0 + 1], [17, 5, Z0 + 1], [w + 2.4, 5, Z0 + 1], zwart, 9); }
  }
};
if (!AL.ZAALOK.includes('awky')) { AL.ZAALOK.push('awky'); Object.defineProperty(AL.ZALEN.awky, 'uit', { get: () => !AL.ZAALOK.includes('awky') }); }
}
