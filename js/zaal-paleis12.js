// ING Arena (tot 14 september 2023 Paleis 12), Brussel. Laadt na zalen.js, gebruikt materiaal 22 (beton) en 33 (hout).
// Vloeroppervlak 6.300 m2 (Sila Sveta), vaste tribune bijna 2.430 plaatsen, 15.000 bezoekers. De rest is op foto's gemeten of geschat, zie ref/paleis12.md.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const X = 29, W = 37, Z0 = -45, Z1 = 31, ZE = 45, VAK = 22.5, KX = 20; // halve vloer, buitenmuur, achterwand podium, begin en eind van de achtertribune, lengte van een dakvouw
const BY = 3.5, RD = .85, RO = .42, NB = 8, BZ0 = -36, BZ1 = 44, AR = 16, AO = .42; // zijbalkons en uitschuifbare tribune
// Gevouwen houten dak: dalen op elke 22,5 m van goot naar nok, ertussen een knik op x = 20
const dakH = (x, z) => { x = Math.min(W, Math.abs(x)); const u = ((z - Z0) / VAK % 1 + 1) % 1, s = 2 * Math.min(u, 1 - u); if (x > KX && s >= (W - x) / 17) return 9.5 + (W - x) / 17 * 8.5; if (x <= KX && s >= x / KX) return 20.5 - .125 * x; return 20.5 - .2973 * x + 3.446 * s; };
const rijB = r => [X + .75 + r * RD, BY + r * RO], rijA = r => [Z1 + .5 + r * RD, .6 + r * AO];
const LANG = [[2.2, 15.9], [8, 15.7], [14, 14.9], [20, 13]];
// Vierkant vakwerk tussen twee punten, ook door de shows gebruikt
const spant = (g, a, b, w = .5, col = C.steel, r = .03, stap = 1.2) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(); d.normalize(); const u = new T.Vector3().crossVectors(d, Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).normalize(), v = new T.Vector3().crossVectors(u, d), P = (t, i) => { const q = A.clone().addScaledVector(d, t).addScaledVector(u, (i & 1 ? .5 : -.5) * w).addScaledVector(v, (i & 2 ? .5 : -.5) * w); return [q.x, q.y, q.z]; };
  for (let i = 0; i < 4; i++) g.tube(P(0, i), P(L, i), r, col, 0, 4); const n = Math.max(1, Math.round(L / stap)); for (let k = 0; k < n; k++) { const t0 = L * k / n, t1 = L * (k + 1) / n, f = k & 1; for (const [i, j] of [[0, 1], [1, 3], [3, 2], [2, 0]]) g.tube(P(t0, f ? i : j), P(t1, f ? j : i), r * .55, col, 0, 3); } };
