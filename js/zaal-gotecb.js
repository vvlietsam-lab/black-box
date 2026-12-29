// Gotec Club, Boiler Floor (Karlsruhe). Laadt na zaal-gotecm.js (gebruikt AL.gotecNaam). Nagebouwd van stills uit de sets op het kanaal van de club, zie ref/gotec.md.
// Assen: z- = wand met het scherm en de ring achter de dj. x- = links als je naar de dj kijkt.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 5.9, Z0 = -7, Z1 = 8.2, Y = 3.3, BX = 2.78, BO = 2.78, KZ = [-1.3, 3.2, 7.1], LW = 4.6, LY = 2.7, LZ = [Z0 + .3, 1.1], B = { z: -3.5 }, BAK = [Z0 + .35, -5.15, .3]; // langsbalken (x, onderkant), kolommen, LED (breedte, hoogte, z), booth, verhoging achter de dj
AL.GOTB = { X, Z0, Z1, Y, BX, BO, KZ, LW, LY, LZ, B, BAK }; AL.AKOE.gotecb = { m: 'beton', vol: .6, leeg: 1.3 };
const kast = (g, x, y, z, ry, rx) => { const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, 0, 'YXZ')), f = new T.Vector3(0, 0, .222).applyMatrix4(m); g.box(x, y, z, .44, .72, .44, [.022, .022, .024], 0, m); g.box(x + f.x, y + f.y, z + f.z, .4, .67, .008, [.05, .05, .053], 8.4, m); };
AL.ZALEN.gotecb = {
  n: 'Gotec, Boiler Floor', stad: 'Karlsruhe', cap: 300,
  st: 'Het LED-plafond dat doorloopt in de LED-wand, de ring, de booth, de betonbalken, de kolommen en de speakers komen uit stills van de sets op het kanaal van de club, met de ring van 90 cm en de spelers als maat. De buitenmuren, het achterste deel, de capaciteit en het aantal lampen zijn geschat.',
  d: 'De Boiler Floor van Gotec: een lage witgeverfde betonnen ruimte met een LED-plafond dat achter de dj naar beneden vouwt, en publiek rondom de booth.',
  x: X, z0: Z0, z1: Z1, trim: 2.7, nok: Y, dak: () => Y, fx: .27, fy: .22, fz: .24, z00: -6, fl: [2, 3, 2.7, -6], cr: 1.4, zlk: [.95, .92, .86], kop: .62, stil: 1,
  groot: 8, ver: 40, bundel: 20, demp: .05, doek: 14, nevel: .016, kaats: 3, ledMax: 420, drone: 2.5, start: [0, 2.4], boil: 'geen',
  kan: { foh: 0, laser: 0, co2: 0, vuur: 0, scherm: 1, hek: 0, podium: 0, pa: 'plafond', rig: 'productie', boothw: 3.2 }, vast: { type: 'midden', x: 0, z: B.z, w: 3.3, d: 1.9, h: 0, boiler: 'geen', marge: .12 },
  camN: { balkon: 'Achter in de zaal', zij: 'Naast de booth', dak: 'Onder de balken', dj: 'Achter de dj', booth: 'Camera op de booth' },
  cams: { foh: [[0, 2.38, 3.4], [0, 2.02, -7], 48], pit: [[1, 1.92, -1.2], [-.2, 2.05, -7], 76], midden: [[-1.4, 1.86, 1.4], [.3, 2.05, -6], 74], balkon: [[.4, 2.3, 7.4], [0, 1.8, -4], 58], dj: [[.05, 2.42, -6.2], [0, 1.95, 2], 84], booth: [[0, 1.42, -2.78], [0, 1.95, -7], 86], zij: [[2.1, 2.15, -3], [-3, 1.9, -3.6], 80], dak: [[-4.6, 2.55, 1.4], [.6, 1.8, -5], 76] },
  kol: KZ.flatMap(z => S2.map(s => [s * BX, z, .2])),
  in: (x, z, m = .5) => Math.abs(x) < X - m && z > Z0 + m && z < Z1 - m,
  vrij: (x, z) => (Math.abs(x) < 1.8 && z > -3.2 && z < -2.3) || (Math.abs(x) < 2.75 && z < BAK[1] + .35) || (Math.abs(x) > .95 && Math.abs(x) < 2.6 && z > -5.2 && z < -3.7) || (z > 6.6 && x < -2.9),
  loop(p, loopt) { const m = loopt ? .5 : .3; p.x = Math.max(-X + m, Math.min(X - m, p.x)); p.z = Math.max(Z0 + m + .2, Math.min(Z1 - m, p.z)); const v = Math.abs(p.x) < 2.6 && p.z < BAK[1] ? BAK[2] : 0; if (loopt) p.y = Math.max(p.y, v + 1.65); else p.y = Math.max(v + .4, Math.min(Math.abs(p.x) < BX + .3 ? 2.52 : Y - .25, p.y)); },
  mens(L, r) { for (let z = BAK[0] + .45; z < BAK[1]; z += .5) for (let x = -2.4; x < 2.5; x += .5) if (r() < .9) { const q = x + (r() - .5) * .18; L.push([q, BAK[2], z + (r() - .5) * .14, Math.atan2(-q * .6, 4) + (r() - .5) * .7, r()]); } for (const x of [-.75, .8]) L.push([x, 0, -4.5 + r() * .2, -x * .3, r()]); },
  pa(g) { for (const s of S2) { kast(g, s * 1.95, 2.02, -3, -s * .12, .2); kast(g, s * 1.95, 2.02, -3.5, PI + s * .2, .2); for (const q of [-.13, .13]) g.tube([s * 1.95 + q, 2.34, -3.24], [s * 1.95 + q, 2.62, -3.24], .018, C.steel, 0, 6); g.tube([s * 1.7, 2.62, -3.24], [s * BX, 2.62, -3.24], .028, C.steel, 0, 8); kast(g, s * 1.75, 2.5, Z1 - .35, PI, .25); AL.kastje(g, s * 2.35, .47, -2.45, 1.16, .92, .8); } },
  geo(g) { const wit = kl('#c3c1ba'), slab = kl('#b4b1a8'), balk = kl('#bdbab2'), staal = kl('#a5a39c'), rail = kl('#8b8d92'), vloer = kl('#4b4a49'), zw = C.black, grijs = kl('#6b6d70');
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], vloer, 2); g.quad([-X, Y, Z0], [X, Y, Z0], [X, Y, Z1], [-X, Y, Z1], slab, 22);
    for (const z of [Z0, Z1]) g.quad([-X, 0, z], [X, 0, z], [X, Y, z], [-X, Y, z], wit, 22); for (const s of S2) g.quad([s * X, 0, Z0], [s * X, 0, Z1], [s * X, Y, Z1], [s * X, Y, Z0], wit, 22); for (let x = -5.2; x < 5.6; x += 1.3) g.box(x, Y / 2, Z0 + .01, .02, Y, .02, grijs);
    // Langsbalken op kolommen, stalen middenrail met trekstangen in een flauwe V
    for (const s of S2) { g.box(s * BX, (BO + Y) / 2, (Z0 + Z1) / 2, .34, Y - BO, Z1 - Z0, balk, 22); for (const z of KZ) { g.box(s * BX, BO / 2, z, .3, BO, .3, wit, 22); g.box(s * BX, .05, z, .33, .1, .33, grijs); } }
    g.box(0, Y - .07, (Z0 + Z1) / 2, .12, .14, Z1 - Z0, staal, 0); g.box(0, Y - .15, (Z0 + Z1) / 2, .2, .02, Z1 - Z0, staal, 0); for (const z of [-5.2, -2, 1.7, 4.2, 6.6]) for (const s of S2) { g.tube([s * .1, 3.1, z], [s * (BX - .17), 2.9, z], .035, staal, 0, 8); g.box(s * .12, 3.1, z, .1, .16, .09, zw); g.box(s * (BX - .2), 2.9, z, .07, .14, .12, zw); } for (const z of [-3.6, 2.6, 5.4]) g.tube([-X, 3.02, z], [X, 3.02, z], .032, staal, 0, 8);
    // Kabelgoot en leidingen buiten de balken, kabels langs de balk
    for (const s of S2) { g.box(s * (BX + .62), 3.04, .6, .24, .06, 13.4, rail, 12); g.tube([s * (BX + 1.1), 3.1, Z0], [s * (BX + 1.1), 3.1, Z1], .045, wit, 0, 8); g.tube([s * (BX - .19), 2.88, Z0 + .4], [s * (BX - .19), 2.88, Z1 - .5], .014, zw, 0, 4); for (let i = 0; i < 6; i++) { const z = -4.6 + i * 2, x = s * (BX - .19); g.tube([x, 2.88, z], [x - s * .02, 2.7, z + .18], .009, zw, 0, 4); g.tube([x - s * .02, 2.7, z + .18], [x, 2.88, z + .36], .009, zw, 0, 4); } }
    // Links ramen met donkere kozijnen en een deur, rechts de nooduitgang
    for (const z of [-2.6, .4, 3.4]) { g.box(-X + .04, 1.75, z, .06, 1.7, 2, C.dark); g.box(-X + .08, 1.75, z, .03, 1.56, 1.86, [.2, .22, .23], 5); for (const q of [-.47, .47]) g.box(-X + .1, 1.75, z + q, .04, 1.6, .05, C.dark); g.box(-X + .1, 1.35, z, .04, .05, 1.9, C.dark); }
    g.box(X - .04, 1.05, 1.4, .05, 2.1, 1.7, kl('#8e8c86'), 12); g.box(X - .08, 1.05, 1.4, .02, 2.1, .02, C.dark); for (const q of [-.12, .12]) g.box(X - .1, 1.05, 1.4 + q * 2.4, .05, .04, .5, C.steel); g.box(X - .06, 2.36, 1.4, .05, .18, .46, [.04, .65, .24], 3); g.box(X - .05, 1.5, -3.4, .05, 1.1, .8, kl('#9c9a93')); g.box(-X + .5, 2.5, Z1 - .06, .46, .18, .05, [.04, .65, .24], 3);
    // Bar links achterin
    g.box(-4.4, .55, 6.9, 2.7, 1.1, .5, C.dark, 12); g.box(-4.4, 1.12, 6.9, 2.8, .05, .62, zw, 5); g.box(-4.4, 1.7, Z1 - .14, 2.4, .04, .24, C.steel); for (let i = 0; i < 10; i++) g.tube([-5.4 + i * .22, 1.72, Z1 - .14], [-5.4 + i * .22, 1.94, Z1 - .14], .03, [[.09, .05, .02], [.03, .07, .04], [.12, .12, .13]][i % 3], 5, 7);
    // Verhoging achter de dj, grijze blokken met bekergaten naast hem
    { const [a, b, h] = BAK; g.box(0, h / 2, (a + b) / 2, 5.2, h, b - a, C.dark); g.box(0, h + .01, (a + b) / 2, 5.2, .02, b - a, [.06, .06, .062], 33.5); } for (const s of S2) { g.box(s * 1.8, .52, -4.5, 1.45, 1.04, .95, grijs, 0); for (const [u, w] of [[-.4, .18], [.05, .2], [.4, -.1]]) { const c = new T.CylinderGeometry(.05, .05, .012, 16); g.add(c.translate(s * 1.8 + u, 1.045, -4.5 + w), [.01, .01, .01]); } }
    g.tube([-.72, 1.075, B.z + .9], [.72, 1.075, B.z + .9], .02, [1.4, 1.3, 1.2], 3, 8); for (const x of [-.76, .76]) g.box(x, 1.07, B.z + .9, .08, .055, .055, zw);
  }
};
if (!AL.ZAALOK.includes('gotecb')) { AL.ZAALOK.push('gotecb'); Object.defineProperty(AL.ZALEN.gotecb, 'uit', { get: () => !AL.ZAALOK.includes('gotecb') }); }
}
