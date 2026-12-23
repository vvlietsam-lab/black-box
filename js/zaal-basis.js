// Club BASIS, Utrecht: kelder aan de werf. Draait na zalen.js en vervangt AL.ZALEN.basis volledig.
// Assen: z- = achterwand achter de booth, z+ = bar en ingang. x- = linkerwand als je naar de booth kijkt.
// Maten zijn op foto's gemeten (ooghoogte 1,65 m als meetlat, sluitend op 8,2 m breed vanuit drie standpunten).
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 4.1, Z0 = -11, Z1 = 11.1, NOK = 3.35, BALK = 2.95; // wand tot wand 8,2 m, balk op 2,95 m
const BEK = 26, STUC = 26.4, KOLT = 27, HOUT = 28, HOUTR = 28.2, HOUTL = 28.4, HEX = 29;
const beton = kl('#86817a'), stuc = kl('#5a5754'), kolk = kl('#989189'), hout = kl('#6a4120'), grenen = kl('#5f4230'), zw = [.018, .018, .02], pijp = kl('#8c8d90'), kanaal = [.045, .045, .048];
// Rechter rij van vijf, 3,4 m hart op hart. Links staat er één. De dikke kolom staat naast de booth
const KOL = [[1.95, -9.8, .23], [2.05, -6.4, .29], [1.95, -3, .195], [1.95, .45, .2], [1.95, 3.9, .21], [-1.85, -3, .195]];
const lap = (g, P, k, t) => { for (let i = 1; i < P.length - 1; i++) g.quad(P[0], P[i], P[i + 1], P[i + 1], k, t); };
// Plaat op een zijwand: punten als [z, y]. Convex, met zwarte rand erachter
const plaat = (g, s, P, k, t, d = .07, rand = 1) => { const x = s * (X - d), m = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); if (rand) { const Q = P.map(p => { const u = p[0] - m[0], v = p[1] - m[1], L = Math.hypot(u, v); return [p[0] + u / L * .035, p[1] + v / L * .035]; }); lap(g, Q.map(p => [s * (X - d + .02), p[1], p[0]]), zw, 0); Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; g.quad([s * (X - d + .02), p[1], p[0]], [s * (X - d + .02), q[1], q[0]], [s * X, q[1], q[0]], [s * X, p[1], p[0]], zw); }); } lap(g, P.map(p => [x, p[1], p[0]]), k, t); };
const cil = (g, x, y, z, r, h, k, t = 0, s = 14, as = 'y', r2 = r) => { const c = new T.CylinderGeometry(r2, r, h, s); if (as === 'z') c.rotateX(Math.PI / 2); if (as === 'x') c.rotateZ(Math.PI / 2); g.add(c.translate(x, y, z), k, t); };
// Spiraalkanaal met felsnaden langs z
const koker = (g, x, y, a, b, r, k) => { g.tube([x, y, a], [x, y, b], r, k, 0, 18); for (let z = a + .3; z < b; z += .6) { const q = new T.TorusGeometry(r, .008, 4, 18); g.add(q.translate(x, y, z), k.map(v => v * 1.5)); } for (const z of [a, b]) cil(g, x, y, z, r, .02, k, 0, 18, 'z'); };
const olievat = (g, x, z) => { cil(g, x, .44, z, .285, .88, [.028, .026, .026], 0, 22); for (const y of [.02, .3, .59, .87]) { const q = new T.TorusGeometry(.29, .012, 5, 22); q.rotateX(Math.PI / 2); g.add(q.translate(x, y, z), [.05, .045, .04]); } };
const bol = (g, x, y, z, top) => { g.tube([x, y + .05, z], [x, top, z], .006, zw, 0, 3); cil(g, x, y + .05, z, .02, .06, zw, 0, 6); g.add(new T.SphereGeometry(.034, 8, 6).translate(x, y, z), [9, 5.6, 2.4], 6); };
// Gegoten hoorntop van de clubset: drie trechters met driehoekige mond aan één zwarte romp
const hoorn = (g, x, y, z, ry, sp) => { const M = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(.16, ry, 0, 'YXZ')), new T.Vector3(1, 1, 1)), k = [.03, .03, .033]; const mond = (u, v, r, L, a) => { const c = new T.CylinderGeometry(r, r * .3, L, 3, 3, true); c.rotateX(Math.PI / 2); c.rotateZ(a); c.translate(u, v, L / 2 - .1); c.applyMatrix4(M); g.add(c, k); const q = new T.TorusGeometry(r * .985, .016, 6, 3); q.rotateZ(a - Math.PI / 2); q.translate(u, v, L - .1); q.applyMatrix4(M); g.add(q, [.075, .075, .08]); const p = new T.CircleGeometry(r * .32, 10); p.translate(u, v, -.05); p.applyMatrix4(M); g.add(p, [.01, .01, .011]); };
  mond(-sp * .2, 0, .34, .5, Math.PI); mond(-sp * -.24, .06, .22, .42, 0); mond(sp * .44, -.12, .15, .34, Math.PI); const b = new T.SphereGeometry(.26, 16, 10); b.scale(1.35, .8, 1.1); b.translate(0, 0, -.2); b.applyMatrix4(M); g.add(b, k); g.tube([x, y + .15, z], [x, NOK, z], .025, C.steel, 0, 8); };
