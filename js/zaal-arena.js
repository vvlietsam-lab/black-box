// Johan Cruijff ArenA met evenementenvloer, podium op de kopse kant. Laadt na zalen.js, gebruikt materiaal 22 (elementen).
// Officieel: veld 105 x 68 m, schuifdak 71 x 107 m, hellingen 21,8 tot 28,8 en 36,9 graden. Hoogtes nagerekend op de foto van de lege vloer (camera op 10,5 m).
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, PI = Math.PI;
const HX = 39.5, HZ = 59, ZC = 1, RH = 12, ST = .8; // halve vloer, midden, hoekstraal, diepte van een rij
const RIJ1 = 25, RIJ2 = 26, OFF2 = 17, Y2 = 11.4, OFF3 = OFF2 + RIJ2 * ST;
const y1 = r => 1.1 + r * .32 + r * r * .0024, y2 = r => Y2 + r * .6; // ring 1 loopt op van 21,8 naar 28,8 graden, ring 2 is overal 36,9
// Punt op de omtrek, off meter buiten de vloerrand. u: 0-1 rechts, 1-2 hoek, 2-3 achter, 3-4 hoek, 4-5 links, 5-6 hoek, 6-7 podium, 7-8 hoek
const om = (off, u) => { const s = Math.min(7, Math.floor(u)), t = u - s, R = Math.max(0, RH + off), a = HX + off - R, b = HZ + off - R, k = t * 2 - 1;
  if (s === 0) return [HX + off, ZC + k * b]; if (s === 2) return [-k * a, ZC + HZ + off]; if (s === 4) return [-HX - off, ZC - k * b]; if (s === 6) return [k * a, ZC - HZ - off];
  const h = ((s - 1) / 2 + t) * PI / 2, qx = s === 1 || s === 7 ? 1 : -1, qz = s < 4 ? 1 : -1; return [qx * a + R * Math.cos(h), ZC + qz * b + R * Math.sin(h)]; };
