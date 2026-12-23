// Warehouse Elementenstraat, hoofdzaal. Gemeten op foto's (raster 6 x 6 m, onderkant balk 4,7 m, plafond 5,15 m). Laadt na zalen.js, heeft materiaal 21 en 22 nodig.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const RIJ = [-19.4, -13.4, -7.4, -1.4, 4.6, 10.6, 16.6], KX = 3;
const deur = (g, x, z, ry) => { const m = new T.Matrix4().makeRotationY(ry), p = (a, b) => { const v = new T.Vector3(a, 0, b).applyMatrix4(m); return [x + v.x, z + v.z]; }; for (const q of S2) { const [a, b] = p(q * .5, .05); g.box(a, 1.06, b, .97, 2.12, .06, [.05, .052, .056], 0, m); const [c, d] = p(q * .5, .1); g.box(c, 1.05, d, .7, .05, .05, C.alu, 0, m); } const [e, f] = p(0, .08); g.box(e, 2.4, f, .5, .2, .06, [.04, .75, .26], 3, m); };
AL.ZALEN.elementen = { kaats: 1.7,
  n: 'Elementenstraat', stad: 'Amsterdam', cap: 3000,
  st: 'De capaciteit (hele pand) is officieel, kolommen, balken en hoogte zijn op foto\'s gemeten en de lengte is geschat.',
  d: 'Een oude pindafabriek: laag beton, balken in een raster en twee rijen kolommen tussen het publiek.',
  x: 9, z0: -21, z1: 18, trim: 4.15, nok: 5.15, fx: .42, fy: .335, fz: .6, fl: [3.4, 6, 4.95, -15], stH: .8, boil: 'klein', pal: 'beton',
  kan: { foh: 0, laser: 1, co2: 0, vuur: 0, scherm: 1, pa: 'plafond', rig: 'productie' },
  // Vaste huisrig: twee lange trussen langs de kolommen, vier dwarstrussen met bewegende lampen
  huis: [...S2.map((s, i) => ({ id: i + 1, t: 'truss', x: s * 2.3, y: 4.25, z: -2, ry: 90, rz: 0, L: 22, k: 6, h: 0, w: 0, led: 0 })), ...[-11.5, -5.5, .5, 6.5].map((z, i) => ({ id: i + 3, t: 'truss', x: 0, y: 4.25, z, ry: 0, rz: 0, L: 4.4, k: 2, h: 0, w: 0, led: 0 }))],
  // Lichtbaan van vloer tot balk op elke kolom, zoals op de foto's van de hoofdzaal. Dat het er twee per kolom zijn en hoe breed is geschat
  paal: RIJ.slice(1).flatMap((z, i) => S2.flatMap(s => S2.map(e => ({ x: s * KX, z: z + e * .3, y0: .3, y1: 3.8, k: i, s, e })))),
  kol: RIJ.flatMap(z => S2.map(s => [s * KX, z, .29])),
  geo(g) {
    const { x: X, z0, z1, nok: H } = this, zm = (z0 + z1) / 2, L = z1 - z0, wand = kl('#c9c6be'), balk = kl('#b4b0a7'), kolm = kl('#a3a099'), zwart = [.03, .031, .034];
    g.quad([-X, 0, z1], [X, 0, z1], [X, 0, z0], [-X, 0, z0], kl('#565350'), 2); g.quad([-X, H, z0], [X, H, z0], [X, H, z1], [-X, H, z1], zwart);
    for (const s of S2) { g.quad([s * X, 0, z0], [s * X, 0, z1], [s * X, H, z1], [s * X, H, z0], wand, 21); for (const z of RIJ) g.box(s * (X - .1), 2.35, z, .2, 4.7, .4, wand, 22); }
    g.quad([-X, 0, z0], [X, 0, z0], [X, H, z0], [-X, H, z0], zwart); g.quad([-X, 0, z1], [X, 0, z1], [X, H, z1], [-X, H, z1], wand, 21);
    // Hoofdbalken over de kolomrijen, dwarsbalken op elke kolom en er precies tussenin
    for (const s of S2) g.box(s * KX, 4.915, zm, .36, .47, L - .04, balk, 22);
    for (let i = 0; i < 13; i++) { const z = RIJ[0] + i * 3; for (const [a, b] of [[-X, -KX - .18], [-KX + .18, KX - .18], [KX + .18, X]]) g.box((a + b) / 2, 4.93, z, b - a, .44, .3, balk, 22); }
    // Kolommen: betonnen kern, tot 3,9 m bekleed met vlakke platen en donkere hoekprofielen
    for (const [x, z] of this.kol) { g.box(x, 4.3, z, .4, .8, .4, balk, 22); g.box(x, 1.95, z, .54, 3.9, .54, kolm, 22); for (const a of S2) for (const b of S2) g.box(x + a * .262, 1.95, z + b * .262, .05, 3.92, .05, [.07, .072, .076]); g.box(x, 3.91, z, .58, .05, .58, C.dark); g.box(x, .06, z, .58, .12, .58, C.dark); }
    // Kabelgoot onder de dwarsbalken, leidingen, TL-bakken
    for (const z of [-10.4, -4.4, 1.6, 7.6]) { g.box(0, 4.63, z + .32, 2 * X - .4, .025, .2, C.alu); for (const q of S2) g.box(0, 4.66, z + .32 + q * .1, 2 * X - .4, .07, .012, C.alu); g.tube([-X + .2, 4.72, z + .5], [X - .2, 4.72, z + .5], .035, C.steel, 0, 6); for (let x = -8; x <= 8; x += 2) g.tube([x, 4.64, z + .32], [x, H, z + .32], .008, C.alu, 0, 3); }
    for (const x of [-6, 0, 6]) for (let i = 0; i < 12; i++) { const z = RIJ[0] + 1.5 + i * 3; if (z > z1 - 1 || (i + (x ? 1 : 0)) % 2) continue; g.box(x, 5.02, z, 1.5, .08, .16, [.5, .5, .48]); g.box(x, 4.97, z, 1.44, .02, .05, [2.6, 2.5, 2.3], 6); }
    for (const s of S2) { g.tube([s * 7.6, 4.55, z0 + .3], [s * 7.6, 4.55, z1 - .3], .16, C.alu, 0, 12); for (let z = z0 + 2; z < z1; z += 4) g.box(s * 7.6, 4.72, z, .04, .36, .05, C.steel); }
    // Luidsprekerkasten met hoorn aan de nokbalk, naast de kolommen
    for (const z of [-7.4, 4.6]) for (const s of S2) { const x = s * 2.3; g.box(x, 3.45, z - .1, .62, .8, .5, [.045, .046, .05]); g.box(x, 3.66, z + .16, .5, .24, .02, [.012, .012, .013]); g.box(x, 3.28, z + .16, .5, .34, .02, [.08, .082, .086], 8); for (const q of S2) g.tube([x + q * .26, 3.85, z - .1], [x + q * .26, 4.7, z - .1], .008, C.alu, 0, 4); }
    // Bar in de rechterbeuk achterin, deuren en doorgangen naar de andere ruimtes
    g.box(8.1, .55, 12.4, .5, 1.1, 6, [.04, .041, .044]); g.box(8.05, 1.13, 12.4, .7, .06, 6.1, C.steel); g.box(8.93, 2, 12.4, .1, 1.5, 5.6, [.05, .05, .054]); for (let i = 0; i < 3; i++) g.box(8.8, 1.5 + i * .45, 12.4, .22, .03, 5.4, C.alu);
    deur(g, 8.95, 3, -Math.PI / 2); deur(g, -8.95, -6, Math.PI / 2); deur(g, -5.5, 17.94, Math.PI);
    g.box(-8.97, 1.5, 7.6, .06, 3, 3.6, [.008, .008, .009]); for (const q of S2) g.box(-8.92, 1.5, 7.6 + q * 1.86, .16, 3, .12, C.dark); g.box(-8.92, 3.06, 7.6, .16, .12, 3.84, C.dark);
    // Zwart achterdoek achter de booth
    { let P = null; for (let i = 0; i <= 60; i++) { const x = -4.6 + i * .1533, z = z0 + .22 + .06 * Math.sin(i * 1.45); if (P) g.quad([P[0], .04, P[1]], [x, .04, z], [x, 4.6, z], [P[0], 4.6, P[1]], [.016, .016, .018], 9); P = [x, z]; } }
  }
};
}