AL.P12 = { X, W, Z0, Z1, ZE, spant, dakH };
AL.OLIM.z[0] = Math.min(AL.OLIM.z[0], -45);
AL.ZALEN.paleis12 = {
  n: 'ING Arena', stad: 'Brussel', cap: 15000,
  st: 'Capaciteit, 6.300 m2 vloer en het aantal vaste stoelen komen van de zaal en de pers. Lengte, breedte en hoogtes zijn van foto\'s geschat.',
  d: 'Het oude Paleis 12 op de Heizel: een brede platte vloer onder een gevouwen houten dak, met balkons langs beide zijden.',
  x: X, z0: Z0, z1: Z1, muurX: W, rand: 13.5, trim: 15, nok: 20.5, dak: dakH, fx: 1.35, fy: 1.2, fz: 1.3, z00: -44, fl: [9, 15, 13.6, -30], cr: .98, zlk: [1, .95, .87],
  groot: 34, ver: 190, bundel: 100, demp: .014, doek: 70, nevel: .008, kaats: 3.4, ledMax: 640, drone: 22, regie: [0, 22],
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' },
  camN: { balkon: 'Achtertribune', zij: 'Zijbalkon', dak: 'Onder het dak' },
  cams: { foh: [[2.6, 3.5, 25.4], [0, 8, -30], 56], pit: [[6.5, 1.82, -20.5], [-.5, 7, -38], 88], midden: [[-7, 1.86, 1], [.6, 8.2, -32], 80], balkon: [[2.5, 9, 43.2], [0, 7.6, -24], 56], zij: [[33.6, 8, 6], [-6, 6.4, -20], 78], dak: [[12.6, 12.4, 22], [-1, 5, -24], 78] },
  in: (x, z, m = .5) => Math.abs(x) < X - m && z > Z0 + m && z < Z1 - m,
  loop(p, loopt) { if (loopt) { p.x = Math.max(-X + .7, Math.min(X - .7, p.x)); p.z = Math.min(Z1 - .7, p.z); } else { if (Math.abs(p.x) > X) p.y = Math.max(p.y, BY + (Math.abs(p.x) - X) * .5 + 1.2); if (p.z > Z1) p.y = Math.max(p.y, .6 + (p.z - Z1) * .5 + 1.2); } },
  // Balkons: vooraan vol tegen de reling, naar achteren groepjes. Achtertribune hetzelfde.
  mens(P, r) { for (const s of S2) for (let k = 0; k < NB; k++) { const [x, y] = rijB(k); for (let z = -27; z < BZ1 - 1; z += .56) { const gr = AL.hash(Math.floor(z / 2.4), k >> 1, s + 5); if (gr > (k < 2 ? .82 : .42) || r() > .86 || ((z + 90) % 14.2) < 1.3) continue; P.push([s * (x + .1), y, z + r() * .12, Math.atan2(-s * x, -34 - z) + (r() - .5) * .4, r()]); } }
    for (let k = 0; k < AR; k++) { const [z, y] = rijA(k); for (let x = -25.4; x < 25.4; x += .56) { const gr = AL.hash(Math.floor((x + 40) / 2.6), k >> 1, 9); if (gr > (k < 5 ? .7 : .45) || r() > .85 || Math.abs(((x + 34) % 17) - 8.5) > 7.7) continue; P.push([x + r() * .1, y, z + .1, PI + (r() - .5) * .4, r()]); } } },
  pa(g, rig) { const s = rig.stage, A = AL.lijnarray, d = (x, z) => dakH(x, z) - .4; if (s.type === 'midden') { for (const a of S2) for (const b of S2) A(g, a * 11, 13, s.z + b * 9, Math.atan2(a, b), 12, d(11, s.z + b * 9)); return; } const z = s.z + s.d / 2 + 1.1, bx = rig.pax || 11.4;
    for (const k of S2) { A(g, k * bx, 13, z, k * .04, 16, d(bx, z)); A(g, k * 21.4, 11, z + .6, k * .42, 12, d(21.4, z)); A(g, k * 22.4, 11.4, 5, k * .1, 9, d(22.4, 5)); } // hoofdkasten, buitenkant en vertragingslijn
    for (let i = 0; i < 18; i++) for (const y of [.46, 1.4]) { const x = (i - 8.5) * 1.3; if (y > 1 && Math.abs(x) < 5) continue; AL.kastje(g, x, y, z + .1, 1.22, .92, .95); } }, // muur van 36 subs op de vloer, in het midden half hoog
  geo(g) {
    const bet = kl('#75736f'), betD = kl('#3c3c3e'), hout = kl('#8c5a30'), zwart = [.024, .024, .027], staal = [.4, .4, .41], dakk = kl('#3a3733'), stoel = [.05, .052, .06];
    g.quad([-X - 6.4, 0, ZE], [X + 6.4, 0, ZE], [X + 6.4, 0, Z0], [-X - 6.4, 0, Z0], kl('#8d877e'), 2); for (const x of [-18, 18]) g.box(x, .006, -2, .1, .008, 62, [.42, .33, .05]);
    // Buitenmuren en kopgevels tot onder het dak
    for (const s of S2) { g.quad([s * W, 0, Z0], [s * W, 0, ZE], [s * W, 9.5, ZE], [s * W, 9.5, Z0], betD, 14); } for (const z of [Z0, ZE]) for (const s of S2) g.quad([0, 0, z], [s * W, 0, z], [s * W, 9.5, z], [0, 20.5, z], z > 0 ? betD : zwart, z > 0 ? 14 : 0);
    // Dakvlakken, houten liggers op elke vouw en stalen trekkers eronder
    for (let i = 0; i < 4; i++) { const a = Z0 + i * VAK, m = a + VAK / 2, b = a + VAK; for (const s of S2) { const E0 = [s * W, 9.5, a], E1 = [s * W, 9.5, b], K = [s * KX, 18, m], R0 = [0, 20.5, a], R1 = [0, 20.5, b]; for (const [p, q, r] of [[E0, E1, K], [E0, K, R0], [E1, R1, K], [K, R1, R0]]) g.quad(p, q, r, r, dakk, 33);
        const bk = (p, q, r = .26) => g.tube([p[0], p[1] - .3, p[2]], [q[0], q[1] - .3, q[2]], r, hout, 33, 4); bk(E0, R0, .34); if (i === 3) bk(E1, R1, .34); bk(E0, K); bk(E1, K); bk(K, R0); bk(K, R1); for (const [p, q] of [[E0, K], [E1, K], [K, R0], [K, R1]]) for (const t of [.3, .6]) { const u = p.map((v, j) => v + (q[j] - v) * t); g.tube([u[0], u[1] - .3, u[2]], [u[0], dakH(u[0], u[2] < m ? a + .01 : b - .01) > u[1] ? u[1] - 1.6 : u[1] - 1.8, u[2]], .05, staal, 0, 4); }
        // Gordingen
        for (const t of [.22, .44, .66, .88]) { const p = (A, B) => A.map((v, j) => v + (B[j] - v) * t), e = p(E0, K), f = p(E1, K), h = p(R0, K), k = p(R1, K); g.tube([e[0], e[1] - .14, e[2]], [f[0], f[1] - .14, f[2]], .09, hout, 33, 4); g.tube([h[0], h[1] - .14, h[2]], [k[0], k[1] - .14, k[2]], .09, hout, 33, 4); }
        g.tube([s * W, 8.9, a], [s * KX, 13.9, m], .06, staal, 0, 4); g.tube([s * KX, 13.9, m], [s * W, 8.9, b], .06, staal, 0, 4); g.tube([s * KX, 13.9, m], [s * KX, 17.8, m], .06, staal, 0, 4); g.tube([s * KX, 13.9, m], [0, 17, m], .06, staal, 0, 4); } g.tube([0, 17, m], [0, 20.4, m], .06, staal, 0, 4); }
    g.tube([0, 20.2, Z0], [0, 20.2, ZE], .3, hout, 33, 5);
    // Vast hijsraster: lange spanten naar het podium toe, dwarsspanten onder de toppen, loopbrug in het midden
    for (const s of S2) for (const [x, y] of LANG) { spant(g, [s * x, y, -40], [s * x, y, 33], .62, C.steel, .035, 1.9); for (let z = -36; z < 33; z += 11.25) g.tube([s * x, y + .3, z], [s * x, dakH(x, z) - .1, z], .02, C.alu, 0, 3); }
    for (let i = 0; i < 4; i++) { const z = Z0 + VAK * (i + .5); spant(g, [-20.4, 16.8, z], [20.4, 16.8, z], .7, staal, .045, 2); } for (const z of [-28, -17, 5, 17, 28]) spant(g, [-13, 15.3, z], [13, 15.3, z], .4, C.steel, .026, 1.6);
    g.box(0, 16.3, -3, 1.6, .05, 72, C.steel); for (const s of S2) g.rail([s * .8, 16.3, -39], [s * .8, 16.3, 33], 1, C.alu, 4);
    // Zijbalkons: plaat, treden, losse stoelen, reling; eronder bars met gekleurd licht
    for (const s of S2) { const L = BZ1 - BZ0, zm = (BZ0 + BZ1) / 2; g.box(s * (X + 4), BY - .35, zm, 8, .3, L, betD, 22); g.box(s * (X + .06), BY - .28, zm, .12, 1.05, L, zwart); g.box(s * (X - .02), BY - .72, zm, .05, .05, L, [.16, .05, .5], 6); g.rail([s * (X + .1), BY + .1, BZ0], [s * (X + .1), BY + .1, BZ1], 1.05, C.alu, 2.3);
      for (let r = 0; r < NB; r++) { const [x, y] = rijB(r); g.box(s * (x + .12), y - .12 - r * RO / 2, zm, RD, .24 + r * RO, L, bet, 22); const n = Math.floor(L / .56); for (let i = 0; i < n; i++) { const z = BZ0 + (i + .5) * L / n; if (((z + 90) % 14.2) < 1.3) continue; const w = .24, a = s * (x + .06), b = s * (x + .42), c = s * (x + .5); g.quad([a, y + .44, z - w], [b, y + .42, z - w], [b, y + .42, z + w], [a, y + .44, z + w], stoel); g.quad([b, y + .44, z - w], [c, y + .86, z - w], [c, y + .86, z + w], [b, y + .44, z + w], stoel); } }
      for (let z = BZ0 + 2; z < BZ1; z += 7.1) { g.box(s * (X + .5), (BY - .5) / 2, z, .36, BY - .5, .36, bet, 22); g.box(s * (X + 6.36), 1.5, z + 3.4, .1, 2.9, 6.4, zwart); }
      g.quad([s * (X + 6.4), 0, Z0], [s * (X + 6.4), 0, ZE], [s * (X + 6.4), BY, ZE], [s * (X + 6.4), BY, Z0], zwart);
      for (let i = 0; i < 6; i++) { const z = -22 + i * 11.2, k = [[.35, .08, 1.5], [.05, .25, 1.6], [1.5, 1.2, .8]][i % 3]; g.box(s * (X + 4), .56, z, .7, 1.12, 7.6, [.05, .05, .055], 12); g.box(s * (X + 4), 1.14, z, .85, .05, 7.7, C.steel); g.box(s * (X + 6.2), 1.7, z, .1, 1.3, 7, [.05, .05, .06]); for (let q = 0; q < 3; q++) g.box(s * (X + 6), 1.25 + q * .45, z, .3, .03, 6.8, C.alu); g.box(s * (X + 6.1), 2.6, z, .06, .1, 7, k, 3); g.box(s * (X + 3.62), .95, z, .03, .06, 7.5, k, 3); }
      for (const z of [-30, 3.6, 37]) { g.box(s * (X + .3), 2.5, z, .1, .3, 1.5, [.9, .62, .08], 3); g.box(s * (X + 6.3), 2.35, z, .06, .22, .6, [.04, .7, .24], 3); }
      // Luchtkanalen boven de balkons met uitblaaskoppen
      g.tube([s * 34.4, 9.2, -31], [s * 34.4, 9.2, 42], .55, kl('#6e7073'), 0, 14); for (let z = -28; z < 42; z += 3.5) { g.tube([s * 34, 8.9, z], [s * 33.5, 8.6, z], .17, C.black, 0, 10); }
      // Zwarte kanalen die achterin naar het midden buigen
      { let P = null; for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * PI / 2, q = [s * (4.5 + 29 * (1 - Math.sin(a))), 9.6 + 6 * Math.sin(a * .9), 27 + 9 * Math.sin(a) * t]; if (P) g.tube(P, q, .85, [.03, .031, .035], 0, 16); P = q; } }
      // Witte doeken schuin aan het dak
      { const m = new T.Matrix4().makeRotationY(-s * .62); g.box(s * 23, 11.1, 12, 5.6, 3.6, .08, [.36, .36, .35], 0, m); for (const q of S2) g.tube([s * 23 + Math.cos(.62) * q * 2.4, 12.9, 12 + s * Math.sin(.62) * q * 2.4], [s * 23 + Math.cos(.62) * q * 2.4, dakH(23, 12) - .2, 12 + s * Math.sin(.62) * q * 2.4], .02, C.alu, 0, 3); }
      g.quad([s * X, 0, BZ0], [s * W, 0, BZ0], [s * W, 9.5, BZ0], [s * X, 11.8, BZ0], zwart); }
    // Uitgeschoven tribune achterin
    { const w = 26; for (let r = 0; r < AR; r++) { const [z, y] = rijA(r); g.box(0, y / 2 - .02, z + .1, w * 2, y, RD, r ? bet : betD, 22); g.box(0, y - .02, z - .3, w * 2, .05, .04, [.35, .3, .06]); const n = Math.floor(w * 2 / .56); for (let i = 0; i < n; i++) { const x = -w + (i + .5) * w * 2 / n; if (Math.abs(((x + 34) % 17) - 8.5) > 7.7) continue; const q = .24; g.quad([x - q, y + .44, z + .06], [x + q, y + .44, z + .06], [x + q, y + .42, z + .42], [x - q, y + .42, z + .42], stoel); g.quad([x - q, y + .44, z + .42], [x + q, y + .44, z + .42], [x + q, y + .86, z + .5], [x - q, y + .86, z + .5], stoel); } }
      g.rail([-w, .6, Z1 + .1], [w, .6, Z1 + .1], 1.05, C.alu, 2.2); for (const s of S2) { g.quad([s * w, 0, Z1], [s * w, 0, ZE], [s * w, 8.4, ZE], [s * w, .6, Z1], zwart); g.rail([s * w, .7, Z1 + .2], [s * w, 7.3, ZE - .3], 1, C.alu, 2); g.box(s * 27.5, 2.4, ZE - .15, .7, .24, .06, [.04, .7, .24], 3); } }
    // Zwart doek achter het podium
    { let P = null; for (let i = 0; i <= 120; i++) { const x = -X + i * X / 60, z = Z0 + 1.2 + .14 * Math.sin(i * 1.45) + .05 * Math.sin(i * 3.1), h = Math.min(14.6, dakH(x, Z0 + 1.2) - .3); if (P) g.quad([P[0], .02, P[1]], [x, .02, z], [x, h, z], [P[0], P[2], P[1]], [.017, .017, .019], 9); P = [x, z, h]; } }
    // Werklicht
    for (const [x, y, z] of AL.FLOODS) { g.box(x, y + .3, z, .5, .14, .4, C.black); g.box(x, y + .22, z, .42, .02, .32, [2.6, 2.4, 2], 6); g.tube([x, y + .4, z], [x, Math.min(16, dakH(x, z)), z], .02, C.steel, 0, 3); }
  }
};
if (!AL.ZAALOK.includes('paleis12')) { AL.ZAALOK.push('paleis12'); Object.defineProperty(AL.ZALEN.paleis12, 'uit', { get: () => !AL.ZAALOK.includes('paleis12') }); }
}
