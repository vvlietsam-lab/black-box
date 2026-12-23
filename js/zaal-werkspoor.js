// Werkspoorkathedraal Utrecht, de Apparatenhal. Laadt na zalen.js.
// Officieel (brochure 2026): 105 x 55 m, 20 m hoog, 5.800 m2, roldeuren van 12 m. Verdeling, kolommen, kraanbanen en dak zijn op foto's nagerekend.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 27.5, Z0 = -40, Z1 = 65, VAK = 15, KB = 11.95, KU = 13.45, KX = (KB + KU) / 2; // vakken van 15 m, binnen- en buitenbeen van een kolom
const LIJN = [1, 2, 3, 4, 5, 6].map(i => Z0 + i * VAK), BAAN = 14.6, GOOT = 17.4, LB = 2.3; // bovenkant kraanbaan, laagste punt dak, halve breedte lichtkap
const LK = [0, 1, 2, 3, 4, 5, 6].map(i => Z0 + (i + .5) * VAK);
const dakZ = z => { const f = Math.abs(((z - Z0) % VAK + VAK) % VAK - VAK / 2); return f < LB ? 18.3 + 1.85 * (1 - f / LB) : GOOT + .9 * (1 - (f - LB) / (VAK / 2 - LB)); }; // 20,15 m in de nok van de lichtkap
const zijZ = z => { const f = Math.abs(((z - Z0) % VAK + VAK) % VAK - VAK / 2); return f < 1.9 ? 11.9 + 1.1 * (1 - f / 1.9) : 11.5 + .4 * (1 - (f - 1.9) / (VAK / 2 - 1.9)); };
const dak = (x, z) => Math.abs(x) < KU ? dakZ(z) : zijZ(z);
const LAMP = []; for (const z of LK) for (const q of S2) for (const s of S2) LAMP.push([s * 5.2, 16.4, z + q * 4.4]);
const GLAS = []; // vlakken waar daglicht door komt: [a, b, c, d, sterkte]
const BAR = [[-24.6, 3, 34]]; // x, z0, z1
AL.WSK = { GLAS, KB, KU, KX, X, Z0, Z1, VAK, LIJN };
AL.ZALEN.werkspoor = {
  n: 'Werkspoorkathedraal', stad: 'Utrecht', cap: 3500,
  st: 'Lengte, breedte, hoogte en capaciteit komen uit de brochure van de zaal. Kolommen, kraanbanen en dak zijn op foto\'s nagerekend, de zijbeuken deels geschat.',
  d: 'De oude montagehal van Werkspoor: twintig meter hoog, okergele kraanbanen en daglicht dwars door het dak.',
  x: X, z0: Z0, z1: Z1, trim: 14.4, nok: 20, dak, fx: .56, fy: 1.17, fz: 1.5, z00: -38, fl: [5.2, 19, 16.4, -32], cr: .8, zlk: [1, .9, .74], boil: 'vol', pal: 'staal',
  groot: 34, ver: 200, bundel: 110, demp: .016, doek: 70, nevel: .0046, kaats: 3.1, ledMax: 420, drone: 21,
  kan: { foh: 1, laser: 1, co2: 1, vuur: 0, scherm: 1, pa: 'array', rig: 'productie' },
  camN: { balkon: 'Achter in de hal', zij: 'Zijbeuk', dak: 'Op de kraanbaan' },
  cams: { foh: [[2.6, 3.5, 15.4], [0, 7.6, -30], 66], pit: [[5.2, 1.84, -17.5], [-.6, 7.4, -34], 86], midden: [[-3.6, 1.88, 2], [.8, 8.4, -30], 80], balkon: [[1.6, 3.9, 47], [0, 8.4, -6], 66], zij: [[-18.4, 1.9, 13.2], [4, 7.4, -18], 80], dak: [[-9.6, 15.9, 27], [2.4, 4.6, -22], 74] },
  kol: LIJN.flatMap(z => S2.map(s => [s * KX, z, 1.02])),
  // Vol in het middenschip, naar achteren ruimer. In de zijbeuken alleen losse groepjes (mens hieronder)
  vrij: (x, z) => Math.abs(x) > KB - .5 || z > 60 || AL.hash(Math.round(x * 13), Math.round(z * 13)) > Math.min(1, 1.5 - (z + 24) / 74),
  mens(P, r) { for (const s of S2) for (let i = 0; i < 74; i++) { const cx = s * (15.6 + r() * (s > 0 ? 5.6 : 6.2)), cz = -8 + r() * 60, n = 2 + Math.floor(r() * 4), f = r() * 6.283; if (LIJN.some(z => Math.abs(z - cz) < 2)) continue; for (let k = 0; k < n; k++) { const a = f + k / n * 6.283; P.push([cx + Math.sin(a) * .55, 0, cz + Math.cos(a) * .55, a + Math.PI + (r() - .5) * .8, r()]); } }
    for (const [x, a, b] of BAR) for (let z = a + .6; z < b; z += .62) if (r() < .62) P.push([x + 1.35 + r() * .5, 0, z, -Math.PI / 2 + (r() - .5) * .5, r()]); },
  // Alleen de kraanbaan mag het geluid dragen: per kant een array aan de voorste kraanbrug en een vertraging halverwege
  pa(g, rig) { const s = rig.stage, A = AL.lijnarray; if (s.type === 'midden') { for (const a of S2) for (const b of S2) A(g, a * 8.6, 12.4, s.z + b * 8, Math.atan2(a, b), 10, 14.7); return; }
    const z = s.z + s.d / 2 + .5; for (const k of S2) { A(g, k * 8.1, 12.9, z, k * .06, 14, 14.7); A(g, k * 8.1, 12.6, 18.6, k * .05, 6, 14.7); }
    const N = Math.max(4, Math.floor((s.w - .6) / 1.26)); for (let i = 0; i < N; i++) for (const y of [.46, 1.38]) if (y < s.h || Math.abs(i - (N - 1) / 2) > N) AL.kastje(g, s.x + (i - (N - 1) / 2) * 1.26, y, z + .3, 1.22, .92, .95); },
  geo(g) {
    GLAS.length = 0; const oker = kl('#8a5a24'), okerD = kl('#573613'), olijf = kl('#4e4a38'), pleister = kl('#8d877b'), steen = kl('#7a4a3a'), dakk = kl('#6e4a31'), zink = kl('#a9a7a2'), zwart = [.02, .02, .022], roest = kl('#6a3d1f'), L = Z1 - Z0, zm = (Z0 + Z1) / 2;
    const glas = (a, b, c, d, k = 1) => { g.quad(a, b, c, d, [.02, .025, .03], 15); GLAS.push([a, b, c, d, k]); };
    const hbalk = (x, y, z, h, w, len, as, col) => { const e = .035; if (as === 'z') { g.box(x, y + h / 2, z, w, e, len, col); g.box(x, y - h / 2, z, w, e, len, col); g.box(x, y, z, .03, h, len, col); } else if (as === 'x') { g.box(x, y + h / 2, z, len, e, w, col); g.box(x, y - h / 2, z, len, e, w, col); g.box(x, y, z, len, h, .03, col); } else { g.box(x, y, z + w / 2, h, len, e, col); g.box(x, y, z - w / 2, h, len, e, col); g.box(x, y, z, .03, len, w, col); } };
    // ---- Vloer: glad beton met de oude rails erin, luiken en dilatatievoegen
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], kl('#625d55'), 2);
    for (const x of [-7.4, -5.95, -1.0, .45, 5.6, 7.05, -19.4, -17.95, 18.6, 20.05]) { g.box(x, .002, zm, .07, .012, L - .1, kl('#3a342c')); g.box(x + .08, .001, zm, .05, .01, L - .1, [.01, .01, .01]); }
    for (const z of LIJN) g.box(0, .001, z, 2 * X, .01, .03, [.012, .012, .012]); for (const [x, z] of [[-3.2, 26], [3.4, 41], [-18, 7], [17, -14], [2.2, -3]]) { g.box(x, .004, z, 1.5, .014, .9, kl('#4a4640')); g.box(x, .012, z, 1.36, .006, .76, kl('#37342f')); }
    // ---- Dak van het middenschip: cassetteplaten die flauw oplopen naar zeven dwarse lichtkappen
    for (const m of LK) { const a = m - VAK / 2, b = m + VAK / 2, l = m - LB, r = m + LB, W = KU;
      g.quad([-W, GOOT, a], [W, GOOT, a], [W, 18.3, l], [-W, 18.3, l], dakk, 14); g.quad([-W, 18.3, r], [W, 18.3, r], [W, GOOT, b], [-W, GOOT, b], dakk, 14);
      glas([-W, 18.3, l], [W, 18.3, l], [W, 20.15, m], [-W, 20.15, m], 1.25); glas([-W, 20.15, m], [W, 20.15, m], [W, 18.3, r], [-W, 18.3, r], 1.25); g.box(0, 20.1, m, 2 * W, .12, .16, C.steel);
      for (const s of S2) { g.quad([s * W, 18.3, l], [s * W, 18.3, r], [s * W, 20.15, m], [s * W, 20.15, m], zwart); g.quad([s * W, GOOT, a], [s * W, GOOT, l], [s * W, 18.3, l], [s * W, 18.3, l], zwart); g.quad([s * W, GOOT, r], [s * W, GOOT, b], [s * W, 18.3, r], [s * W, 18.3, r], zwart); g.quad([s * W, GOOT, l], [s * W, GOOT, r], [s * W, 18.3, r], [s * W, 18.3, l], zwart); }
      // Roeden in de lichtkap en gordingen in de lengte onder de platen
      for (let k = -8; k <= 8; k++) { const x = k * 1.62; g.tube([x, 18.3, l], [x, 20.1, m], .028, C.steel, 0, 4); g.tube([x, 20.1, m], [x, 18.3, r], .028, C.steel, 0, 4); }
      for (let k = -5; k <= 5; k++) { const x = k * 2.52, P = (z0, y0, z1, y1) => g.tube([x, y0, z0], [x, y1, z1], .062, olijf, 0, 4); P(a, GOOT - .1, l, 18.2); P(r, 18.2, b, GOOT - .1); }
      // Vakwerkliggers langs beide randen van de lichtkap, met een hanger en kruizen naar de nok
      for (const q of S2) { const z = m + q * LB, y0 = 16.75, y1 = 18.22, n = 12, w = 2 * W / n; for (const y of [y0, y1]) for (const e of [-.06, .06]) g.box(0, y, z + e, 2 * W, .13, .03, olijf); for (let i = 0; i < n; i++) { const x = -W + i * w; g.tube([x, i % 2 ? y1 : y0, z], [x + w, i % 2 ? y0 : y1, z], .05, olijf, 0, 5); g.tube([x + w, y0, z], [x + w, y1, z], .035, olijf, 0, 4); g.box(x + w * (i % 2 ? 1 : 0), y0 + .1, z, .34, .2, .02, olijf); } }
      for (let i = 0; i < 6; i++) { const x = -W + (i + .5) * 2 * W / 6; g.tube([x, 16.8, m - LB], [x, 16.8, m + LB], .035, olijf, 0, 4); g.tube([x - 2.2, 16.8, m - LB], [x + 2.2, 16.8, m + LB], .022, olijf, 0, 4); }
      g.box(0, GOOT - .06, b, 2 * W, .16, .5, zwart); }
    // ---- Zijbeuken: lager, zelfde ritme, met een smalle lichtkap per vak
    for (const s of S2) for (const m of LK) { const a = m - VAK / 2, b = m + VAK / 2, l = m - 1.9, r = m + 1.9, x0 = s * KU, x1 = s * X, q = (z0, y0, z1, y1, f) => f([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]); const D = (...v) => g.quad(...v, dakk, 14); q(a, 11.5, l, 11.9, D); q(r, 11.9, b, 11.5, D); q(l, 11.9, m, 13, (...v) => glas(...v, 1)); q(m, 13, r, 11.9, (...v) => glas(...v, 1)); g.box((x0 + x1) / 2, 12.95, m, X - KU, .1, .12, C.steel);
      for (const e of S2) { const z = m + e * 1.9, n = 7, w = (X - KU) / n; for (const y of [10.7, 11.8]) g.box((x0 + x1) / 2, y, z, X - KU, .11, .1, olijf); for (let i = 0; i < n; i++) { const u = x0 + s * i * w, v = u + s * w; g.tube([u, i % 2 ? 11.8 : 10.7, z], [v, i % 2 ? 10.7 : 11.8, z], .04, olijf, 0, 4); g.tube([v, 10.7, z], [v, 11.8, z], .03, olijf, 0, 4); } }
      for (let k = 1; k < 6; k++) { const x = x0 + s * k * 2.34; g.tube([x, 11.42, a], [x, 11.82, l], .05, olijf, 0, 4); g.tube([x, 11.82, r], [x, 11.42, b], .05, olijf, 0, 4); g.tube([x, 11.85, l], [x, 12.95, m], .024, C.steel, 0, 4); g.tube([x, 12.95, m], [x, 11.85, r], .024, C.steel, 0, 4); } g.quad([x1, 11.4, l], [x1, 11.4, r], [x1, 13, m], [x1, 13, m], zwart); g.quad([x0, 11.4, l], [x0, 11.4, r], [x0, 13, m], [x0, 13, m], zwart); }
    // ---- Lichtbeuk: hoge ramen boven de zijbeuken, over de hele lengte
    for (const s of S2) { glas([s * KU, 12.9, Z0], [s * KU, 12.9, Z1], [s * KU, GOOT, Z1], [s * KU, GOOT, Z0], .9); g.box(s * KU, 12.5, zm, .1, 1.9, L, roest); for (const y of [12.95, 15.1, 17.3]) g.box(s * (KU - .06), y, zm, .14, .16, L, olijf); for (let i = 0; i < 28; i++) g.box(s * (KU - .06), 15.1, Z0 + (i + .5) * 3.75, .12, 4.4, .1, olijf); }
    // ---- Kolommen: twee H-profielen met kruisverband, het binnenbeen draagt de kraanbaan, het buitenbeen loopt door tot het dak
    for (const s of S2) for (const z of [Z0 + .45, ...LIJN, Z1 - .45]) { const xb = s * KB, xu = s * KU, h = BAAN - 1.55;
      hbalk(xb, 4.75, z, .42, .46, 9.5, 'y', oker); hbalk(xb, 9.5 + (h - 9.5) / 2, z, .34, .4, h - 9.5, 'y', olijf); hbalk(xu, GOOT / 2, z, .42, .46, GOOT, 'y', olijf);
      for (const q of S2) for (let i = 0; i < 9; i++) { const y = .5 + i * 1.02, a = i % 2 ? xb : xu, b = i % 2 ? xu : xb; g.tube([a, y, z + q * .2], [b, y + 1.02, z + q * .2], .035, olijf, 0, 4); if (i % 2) g.box(KX * s, y, z + q * .2, KU - KB, .07, .03, olijf); } for (const y of [9.6, 11.3, 12.8]) g.box(KX * s, y, z, KU - KB, .16, .34, olijf); g.tube([xb, 9.7, z], [xu, 11.2, z], .05, olijf, 0, 5); g.tube([xu, 11.4, z], [xb, 12.8, z], .05, olijf, 0, 5);
      g.box(KX * s, .06, z, 2.05, .12, .8, okerD); for (const x of [xb, xu]) { g.box(x, .16, z, .7, .1, .66, okerD); for (const a of S2) for (const b of S2) g.box(x + a * .28, .24, z + b * .26, .05, .07, .05, C.steel); }
      g.box(xb, h + .06, z, .9, .16, .6, okerD); for (const q of S2) { g.tube([xb, 11.4, z + q * .1], [xb, 13.25, z + q * 1.7], .07, oker, 0, 5); } // schoren onder de baan
      // Verdeelkast, kabels en een letterbord per kolom
      g.box(xb - s * .26, 1.5, z + .02, .14, .9, .5, kl('#7f8478')); g.box(xb - s * .34, 1.6, z + .02, .02, .22, .3, [.03, .03, .035]); g.tube([xb - s * .25, 1.95, z - .1], [xb - s * .25, 9.4, z - .1], .02, C.black, 0, 5); g.tube([xb - s * .25, 1.95, z + .1], [xb - s * .25, 9.4, z + .1], .016, C.black, 0, 5); g.box(xb - s * .235, 3.1, z, .02, .42, .42, kl('#d8d2c4')); g.box(xb - s * .25, 3.1, z, .01, .3, .3, kl('#b5251c')); }
    // ---- Kraanbaan van het middenschip: plaatligger met knik bij de steunpunten, flenzen, schotten en rail
    for (const s of S2) { const x = s * KB, top = BAAN - .1, diep = 1.42, smal = .78; for (let i = 0; i < 7; i++) { const a = Z0 + i * VAK, b = a + VAK, P = [[a, smal], [a + 1.5, smal], [a + 2.6, diep], [b - 2.6, diep], [b - 1.5, smal], [b, smal]]; for (let k = 0; k < 5; k++) { const [z0, d0] = P[k], [z1, d1] = P[k + 1]; g.quad([x, top - d0, z0], [x, top - d1, z1], [x, top, z1], [x, top, z0], oker, 22); for (const q of S2) { g.quad([x, top - d0, z0], [x + q * .2, top - d0, z0], [x + q * .2, top - d1, z1], [x, top - d1, z1], oker); g.quad([x + q * .2, top - d0, z0], [x + q * .2, top - d1, z1], [x + q * .2, top - d1 + .05, z1], [x + q * .2, top - d0 + .05, z0], oker); } }
        for (let k = 1; k < 10; k++) { const z = a + k * 1.5, d = k === 1 || k === 9 ? smal : diep; for (const q of S2) g.box(x + q * .09, top - d / 2, z, .16, d, .02, okerD); } }
      g.box(x, top + .02, zm, .52, .05, L, oker); g.box(x, top + .08, zm, .09, .09, L, C.alu);
      // Looppad met leuning naast de baan, kabelgoten en leidingen
      g.box(s * (KX + .1), 13.35, zm, .85, .05, L, okerD); g.rail([s * (KX - .3), 13.38, Z0 + .3], [s * (KX - .3), 13.38, Z1 - .3], 1.05, olijf, 2.5);
      g.box(s * (KU + .22), 9.85, zm, .34, .06, L, C.alu); for (const q of [-.1, 0, .12]) g.tube([s * (KU + .22 + q), 9.93, Z0 + .3], [s * (KU + .22 + q), 9.93, Z1 - .3], .035, C.black, 0, 4);
      // Kraanbaan van de zijbeuk op het buitenbeen en langs de gevel
      for (const xx of [s * (KU + .55), s * (X - .75)]) { hbalk(xx, 8.7, zm, .82, .34, L, 'z', oker); g.box(xx, 9.17, zm, .07, .08, L, C.alu); } for (const z of [Z0 + .45, ...LIJN, Z1 - .45]) g.box(s * (KU + .35), 8.14, z, .9, .24, .36, okerD); }
    // Dikke luchtleiding langs de rechterrij en een dunnere links
    g.tube([KU + .75, 11, Z0 + .3], [KU + .75, 11, Z1 - .3], .36, kl('#6f7159'), 22, 14); for (const z of LIJN) g.box(KU + .4, 11, z, .8, .08, .1, C.steel); g.tube([-KU - .6, 10.6, Z0 + .3], [-KU - .6, 10.6, Z1 - .3], .13, C.alu, 0, 8);
    // ---- Kraanbruggen: twee kokers over de volle breedte met loopkat en haak
    const brug = (z, kat, kleur = oker, nr = 1) => { const y = BAAN + .75; for (const q of S2) { g.box(0, y, z + q * .95, 2 * KB + .5, 1.15, .42, kleur, 22); for (const e of S2) g.box(0, y + e * .6, z + q * .95, 2 * KB + .5, .05, .56, okerD); g.box(0, y + .72, z + q * .7, 2 * KB, .08, .08, C.alu); } for (const s of S2) { g.box(s * KB, BAAN + .4, z, .46, .6, 3.5, okerD); for (const q of S2) { const w = new T.CylinderGeometry(.27, .27, .13, 16); w.rotateZ(Math.PI / 2); g.add(w.translate(s * KB, BAAN + .27, z + q * 1.25), C.steel); } }
      g.box(kat, y + .98, z, 2, .42, 1.9, C.dark); g.box(kat - .35, y + 1.25, z, .8, .5, 1.2, kl('#4f5a48')); const c = new T.CylinderGeometry(.28, .28, 1.3, 16); c.rotateX(Math.PI / 2); g.add(c.translate(kat + .5, y + 1.3, z), C.steel); for (const q of [-.16, .16]) g.tube([kat + q, y + .8, z], [kat + q, 13.4, z], .018, C.alu, 0, 4); g.box(kat, 13.2, z, .5, .5, .3, kl('#c79a1c')); g.tube([kat, 13, z], [kat, 12.7, z], .06, C.steel, 0, 6); g.tube([kat, 12.7, z], [kat + .16, 12.5, z], .05, C.steel, 0, 6); g.rail([-KB + .4, y + .62, z - 1.2], [KB - .4, y + .62, z - 1.2], 1, olijf, 2.6); };
    brug(-22.2, 7.6); brug(18.6, -8.2); brug(58, 3.4); // de voorste twee dragen de speakers
    for (const [s, z, k] of [[-1, 44, 19], [1, -30, 20], [-1, -14, 22]]) { const a = s * (KU + .55), b = s * (X - .75); g.box((a + b) / 2, 9.55, z, Math.abs(b - a), .6, .34, kl('#8f6420'), 22); g.box(s * k, 9.1, z, .9, .5, .7, C.dark); g.tube([s * k, 8.9, z], [s * k, 6.4, z], .015, C.alu, 0, 4); g.box(s * k, 6.3, z, .22, .34, .16, kl('#c79a1c')); }
    // ---- Gevels van de zijbeuken: links metselwerk met een ruitstrook, rechts de glazen studio's
    { const s = -1, x = s * X; g.quad([x, 0, Z0], [x, 0, Z1], [x, 6.6, Z1], [x, 6.6, Z0], pleister, 21); g.box(x + .12, 6.7, zm, .3, .24, L, olijf); glas([x, 6.8, Z0], [x, 6.8, Z1], [x, 11.5, Z1], [x, 11.5, Z0], .8); for (let i = 0; i <= 14; i++) { const z = Math.min(Z1 - .25, Math.max(Z0 + .25, Z0 + i * 7.5)); hbalk(x + .3, 5.75, z, .4, .34, 11.5, 'y', oker); if (i < 14) for (const k of [1, 2]) g.box(x + .06, 9.1, z + k * 2.5, .1, 4.7, .09, olijf); } }
    { const s = 1, x = s * X; g.quad([x, 0, Z0], [x, 0, Z1], [x, .3, Z1], [x, .3, Z0], zwart); for (let i = 0; i < 28; i++) { const a = Z0 + i * 3.75, b = a + 3.75; for (const [y0, y1, v] of [[.3, 3.3, 0], [3.65, 6.7, 1]]) { const aan = AL.hash(i, v, 5) > .9; g.quad([x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a], aan ? [.022, .014, .007] : [.03, .034, .038], aan ? 3 : 25); if (aan) { g.box(x - .02, y0 + .9, a + 1.3, .02, .08, 1.6, [.05, .04, .03]); g.box(x - .02, y0 + 1.3, a + 2.7, .02, .8, .5, [.03, .025, .02]); } } g.box(x - .05, 3.4, a, .12, 6.6, .09, C.black); } for (const y of [.3, 3.48, 6.75]) g.box(x - .05, y, zm, .14, y === 3.48 ? .36 : .12, L, C.black); glas([x, 6.85, Z0], [x, 6.85, Z1], [x, 11.5, Z1], [x, 11.5, Z0], .8); for (let i = 0; i <= 14; i++) hbalk(x - .3, 5.75, Math.min(Z1 - .25, Math.max(Z0 + .25, Z0 + i * 7.5)), .4, .34, 11.5, 'y', olijf); }
    // ---- Kopgevel achter het podium: hoge schuifdeuren met geïsoleerde golfplaat, glas erboven
    const golf = (x0, x1, y0, y1, z, q) => { const n = Math.round((x1 - x0) / .34), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w, m = a + w / 2, b = a + w; g.quad([a, y0, z], [m, y0, z + q * .1], [m, y1, z + q * .1], [a, y1, z], zink, 22); g.quad([m, y0, z + q * .1], [b, y0, z], [b, y1, z], [m, y1, z + q * .1], zink, 22); } };
    for (const [z, q] of [[Z0, 1], [Z1, -1]]) { const zz = z + q * .02, W = KU;
      if (q > 0) { golf(-W, W, 0, 12, zz, q); for (let i = 0; i <= 6; i++) g.box(-11.4 + i * 3.8, 6, zz + q * .16, .2, 12, .14, okerD); for (const y of [.25, 3, 6, 9, 11.9]) g.box(0, y, zz + q * .14, 2 * W, .14, .1, okerD); }
      else { for (const s of S2) { g.quad([s * 7, 0, zz], [s * W, 0, zz], [s * W, 12, zz], [s * 7, 12, zz], pleister, 21); g.box(s * 7, 6, zz + q * .14, .34, 12, .3, oker); } glas([-7, 2.6, zz], [7, 2.6, zz], [7, 12, zz], [-7, 12, zz], 1); golf(-7, 7, 0, 2.6, zz, q); for (let i = 0; i <= 4; i++) g.box(-6.8 + i * 3.4, 6, zz + q * .12, .14, 12, .12, olijf); }
      g.box(0, 12.15, zz + q * .16, 2 * W, .5, .3, oker); glas([-W, 12.4, zz], [W, 12.4, zz], [W, GOOT, zz], [-W, GOOT, zz], .9); for (let i = 1; i < 8; i++) g.box(-W + i * 2 * W / 8, 14.9, zz + q * .1, .1, 5, .1, olijf); g.box(0, 14.9, zz + q * .1, 2 * W, .12, .1, olijf);
      for (const s of S2) { const a = s * W, b = s * X; g.quad([a, 0, zz], [b, 0, zz], [b, 7, zz], [a, 7, zz], q > 0 ? pleister : steen, 21); g.box((a + b) / 2, 7.1, zz + q * .1, X - W, .24, .24, oker); glas([a, 7.2, zz], [b, 7.2, zz], [b, 11.5, zz], [a, 11.5, zz], .85); for (let i = 1; i < 5; i++) g.box(a + s * i * (X - W) / 5, 5.75, zz + q * .12, .2, 11.5, .2, olijf);
        // Roldeur in de kop van elke zijbeuk
        const m = s * 20.5; for (let k = 0; k < 26; k++) g.box(m, .1 + k * .2, zz + q * .16, 5, .17, .05, k % 2 ? [.12, .125, .13] : [.1, .105, .11]); for (const e of S2) g.box(m + e * 2.6, 2.7, zz + q * .18, .2, 5.4, .16, oker); g.box(m, 5.5, zz + q * .24, 5.5, .5, .4, oker); } }
    // ---- Zwart akoestisch doek langs het podium en in de zijbeuken ernaast
    for (const s of S2) { let P = null; for (let i = 0; i <= 62; i++) { const z = Z0 + 1 + i * .42, x = s * (KU + 1.15 + .09 * Math.sin(i * 1.45)); if (P) g.quad([P[0], .04, P[1]], [x, .04, z], [x, 7.4, z], [P[0], 7.4, P[1]], [.017, .017, .019], 9); P = [x, z]; } g.tube([s * (KU + 1.15), 7.45, Z0 + 1], [s * (KU + 1.15), 7.45, Z0 + 27], .035, C.steel, 0, 5); }
    // ---- Hanglampen onder de spanten
    for (const [x, y, z] of LAMP) { g.tube([x, y + .3, z], [x, dakZ(z) - .1, z], .012, C.black, 0, 4); const c = new T.CylinderGeometry(.07, .26, .3, 14, 1, true); g.add(c.translate(x, y + .16, z), kl('#d9d6cd')); g.box(x, y, z, .26, .03, .26, [2.4, 2.2, 1.85], 6); }
    // ---- Bar in de linkerbeuk: blad, tapkranen, koelkasten en een lichtbalk
    for (const [x, a, b] of BAR) { const m = (a + b) / 2, w = b - a; g.box(x, .55, m, .7, 1.1, w, zwart); g.box(x + .06, 1.13, m, .92, .06, w + .1, kl('#8a6236')); g.box(x + .37, .55, m, .03, 1, w - .1, kl('#3a2c1c')); g.box(x - 1.7, 1.05, m, .6, 2.1, w, [.045, .045, .05]); for (let i = 0; i < Math.floor(w / 1.1); i++) { const z = a + .6 + i * 1.1; g.box(x - 1.38, 1.1, z, .02, 1.7, .96, [.36, .44, .46], 3); for (const y of [.6, 1.05, 1.5]) for (let k = -3; k <= 3; k++) g.box(x - 1.34, y, z + k * .125, .03, .24, .06, [[.06, .16, .05], [.2, .08, .02], [.1, .1, .11]][(i + k + 9) % 3]); }
      for (let i = 0; i < 6; i++) { const z = a + 2 + i * 5.2; g.box(x, 1.36, z, .1, .4, .5, C.alu); for (const q of [-.16, 0, .16]) g.tube([x + .05, 1.45, z + q], [x + .2, 1.38, z + q], .014, C.steel, 0, 5); } for (const z of [a, m, b]) for (const q of [-1.7, .3]) g.tube([x + q, 0, z], [x + q, 3.1, z], .045, C.alu, 0, 6); for (const q of [-1.7, .3]) g.tube([x + q, 3.1, a], [x + q, 3.1, b], .045, C.alu, 0, 6); g.box(x + .3, 2.96, m, .05, .06, w - .4, [1.6, .95, .4], 3); g.box(x + .34, 3.35, m, .05, .42, w, zwart); }
    // ---- Zithoek met kisten in de rechterbeuk, prullenbakken en statafels
    for (let i = 0; i < 5; i++) { const z = 12 + i * 5; g.box(24.6, .22, z, 1.1, .44, 2.4, kl('#7a5a34'), 22); g.box(25.1, .62, z, .14, .5, 2.4, kl('#6a4c2a'), 22); g.box(23, .2, z, .8, .4, .8, kl('#7a5a34'), 22); } for (const [x, z] of [[-20.6, 0], [-20.6, 38], [21, 38], [20.4, 2]]) { const c = new T.CylinderGeometry(.35, .3, 1, 14); g.add(c.translate(x, .5, z), [.05, .05, .055]); }
    // ---- Vluchtdeuren met groen bord
    const deur = (x, z, ry) => { const m = new T.Matrix4().makeRotationY(ry), p = (a, b) => { const v = new T.Vector3(a, 0, b).applyMatrix4(m); return [x + v.x, z + v.z]; }; for (const q of S2) { const [a, b] = p(q * .5, .1); g.box(a, 1.1, b, .96, 2.2, .06, [.16, .17, .16], 0, m); const [c, d] = p(q * .5, .16); g.box(c, 1.05, d, .7, .05, .05, C.alu, 0, m); } const [e, f] = p(0, .2); g.box(e, 2.6, f, .7, .26, .06, [.04, .75, .26], 3, m); };
    deur(-X + .02, -6, Math.PI / 2); deur(-X + .02, 47, Math.PI / 2); deur(X - .04, -3, -Math.PI / 2); deur(X - .04, 45, -Math.PI / 2); deur(-10.2, Z1 - .04, Math.PI); deur(10.2, Z1 - .04, Math.PI); deur(-15.6, Z1 - .04, Math.PI); deur(15.6, Z1 - .04, Math.PI);
  }
};
const zet = AL.zetZaal; AL.zetZaal = id => { const q = zet(id); if (q === AL.ZALEN.werkspoor) { AL.FLOODS.length = 0; for (const p of LAMP) AL.FLOODS.push(p.slice()); } return q; };
if (!AL.ZAALOK.includes('werkspoor')) AL.ZAALOK.push('werkspoor'); if (!Object.getOwnPropertyDescriptor(AL.ZALEN.werkspoor, 'uit')) Object.defineProperty(AL.ZALEN.werkspoor, 'uit', { get: () => !AL.ZAALOK.includes('werkspoor') });
}
