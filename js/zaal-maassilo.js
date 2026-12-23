// Maassilo, Platform One (begane grond). Gemeten op foto's van de lege zaal (raster 4,4 x 4,4 m). Laadt na zalen.js, heeft materiaal 20 nodig.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const R = 4.4, RIJ = [...Array(9)].map((_, i) => -22.9 + i * R), KX = 4.4, PX = 8.15;
// Achthoekige kolomstomp: vierkant met afgeschuinde hoeken
const acht = (w, c) => { const a = w / 2, b = a - c; return [[-b, -a], [b, -a], [a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b]]; };
const prisma = (g, x, z, y0, y1, P, k, t, k2 = k, t2 = t) => { for (let i = 0; i < 8; i++) { const a = P[i], b = P[(i + 1) % 8]; g.quad([x + b[0], y0, z + b[1]], [x + a[0], y0, z + a[1]], [x + a[0], y1, z + a[1]], [x + b[0], y1, z + b[1]], k, t); } g.quad([x + P[0][0], y0, z + P[0][1]], [x + P[1][0], y0, z + P[1][1]], [x + P[2][0], y0, z + P[2][1]], [x + P[3][0], y0, z + P[3][1]], k2, t2); g.quad([x + P[4][0], y0, z + P[4][1]], [x + P[5][0], y0, z + P[5][1]], [x + P[6][0], y0, z + P[6][1]], [x + P[7][0], y0, z + P[7][1]], k2, t2); g.quad([x + P[0][0], y0, z + P[0][1]], [x + P[3][0], y0, z + P[3][1]], [x + P[4][0], y0, z + P[4][1]], [x + P[7][0], y0, z + P[7][1]], k2, t2); };
AL.ZALEN.maassilo = { kaats: 1.5,
  n: 'Maassilo', stad: 'Rotterdam', cap: 1800,
  st: 'Platform One op de begane grond: capaciteit en oppervlak zijn officieel, raster en hoogtes zijn op foto\'s gemeten.',
  d: 'Een graansilo uit 1910. Boven je hoofd hangen de trechters en de stompen van de opgeblazen kolommen.',
  x: 8.2, z0: -24, z1: 17.6, trim: 3.9, nok: 5.2, fx: .43, fy: .317, fz: .63, fl: [2.1, 4.4, 4.9, -14], stH: 1, boil: 'klein', pal: 'beton',
  kan: { foh: 0, laser: 1, co2: 0, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' },
  // Vaste huisrig: washlampen op de twee langsbuizen, bewegende lampen naast de middenstompen, een truss boven de podiumrand
  huis: [{ id: 1, t: 'truss', x: 0, y: 4.3, z: -16.2, ry: 0, rz: 0, L: 7.4, k: 8, h: 0, w: 0, led: 0 }, ...[-11.9, -7.5, -3.1, 1.3, 5.7].flatMap((z, i) => S2.flatMap((s, j) => [{ id: 2 + i * 4 + j, t: 'kop', x: s * 1.35, y: 4.75, z, ry: 0, rz: 0, L: .6, k: 1, h: 0, w: 0, led: 0 }, { id: 4 + i * 4 + j, t: 'kop', x: s * 2.2, y: 4.8, z: z + 2.2, ry: 0, rz: 0, L: .6, k: 1, h: 0, w: 0, led: 0 }]))],
  kol: RIJ.flatMap(z => S2.map(s => [s * KX, z, .14])),
  geo(g) {
    const { z0, z1, nok: H } = this, zm = (z0 + z1) / 2, L = z1 - z0, bet = kl('#b0a89e'), plank = kl('#9b938a'), pijl = kl('#b0a89e'), grijs = [.15, .15, .165], zwart = [.02, .02, .022], BX = 11.6;
    g.quad([-BX, 0, z1], [BX, 0, z1], [BX, 0, z0], [-BX, 0, z0], kl('#74706b'), 2);
    for (const z of [z0, z1]) g.quad([-BX, 0, z], [BX, 0, z], [BX, H, z], [-BX, H, z], z < 0 ? zwart : plank, z < 0 ? 0 : 10);
    // Plafond: vlakke strook in het midden en langs de wanden, trechters ertussen
    g.quad([-2.2, H, z0], [2.2, H, z0], [2.2, H, z1], [-2.2, H, z1], bet, 10); for (const s of S2) { g.quad([s * 6.6, H, z0], [s * BX, H, z0], [s * BX, H, z1], [s * 6.6, H, z1], bet, 10); g.quad([s * BX, 0, z0], [s * BX, 0, z1], [s * BX, H, z1], [s * BX, H, z0], zwart); }
    for (const s of S2) for (let i = -1; i < 9; i++) { const a = Math.max(z0, RIJ[0] + i * R), b = Math.min(z1, RIJ[0] + (i + 1) * R), x0 = s * 2.2, x1 = s * 6.6; if (b - a < .05) continue;
      if (i < 0 || i > 4) { const y = i < 0 ? H : 4.92; g.quad([x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b], i < 0 ? bet : kl('#c9c2ba'), i < 0 ? 10 : 0); if (y < H) { for (const x of [x0, x1]) g.quad([x, y, a], [x, y, b], [x, H, b], [x, H, a], bet, 10); for (const z of [a, b]) g.quad([x0, y, z], [x1, y, z], [x1, H, z], [x0, H, z], bet, 10); } continue; }
      const cx = s * 4.4, cz = (a + b) / 2, w = 2.2, c = .5, y1 = 3.95, A = [[-w, -w], [w, -w], [w, w], [-w, w]], B = [[-c, -c], [c, -c], [c, c], [-c, c]]; for (let q = 0; q < 4; q++) { const n = (q + 1) % 4; g.quad([cx + A[q][0], H, cz + A[q][1]], [cx + A[n][0], H, cz + A[n][1]], [cx + B[n][0], y1, cz + B[n][1]], [cx + B[q][0], y1, cz + B[q][1]], bet, 10); }
      // Schuif, uitloop en handwiel; donker luik op het schuine vlak
      g.box(cx, y1 - .04, cz, 1.12, .1, 1.12, grijs); g.tube([cx, 3.6, cz], [cx, y1, cz], .3, grijs, 0, 14); g.box(cx, 3.58, cz, .72, .06, .72, zwart); { const t = new T.TorusGeometry(.2, .022, 6, 20); t.rotateX(Math.PI / 2); g.add(t.translate(cx - s * .78, y1 - .1, cz), C.dark); g.tube([cx - s * .5, y1 - .1, cz], [cx - s * .98, y1 - .1, cz], .02, C.dark, 0, 6); g.tube([cx - s * .78, y1 - .1, cz - .2], [cx - s * .78, y1 - .1, cz + .2], .016, C.dark, 0, 5); }
      { const dy = H - y1, dz = w - c, hk = Math.atan2(dy, dz), m = new T.Matrix4(), v = (u, k) => [cx + u, H - dy * k - .02 * Math.cos(hk), cz + (w - dz * k) + .02 * Math.sin(hk) - .02]; for (const q of S2) { const f = (u, k) => { const p = v(u, k); return [p[0], p[1] - .035, q > 0 ? p[2] + .045 : 2 * cz - p[2] - .045]; }; g.quad(f(-.36, .3), f(.02, .3), f(.02, .5), f(-.36, .5), zwart); } } }
    // Kolomstompen: midden zonder kolom, opzij met een dunne stalen kolom eronder
    const P = acht(1.1, .24), Q = acht(1.34, .32), stomp = (x, z, plaat) => { const y = plaat ? 3.82 : 3.92; prisma(g, x, z, y, H, P, plank, 20, bet, 10); if (plaat) prisma(g, x, z, 3.6, 3.84, Q, grijs, 0); for (const q of S2) { g.box(x + q * .553, (y + H) / 2, z, .012, H - y, .05, zwart); g.box(x, (y + H) / 2, z + q * .553, .05, H - y, .012, zwart); } };
    RIJ.forEach((z, i) => { if (i > 0) { stomp(0, z, i % 3); g.box(.3, (i % 3 ? 3.56 : 3.88), z, .05, .05, 1.5, zwart); } for (const s of S2) { stomp(s * KX, z, 1); const c = new T.CylinderGeometry(.12, .12, 3.62, 18, 1, true); g.add(c.translate(s * KX, 1.81, z), [.018, .018, .02]); g.tube([s * KX, 3.05, z - .32], [s * KX, 3.05, z + .32], .022, C.alu, 0, 6); } });
    // Zijwanden: betonnen penanten op elk raster, met bars, gordijnen en donkere doorgangen ertussen
    for (const s of S2) { RIJ.forEach(z => { g.box(s * (PX + .3), H / 2, z, .6, H, 1, pijl, 20); for (const q of [-.17, .17]) g.box(s * (PX - .006), H / 2, z + q, .012, H, .03, zwart); });
      for (let i = 0; i < 8; i++) { const z = RIJ[0] + (i + .5) * R, w = R - 1, bar = s < 0 ? i === 5 || i === 6 : i > 4, x = s * (PX + .35);
        if (bar) { g.box(s * (PX + .25), .52, z, .3, 1.04, w, [.025, .025, .028]); g.box(s * (PX + .28), 1.07, z, .62, .07, w, kl('#8a7a68')); g.box(s * (PX + 1.9), 1.25, z, .5, .04, w, C.alu); g.box(s * (PX + 2.1), 1.9, z, .1, 1.9, w, [.06, .055, .06]); g.box(s * (PX + 1.95), 2.05, z, .06, .04, w * .8, [1.1, .9, 1.3], 3);
          if (s < 0) { for (let k = 0; k < 26; k++) g.box(x - (k % 2) * .02, 2.32 + k * .11, z, .06, .108, w, k % 2 ? [.2, .02, .017] : [.075, .009, .008]); } else { let p = null; for (let k = 0; k <= 34; k++) { const zz = z - w / 2 + k * w / 34, xx = x + .06 * Math.sin(k * 1.5); if (p) g.quad([p[0], 1.95, p[1]], [xx, 1.95, zz], [xx, H, zz], [p[0], H, p[1]], [.022, .02, .022], 9); p = [xx, zz]; } } }
        else if (i % 3 === 1) { g.box(x, 3.9, z, .08, H - 2.6, w, plank, 20); g.quad([s * (PX + 1.6), 0, z - w / 2], [s * (PX + 1.6), 0, z + w / 2], [s * (PX + 1.6), 2.7, z + w / 2], [s * (PX + 1.6), 2.7, z - w / 2], [.035, .034, .036]); g.box(s * (PX + 1.5), 2.3, z, .06, .2, .5, [.04, .75, .26], 3); }
        else { g.box(x, 1.55, z, .08, 3.1, w, [.05, .05, .054], 14); g.box(x, 4.15, z, .1, 2.1, w, plank, 20); } } g.box(s * (PX + .35), H / 2, (RIJ[8] + z1) / 2, .1, H, z1 - RIJ[8], plank, 20); g.box(s * (PX + .35), H / 2, (RIJ[0] + z0) / 2, .1, H, RIJ[0] - z0, zwart); }
    // Podiumzijkant: twee betonnen penanten naast het podium, zwart doek erachter
    for (const s of S2) g.box(s * 4.55, H / 2, -23.5, .7, H, .7, pijl, 20);
    // Lampbuizen en TL-bakken in de lengte, dwarsbuizen op elk half raster
    for (const s of S2) { g.tube([s * 2.2, 4.85, z0 + .3], [s * 2.2, 4.85, z1 - .3], .026, C.dark, 0, 6); g.tube([s * .75, 5.1, z0 + .3], [s * .75, 5.1, z1 - .3], .022, C.dark, 0, 6); for (let i = 0; i < 8; i++) { const z = RIJ[0] + 2.2 + i * R; g.box(s * 1.85, 5.02, z, .12, .08, 1.5, [.4, .4, .4]); g.box(s * 1.85, 4.97, z, .06, .02, 1.44, [2.7, 2.5, 2.5], 6); } }
    for (let i = 0; i < 17; i++) { const z = RIJ[0] + 1.1 + i * 2.2; if (z < z1 - .4) g.tube([-2.6, 4.96, z], [2.6, 4.96, z], .022, C.dark, 0, 5); }
    g.quad([-.62, .012, 9.2], [.62, .012, 9.2], [.62, .012, 8.2], [-.62, .012, 8.2], kl('#6f6b66')); // dichtgezet luik in de vloer
  }
};
}
