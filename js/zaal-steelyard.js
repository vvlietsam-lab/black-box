// Steel Yard op Creamfields (Daresbury): een kooi van stalen bogen met zwart zeil. Laadt na zalen.js.
// Uit de pers: 50 m breed, 90 m diep, circa 45 tot 50 bogen van stalen liggers van 4,6 m, hart op hart 2,07 m. Hoogte: 20 m volgens de ene bron, 29 m volgens de andere; op de foto klopt 20 m.
// De vorm van de boog is nagemeten op een foto van de bouw, binnenkant en kopwand op een foto van de show. Het echte terrein loopt op, hier is de vloer vlak.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 23.2, Z0 = -38, Z1 = 52, N = 44, DZ = (Z1 - Z0) / N;
// Halve boog van voet tot top: rechte wand, knik, dan steeds vlakker
const PR = [[25.2, 0], [25.2, 3.6], [23.6, 7.6], [20.8, 11.2], [17, 14.3], [12.6, 16.9], [7.8, 18.8], [2.6, 19.9]], P0 = [...PR, ...PR.slice().reverse().map(([x, y]) => [-x, y])], M = P0.length;
const PI2 = P0.map((p, i) => { if (i === 0 || i === M - 1) return [p[0] - Math.sign(p[0]) * 1.4, 0]; const a = P0[i - 1], b = P0[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [p[0] - dy / l * 1.4, p[1] + dx / l * 1.4]; }); // de boog loopt van rechts naar links, dus naar binnen is links van de looprichting
const binnen = x => { const a = Math.min(23.79, Math.abs(x)); for (let i = 1; i < 8; i++) { const [x0, y0] = PR[i - 1], [x1, y1] = PR[i], u0 = x0 - 1.4 * (i > 6 ? .3 : .8), u1 = x1 - 1.4 * (i > 5 ? .3 : .8); if (a <= u0 && a >= u1) return Math.max(3.4, y0 + (y1 - y0) * (u0 - a) / (u0 - u1 || 1) - 1.5); } return 18.3; };
const LAMP = []; for (let i = 0; i < 8; i++) for (const s of S2) LAMP.push([s * 11, 14.2, Z0 + 11 + i * 10]);
AL.ZALEN.steelyard = {
  n: 'Creamfields Steel Yard', stad: 'Daresbury', cap: 15000, hemel: [], LAMP,
  st: 'Breedte, diepte en de afstand tussen de bogen komen uit de vakpers. De vorm is nagemeten op foto\'s van 2016. Het echte veld loopt op, hier is het vlak.',
  d: 'Een kooi van tientallen stalen bogen met zwart zeil eroverheen, negentig meter diep.',
  x: X, z0: Z0, z1: Z1, muurX: X, rand: 1, trim: 15.5, nok: 19.8, dak: binnen, fx: 1.15, fy: 1.24, fz: 1.42, z00: Z0, fl: [11, 14, 15.6, -26], cr: 1, zlk: [1, .97, .92],
  groot: 40, ver: 220, bundel: 100, demp: .016, doek: 60, nevel: .005, kaats: 2.2, drone: 13,
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' }, camN: { balkon: 'Achterin, hoog', zij: 'Zijkant', dak: 'Onder de bogen' },
  cams: { foh: [[2, 3.2, 15.8], [0, 7, -30], 66], pit: [[7, 1.8, -17], [-.5, 6, -32], 84], midden: [[-8, 1.86, 2], [1, 8, -30], 80], balkon: [[7, 9, 49], [0, 7.5, -20], 60], zij: [[22, 3.4, 8], [-6, 7.5, -22], 80], dak: [[9, 13, 24], [-1, 4, -24], 78] },
  pa(g, rig) { const s = rig.stage, A = AL.lijnarray, z = s.z + s.d / 2 + 1.2; for (const k of S2) { A(g, k * 15.8, 11.6, z, k * .08, 13, binnen(15.8)); A(g, k * 15.8, 10.4, 10, k * .05, 7, binnen(15.8)); A(g, k * 15.8, 10.4, 32, k * .05, 6, binnen(15.8)); } for (let i = 0; i < 16; i++) AL.kastje(g, (i - 7.5) * 1.6, .46, z - .1, 1.3, .9, .9); },
  geo(g) { const H = this.hemel, st = [.6, .61, .62], lijn = (a, b, r, n = 3) => g.tube(a, b, r, st, 0, n); H.length = 0;
    // Vloer: platen op gras, met een strook gras langs de wanden
    g.quad([-20, 0, Z1], [20, 0, Z1], [20, 0, Z0], [-20, 0, Z0], kl('#5d5f60'), 2); g.quad([-26, -.02, Z1 + 1], [26, -.02, Z1 + 1], [26, -.02, Z0 - 1], [-26, -.02, Z0 - 1], kl('#3b4a28')); for (const s of S2) g.box(s * 20.02, .02, (Z0 + Z1) / 2, .08, .06, Z1 - Z0, C.alu);
    // Zeil: zwart, onderaan dunner zodat er overdag licht doorheen schijnt
    for (let i = 0; i < N; i++) { const a = Z0 + i * DZ, b = a + DZ; for (let k = 0; k < M - 1; k++) { const p = P0[k], q = P0[k + 1], laag = Math.min(p[1], q[1]), u = laag < 3 ? .14 : laag < 7 ? .08 : laag < 11 ? .03 : 0; if (laag < 1 && Math.floor(i / 2) % 3 === 0) { for (const [c, d, w] of [[0, 2.7, 1], [2.7, 3.6, 0]]) { const A = [p[0], c, a], B = [p[0], c, b], E = [p[0], d, b], F = [p[0], d, a]; if (w) H.push([A, B, E, F, 1]); else g.quad(A, B, E, F, [.03, .03, .032], 9); } continue; } const A = [p[0], p[1], a], B = [q[0], q[1], a], E = [q[0], q[1], b], F = [p[0], p[1], b]; if (u) H.push([A, B, E, F, u * (.8 + .4 * AL.hash(i >> 1, k))]); else g.quad(A, B, E, F, [.024, .024, .027], 9); } }
    // Donkere panelen onderaan tussen de openingen
    for (const s of S2) for (let i = 0; i < N; i++) if (Math.floor(i / 2) % 3 === 1) g.box(s * 24.9, 1.35, Z0 + (i + .5) * DZ, .08, 2.7, DZ - .06, [.05, .05, .054]);
    // Bogen: twee randen met schoren ertussen
    for (let i = 0; i <= N; i++) { const z = Z0 + .1 + (Z1 - Z0 - .2) * i / N, O = P0.map(p => [p[0], p[1] - .05, z]), I = PI2.map(p => [p[0], p[1], z]); for (let k = 0; k < M - 1; k++) { lijn(O[k], O[k + 1], .05); lijn(I[k], I[k + 1], .06); const m = [(I[k][0] + I[k + 1][0]) / 2, (I[k][1] + I[k + 1][1]) / 2, z]; lijn(O[k], m, .035); lijn(m, O[k + 1], .035); lijn(O[k], I[k], .035); } }
    // Liggers tussen de bogen en kruisschoren in elke vierde baan
    for (let i = 0; i < N; i++) { const a = Z0 + .1 + i * DZ, b = a + DZ; for (let k = 1; k < M - 1; k++) { lijn([PI2[k][0], PI2[k][1], a], [PI2[k][0], PI2[k][1], b], .036); lijn([P0[k][0], P0[k][1] - .05, a], [P0[k][0], P0[k][1] - .05, b], .032); if (i % 4 === 0 && k < M - 2) { const s = (i >> 2) % 2; lijn([PI2[k + s][0], PI2[k + s][1], a], [PI2[k + 1 - s][0], PI2[k + 1 - s][1], b], .026); } } }
    for (const s of S2) for (let i = 0; i < N; i += 2) lijn([s * 23.8, i % 4 ? 0 : 3.6, Z0 + i * DZ], [s * 23.8, i % 4 ? 3.6 : 0, Z0 + (i + 2) * DZ], .03);
    // Ballastblokken langs de voet
    for (const s of S2) for (let i = 0; i < N; i += 3) g.box(s * 24.5, .5, Z0 + (i + .5) * DZ, 1, 1, 1, kl('#8c8d8c'), 22);
    // Kopwand tegenover het podium: steiger met zwart zeil en openingen op de grond
    const hoog = x => { const a = Math.abs(x); for (let i = 1; i < 8; i++) if (a <= PR[i - 1][0] && a >= PR[i][0]) { const [x0, y0] = PR[i - 1], [x1, y1] = PR[i]; return y0 + (y1 - y0) * (x0 - a) / (x0 - x1 || 1); } return 19.9; };
    for (let i = -12; i < 12; i++) { const a = i * 2.07, b = a + 2.07, open = ((i + 12) % 3) === 1, y0 = open ? 2.7 : 0, z = Z1 - .02; g.quad([b, y0, z], [a, y0, z], [a, hoog(a), z], [b, hoog(b), z], [.024, .024, .027], 9); if (open) H.push([[a, 0, z], [b, 0, z], [b, 2.7, z], [a, 2.7, z], 1]); lijn([a, 0, z - .15], [a, hoog(a) - .1, z - .15], .05); lijn([a, 0, z - 1.2], [a, Math.max(0, hoog(a) - 1.4), z - 1.2], .04); }
    for (let y = 2.7; y < 19; y += 2) { let x = 24.6; while (x > 1 && hoog(x) < y) x -= .3; lijn([-x, y, Z1 - .17], [x, y, Z1 - .17], .04); lijn([-x + 1, y, Z1 - 1.2], [x - 1, y, Z1 - 1.2], .035); for (let i = -4; i < 4; i++) if (Math.abs(i * 5.2) < x - 5 && Math.abs((i + 1) * 5.2) < x) lijn([i * 5.2, y, Z1 - .17], [(i + 1) * 5.2, y + 2, Z1 - .17], .028); }
    // Achterwand bij het podium
    for (let i = -12; i < 12; i++) { const a = i * 2.07, b = a + 2.07; g.quad([a, 0, Z0 + .04], [b, 0, Z0 + .04], [b, hoog(b), Z0 + .04], [a, hoog(a), Z0 + .04], [.016, .016, .018], 9); }
    for (const s of S2) g.rail([s * 20.4, 0, Z0 + 18], [s * 20.4, 0, Z1 - 1], 1.15, C.alu, 2.2);
    for (const [x, y, z] of LAMP) { g.box(x, y + .3, z, .5, .4, .4, C.black); g.box(x, y + .08, z, .42, .02, .3, [4, 3.8, 3.4], 6); g.tube([x, y + .5, z], [x, binnen(x), z], .02, C.steel, 0, 4); }
  }
};
const zet = AL.zetZaal; AL.zetZaal = id => { const q = zet(id); if (q === AL.ZALEN.steelyard) { AL.FLOODS.length = 0; for (const p of LAMP) AL.FLOODS.push(p.slice()); } return q; };
if (!AL.ZAALOK.includes('steelyard')) AL.ZAALOK.push('steelyard'); AL.OLIM.z[0] = Math.min(AL.OLIM.z[0], Z0 - 1);
}