const rand = (x, z) => { const a = Math.abs(x) - HX + RH, b = Math.abs(z - ZC) - HZ + RH; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - RH; };
const VAK = []; for (let s = 0; s < 8; s++) { if (s === 6) continue; const n = s % 2 ? 3 : s === 2 ? 4 : 7; for (let i = 0; i < n; i++) if (!(s === 5 && i === 2 || s === 7 && i === 0)) VAK.push({ s, a: s + i / n, b: s + (i + 1) / n - 1e-6, hoek: s % 2, poort: s % 2 && i === 1, n: s % 2 ? 3 : 1 }); }
const staY = off => off < 0 ? 0 : off < OFF2 ? y1(Math.min(RIJ1 - 1, Math.floor(off / ST))) : y2(Math.min(RIJ2 - 1, Math.floor((off - OFF2) / ST)));
const dakO = o => o > -4 ? 32 - 2 * (o + 4) / 42 : 32 + 10 * (1 - ((o + 39.5) / 35.5) ** 2), dakH = (x, z) => dakO(Math.min(38, rand(x, z)));
// Alle zitplaatsen per vak en rij; een poort laat de onderste rijen weg
const rijen = f => { for (const v of VAK) { for (let r = v.poort ? 13 : 0; r < RIJ1; r++) f(v, 1, r, r * ST, y1(r)); for (let r = 0; r < RIJ2; r++) f(v, 2, r, OFF2 + r * ST, y2(r)); } };
const mond = (v, i, ring, r) => ring === 2 ? !v.hoek && i % 2 === 0 && r >= 5 && r < 9 : !v.hoek && i % 2 === 1 && r >= 17 && r < 21; // rijen naast een uitgang
AL.OLIM.z[0] = Math.min(AL.OLIM.z[0], -58);
AL.ZALEN.arena = {
  n: 'Johan Cruijff ArenA', stad: 'Amsterdam', cap: 40000,
  st: 'Veld, schuifdak, hellingen van de tribunes en de bezetting (Verknipt 2024) zijn officieel of uit de pers, hoogtes en rijen zijn op foto\'s nagemeten.',
  d: 'Een heel voetbalveld vol, met twee rode ringen eromheen en het dak dicht.',
  x: HX, z0: ZC - HZ, z1: ZC + HZ, muurX: 77, trim: 21, nok: 42, dak: dakH, fx: 1.9, fy: 1.72, fz: 2, z00: -57, fl: [27, 29, 24, -57], cr: .98, zlk: [1, .98, .95],
  groot: 48, ver: 250, bundel: 150, rand: 37, demp: .011, doek: 95, nevel: .005, kaats: 5.5, ledMax: 640, drone: 34,
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' },
  camN: { balkon: 'Tweede ring', zij: 'Eerste ring', dak: 'Onder het dak' },
  cams: { foh: [[2.2, 3.4, 15.2], [0, 8, -44], 62], pit: [[7.5, 1.82, -28], [-.5, 6.6, -44], 82], midden: [[-10, 1.86, -10], [1, 9, -46], 74], balkon: [[9, staY(19.4) + 2.15, ZC + HZ + 19.4], [0, 9.5, -36], 42], zij: [[HX + 16.3, staY(16.3) + 1.75, 4], [-6, 7, -38], 72], dak: [[14, 20, 22], [-2, 3, -34], 74] },
  in: (x, z, m = .5) => rand(x, z) < -m,
  vrij(x, z) { if (rand(x, z) > -1.6) return 1; for (const k of this.blok || []) if (Math.abs(x - k[0]) < k[2] + 1.7 && Math.abs(z - k[1]) < k[3] + 1.7) return 1; return 0; },
  // Vrij vliegen: niet door de tribunes heen
  loop(p, loopt) { const o = rand(p.x, p.z); if (loopt) { if (o > -.7) { const k = o + .7; const a = rand(p.x + .1, p.z) - o, b = rand(p.x, p.z + .1) - o, l = Math.hypot(a, b) || 1; p.x -= a / l * k; p.z -= b / l * k; } } else if (o > 0) p.y = Math.max(p.y, (o > OFF2 - 1 && p.y > Y2 - 1 ? staY(Math.max(OFF2, o)) : staY(Math.min(o, OFF2 - .1))) + 1.2); },
  // Tweede ring dicht, eerste ring is de plek om te zitten: groepjes met lege stoelen ertussen
  mens(P, r) { rijen((v, ring, rij, off, y) => { if (ring === 2 || rij < 1) return; const n = Math.floor(Math.hypot(om(off, v.a)[0] - om(off, v.b)[0], om(off, v.a)[1] - om(off, v.b)[1]) / .52), L = 1.1 / (n * .52); for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (t < L || t > 1 - L) continue; { const gr = AL.hash(Math.floor((v.a + (v.b - v.a) * t) * 260), rij >> 1, 3), kans = (v.s === 5 || v.s === 7 ? .5 : 1) * (rij < 9 ? 1 : .55); if (gr > .36 * kans || r() > .82) continue; } const [x, z] = om(off + .3, v.a + (v.b - v.a) * t); P.push([x, y, z, Math.atan2(-x, -40 - z) + (r() - .5) * .5, r()]); } }); },
  pa(g, rig) { const s = rig.stage, A = AL.lijnarray, v = s.type === 'midden' ? 0 : 1, dk = (x, z) => dakH(x, z) - .6; if (!v) { for (const a of S2) for (const b of S2) A(g, a * 12, 15, s.z + b * 12, Math.atan2(a, b), 14, dk(12, s.z)); } else { const z = s.z + s.d / 2 + 1.4; for (const k of S2) { A(g, k * 15.6, 14.6, z, k * .06, 16, dk(16, z)); A(g, k * 28, 13.6, z - 1, k * .5, 11, dk(28, z)); } }
    for (const k of S2) { A(g, k * 16, 14.4, -3, k * .03, 10, dk(16, -3)); A(g, k * 16, 14.4, 30, k * .03, 9, dk(16, 30)); }
    if (v) for (let i = 0; i < 18; i++) { const x = (i - 8.5) * 1.5; if (Math.abs(x) > 2.4) AL.kastje(g, x, .46, s.z + s.d / 2 + .7, 1.3, .9, .9); } },
  geo(g) {
    const rood = kl('#9c0c14'), bet = kl('#77787a'), betD = kl('#4b4c4f'), staal = [.62, .6, .53], donker = [.03, .03, .033], tl = [];
    const strook = (o0, h0, o1, h1, a, b, n, col, ty = 0) => { for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, A = om(o0, p), B = om(o0, q), D = om(o1, p), E = om(o1, q); if (Math.hypot(A[0] - B[0], A[1] - B[1]) < .02 && Math.hypot(D[0] - E[0], D[1] - E[1]) < .02) continue; if (Math.hypot(A[0] - B[0], A[1] - B[1]) < .02) g.quad([D[0], h1, D[1]], [E[0], h1, E[1]], [B[0], h0, B[1]], [A[0], h0, A[1]], col, ty); else g.quad([A[0], h0, A[1]], [B[0], h0, B[1]], [E[0], h1, E[1]], [D[0], h1, D[1]], col, ty); } };
    const rondom = (f, ks = 4, sk = 0) => { for (let s = 0; s < 8; s++) if (!(sk && s === 6)) f(s, s + 1 - 1e-6, s % 2 ? ks : 1, s); };
    // Vloer: lichtgrijze platen over het hele veld, daarbuiten donker beton tot onder de tribunes
    { const N = 8; let P = null; for (let s = 0; s < 8; s++) for (let i = 0; i < (s % 2 ? N : 1); i++) { const a = om(-1.2, s + i / (s % 2 ? N : 1)), b = om(-1.2, s + (i + 1) / (s % 2 ? N : 1) - 1e-6); g.quad([0, 0, ZC], [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0, b[1]], kl('#a3a4a1'), 2); } }
    g.quad([-62, -.05, 84], [62, -.05, 84], [62, -.05, -82], [-62, -.05, -82], kl('#55565a'), 22);
    // Rijen: trede, stootbord, zitting en losse rugleuningen
    rijen((v, ring, r, off, y) => {
      const yv = r ? (ring === 1 ? y1(r - 1) : y2(r - 1)) : y - .3, i = VAK.indexOf(v), M = mond(v, i, ring, r), d = v.b - v.a, A = om(off, v.a), B = om(off, v.b), len = v.hoek ? (RH + off) * PI / 6 : Math.hypot(A[0] - B[0], A[1] - B[1]), g0 = .62 / len;
      strook(off, yv, off, y, v.a, v.b, v.n, betD); strook(off, y, off + ST, y, v.a, v.b, v.n, bet);
      // Trap langs het vak, met gele randen
      for (const [p, q] of [[0, g0], [1 - g0, 1]]) { strook(off, y + .012, off + ST * .5, y + .012, v.a + d * p, v.a + d * q, 1, kl('#8c8d8c')); strook(off + .01, y + .02, off + .07, y + .02, v.a + d * p, v.a + d * q, 1, kl('#b9a530')); }
      const L = M ? [[g0, .5 - 1.5 / len], [.5 + 1.5 / len, 1 - g0]] : [[g0, 1 - g0]];
      for (const [p, q] of L) { const n = Math.floor((q - p) * len / .54), ua = v.a + d * p, ub = v.a + d * q; strook(off + .3, y + .42, off + .62, y + .4, ua, ub, v.n, rood.map(c => c * .62));
        for (let k = 0; k < n; k++) { const a = om(off + .62, ua + (ub - ua) * (k + .05) / n), b = om(off + .62, ua + (ub - ua) * (k + .95) / n), e = om(off + .72, ua + (ub - ua) * (k + .92) / n), f = om(off + .72, ua + (ub - ua) * (k + .08) / n), w = .82 + .32 * AL.hash(i * 60 + k, r, ring); g.quad([a[0], y + .38, a[1]], [b[0], y + .38, b[1]], [e[0], y + .82, e[1]], [f[0], y + .82, f[1]], rood.map(c => c * w)); } } });
    // Uitgangen in de vakken: betonnen portaal met licht erin en een groen bordje
    VAK.forEach((v, i) => { if (v.hoek) return; const ring = i % 2 ? 1 : 2, r0 = ring === 1 ? 17 : 5, o0 = (ring === 1 ? 0 : OFF2) + r0 * ST, y0 = ring === 1 ? y1(r0) : y2(r0), top = (ring === 1 ? y1(r0 + 4) : y2(r0 + 4)) + .5, m = (v.a + v.b) / 2, A = om(o0, v.a), B = om(o0, v.b), e = 1.5 / Math.hypot(A[0] - B[0], A[1] - B[1]) * (v.b - v.a), ob = o0 + 4 * ST;
      for (const q of S2) { const w = m + q * e, a = om(o0, w), b = om(ob, w); g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], top + .5, b[1]], [a[0], y0 + 1.05, a[1]], bet, 22); g.tube([a[0], y0 + 1.15, a[1]], [b[0], top + .6, b[1]], .025, C.alu, 0, 4); }
      strook(ob, y0, ob, top - .2, m - e, m + e, 1, [.62, .56, .46], 6); strook(ob - .05, top - .2, ob - .05, top + .6, m - e, m + e, 1, bet, 22); strook(ob - .09, top, ob - .09, top + .3, m - e * .35, m + e * .35, 1, [.05, .55, .2], 3); });
    // Vier hoekpoorten op vloerhoogte
    for (const v of VAK) if (v.poort) { const o1 = 13 * ST, h = y1(13); for (const u of [v.a, v.b]) { for (let r = 0; r < 13; r++) { const a = om(r * ST, u), b = om((r + 1) * ST, u); g.quad([a[0], -.05, a[1]], [b[0], -.05, b[1]], [b[0], y1(r) + 1, b[1]], [a[0], y1(r) + 1, a[1]], bet, 22); } const a = om(0, u), b = om(o1, u); g.tube([a[0], y1(0) + 1.05, a[1]], [b[0], y1(12) + 1.05, b[1]], .03, C.alu, 0, 5); }
      strook(o1, 4.3, o1, h, v.a, v.b, 3, bet, 22); strook(o1, 4.3, o1 + 6, 4.3, v.a, v.b, 3, donker); strook(o1 + 6, -.05, o1 + 6, 4.3, v.a, v.b, 3, [.05, .05, .055]); strook(o1 + 5.9, 0, o1 + 5.9, 3.4, v.a + .11, v.b - .11, 2, [.9, .92, .95], 6); strook(o1 - .05, 3.6, o1 - .05, 4, v.a + .15, v.b - .15, 1, [.05, .55, .2], 3); }
    // Muur langs het veld, rode rand en leuning
    for (const v of VAK) if (!v.poort) { strook(-.02, -.05, -.02, 1.1, v.a, v.b, v.n, bet, 22); strook(-.05, .75, -.05, 1.14, v.a, v.b, v.n, rood); const N = v.n; for (let i = 0; i < N; i++) { const a = om(.02, v.a + (v.b - v.a) * i / N), b = om(.02, v.a + (v.b - v.a) * (i + 1) / N); g.tube([a[0], 1.75, a[1]], [b[0], 1.75, b[1]], .028, C.alu, 0, 5); g.tube([a[0], 1.1, a[1]], [a[0], 1.75, a[1]], .025, C.alu, 0, 4); } }
    // Omloop en loges achter ring 1, onder de overhangende tweede ring
    rondom((a, b, n, s) => { const o = RIJ1 * ST, h = y1(RIJ1 - 1); strook(o, h, o + 2.6, h, a, b, n, betD); strook(o + 2.6, h, o + 2.6, h + 3.6, a, b, n, [.028, .028, .031]); strook(OFF2, Y2 - 1.15, OFF2 + 1.4, Y2 - .3, a, b, n, donker); strook(OFF2 + 1.4, Y2 - .3, o + 2.6, h + 3.6, a, b, n, [.05, .05, .053]);
      const m = s % 2 ? 8 : s === 2 ? 16 : 28; for (let i = 0; i < m; i++) if (i % 4 !== 3) strook(o + 2.55, h + .5, o + 2.55, h + 2.3, a + (b - a) * (i + .08) / m, a + (b - a) * (i + .92) / m, 1, AL.hash(i, s) > .45 ? [.62, .52, .36] : [.12, .115, .11], 6);
      // Borstwering van ring 2: donkere band met rode bies, glas en leuning
      strook(OFF2 - .03, Y2 - 1.15, OFF2 - .03, Y2 - .1, a, b, n, [.045, .045, .05]); strook(OFF2 - .06, Y2 - .1, OFF2 - .06, Y2 + .42, a, b, n, rood.map(c => c * .8)); const N = s % 2 ? 6 : 10; for (let i = 0; i < N; i++) { const p = om(OFF2, a + (b - a) * i / N), q = om(OFF2, a + (b - a) * (i + 1) / N); g.tube([p[0], Y2 + .95, p[1]], [q[0], Y2 + .95, q[1]], .028, C.alu, 0, 4); }
      // Achterwand boven ring 2
      const t = y2(RIJ2 - 1); strook(OFF3, t, OFF3, t + .95, a, b, n, rood.map(c => c * .75)); strook(OFF3 + .02, t + .95, OFF3 + .02, 30.1, a, b, n, [.05, .05, .055]); }, 6, 1);
    // Dak: lichtdoorlatende platen, buitenrand dicht en zwart
    { const O = [38, 30, 22, 14, 5, -4, -9, -14, -20, -27, -34, -39.45]; for (let i = 0; i < O.length - 1; i++) if (i < 2) rondom((a, b, n, s) => strook(O[i], dakO(O[i]), O[i + 1], dakO(O[i + 1]), a, b, n * (s % 2 ? 1 : 6), [.016, .016, .018]), 6); else { const N = s => s % 2 ? 6 : s % 4 ? 12 : 24; for (let s = 0; s < 8; s++) for (let k = 0; k < N(s); k++) { const w = (i < 5 ? .5 : .95) * (.86 + .28 * AL.hash(i, s, k)); strook(O[i], dakO(O[i]), O[i + 1], dakO(O[i + 1]), s + k / N(s), s + (k + 1) / N(s) - 1e-6, 1, [.74 * w, .8 * w, .86 * w], 6); if (i > 3 && k % 2) { const p = om(O[i], s + k / N(s)), q = om(O[i + 1], s + k / N(s)); g.tube([p[0], dakO(O[i]) - .1, p[1]], [q[0], dakO(O[i + 1]) - .1, q[1]], .05, staal, 0, 3); } } }
      // Gebinten: straalsgewijs boven de tribunes, een raster in het schuifdak
      const lijn = (p, q, r) => g.tube(p, q, r, staal, 0, 4), H = (x, z, k) => [x, dakH(x, z) - k, z]; for (let s = 0; s < 8; s++) for (let i = 0; i < (s % 2 ? 3 : s % 4 ? 5 : 9); i++) { const u = s + i / (s % 2 ? 3 : s % 4 ? 5 : 9); let P = null; for (const o of [37.5, 24, 10, -4]) { const [x, z] = om(o, u), q = [x, dakO(o) - .35, z], w = [x, dakO(o) - (o > 37 ? .5 : 2.1), z]; if (P) { lijn(P[0], q, .13); lijn(P[1], w, .13); lijn(P[0], w, .08); } P = [q, w]; } }
      for (const o of [30, 17, 5]) rondom((a, b, n, s) => { const N = s % 2 ? 5 : 1; for (let i = 0; i < N; i++) { const p = om(o, a + (b - a) * i / N), q = om(o, a + (b - a) * (i + 1) / N); lijn([p[0], dakO(o) - .3, p[1]], [q[0], dakO(o) - .3, q[1]], .1); } });
      for (let k = 0; k <= 20; k++) { const z = ZC - 53.5 + k * 5.35; for (let i = -6; i < 6; i++) { const a = i * 5.9, b = a + 5.9; lijn(H(a, z, .25), H(b, z, .25), k % 2 ? .08 : .13); if (k % 4 === 0) { lijn(H(a, z, 1.9), H(b, z, 1.9), .12); lijn(H(a, z, i % 2 ? .25 : 1.9), H(b, z, i % 2 ? 1.9 : .25), .07); } } } for (let i = -5; i <= 5; i++) for (let k = 0; k < 10; k++) { const a = ZC - 53.5 + k * 10.7; lijn(H(i * 5.9, a, .3), H(i * 5.9, a + 10.7, .3), .08); }
      // Naad van de twee schuifdelen in het midden
      for (const q of S2) for (let i = -6; i < 6; i++) g.tube(H(i * 5.9, ZC + q * .7, .5), H((i + 1) * 5.9, ZC + q * .7, .5), .3, [.4, .4, .39], 0, 4); }
    // Stalen kader boven het veld: twee gebogen vakwerkliggers in de lengte en een ligger langs elke kopse kant, driehoekige doorsnede
    { const W = 35.5, L = 53.5, ligger = (p, n, dx, dz) => { let P = null; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, [x, z] = p(t), b = 22 + 3 * (1 - t * t), h = dakH(x, z) - .9, Q = [[x, b, z], [x + dx, h, z + dz], [x - dx, h, z - dz]]; if (P) { g.tube(P[0], Q[0], .3, staal, 0, 7); g.tube(P[1], Q[1], .24, staal, 0, 6); g.tube(P[2], Q[2], .24, staal, 0, 6); for (const k of [1, 2]) { if (i % 2) { g.tube(P[0], Q[k], .12, staal, 0, 5); } else g.tube(P[k], Q[0], .12, staal, 0, 5); } g.tube(P[1], Q[2], .08, staal, 0, 4); } g.tube(Q[1], Q[2], .1, staal, 0, 4); for (const k of [1, 2]) g.tube(Q[0], Q[k], .1, staal, 0, 4); P = Q; } };
      for (const s of S2) { ligger(t => [s * W, ZC + t * L], 20, 1.9, 0); ligger(t => [t * W, ZC + s * L], 14, 0, 1.9); } }
    // Doekbanen onder het dak, dwars over het veld en licht doorhangend
    for (let k = 0; k < 22; k++) { const z = ZC - 50 + k * 4.75, c = k % 2 ? [.03, .03, .032] : [.17, .17, .175]; let P = null; for (let i = 0; i <= 10; i++) { const x = -33.5 + i * 6.7, y = 29.6 - 1.7 * (1 - (x / 33.5) ** 2); if (P !== null) { g.quad([P[0], P[1], z], [x, y, z], [x, y - 1.1, z + .25], [P[0], P[1] - 1.1, z + .25], c, 9); } P = [x, y]; } }
    // Schijnwerpers in groepen onder de dakrand
    LAMP.forEach(([x, y, z]) => { const a = Math.atan2(-x, ZC - z), m = new T.Matrix4().makeRotationY(a), p = (q, w) => [x + Math.cos(a) * q + Math.sin(a) * w, z - Math.sin(a) * q + Math.cos(a) * w]; g.box(x, y + .75, z, 3.6, .1, .12, C.steel, 0, m); for (let i = 0; i < 4; i++) for (const h of [0, .6]) { const [c, d] = p((i - 1.5) * .9, 0), [e, f] = p((i - 1.5) * .9, .17); g.box(c, y + h, d, .62, .5, .3, C.black, 0, m); g.box(e, y + h, f, .5, .4, .02, [5, 5, 5], 6, m); } g.tube([x, y + .7, z], [x, dakH(x, z) - 1, z], .04, C.steel, 0, 4); });
    // Twee schermkubussen bij de liggers, uit
    for (const s of S2) { const x = s * 28.5, z = 47.5, y = 23.4; g.box(x, y, z, 5.4, 4, 5.4, [.018, .018, .02]); for (const q of S2) { g.box(x + q * 2.72, y, z, .04, 3, 4.6, [.03, .031, .036]); g.box(x, y, z + q * 2.72, 4.6, 3, .04, [.03, .031, .036]); for (const w of S2) g.tube([x + q * 2, y + 2, z + w * 2], [x + q * 2, dakH(x, z) - 1, z + w * 2], .03, C.steel, 0, 4); } }
    // Zwart doek over de hele kopse kant achter het podium
    { let P = null; for (let i = 0; i <= 150; i++) { const x = -39 + i * .52, z = ZC - HZ + .3 + .16 * Math.sin(i * 1.45) + .06 * Math.sin(i * 3.1), h = 26.5; if (P) g.quad([P[0], .02, P[1]], [x, .02, z], [x, h, z], [P[0], h, P[1]], [.017, .017, .019], 9); P = [x, z]; } g.tube([-39, 26.6, ZC - HZ + .3], [39, 26.6, ZC - HZ + .3], .15, C.steel, 0, 6); for (const s of S2) g.quad([s * 39, 0, ZC - HZ + .3], [s * 58, 0, ZC - HZ - 14], [s * 58, 26.5, ZC - HZ - 14], [s * 39, 26.5, ZC - HZ + .3], [.017, .017, .019], 9); }
  }
};
const LAMP = []; for (const [s, n] of [[0, 7], [1, 2], [2, 5], [3, 2], [4, 7], [5, 1], [7, 1]]) for (let i = 0; i < n; i++) { const [x, z] = om(9, s + (i + .5) / n); LAMP.push([x, 27.6, z]); }
// De lichtkaart en de zaallampen op deze zaal instellen
const zet = AL.zetZaal; AL.zetZaal = id => { const q = zet(id); if (q === AL.ZALEN.arena) { AL.FLOODS.length = 0; for (const p of LAMP) AL.FLOODS.push(p.slice()); const l0 = q.z0 - 1, l1 = q.z1 + q.rand + 1; AL.U.uMs.value.set(q.muurX * 2 + 1, l1 - l0, .5, .5 - (l0 + l1) / 2 / (l1 - l0)); } return q; };
if (!AL.ZAALOK.includes('arena')) { AL.ZAALOK.push('arena'); Object.defineProperty(AL.ZALEN.arena, 'uit', { get: () => !AL.ZAALOK.includes('arena') }); }
}
