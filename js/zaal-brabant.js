// Brabanthallen 's-Hertogenbosch, Hal 1. Laadt na zalen.js, gebruikt materiaal 22 (elementen) en 34 (golfplaat, thuishaven).
// Officieel (technische factsheet Libema): 114,1 x 81,7 m, onderkant dak 17 m, onderkant spant 12 m, zes spanten, 14.200 staand, transportdeuren tot 4,9 x 4,4 m.
// Dat de mainstage van Masters of Hardcore in Hal 1 staat is afgeleid: alleen deze hal is breed en hoog genoeg voor wat er op de foto's staat.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 40.85, Z0 = -48, Z1 = 66.1, H = 17, HO = 12, NS = 6, STAP = 114.1 / 7, ZS = i => Z0 + STAP * (i + 1), VX = 81.7 / 10;
const BAR = [[-37.6, 34, 1.6, 9], [37.6, 34, 1.6, 9], [37.6, 6, 1.6, 6]]; // x, z, halve breedte, halve lengte
AL.ZALEN.brabant = {
  n: 'Brabanthallen', stad: '\'s-Hertogenbosch', cap: 14200,
  st: 'Lengte, breedte, dakhoogte, het aantal spanten en de capaciteit van Hal 1 zijn officieel. De plek van spanten, deuren en bars is geschat.',
  d: 'Hal 1: bijna een hectare beton zonder kolommen in het publiek, onder zes enorme stalen spanten.',
  x: X, z0: Z0, z1: Z1, trim: 11.8, nok: H, dak: () => H - .2, fx: 1.75, fy: .95, fz: 1.6, z00: -44.4, fl: [16, 22, 15.9, -35], cr: .96, zlk: [.95, .98, 1],
  groot: 46, ver: 210, bundel: 130, demp: .012, doek: 85, nevel: .006, kaats: 3.8, ledMax: 460, drone: 11,
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' },
  camN: { balkon: 'Achterin, hoog', zij: 'Zijkant', dak: 'Onder de spanten' },
  cams: { foh: [[2.4, 3.6, 16], [0, 6.6, -34], 56], pit: [[8.5, 1.82, -20], [-1, 6.4, -36], 84], midden: [[-11, 1.86, -3], [1, 7, -36], 72], balkon: [[14, 9.4, 58], [-1, 5.5, -20], 46], zij: [[34.5, 5.2, -6], [-6, 5.6, -34], 70], dak: [[13, 11.2, 12], [-2, 3.4, -30], 72] },
  vrij(x, z) { for (const b of BAR) if (Math.abs(x - b[0]) < b[2] + 1.6 && Math.abs(z - b[1]) < b[3] + .6) return 1; for (const k of this.blok || []) if (Math.abs(x - k[0]) < k[2] + .5 && Math.abs(z - k[1]) < k[3] + .5) return 1; return Math.abs(x) > X - 1.5 ? 1 : 0; },
  pa(g, rig) { const s = rig.stage, A = AL.lijnarray, mid = s.type === 'midden'; if (mid) for (const a of S2) for (const b of S2) A(g, a * 10, 11.2, s.z + b * 10, Math.atan2(a, b), 14, HO); else { const z = s.z + s.d / 2 + 1.5; for (const k of S2) { A(g, k * 11.4, 11.3, z, k * .04, 18, HO); A(g, k * 25, 11, z - .4, k * .16, 13, HO); for (let i = 0; i < 6; i++) for (const y of [.46, 1.4]) AL.kastje(g, k * (12.6 + i * 1.28), y, z - .3, 1.22, .92, .95); } for (let i = 0; i < 12; i++) AL.kastje(g, (i - 5.5) * 1.4, .46, z - .5, 1.22, .92, .95); }
    for (const k of S2) { A(g, k * 13, 11, 3, k * .03, 11, HO); A(g, k * 13, 11, 34, k * .03, 9, HO); } },
  geo(g) {
    const wand = kl('#3a3c40'), wandL = kl('#6c6b68'), staal = [.078, .08, .088], bal = [.1, .102, .11], dak = kl('#2c2e32'), L = Z1 - Z0, zm = (Z0 + Z1) / 2, l = (a, b, r, k = 4) => g.tube(a, b, r, staal, 0, k);
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], kl('#8b8984'), 2); g.quad([-X, H, Z0], [X, H, Z0], [X, H, Z1], [-X, H, Z1], dak, 34.49);
    // Wanden: betonnen plint, daarboven sandwichpanelen
    for (const s of S2) { g.quad([s * X, 0, Z0], [s * X, 0, Z1], [s * X, 2.4, Z1], [s * X, 2.4, Z0], wandL, 22); g.quad([s * X, 2.4, Z0], [s * X, 2.4, Z1], [s * X, H, Z1], [s * X, H, Z0], wand, 14); g.box(s * (X - .05), 2.4, zm, .1, .12, L, C.steel); }
    for (const z of [Z0, Z1]) { g.quad([-X, 0, z], [X, 0, z], [X, 2.4, z], [-X, 2.4, z], wandL, 22); g.quad([-X, 2.4, z], [X, 2.4, z], [X, H, z], [-X, H, z], wand, 14); }
    // Zes vakwerkspanten over de volle breedte: zware onderregel op 12 m, staanders om de 8 m, diagonalen, kolommen tegen de wand
    const profiel = (x0, x1, y, z, h, b) => { g.box((x0 + x1) / 2, y - h / 2 + .03, z, x1 - x0, .06, b, bal); g.box((x0 + x1) / 2, y + h / 2 - .03, z, x1 - x0, .06, b, bal); g.box((x0 + x1) / 2, y, z, x1 - x0, h, .05, bal); };
    for (let i = 0; i < NS; i++) { const z = ZS(i); profiel(-X, X, HO + .28, z, .56, .5); profiel(-X, X, H - .55, z, .46, .44); for (let k = 0; k <= 10; k++) { const x = -X + k * VX; if (k && k < 10) g.box(x, 14.4, z, .22, 4, .24, bal); if (k < 10) { const u = k < 5, a = [u ? x : x + VX, HO + .5, z], b = [u ? x + VX : x, H - .75, z]; for (const q of [-.1, .1]) g.tube([a[0], a[1], z + q], [b[0], b[1], z + q], .075, bal, 0, 5); g.box(u ? x + .3 : x + VX - .3, HO + .75, z, .7, .5, .05, bal); } }
      for (const s of S2) { g.box(s * (X - .3), HO / 2, z, .5, HO, .34, bal); g.box(s * (X - .3), .5, z, .62, 1, .5, [.5, .38, .03]); } }
    // Gordingen, langsliggers en windverbanden
    for (let k = 1; k < 10; k++) { const x = -X + k * VX; g.box(x, H - .36, zm, .2, .34, L, bal); if (k % 2) g.tube([x, HO + .5, Z0], [x, HO + .5, Z1], .07, bal, 0, 5); } for (let z = Z0 + STAP / 3; z < Z1; z += STAP / 3) g.box(0, H - .16, z, 2 * X, .16, .1, bal);
    for (let i = -1; i < NS; i++) { const a = Z0 + STAP * (i + 1), b = a + STAP; for (const s of S2) for (const k of [1, 3]) { l([s * k * VX, H - .55, a], [s * (k + 1) * VX, H - .55, b], .045, 3); l([s * (k + 1) * VX, H - .55, a], [s * k * VX, H - .55, b], .045, 3); } }
    // Vierkante LED-armaturen in een raster tegen het dak
    for (let k = 0; k < 10; k++) for (let i = 0; i < 21; i++) { const x = -X + (k + .5) * VX, z = Z0 + 2.7 + i * STAP / 3; if (z > Z1 - 1 || (i + k) % 2) continue; g.box(x, H - .55, z, .74, .12, .74, C.steel); g.box(x, H - .62, z, .6, .02, .6, [3.4, 3.5, 3.6], 6); g.tube([x, H - .5, z], [x, H, z], .012, C.steel, 0, 3); }
    // Installaties langs de wand: luchtkanaal, kabelgoot, sprinklerleiding
    for (const s of S2) { g.tube([s * (X - 1.5), 10.6, Z0 + .3], [s * (X - 1.5), 10.6, Z1 - .3], .48, [.17, .175, .185], 0, 12); for (let z = Z0 + 3; z < Z1; z += 5.4) { const c = new T.TorusGeometry(.5, .03, 5, 14); g.add(c.translate(s * (X - 1.5), 10.6, z), C.steel); g.tube([s * (X - 1.5), 11.1, z], [s * (X - 1.5), H - .4, z], .02, C.steel, 0, 4); } g.box(s * (X - .35), 8.6, zm, .5, .08, L - 1, C.alu); g.tube([s * (X - 2.8), HO + .8, Z0 + .3], [s * (X - 2.8), HO + .8, Z1 - .3], .06, [.3, .03, .02], 0, 6); }
    // Transportdeuren 4,4 x 4,9 m, nooddeuren met groene bordjes, brandslangkasten
    const R = s => new T.Matrix4().makeRotationY(-s * Math.PI / 2), rol = (x, z, m, ax) => { const q = (d, w) => ax ? [x + d * ax, z + w] : [x + w, z - d]; const [a, b] = q(-.08, 0); g.box(a, 2.45, b, 4.4, 4.9, .08, [.2, .205, .21], 12, m); for (const w of S2) { const [c, d] = q(-.12, w * 2.3); g.box(c, 2.5, d, .2, 5, .2, C.steel, 0, m); const [e, f] = q(-.5, w * 2.6); g.box(e, .5, f, .16, 1, .16, [.55, .42, .03], 0, m); } const [e, f] = q(-.2, 0); g.box(e, 5.15, f, 4.8, .5, .4, C.steel, 0, m); };
    const nood = (x, z, m, ax) => { const q = (d, w) => ax ? [x + d * ax, z + w] : [x + w, z - d]; for (const w of S2) { const [a, b] = q(-.06, w * .5); g.box(a, 1.1, b, .97, 2.2, .06, [.09, .092, .1], 0, m); const [c, d] = q(-.11, w * .5); g.box(c, 1.05, d, .7, .05, .05, C.alu, 0, m); } const [a, b] = q(-.12, 0); g.box(a, 2.55, b, .7, .3, .06, [.04, .75, .26], 3, m); };
    for (const s of S2) { const m = R(s); for (const z of s > 0 ? [-24, 21, 57] : [-24, 14, 57]) rol(s * X, z, m, s); for (let z = -38; z < 64; z += 9.3) if (![-24, 14, 21, 57].some(k => Math.abs(k - z) < 3.6) && !(ZZ => ZZ.some(k => Math.abs(k - z) < 1.6))([0, 1, 2, 3, 4, 5].map(ZS))) nood(s * X, z, m, s); for (const z of [-10, 27, 46]) g.box(s * (X - .12), 1.2, z, .22, .75, .75, [.5, .03, .02]); }
    { const m = new T.Matrix4(); for (const x of [-22, 22]) rol(x, Z1, m, 0); for (const x of [-33, -13, -4.5, 4.5, 13, 33]) nood(x, Z1, m, 0); g.box(0, 5.4, Z1 - .1, 16, .9, .1, [.05, .05, .056]); }
    // Bars langs de zijkanten
    for (const [x, z, , h] of BAR) { const s = Math.sign(x), n = h * 2; g.box(x - s * 1.1, .56, z, .1, 1.12, n, [.03, .03, .034]); g.box(x - s * .9, 1.14, z, .7, .06, n + .1, C.steel); g.box(x + s * 1.35, 1.1, z, .7, 2.2, n - .6, [.045, .046, .05]); for (let i = 0; i < h; i++) { g.box(x + s * .98, 1.1, z - h + 1 + i * 2, .03, 1.7, 1.7, [.16, .22, .26], 6); } for (const w of [-h, 0, h]) g.tube([x - s * 1.1, 0, z + w], [x - s * 1.1, 3.4, z + w], .05, C.alu, 0, 6); g.box(x - s * 1.1, 3.4, z, .12, .7, n, [.03, .03, .034]); g.box(x - s * 1.18, 3.05, z, .05, .05, n - .4, [1.6, 1.15, .6], 3); }
    // Zwart achterdoek over de volle breedte, tot aan de onderkant van de spanten
    { let P = null; for (let i = 0; i <= 190; i++) { const x = -X + .2 + i * (2 * X - .4) / 190, z = Z0 + 1.1 + .16 * Math.sin(i * 1.45) + .06 * Math.sin(i * 3.1); if (P) g.quad([P[0], .02, P[1]], [x, .02, z], [x, 11.9, z], [P[0], 11.9, P[1]], [.018, .018, .02], 9); P = [x, z]; } g.tube([-X + .2, 11.95, Z0 + 1.1], [X - .2, 11.95, Z0 + 1.1], .1, C.steel, 0, 6); }
  }
};
if (!AL.ZAALOK.includes('brabant')) AL.ZAALOK.push('brabant'); Object.defineProperty(AL.ZALEN.brabant, 'uit', { configurable: true, get: () => !AL.ZAALOK.includes('brabant') });
}
