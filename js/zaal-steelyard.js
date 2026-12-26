// Steel Yard op Creamfields (Daresbury): een grote stalen boogtent. Laadt na zalen.js.
// Uit de pers: 50 m breed, 20 m hoog, 90 m diep, stalen vakwerkbogen. De vorm van de boog, de open zijkanten en de indeling zijn geschat. Het echte terrein loopt circa 6 m op, hier is de vloer vlak.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 25, Z0 = -38, Z1 = 52, XW = 30, N = 9, boog = x => { const a = Math.abs(x); return a <= 26.6 ? 20 * (1 - (a / 28.6) ** 2.7) : 20 * (1 - (26.6 / 28.6) ** 2.7) + (a - 26.6) * .32; }; // buiten de 26,6 m krult de rand als een vleugel omhoog
const LAMP = []; for (let i = 0; i < 8; i++) for (const s of S2) LAMP.push([s * 14, 13.8, Z0 + 11 + i * 10]);
AL.ZALEN.steelyard = {
  n: 'Creamfields Steel Yard', stad: 'Daresbury', cap: 15000, hemel: [], LAMP,
  st: 'Breedte, hoogte en diepte komen uit de vakpers. De vorm van de boog en de zijkanten zijn geschat, en het echte veld loopt op.',
  d: 'Een stalen boogtent van negentig meter diep, met de zijkanten en de achterkant open naar het veld.',
  x: X, z0: Z0, z1: Z1, muurX: X + 4, rand: 6, trim: 15.5, nok: 20, dak: x => boog(x) - .9, fx: 1.15, fy: 1.24, fz: 1.42, z00: Z0, fl: [11, 14, 15.6, -26], cr: 1, zlk: [1, .97, .92],
  groot: 40, ver: 220, bundel: 100, demp: .016, doek: 60, nevel: .006, kaats: 2, drone: 13,
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' }, camN: { balkon: 'Achterin, hoog', zij: 'Zijkant', dak: 'Onder de bogen' },
  cams: { foh: [[2, 3.2, 15.8], [0, 7, -30], 66], pit: [[7, 1.8, -17], [-.5, 6, -32], 84], midden: [[-8, 1.86, 2], [1, 8, -30], 80], balkon: [[7, 9, 50], [0, 7.5, -20], 56], zij: [[23.5, 3.4, 8], [-6, 7.5, -22], 80], dak: [[9, 13.6, 24], [-1, 4, -24], 78] },
  pa(g, rig) { const s = rig.stage, A = AL.lijnarray, z = s.z + s.d / 2 + 1.2; for (const k of S2) { A(g, k * 15.6, 12.2, z, k * .08, 14, boog(15.6) - 1); A(g, k * 17, 10.6, 10, k * .05, 7, boog(17) - 1); A(g, k * 17, 10.6, 32, k * .05, 6, boog(17) - 1); } for (let i = 0; i < 16; i++) AL.kastje(g, (i - 7.5) * 1.6, .46, z - .3, 1.3, .9, .9); },
  geo(g) { const H = this.hemel, st = [.44, .44, .45], doek = kl('#4a4d52'), lijn = (a, b, r, n = 5) => g.tube(a, b, r, st, 0, n), F = (k, z, d = 0) => { const x = -XW + 2 * XW * k / 40; return [x, boog(x) + 0 - d, z]; }; H.length = 0;
    // Vloer: platen, daarbuiten gras
    g.quad([-X - .6, 0, Z1], [X + .6, 0, Z1], [X + .6, 0, Z0], [-X - .6, 0, Z0], kl('#5d5f60'), 2); for (const s of S2) g.quad([s > 0 ? X : -70, -.03, Z1 + 60], [s > 0 ? 70 : -X, -.03, Z1 + 60], [s > 0 ? 70 : -X, -.03, Z0 - 8], [s > 0 ? X : -70, -.03, Z0 - 8], kl('#2f3f1f')); g.quad([-X - .1, -.03, Z1 + 60], [X + .1, -.03, Z1 + 60], [X + .1, -.03, Z1], [-X - .1, -.03, Z1], kl('#33431f'));
    // Doek in banen over de bogen, met een lichte plooi
    for (let i = 0; i < N * 3; i++) { const a = Z0 + (Z1 - Z0) * i / (N * 3), b = Z0 + (Z1 - Z0) * (i + 1) / (N * 3); for (let k = 0; k < 40; k++) { const w = .85 + .25 * AL.hash(k >> 1, i); g.quad(F(k, a), F(k + 1, a), F(k + 1, b), F(k, b), doek.map(c => c * w), 9); } }
    // Vakwerkbogen: twee randen en schoren, voet op een betonblok
    for (let i = 0; i <= N; i++) { const z = Z0 + (Z1 - Z0) * i / N, a = z + (i ? 0 : .3) - (i === N ? .3 : 0); for (let k = 3; k < 37; k++) { lijn(F(k, a, .15), F(k + 1, a, .15), .13, 6); lijn(F(k, a, 1.35), F(k + 1, a, 1.35), .13, 6); lijn(F(k, a, k % 2 ? .15 : 1.35), F(k + 1, a, k % 2 ? 1.35 : .15), .06, 4); }
      for (const s of S2) { lijn([s * 25.6, 0, a], [s * 25.6, boog(25.6) - .2, a], .2, 7); lijn([s * 27.4, 0, a], [s * 25.6, boog(25.6) - .5, a], .13, 6); lijn([s * 30, boog(30) - .1, a], [s * 25.6, 1.6, a], .08); g.box(s * 26.4, .3, a, 2.6, .6, 1.4, kl('#75767a'), 22); } }
    for (let i = 0; i < N; i++) { const a = Z0 + (Z1 - Z0) * i / N, b = a + (Z1 - Z0) / N; for (const k of [5, 9, 13, 17, 20, 23, 27, 31, 35]) lijn(F(k, a, .4), F(k, b, .4), .08); if (i % 3 === 0) for (const s of [0, 1]) for (let k = 5; k < 35; k += 4) lijn(F(k + (s ? 4 : 0), a, .3), F(k + (s ? 0 : 4), b, .3), .035, 3); }
    // Hekken langs de open zijkanten en het veld erachter: bomen onder, lucht erboven
    for (const s of S2) { g.rail([s * 24.8, 0, Z0 + 14], [s * 24.8, 0, Z1], 1.15, C.alu, 2.2); for (let i = 0; i < 12; i++) { const a = Z0 + i * 12, b = a + 12, t = 1.5 + 1.2 * AL.hash(i, s + 2), t2 = 1.5 + 1.2 * AL.hash(i + 1, s + 2); H.push([[s * 66, 0, a], [s * 66, 0, b], [s * 66, t2 * 2, b], [s * 66, t * 2, a], .05]); H.push([[s * 66, t * 2, a], [s * 66, t2 * 2, b], [s * 66, 26, b], [s * 66, 26, a], .85]); } }
    for (let i = 0; i < 12; i++) { const a = -66 + i * 11, b = a + 11, z = Z1 + 58, t = 3 + 2.4 * AL.hash(i, 9), t2 = 3 + 2.4 * AL.hash(i + 1, 9); H.push([[a, 0, z], [b, 0, z], [b, t2, z], [a, t, z], .05]); H.push([[a, t, z], [b, t2, z], [b, 60, z], [a, 60, z], .95]); }
    // Bars op het veld achter de tent, met licht
    for (const x of [-20, 0, 20]) { g.box(x, 1.6, Z1 + 22, 12, 3.2, 4, kl('#3a3b40'), 12); g.box(x, 1.7, Z1 + 19.95, 11, 1.5, .06, [1.1, .85, .5], 3); g.box(x, 3, Z1 + 19.9, 11, .4, .06, [.1, .5, .9], 3); }
    // Achterwand bij het podium dicht en zwart
    for (let k = 0; k < 40; k++) { const A = F(k, Z0 + .1), B = F(k + 1, Z0 + .1); g.quad([A[0], 0, A[2]], [B[0], 0, B[2]], B, A, [.016, .016, .018], 9); }
    for (const [x, y, z] of LAMP) { g.box(x, y + .3, z, .5, .4, .4, C.black); g.box(x, y + .08, z, .42, .02, .3, [4, 3.8, 3.4], 6); lijn([x, y + .5, z], [x, boog(x) - .5, z], .02, 4); }
  }
};
const zet = AL.zetZaal; AL.zetZaal = id => { const q = zet(id); if (q === AL.ZALEN.steelyard) { AL.FLOODS.length = 0; for (const p of LAMP) AL.FLOODS.push(p.slice()); } return q; };
if (!AL.ZAALOK.includes('steelyard')) AL.ZAALOK.push('steelyard'); AL.OLIM.z[0] = Math.min(AL.OLIM.z[0], Z0 - 1);
}