const kast = (g, x, y, z, w, h, d, rx, ry, rz) => { const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), f = new T.Vector3(0, 0, d / 2 + .004).applyMatrix4(m); g.box(x, y, z, w, h, d, [.026, .026, .028], 0, m); g.box(x + f.x, y + f.y, z + f.z, w * .9, h * .93, .006, [.05, .05, .053], 0, m); for (const q of S2) { const v = new T.Vector3(q * w * .32, h * .3, 0).applyMatrix4(m); g.tube([x + v.x, y + v.y, z + v.z], [x + v.x, 2.95, z + v.z], .008, C.alu, 0, 4); } };

AL.ZALEN.basis = { kaats: 9, n: 'BASIS', stad: 'Utrecht', cap: 500, d: 'Een lage betonnen kelder aan de werf. De booth staat op de vloer, je danst er helemaal omheen.', st: 'De booth rondom en de zesdelige substack staan zo op de site van de club, alle maten zijn van foto\u2019s gemeten.',
  x: X, z0: Z0, z1: Z1, trim: 2.75, nok: NOK, fx: .19, fy: .22, fz: .33, fl: [1.45, 4.1, 2.7, -8.2], stH: 0, boil: 'geen', kop: .6, stil: 1, zlk: [.5, .4, .29], pal: 'beton', cr: 1,
  // Geen regieplek, geen lasers, geen CO2, geen vuur, geen scherm, geen podium en geen dranghekken. Vaste huisrig en vaste speakers
  kan: { foh: 0, laser: 0, co2: 0, vuur: 0, scherm: 0, podium: 0, hek: 0, pa: 'plafond', rig: 'huis', boothw: 3.3 },
  vast: { type: 'midden', x: -.05, z: -7.95, w: 3.7, d: 3.3, h: 0, marge: .28, boiler: 'geen' },
  blok: [[-.05, -7.78, 1.86, 1.78], [0, 5.68, 2.35, 1.58]], kol: KOL, vrij: (x, z) => (z > 4 && z < 7.35 && x > -2.45 && x < 2.45) || (x < -.05 && z < -9.55) || (x > 2.75 && z > -.75 && z < 1.65),
  cams: { foh: [[-.3, 1.72, 1.6], [0, 1.75, -7], 72], pit: [[.9, 1.72, -4.4], [-.1, 1.7, -8], 78], midden: [[-1.1, 1.8, -.6], [.2, 1.8, -8], 78], balkon: [[-2.6, 2.1, 10.2], [.4, 1.5, -6], 66], dj: [[.75, 1.95, -9.5], [-.3, 1.75, 6], 80], booth: [[1.25, 1.75, -8.3], [-.3, 1.05, -7.5], 64], regiepost: [[-3.4, 1.9, -9.9], [.6, 1.4, -5], 76], zij: [[3.6, 1.9, 1.9], [-1.6, 1.6, -6.5], 76], dak: [[-3.2, 2.45, 3.2], [.6, 1.2, -7], 82] },
  // Vaste huisrig: vier rijen van vier smalle spots recht naar beneden, twee warme lampen achter de dj, één strobe boven de booth
  huis: [...[-5.6, -2.4, .9, 3.6].flatMap((z, r) => [-2.55, -.85, .85, 2.55].map((x, i) => ({ t: 'kop', x, y: 2.6, z, ry: 0, rz: 0, L: .6, k: 1, h: 0, w: 0, led: 0, kaal: 1 }))), ...[-.4, .5].map(x => ({ t: 'blinder', x, y: 2.55, z: -9.6, ry: 0, rz: 0, L: .8, k: 0, h: 0, w: 0, led: 0, kaal: 1 })), ...[[-.05, -6.9]].map(([x, z]) => ({ t: 'strobe', x, y: 2.72, z, ry: 0, rz: 0, L: .8, k: 0, h: 0, w: 0, led: 0, kaal: 1 }))],
  // Zesdelige substack als front van de booth, vier hoorntoppen en vier monitoren aan het plafond
  pa(g) { const z = -6.5, sub = (x, y, w, h) => { g.box(x, y + h / 2, z, w, h, .74, [.02, .02, .022]); g.quad([x - w / 2 + .03, y + .03, z + .375], [x + w / 2 - .03, y + .03, z + .375], [x + w / 2 - .03, y + h - .03, z + .375], [x - w / 2 + .03, y + h - .03, z + .375], [.024, .024, .026], HEX); };
    for (const x of [-1.31, -.47, .37, 1.21]) sub(x, .03, .69, .7); for (const x of [-1.31, 1.21]) sub(x, .78, .8, .64);
    for (const s of S2) { hoorn(g, -.05 + s * 1.3, 2.3, -5.95, s * .22, s); hoorn(g, -.05 + s * 1.35, 2.3, -9.5, Math.PI - s * .3, -s); kast(g, -.05 + s * .92, 2.12, -7.0, .42, .7, .4, .5, Math.PI + s * .5, 0); kast(g, -.05 + s * .42, 2.5, -8.9, .36, .56, .36, .45, s * .25, 0); } },
  geo(g) {
    const wand = (a, b, k, t, y0 = 0, y1 = NOK) => g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], k, t);
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], kl('#353538'), 2); g.quad([-X, NOK, Z0], [X, NOK, Z0], [X, NOK, Z1], [-X, NOK, Z1], [.022, .021, .022], 10);
    wand([-X, Z0], [-X, Z1], beton, BEK); wand([X, Z0], [X, Z1], beton, BEK); wand([-X, Z0], [X, Z0], beton, BEK); wand([-X, Z1], [X, Z1], [.05, .045, .05], STUC);
    // Alles boven 2,75 m is zwart geschilderd, net als het plafond
    for (const s of S2) g.box(s * (X - .012), 3.06, .05, .02, .58, Z1 - Z0, [.02, .02, .021]); g.box(0, 3.1, Z0 + .012, 2 * X, .5, .02, [.02, .02, .021]);
    // Zware langsbalken over de kolomrijen, dwarsbalken op elke kolom
    for (const x of [-1.85, 1.95]) g.box(x, (NOK + BALK) / 2, .05, .42, NOK - BALK, Z1 - Z0 - .02, [.03, .029, .029], 10); for (const [, z] of KOL.slice(0, 5)) for (const [a, b] of [[-X, -2.06], [-1.64, 1.74], [2.16, X]]) g.box((a + b) / 2, NOK - .11, z, b - a, .22, .3, [.026, .025, .025], 10);
    // Kolommen: bekist beton met afgeschuinde hoeken, twee witte spotjes bovenin. Eén kolom heeft een zwart geverfde band
    for (const [x, z, r] of KOL) { const f = .035, P = [[-r + f, -r], [r - f, -r], [r, -r + f], [r, r - f], [r - f, r], [-r + f, r], [-r, r - f], [-r, -r + f]]; P.forEach((p, i) => { const q = P[(i + 1) % 8]; for (const [y0, y1, k, t] of x > 0 && z === -3 ? [[0, 1.15, kolk, KOLT], [1.15, 1.77, [.03, .03, .033], 10], [1.77, BALK, kolk, KOLT]] : [[0, BALK, kolk, KOLT]]) g.quad([x + q[0], y0, z + q[1]], [x + p[0], y0, z + p[1]], [x + p[0], y1, z + p[1]], [x + q[0], y1, z + q[1]], k, t); }); for (const s of S2) { cil(g, x + s * (r + .07), 2.78, z + r * .4, .04, .12, C.black, 0, 10); cil(g, x + s * (r + .07), 2.715, z + r * .4, .032, .01, [5, 5.6, 7], 6, 10); } }
    // Steigerbuizen: het raster waar alle lampen aan hangen
    for (const x of [-2.55, -1.2, 0, 1.2, 2.55]) g.tube([x, 2.86, Z0 + .3], [x, 2.86, Z1 - .3], .024, pijp, 0, 8); for (let z = -10.2; z < 10.8; z += 1.7) g.tube([-3.55, 2.91, z], [3.55, 2.91, z], .024, pijp.map(v => v * .6), 0, 8);
    // Kabels en klemmen langs de buizen
    const r = AL.rng(97); for (let i = 0; i < 46; i++) { const x = [-2.55, -1.2, 0, 1.2, 2.55][i % 5], z = -10 + r() * 20, a = [x, 2.84, z], b = [x + (r() - .5) * .5, 2.84, z + .5 + r() * .8], m = [(a[0] + b[0]) / 2, 2.84 - .06 - r() * .14, (a[2] + b[2]) / 2]; g.tube(a, m, .007, zw, 0, 4); g.tube(m, b, .007, zw, 0, 4); g.box(x, 2.87, z, .07, .09, .05, C.steel); }
    // Lampen aan snoertjes, vier lijnen naar de booth toe
    for (const x of [-1.75, -.6, .55, 1.6]) for (let i = 0; i < 17; i++) { const z = -10 + i * 1.12 + Math.abs(x) * .22; bol(g, x + (AL.hash(i, x * 9) - .5) * .22, 2.6 + (AL.hash(x * 7, i) - .5) * .12, z, 2.86); }
    // Twee dikke stalen leidingen die voor de booth haaks naar rechts afbuigen, luchtkanalen langs de wanden, plafondcassettes
    for (const [x, y] of [[.86, 2.76], [1.06, 2.72]]) { g.tube([x, y, -5.2 + (x - .86)], [x, y, 10.9], .075, pijp, 0, 14); g.tube([x, y, -5.2 + (x - .86)], [X - .1, y, -5.2 + (x - .86)], .075, pijp, 0, 14); g.add(new T.SphereGeometry(.078, 12, 8).translate(x, y, -5.2 + (x - .86)), pijp); for (let z = -4; z < 10.8; z += 2.2) g.box(x, y + .1, z, .03, .22, .04, C.steel); }
    koker(g, -X + .27, 2.62, -4.9, 11, .225, kanaal); koker(g, X - .3, 2.6, -4.2, 4.6, .25, kl('#3b3937')); for (let z = -4; z < 10; z += 1.7) g.box(-X + .485, 2.62, z, .012, .1, .55, [.16, .16, .165]); for (const z of [-3.9, 2.9]) { g.box(.2, 2.98, z, .9, .1, .9, [.16, .16, .16]); for (let i = -4; i <= 4; i++) g.box(.2 + i * .08, 2.925, z, .02, .015, .62, [.05, .05, .05]); }
    { const p = kl('#a9abae'); g.tube([2.42, 0, -6.05], [2.42, 2.7, -6.05], .055, p, 0, 12); }
    // Linkerwand: gladde stuclaag met trapvormige afgebroken rand, daaroverheen de houten platen
    { const n = 9; for (let i = 0; i < n; i++) { const y0 = i * .3, y1 = Math.min(2.7, y0 + .3), a = 1.5 - i * .33 + (i % 2) * .12; plaat(g, -1, [[a, y0], [Z1 - .02, y0], [Z1 - .02, y1], [a, y1]], stuc, STUC, .012, 0); } }
    plaat(g, -1, [[-2.1, 1.75], [-1.95, .88], [-5.15, .8], [-4.75, 1.65]], hout, HOUTR); plaat(g, -1, [[-2.1, 1.75], [-4.75, 1.65], [-5.2, 1.8], [-5.05, 2.36], [-2.2, 2.36]], hout, HOUTR);
    plaat(g, -1, [[1.7, 1.95], [2.15, .95], [5.0, .95], [5.7, 1.6], [5.7, 2.36], [2.0, 2.36]], hout, HOUT); plaat(g, -1, [[6.6, .05], [10.6, .05], [10.6, 2.36], [6.6, 2.36]], hout, HOUT);
    // Rechterwand: grijze stuclaag boven een ruwe betonvoet, wit geschilferd stuk, dan deur, kast en grote houten plaat
    plaat(g, 1, [[-4.6, .72], [4.8, .72], [4.8, 2.72], [-4.6, 2.72]], stuc.map(v => v * .9), STUC, .012, 0); g.box(X - .06, .36, .1, .12, .72, 9.4, beton.map(v => v * .62), 10);
    lap(g, [[-1.5, 1.25], [-1.36, 1.05], [-1.02, 1.3], [-1.0, 1.72], [-1.18, 1.98], [-1.4, 1.6]].map(p => [X - .016, p[1], p[0]]), kl('#b9b4ab'), STUC); g.box(X - .1, 1.35, 1.95, .2, .95, .6, [.02, .02, .021]); g.box(X - .205, 1.62, 1.95, .01, .16, .14, [1.4, .05, .03], 3);
    g.tube([X - .08, .1, 1.2], [X - .08, 3, 1.2], .045, C.steel, 0, 8); g.box(X - .06, 1.06, 5.55, .06, 2.12, 1, [.02, .02, .022]); g.box(X - .1, 1.05, 5.95, .03, .04, .12, C.alu);
    for (const [P, t] of [[[[6.4, .35], [9.8, .35], [8.1, 1.5]], HOUTR], [[[9.8, .35], [9.8, 2.65], [8.1, 1.5]], HOUTL], [[[9.8, 2.65], [6.4, 2.65], [8.1, 1.5]], HOUTR], [[[6.4, 2.65], [6.4, .35], [8.1, 1.5]], HOUT]]) plaat(g, 1, P, hout, t, .05);
    // Laag zwart stalen plateau tegen de rechterwand
    { const x = X - .62, z = .45; g.box(x, .4, z, 1.16, .05, 2, [.05, .05, .053], 0); for (const s of S2) for (const q of S2) g.box(x + s * .54, .2, z + q * .95, .06, .4, .06, zw); g.box(x - .78, .2, z, .34, .04, 2, [.05, .05, .053], 0); for (const q of S2) g.box(x - .78, .1, z + q * .97, .36, .2, .03, zw); }
    // Achter de booth: betonnen verhoging van 1 m met leuning, deur en trapje
    { const x1 = -1.15, d = 1.25, h = .98, z = Z0 + d, k = [.03, .03, .032]; g.box((-X + x1) / 2, h / 2, Z0 + d / 2, X + x1, h, d, beton, BEK); for (const y of [h + .52, h + .9]) { g.tube([-X, y, z - .05], [x1, y, z - .05], .022, k, 0, 8); g.tube([x1, y, z - .05], [x1 + 1.15, y - h, z - .05], .022, k, 0, 8); } for (const x of [-3.2, -2.2, x1]) g.box(x, h + .47, z - .05, .09, .94, .09, k); g.box(x1 + 1.15, .45, z - .05, .09, .9, .09, k); for (let i = 0; i < 4; i++) g.box(x1 + .14 + i * .28, h - (i + 1) * .196, Z0 + d / 2, .28, .05, d - .12, k); g.quad([x1, 0, z - .1], [x1 + 1.12, 0, z - .1], [x1, h, z - .1], [x1, h, z - .1], k);
      g.box(-3.0, h + 1.02, Z0 + .05, .92, 2.02, .06, [.02, .02, .022]); g.box(-2.05, 2.36, Z0 + .06, .34, .13, .05, [.05, 1.1, .75], 3); }
    // Zwart stalen kader rond de booth: vijf staanders vóór de subs, twee liggers, en een hek aan de zijkanten en achter
    { const k = [.025, .025, .027], a = -1.86, b = 1.76, z = -6.05, e = -9.5; for (const x of [a, -.92, -.05, .82, b]) g.box(x, .5, z, .1, 1, .1, k); for (const y of [.75, .98]) { g.box((a + b) / 2, y, z, b - a, .05, .06, k); for (const x of [a, b]) g.box(x, y, (z + e) / 2, .05, .05, z - e, k); g.box((a + b) / 2, y, e, b - a, .05, .05, k); } for (const x of [a, b]) for (const q of [-7.2, -8.35, e]) g.box(x, .5, q, .08, 1, .08, k); g.box(-.05, .5, e, .08, 1, .08, k); }
    // Twee zeskante warme lampen achter de dj
    for (const x of [-.4, .5]) { cil(g, x, 2.33, -9.05, .15, .16, zw, 0, 6, 'z'); g.add(new T.CircleGeometry(.125, 6).translate(x, 2.33, -8.965), [3.4, 2.3, 1.15], 6); g.tube([x, 2.45, -9.05], [x, 2.86, -9.05], .014, zw, 0, 6); }
    // Olievaten om je drankje op te zetten
    olievat(g, -1.85, -2.4); olievat(g, 1.95, -2.4); olievat(g, 3.45, -3.6);
    // Bar aan de kop van de zaal: houten front in zwart staal, eiken blad, gazen kooi met flessen erboven
    { const a = -2.1, b = 2.1, z0 = 4.35, z1 = 7, k = [.03, .03, .032], bl = kl('#8a4d26'), H = 1.08;
      for (const [x0, za, x1, zb, n] of [[a, z0, b, z0, 5], [a, z1, b, z1, 5], [a, z0, a, z1, 3], [b, z0, b, z1, 3]]) { const l = x0 !== x1; g.box((x0 + x1) / 2, H / 2, (za + zb) / 2, l ? x1 - x0 : .06, H, l ? .06 : zb - za, grenen, HOUT); for (let i = 0; i <= n; i++) g.box(x0 + (x1 - x0) * i / n, H / 2, za + (zb - za) * i / n, .08, H, .08, k); g.box((x0 + x1) / 2, H + .03, (za + zb) / 2, l ? x1 - x0 + .5 : .5, .06, l ? .5 : zb - za - .5, bl, HOUT); }
      g.box(0, .45, (z0 + z1) / 2, 2.7, .9, .7, [.05, .05, .053]); g.box(0, .92, (z0 + z1) / 2, 2.8, .04, .76, [.3, .31, .32]);
      const y0 = 2, y1 = 2.62, c0 = -1.85, c1 = 1.75, f = z0 + .1, h = z0 + .62; for (const y of [y0, y1]) for (const z of [f, h]) g.box((c0 + c1) / 2, y, z, c1 - c0, .035, .035, k); for (let i = 0; i <= 4; i++) { const x = c0 + (c1 - c0) * i / 4; for (const z of [f, h]) { g.box(x, (y0 + NOK) / 2, z, .035, NOK - y0, .035, k); } for (const y of [y0, y1]) g.box(x, y, (f + h) / 2, .035, .035, h - f, k); }
      g.box((c0 + c1) / 2, y0 + .03, (f + h) / 2, c1 - c0, .02, h - f, [.05, .05, .052]); g.quad([c0, y0, f - .02], [c1, y0, f - .02], [c1, y1, f - .02], [c0, y1, f - .02], [.05, .05, .055], 19); g.quad([c0, y0, h + .02], [c1, y0, h + .02], [c1, y1, h + .02], [c0, y1, h + .02], [.05, .05, .055], 19);
      for (let i = 0; i < 34; i++) { const x = c0 + .1 + i * (c1 - c0 - .2) / 33, z = f + .14 + (i % 2) * .2, q = [[.05, .09, .04], [.14, .08, .02], [.2, .2, .19], [.1, .02, .02]][i * 7 % 4]; cil(g, x, y0 + .15, z, .035, .22, q, 0, 8); cil(g, x, y0 + .3, z, .013, .09, q, 0, 6); }
      for (let i = 0; i < 4; i++) { const x = c0 + .45 + i * .9; g.box(x, y0 - .04, f + .1, .2, .05, .12, zw); g.box(x, y0 - .075, f + .1, .16, .03, .09, [2.6, 1.5, .62], 3); } for (const x of [-1.1, .7]) for (const z of [z0 + .3]) { cil(g, x, H + .27, z, .035, .42, kl('#9a9ca0'), 0, 12); g.box(x, H + .47, z + .06, .05, .04, .16, C.alu); } for (const x of [-.3, 1.4]) { g.box(x, H + .2, z0 + .42, .3, .22, .03, zw); g.box(x, H + .2, z0 + .437, .27, .19, .005, [.12, .3, .6], 3); } }
    // Banken aan de zijkant bij de bar, ingang achterin
    g.box(-X + .24, .45, 6.6, .42, .06, 3.4, grenen, HOUT); for (const z of [5.1, 6.6, 8.1]) g.box(-X + .24, .21, z, .36, .42, .08, grenen, HOUT); for (const x of [-2.9, 2.6]) { g.box(x, 1.06, Z1 - .05, 1.1, 2.12, .06, [.02, .02, .022]); g.box(x, 2.3, Z1 - .06, .34, .13, .05, [.05, 1.1, .75], 3); }
  },
  mens(P, r) { for (const [x, z, a] of [[-1.2, 4.95, Math.PI], [.6, 5.0, Math.PI], [.3, 6.4, 0]]) P.push([x, 0, z, a, r()]); for (let x = -3.6; x < -1.4; x += .55) if (r() < .7) P.push([x, .98, Z0 + .75 + r() * .2, .2 + (r() - .5) * .5, r()]); }
};
}
