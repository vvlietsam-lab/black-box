// Rotterdam Ahoy, de arena. Vervangt het grove blok uit zalen.js. Laadt na zalen.js, gebruikt materiaal 22 (elementen).
// Officieel (venue guide arena): vloer 89,5 x 45,5 m en 3.725 m2, vrije hoogte 22,5 m, hoogste punt 30 m, ring 1 3.306 en ring 2 4.990 plaatsen, LED in dak en trappen.
// 89,5 x 45,5 is 4.072 m2: het verschil met 3.725 is precies vier schuine hoeken van 11,75 x 14,75 m. Zo loopt de vloer ook op de foto's.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const HX = 22.75, HZ = 44.75, ZC = 9.75, CA = 11.75, CB = 14.75, NL = Math.hypot(CA, CB), NX = CB / NL, NZ = CA / NL, ND = NX * HX + NZ * (HZ - CB); // rechte kant, kopse kant, schuine hoek
const ST = .85, R1 = 10, R2 = 12, RK = 5, OFF2 = 7.6, Y2 = 9.6, OFW = 11.6, OFE = 20.4, DOEK = -27.6; // rijdiepte, rijen, ring 2, omloop, buitenmuur, achterdoek
const y1 = r => 2.5 + r * .42, yk = r => 4.3 + r * .42, y2 = r => Y2 + r * .64, H1 = y1(R1 - 1);
const hoek = off => { const X = HX + off, zv = (ND + off - NX * X) / NZ, Z = HZ + off, xe = (ND + off - NZ * Z) / NX; return [[X, -zv], [X, zv], [xe, Z], [-xe, Z], [-X, zv], [-X, -zv], [-xe, -Z], [xe, -Z]]; }, KH = new Map(), HK = off => { let q = KH.get(off); if (!q) KH.set(off, q = hoek(off)); return q; };
// Punt op de omtrek. s: 0 rechts, 1 hoek, 2 achter, 3 hoek, 4 links, 5 hoek, 6 podium, 7 hoek
const om = (off, u) => { const s = Math.min(7, Math.floor(u)), t = u - s, P = HK(off), a = P[s], b = P[(s + 1) % 8]; return [a[0] + (b[0] - a[0]) * t, ZC + a[1] + (b[1] - a[1]) * t]; };
const rand = (x, z) => { const a = Math.abs(x), b = Math.abs(z - ZC); return Math.max(a - HX, b - HZ, NX * a + NZ * b - ND); };
const NV = [6, 2, 3, 2, 6, 2, 0, 2], VAK = []; NV.forEach((n, s) => { for (let i = 0; i < n; i++) VAK.push({ s, i, a: s + i / n, b: s + (i + 1) / n - 1e-6, kop: s === 2 }); });
const rijen = f => { for (const v of VAK) { if (v.kop) for (let r = 0; r < RK; r++) f(v, 1, r, r * 1.7, yk(r), 1.7); else for (let r = 0; r < R1; r++) f(v, 1, r, r * ST, y1(r), ST); for (let r = 0; r < R2; r++) f(v, 2, r, OFF2 + r * ST, y2(r), ST); } };
const poort = (v, ring, r) => ring === 2 && r >= 3 && r < 7 && (v.s === 2 ? v.i !== 1 : v.s % 4 === 0 ? v.i % 2 === 1 : 0); // uitgang in ring 2
const staY = (o, kop) => o < 0 ? 0 : o < OFF2 ? kop ? yk(Math.floor(o / 1.7)) : y1(Math.min(R1 - 1, Math.floor(o / ST))) : y2(Math.min(R2 - 1, Math.floor((o - OFF2) / ST)));
const dakH = x => 29.6 - 8.4 * Math.max(0, (Math.abs(x) - 9) / 34) ** 1.15, breed = z => { const b = Math.abs(z - ZC); return b > HZ + OFE ? 0 : Math.min(HX + OFE, (ND + OFE - NZ * b) / NX); }, onder = x => 22.6 - Math.max(0, Math.abs(x) - 25) * .17;
AL.OLIM.z[1] = Math.max(AL.OLIM.z[1], 98);
AL.ZALEN.ahoy = {
  n: 'Rotterdam Ahoy', stad: 'Rotterdam', cap: 16500,
  st: 'Vloer, vrije hoogte, nok en plaatsen per ring zijn officieel. De hoogtes van de ringen zijn op foto\'s gemeten, de spanten en rijen geschat.',
  d: 'Twee donkere ringen om een lange betonnen vloer met schuine hoeken, onder een woud van zwart staal.',
  x: HX, z0: ZC - HZ, z1: ZC + HZ, muurX: HX + OFE, trim: 15, nok: 29.6, dak: dakH, fx: 1.12, fy: 1.2, fz: 1.12, z00: -26, fl: [9.5, 19, 21.6, -28.5], cr: .92, zlk: [.98, .95, 1],
  groot: 44, ver: 190, bundel: 120, rand: 19.5, demp: .014, doek: 75, nevel: .006, kaats: 3.4, ledMax: 420, drone: 24,
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' },
  camN: { balkon: 'Tweede ring', zij: 'Eerste ring', dak: 'Onder het dak' },
  cams: { foh: [[2.2, 3.4, 15.8], [0, 7.4, -22], 60], pit: [[6.4, 1.82, -5.2], [-.6, 6.4, -22], 84], midden: [[-6.5, 1.86, 2.5], [.6, 7.4, -22], 72], balkon: [[5, y2(6) + 2.1, ZC + HZ + OFF2 + 6 * ST], [0, 7.6, -14], 40], zij: [[HX + 5.4, y1(6) + 1.75, 2], [-4, 6.4, -20], 72], dak: [[9, 17.5, 16], [-1, 3, -18], 70] },
  in: (x, z, m = .5) => rand(x, z) < -m,
  vrij(x, z) { if (rand(x, z) > -1.1) return 1; for (const k of this.blok || []) if (Math.abs(x - k[0]) < k[2] + .8 && Math.abs(z - k[1]) < k[3] + .8) return 1; return 0; },
  loop(p, loopt) { const o = rand(p.x, p.z); if (loopt) { if (o > -.7) { const k = o + .7, a = rand(p.x + .1, p.z) - o, b = rand(p.x, p.z + .1) - o, l = Math.hypot(a, b) || 1; p.x -= a / l * k; p.z -= b / l * k; } } else if (o > 0) p.y = Math.max(p.y, (o > OFF2 - 1 && p.y > Y2 - 1 ? staY(Math.max(OFF2, o)) : staY(Math.min(o, OFF2 - .1), Math.abs(p.z - ZC) - HZ > o - .1)) + 1.2); },
  // Hardcoreavond: de vloer staat vol, op de ringen zitten groepjes met lege stoelen ertussen
  mens(P, r) { rijen((v, ring, rij, off, y, d) => { const A = om(off, v.a), B = om(off, v.b), len = Math.hypot(A[0] - B[0], A[1] - B[1]), n = Math.floor(len / .56), L = .8 / len; for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (t < L || t > 1 - L || poort(v, ring, rij) && Math.abs(t - .5) * len < 1.8) continue; const gr = AL.hash(Math.floor((v.a + (v.b - v.a) * t) * 90), rij >> 1, ring + 5); if (gr > (ring === 1 ? .52 : .26) || r() > .84) continue; const [x, z] = om(off + d * .42, v.a + (v.b - v.a) * t); if (z < DOEK + 1.2) continue; P.push([x, y, z, Math.atan2(-x, -20 - z) + (r() - .5) * .5, r()]); } }); },
  pa(g, rig) { const s = rig.stage, A = AL.lijnarray, mid = s.type === 'midden', dk = x => onder(x); if (mid) { for (const a of S2) for (const b of S2) A(g, a * 9, 14.6, s.z + b * 9, Math.atan2(a, b), 12, dk(9)); } else { const z = s.z + s.d / 2 + .8; for (const k of S2) { A(g, k * 13.6, 14.4, z, k * .05, 17, dk(13.6)); A(g, k * 19.4, 13.4, z - 1.2, k * .55, 11, dk(19.4)); } for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 1.42; AL.kastje(g, x, .46, z - .1, 1.22, .92, .95); } }
    for (const k of S2) A(g, k * 12.5, 13.8, 20, k * .05, 8, dk(12.5)); },
  geo(g) {
    const bet = kl('#8f8c86'), betD = [.12, .118, .13], zw = [.028, .028, .032], fas = [.036, .035, .042], stoel = [.075, .072, .092], trap = [.3, .295, .33], staal = [.088, .086, .1], warm = [.95, .74, .42];
    const strook = (o0, h0, o1, h1, a, b, n, col, ty = 0) => { for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, A = om(o0, p), B = om(o0, q), D = om(o1, p), E = om(o1, q); g.quad([A[0], h0, A[1]], [B[0], h0, B[1]], [E[0], h1, E[1]], [D[0], h1, D[1]], col, ty); } };
    // Betonvloer in de vorm van de zaal, met de gele kruisvakken en putdeksels van de foto's
    { const P = HK(0).map(p => [p[0], ZC + p[1]]); for (let i = 0; i < 8; i++) { const a = P[i], b = P[(i + 1) % 8]; g.quad([0, 0, ZC], [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0, b[1]], kl('#8e8c8a'), 2); } }
    g.quad([-47, -.06, 80], [47, -.06, 80], [47, -.06, -60], [-47, -.06, -60], [.05, .05, .052]);
    for (const s of S2) { const x = s * 11, z = 36, w = 5, d = 2.2, gl = kl('#b58a2a'); for (const q of S2) { g.box(x, .006, z + q * d, w * 2, .008, .12, gl); g.box(x + q * w, .006, z, .12, .008, d * 2, gl); } for (const q of S2) g.box(x, .006, z, Math.hypot(w, d) * 2, .008, .1, gl, 0, new T.Matrix4().makeRotationY(q * Math.atan2(d, w))); }
    // Rijen met kuipstoelen en trappen; de trapverlichting is LED en kleurt mee met de show (materiaal 16)
    rijen((v, ring, r, off, y, d) => {
      const A = om(off, v.a), B = om(off, v.b), len = Math.hypot(A[0] - B[0], A[1] - B[1]), D = v.b - v.a, g0 = .58 / len, op = ring === 2 ? .64 : .42, M = poort(v, ring, r);
      strook(off, y - op, off, y, v.a, v.b, 1, betD, 22); strook(off, y, off + d, y, v.a, v.b, 1, betD, 22);
      for (const [p, q] of [[0, g0], [1 - g0, 1]]) { const a = v.a + D * p, b = v.a + D * q; strook(off + .01, y - op * .5, off + d * .5, y - op * .5, a, b, 1, trap); strook(off + .012, y - op, off + .012, y - op * .5, a, b, 1, trap); strook(off + d * .5, y + .012, off + d, y + .012, a, b, 1, trap); strook(off + .004, y - op * .56, off + .004, y - op * .5, a, b, 1, [1, 1, 1], 16); }
      for (const [p, q] of M ? [[g0, .5 - 1.6 / len], [.5 + 1.6 / len, 1 - g0]] : [[g0, 1 - g0]]) { const n = Math.floor((q - p) * len / (v.kop && ring === 1 ? .62 : .52)), ua = v.a + D * p, ub = v.a + D * q, o = off + d - ST; if (n < 1) continue;
        for (let k = 0; k < n; k++) { const pt = (e, w) => om(o + e, ua + (ub - ua) * (k + w) / n), a = pt(.3, .08), b = pt(.3, .92), e = pt(.66, .92), f = pt(.66, .08), h = pt(.8, .86), i = pt(.8, .14), c = stoel.map(c => c * (.82 + .32 * AL.hash(k, r, v.a * 9 | 0))); g.quad([a[0], y + .44, a[1]], [b[0], y + .44, b[1]], [e[0], y + .4, e[1]], [f[0], y + .4, f[1]], c); g.quad([f[0], y + .4, f[1]], [e[0], y + .4, e[1]], [h[0], y + .86, h[1]], [i[0], y + .86, i[1]], c.map(c => c * .8)); } } });
    for (const v of VAK) {
      const n = 1, s2 = v.kop;
      // Wand langs de vloer: licht beton met een zwarte band, op de kopse kant hoger
      if (s2) { strook(-.02, -.05, -.02, 4.15, v.a, v.b, n, bet, 22); strook(-.05, 3.9, -.05, 4.75, v.a, v.b, n, fas); } else { strook(-.02, -.05, -.02, 1.75, v.a, v.b, n, bet, 22); strook(-.14, 1.7, -.14, 2.85, v.a, v.b, n, fas); strook(-.14, 1.7, 0, 1.7, v.a, v.b, n, zw); strook(-.14, 2.85, .1, 2.85, v.a, v.b, n, fas); }
      { const h = s2 ? 5.35 : 3.45, b = s2 ? 4.75 : 2.85, a = om(-.04, v.a), c = om(-.04, v.b); g.rail([a[0], b, a[1]], [c[0], b, c[1]], h - b, C.alu, 1.9); }
      // Uitgang in ring 2
      if (poort(v, 2, 3)) { const m = (v.a + v.b) / 2, A = om(OFF2, v.a), B = om(OFF2, v.b), e = 1.5 / Math.hypot(A[0] - B[0], A[1] - B[1]) * (v.b - v.a), o0 = OFF2 + 3 * ST, o1 = OFF2 + 7 * ST, h0 = y2(3), h1 = y2(7); strook(o1 - .04, h0, o1 - .04, h1 - .25, m - e, m + e, 1, warm, 6); strook(o1 - .08, h1 - .25, o1 - .08, h1 + .5, m - e, m + e, 1, fas); strook(o1 - .12, h1 - .1, o1 - .12, h1 + .2, m - e * .3, m + e * .3, 1, [.05, .6, .22], 3); strook(o0, h0 + .01, o1, h0 + .01, m - e, m + e, 1, betD, 22);
        for (const q of S2) { const a = om(o0, m + q * e), b = om(o1, m + q * e); g.quad([a[0], h0 - .3, a[1]], [b[0], h0 - .3, b[1]], [b[0], h1 + .5, b[1]], [a[0], h0 + 1, a[1]], bet, 22); g.tube([a[0], h0 + 1.1, a[1]], [b[0], h1 + .6, b[1]], .025, C.alu, 0, 4); } } }
    // Scheidingswand tussen de hoeken en de lagere kopse kant, en afdichting aan de podiumkant
    for (const u of [2, 3 - 1e-6]) for (let r = 0; r < R1; r++) { const a = om(r * ST, u), b = om((r + 1) * ST, u), h = Math.max(y1(r), yk(Math.floor(r / 2))) + .75; g.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], bet, 22); }
    // Omloop onder ring 2: warm verlichte gang, schuine betonnen poten, zwarte borstwering
    for (let s = 0; s < 8; s++) { if (s === 6) continue; const a = s, b = s + 1 - 1e-6, L = Math.hypot(...[0, 1].map(k => om(OFF2, a)[k] - om(OFF2, b)[k])), m = Math.max(2, Math.round(L / 5));
      strook(R1 * ST, H1, OFW, H1, a, b, 1, betD, 22); strook(OFW, H1, OFW, 11.7, a, b, 1, [.2, .18, .15], 22); strook(OFF2, 8.5, OFW, 11.6, a, b, 1, bet, 22);
      for (let i = 0; i < m; i++) { const u = i % 3 === 2, p = a + (b - a) * (i + .1) / m, q = a + (b - a) * (i + .9) / m; strook(OFW - .05, H1 + (u ? 0 : 1), OFW - .05, H1 + (u ? 2.3 : 2.7), p, q, 1, u ? [.07, .07, .08] : warm.map(c => c * (.5 + .4 * AL.hash(i, s))), u ? 0 : 6);
        const c = a + (b - a) * (i + .5) / m, e = .9 / L; for (const k of S2) { const A = om(9.6, c), B = om(8.7, c + k * e); g.tube([A[0], H1, A[1]], [B[0], 9.3, B[1]], .17, bet, 0, 6); } }
      strook(OFF2 - .1, 8.45, OFF2 - .1, Y2 + .15, a, b, 1, fas); strook(OFF2 - .1, 8.45, OFF2 + .2, 8.45, a, b, 1, zw); strook(OFF2 - .1, Y2 + .15, OFF2 + .12, Y2 + .15, a, b, 1, fas); { const p = om(OFF2 - .02, a), q = om(OFF2 - .02, b); g.rail([p[0], Y2 + .15, p[1]], [q[0], Y2 + .15, q[1]], .75, C.steel, 2.4); }
      // Achter de bovenste rij: borstwering, loopgang en zwarte buitenmuur tot het dak
      const t = y2(R2 - 1), o = OFF2 + R2 * ST; strook(o, t, o, t + 1, a, b, 1, betD, 22); strook(o, t, OFE, t, a, b, 1, zw); { const k = 10; for (let i = 0; i < k; i++) { const p = om(OFE, a + (b - a) * i / k), q = om(OFE, a + (b - a) * (i + 1) / k); g.quad([p[0], t - .1, p[1]], [q[0], t - .1, q[1]], [q[0], dakH(q[0]) + .1, q[1]], [p[0], dakH(p[0]) + .1, p[1]], [.032, .031, .038], 14); } } }
    { const p = om(OFE, 6), q = om(OFE, 7 - 1e-6); g.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 29.6, q[1]], [p[0], 29.6, p[1]], zw); }
    // Deuren in de wand: grote zwarte poorten op de kopse kant, rood verlichte nissen en grijze deuren langs de zijden
    const vlak = (u, off, w, h0, h1, col, ty = 0) => { const s = Math.floor(u), A = om(off, s), B = om(off, s + 1 - 1e-6), e = w / 2 / Math.hypot(A[0] - B[0], A[1] - B[1]); strook(off, h0, off, h1, u - e, u + e, 1, col, ty); };
    for (const u of [2.2, 2.8]) { vlak(u, -.07, 4.9, 0, 3.3, [.014, .014, .016], 12); vlak(u, -.05, 5.2, 0, 3.45, zw); } for (const u of [2.42, 2.58]) { vlak(u, -.07, 2.2, 0, 2.4, [.05, .05, .056]); vlak(u, -.09, .7, 2.6, 2.85, [.05, .6, .22], 3); }
    for (const [s, l] of [[1, [.22, .5, .8]], [3, [.2, .5, .78]], [0, [.18, .5, .7, .9]], [4, [.1, .3, .5, .82]], [7, [.8]], [5, [.2]]]) l.forEach((t, i) => { const u = s + t; if (i % 2) { vlak(u, -.06, 2.3, 0, 1.68, [.06, .06, .066]); vlak(u, -.09, .02, 0, 1.66, C.alu); vlak(u + .02, -.16, .7, 1.95, 2.2, [.05, .6, .22], 3); } else { vlak(u, -.05, 2.5, 0, 1.6, [.05, .02, .02]); vlak(u, -.08, 2.2, .5, 1.45, [.62, .025, .02], 6); } });
    // Dak: zwarte platen, veertien vakwerkspanten dwars over de zaal, langsliggers en twee loopbruggen
    { const Z0 = ZC - HZ - OFE, Z1 = ZC + HZ + OFE, X = [-43.2, -34, -25, -16, -9, 0, 9, 16, 25, 34, 43.2]; for (let i = 0; i < 10; i++) g.quad([X[i], dakH(X[i]), Z0], [X[i + 1], dakH(X[i + 1]), Z0], [X[i + 1], dakH(X[i + 1]), Z1], [X[i], dakH(X[i]), Z1], [.03, .029, .034], 12);
      const N = 14, ZS = i => ZC - 58 + i * 116 / (N - 1), l = (a, b, r, k = 4) => g.tube(a, b, r, staal, 0, k), LX = [0, 7.2, 14.4, 21.6, 28.8, 36];
      for (let i = 0; i < N; i++) { const z = ZS(i), w = breed(z), n = Math.max(8, 2 * Math.round(w / 3.6)); let P = null; for (let k = 0; k <= n; k++) { const x = -w + 2 * w * k / n, A = [x, onder(x), z], B = [x, dakH(x) - .3, z]; if (P) { l(P[0], A, .17, 6); l(P[1], B, .15, 5); if (k % 2) l(P[1], A, .085); else l(P[0], B, .085); } l(A, B, .07); P = [A, B]; }
        if (i < N - 1) { const z2 = ZS(i + 1), w2 = Math.min(w, breed(z2)); for (const q of LX) for (const s of q ? S2 : [1]) { const x = s * q; if (q > w2 - .5) continue; l([x, onder(x) + .1, z], [x, onder(x) + .1, z2], .09); l([x, dakH(x) - .35, z], [x, dakH(x) - .35, z2], .1); const zm = (z + z2) / 2; l([x, onder(x) + .1, z], [x, dakH(x) - .4, zm], .06); l([x, dakH(x) - .4, zm], [x, onder(x) + .1, z2], .06); } for (const s of S2) { l([s * 7.2, 22.75, z], [s * 14.4, 22.75, z2], .045, 3); l([s * 21.6, 22.75, z], [s * 14.4, 22.75, z2], .045, 3); l([0, 22.75, z], [s * 7.2, 22.75, z2], .045, 3); } } }
      for (const s of S2) { g.box(s * 5.6, 22.2, ZC, 1, .05, 84, [.05, .05, .055]); for (const q of [-.5, .5]) g.rail([s * 5.6 + q, 22.2, ZC - 42], [s * 5.6 + q, 22.2, ZC + 42], 1, C.steel, 4.2); g.tube([s * 24, 21.6, ZC - 40], [s * 24, 21.6, ZC + 40], .1, staal, 0, 6); for (let k = 0; k <= 8; k++) g.tube([s * 24, 21.6, ZC - 40 + k * 10], [s * 24, 22.6, ZC - 40 + k * 10], .03, C.steel, 0, 4);
        // Hangers langs de zijkanten, van het spant tot net boven de bovenste rijen
        for (let i = 2; i < N - 2; i++) { const z = ZS(i), x = s * 33; if (Math.abs(x) < breed(z) - 2) g.tube([x, onder(33), z], [x, 19.4, z], .12, staal, 0, 5); } g.tube([s * 33, 19.4, ZS(2)], [s * 33, 19.4, ZS(N - 3)], .11, staal, 0, 6); } }
    // Zaallampen: vier lange rijen onder de spanten
    for (const [x, y, z] of LAMP) { g.box(x, y + .34, z, .5, .12, .5, C.black); g.tube([x, y + .4, z], [x, 22.5, z], .025, C.steel, 0, 4); const c = new T.CylinderGeometry(.16, .3, .36, 10, 1, true); g.add(c.translate(x, y + .12, z), C.black); g.box(x, y - .05, z, .42, .02, .42, [5, 4.8, 5], 6); }
    // Zwart achterdoek achter het podium, van muur tot muur over de tribunes heen
    { let P = null; const n = 170, w = breed(DOEK) - .3; for (let i = 0; i <= n; i++) { const x = -w + 2 * w * i / n, z = DOEK + .16 * Math.sin(i * 1.45) + .06 * Math.sin(i * 3.1); if (P) g.quad([P[0], .02, P[1]], [x, .02, z], [x, onder(x) - .4, z], [P[0], onder(P[0]) - .4, P[1]], [.017, .017, .019], 9); P = [x, z]; } }
  }
};
const LAMP = []; for (const x of [-15.5, -5.6, 5.6, 15.5]) for (let i = 0; i < 9; i++) LAMP.push([x, 21.7, ZC - 34 + i * 8.6]);
const zet = AL.zetZaal; AL.zetZaal = id => { const q = zet(id); if (q === AL.ZALEN.ahoy) { AL.FLOODS.length = 0; for (const p of LAMP) AL.FLOODS.push(p.slice()); const l0 = q.z0 - 1, l1 = q.z1 + q.rand + 1; AL.U.uMs.value.set(q.muurX * 2 + 1, l1 - l0, .5, .5 - (l0 + l1) / 2 / (l1 - l0)); } return q; };
if (!AL.ZAALOK.includes('ahoy')) AL.ZAALOK.push('ahoy'); Object.defineProperty(AL.ZALEN.ahoy, 'uit', { configurable: true, get: () => !AL.ZAALOK.includes('ahoy') });
}
