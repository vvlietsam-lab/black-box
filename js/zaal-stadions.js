// Stadions met een ovale kuip: SoFi Stadium en Santiago Bernabeu met het dak dicht. Laadt na zalen.js.
// Officieel of uit de pers: SoFi 70.240 plaatsen, scherm rondom circa 109 x 68 m met de onderkant op circa 37 m, dak van ETFE. Bernabeu: veld 105 x 68 m, opening in het dak 75 x 110 m,
// dak op circa 55 m, scherm rondom 6,5 m hoog en 11 m op de kopse kanten. Ringen, rijen, hellingen, vloermaat en kleuren zijn geschat.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, PI = Math.PI;
AL.kuip = K => {
  const { HX, HZ, RH, R } = K, BU = K.buiten, LAMP = [];
  // Punt op de omtrek, off meter buiten de vloerrand. u: 0-1 rechts, 1-2 hoek, 2-3 achter, 3-4 hoek, 4-5 links, 5-6 hoek, 6-7 podium, 7-8 hoek
  const om = (off, u) => { const s = Math.min(7, Math.floor(u)), t = u - s, q = Math.max(0, RH + off), a = HX + off - q, b = HZ + off - q, k = t * 2 - 1;
    if (s === 0) return [HX + off, k * b]; if (s === 2) return [-k * a, HZ + off]; if (s === 4) return [-HX - off, -k * b]; if (s === 6) return [k * a, -HZ - off];
    const h = ((s - 1) / 2 + t) * PI / 2, x = s === 1 || s === 7 ? 1 : -1, z = s < 4 ? 1 : -1; return [x * a + q * Math.cos(h), z * b + q * Math.sin(h)]; };
  const rand = (x, z) => { const a = Math.abs(x) - HX + RH, b = Math.abs(z) - HZ + RH; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - RH; };
  const yR = (q, r) => q.y + r * q.op + r * r * (q.k || 0), eind = q => q.o + q.n * q.st;
  const VAK = []; for (let s = 0; s < 8; s++) { const n = s % 2 ? 4 : s % 4 ? 5 : 8; for (let i = 0; i < n; i++) VAK.push({ s, i, a: s + i / n, b: s + (i + 1) / n - 1e-6, n: s % 2 ? 2 : 1 }); }
  const len = (v, off) => { if (v.s % 2) return (RH + off) * PI / 8; const A = om(off, v.a), B = om(off, v.b); return Math.hypot(A[0] - B[0], A[1] - B[1]); };
  // Uitgang midden in elk recht vak
  const mond = (v, q, r) => !(v.s % 2) && q.n > 11 && v.i % 2 === (q.o > 20 ? 0 : 1) && r >= 4 && r < 8;
  const hoogte = o => { let h = 0; for (const q of R) if (o >= q.o) h = yR(q, Math.min(q.n - 1, Math.floor((o - q.o) / q.st))); return h; };
  const def = {
    kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie' }, x: HX, z0: -HZ, z1: HZ, muurX: HX + BU, rand: BU, fx: 2, fy: 1.55, fz: 2, z00: -62, fl: [16, 20, 20.4, -44], cr: .98, zlk: [1, .98, .95],
    groot: 46, ver: 340, bundel: 150, demp: .008, doek: 95, nevel: .0027, kaats: 5, ledMax: 640, drone: 26, dak: K.dak, om, LAMP, hemel: [], hoog: K.hoog,
    in: (x, z, m = .5) => rand(x, z) < -m,
    vrij(x, z) { if (rand(x, z) > -1.6) return 1; for (const k of this.blok || []) if (Math.abs(x - k[0]) < k[2] + 1.7 && Math.abs(z - k[1]) < k[3] + 1.7) return 1; return 0; },
    loop(p, loopt) { const o = rand(p.x, p.z); if (loopt) { if (o > -.7) { const k = o + .7, a = rand(p.x + .1, p.z) - o, b = rand(p.x, p.z + .1) - o, l = Math.hypot(a, b) || 1; p.x -= a / l * k; p.z -= b / l * k; } } else if (o > 0) p.y = Math.max(p.y, hoogte(o) + 1.2); },
    mens(P, r, rig) { const mid = rig && rig.stage.type === 'midden', kz = mid ? rig.stage.z : -44; R.forEach((q, qi) => { for (const v of VAK) { if (v.s === 6 && !mid) continue; for (let i = 1; i < q.n; i++) { if (mond(v, q, i)) continue; const o = q.o + i * q.st, L = len(v, o), n = Math.floor(L / .56), e = 1 / n; for (let k = 1; k < n - 1; k++) { const u = v.a + (v.b - v.a) * (k + .5) * e; if (AL.hash(Math.floor(u * 220), i >> 1, qi + 3) > q.vol || r() > .8) continue; const [x, z] = om(o + .3, u); if (z < -HZ + 14 && !mid) continue; P.push([x, yR(q, i), z, Math.atan2(-x, kz - z) + (r() - .5) * .5, r()]); } } } }); },
    pa(g, rig) { const s = rig.stage, A = AL.lijnarray, dk = (x, z) => Math.min(30, K.dak(x, z) - .6); if (s.type === 'midden') { for (const a of S2) for (const b of S2) A(g, a * 13, 18, s.z + b * 13, Math.atan2(a, b), 16, dk(12, s.z)); } else { { let P = null; for (let i = 0; i <= 140; i++) { const x = -36.4 + i * .52, z = -HZ + .5 + .16 * Math.sin(i * 1.45) + .06 * Math.sin(i * 3.1); if (P) g.quad([P[0], .02, P[1]], [x, .02, z], [x, 25, z], [P[0], 25, P[1]], [.017, .017, .019], 9); P = [x, z]; } g.tube([-36.4, 25.1, -HZ + .5], [36.4, 25.1, -HZ + .5], .16, C.steel, 0, 6); for (let i = 0; i <= 6; i++) g.tube([-36 + i * 12, 0, -HZ + .1], [-36 + i * 12, 25, -HZ + .1], .1, C.steel, 0, 5); } const z = s.z + s.d / 2 + 1.6; for (const k of S2) { A(g, k * 16.6, 18, z, k * .05, 18, 23); A(g, k * 29, 16.6, z + .6, k * .42, 14, 22); for (const [x, h] of [[16.6, 23], [29, 22]]) for (const a of S2) for (const b of S2) g.tube([k * x + a * .9, 0, z - 1.6 + b * .5], [k * x + a * .9, h + .6, z - 1.6 + b * .5], .06, C.steel, 0, 4); } for (let i = 0; i < 18; i++) { const x = (i - 8.5) * 1.9; AL.kastje(g, x, .46, z - .9, 1.3, .9, .9); } }
      for (const k of S2) for (const [x, z] of s.type === 'midden' ? [[22, 34], [22, -44]] : [[15, 2], [15, 34]]) { A(g, k * x, 13.4, z, z < -20 ? PI - k * .06 : k * .06, 9, 15); for (const a of S2) for (const b of S2) g.tube([k * x + a * .6, 0, z + 1.2 + b * .5], [k * x + a * .6, 15.4, z + 1.2 + b * .5], .05, C.steel, 0, 4); } },
    geo(g) {
      const bet = kl(K.beton || '#7c7d7e'), betD = kl('#4c4d50'), H = this.hemel; H.length = 0;
      const strook = (o0, h0, o1, h1, a, b, n, col, ty = 0, uit) => { for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, A = om(o0, p), B = om(o0, q), D = om(o1, p), E = om(o1, q); if (Math.hypot(A[0] - B[0], A[1] - B[1]) < .02) continue; const Q = [[A[0], h0, A[1]], [B[0], h0, B[1]], [E[0], h1, E[1]], [D[0], h1, D[1]]]; if (uit !== undefined) H.push([...Q, uit]); else g.quad(...Q, col, ty); } };
      const rondom = (f, ks = 6) => { for (let s = 0; s < 8; s++) f(s, s + 1 - 1e-6, s % 2 ? ks : 1, s); };
      // Vloer over het hele veld, en beton tot onder de tribunes
      for (let s = 0; s < 8; s++) for (let i = 0, N = s % 2 ? 8 : 1; i < N; i++) { const a = om(-.05, s + i / N), b = om(-.05, s + (i + 1) / N - 1e-6); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .02) continue; g.quad([0, 0, 0], [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0] * .5, 0, b[1] * .5], kl(K.vloer), 2); g.quad([0, 0, 0], [a[0] * .5, 0, a[1] * .5], [a[0], 0, a[1]], [b[0] * .5, 0, b[1] * .5], kl(K.vloer), 2); }
      { const X = HX + BU, Z = HZ + BU; g.quad([-X, -.06, Z], [X, -.06, Z], [X, -.06, -Z], [-X, -.06, -Z], kl('#3c3d40'), 22); }
      // Ringen: trede, stootbord, trappen, zittingen en losse rugleuningen
      R.forEach((q, qi) => { for (const v of VAK) { const d = v.b - v.a; for (let r = 0; r < q.n; r++) { const o = q.o + r * q.st, y = yR(q, r), yv = r ? yR(q, r - 1) : y - .5, L = len(v, o), g0 = .6 / L, M = mond(v, q, r); strook(o, yv, o, y, v.a, v.b, v.n, betD); strook(o, y, o + q.st, y, v.a, v.b, v.n, bet);
        strook(o, y + .012, o + q.st * .5, y + .012, v.a, v.a + d * g0, 1, kl('#96979a')); strook(o + .01, y + .02, o + .07, y + .02, v.a, v.a + d * g0, 1, kl(K.trap || '#b9b9b4'));
        for (const [a, b] of M ? [[g0, .5 - 1.5 / L], [.5 + 1.5 / L, 1 - g0 * .4]] : [[g0, 1 - g0 * .4]]) { const n = Math.floor((b - a) * L / .56), ua = v.a + d * a, ub = v.a + d * b; if (n < 1) continue; const k0 = q.kl(v, r, qi); strook(o + .3, y + .42, o + .62, y + .4, ua, ub, v.n, k0.map(c => c * .62));
          for (let k = 0; k < n; k++) { const A = om(o + .62, ua + (ub - ua) * (k + .06) / n), B = om(o + .62, ua + (ub - ua) * (k + .94) / n), E = om(o + .72, ua + (ub - ua) * (k + .9) / n), F = om(o + .72, ua + (ub - ua) * (k + .1) / n), w = .84 + .28 * AL.hash(v.s * 90 + v.i * 40 + k, r, qi); g.quad([A[0], y + .38, A[1]], [B[0], y + .38, B[1]], [E[0], y + .84, E[1]], [F[0], y + .84, F[1]], k0.map(c => c * w)); } } }
        if (mond(v, q, 4)) { const o0 = q.o + 4 * q.st, ob = o0 + 4 * q.st, y0 = yR(q, 4), top = yR(q, 8) + .4, m = (v.a + v.b) / 2, e = 1.45 / len(v, o0) * d; for (const w of S2) { const a = om(o0, m + w * e), b = om(ob, m + w * e); g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], top + .4, b[1]], [a[0], y0 + 1.05, a[1]], bet, 22); } strook(ob, y0, ob, top - .3, m - e, m + e, 1, [.62, .56, .46], 6); strook(ob - .05, top - .3, ob - .05, top + .5, m - e, m + e, 1, bet, 22); strook(ob - .09, top - .1, ob - .09, top + .2, m - e * .35, m + e * .35, 1, [.05, .55, .2], 3); } }
        // Borstwering met schermband en leuning
        const y = q.y; rondom((a, b, n, s) => { strook(q.o - .04, y - (qi ? 1.3 : 1.2), q.o - .04, y + .25, a, b, n, [.05, .052, .058]); if (qi) strook(q.o - .1, y - 1.05, q.o - .1, y + .05, a, b, n, [.05, .3, .9], 16); const N = s % 2 ? 6 : 10; for (let i = 0; i < N; i++) { const p = om(q.o, a + (b - a) * i / N), w = om(q.o, a + (b - a) * (i + 1) / N); g.tube([p[0], y + .95, p[1]], [w[0], y + .95, w[1]], .028, C.alu, 0, 4); } }); });
      // Tussen de ringen: loges met glas, en de onderkant van de ring erboven
      for (let i = 0; i < R.length; i++) { const q = R[i], n1 = R[i + 1], o = eind(q), y = yR(q, q.n - 1), op = n1 ? n1.y - 1.3 : K.wand, W = o + 1.8; rondom((a, b, n, s) => { strook(o, y, W, y, a, b, n, betD); strook(W, y, W, op, a, b, n, [.034, .035, .04]); if (n1 && n1.o < W) strook(n1.o, op, W, op, a, b, n, [.05, .05, .055]);
        const lagen = Math.floor((op - y - .3) / 3), m = s % 2 ? 14 : s % 4 ? 14 : 26; for (let l = 0; l < lagen; l++) { const h = y + .7 + l * 3; for (let k = 0; k < m; k++) { const aan = AL.hash(k, s, l + i * 5) > .5; strook(W - .05, h, W - .05, h + 2.1, a + (b - a) * (k + .06) / m, a + (b - a) * (k + .94) / m, 1, aan ? [.6, .5, .36] : [.08, .083, .092], 6); } strook(W - .08, h + 2.3, W - .08, h + 2.55, a, b, n, [.3, .31, .32]); } }); }
      K.top(g, { strook, rondom, om, H, bet });
      for (const [x, y, z] of LAMP) { const a = Math.atan2(-x, -z), m = new T.Matrix4().makeRotationY(a); g.box(x, y + .5, z, 2.4, .7, .4, C.black, 0, m); g.box(x + Math.sin(a) * .22, y + .5, z + Math.cos(a) * .22, 2.2, .5, .02, [5, 5, 5], 6, m); }
    }
  };
  return Object.assign(def, K.z);
};
// ---- Schermband rondom, in vlakke stukken. Het beeld herhaalt zich een paar keer
const band = (f, n, her) => { const o = []; for (let i = 0; i < n; i++) { const A = f(i / n), B = f((i + 1) / n), w = Math.hypot(A[0] - B[0], A[1] - B[1]), nx = -(A[0] + B[0]), nz = -(A[1] + B[1]); let ry = Math.atan2(B[1] - A[1], -(B[0] - A[0])); ry = Math.atan2(-(B[1] - A[1]) * -1, B[0] - A[0]); let fx = -(B[1] - A[1]) / w, fz = (B[0] - A[0]) / w; if (fx * nx + fz * nz < 0) { fx = -fx; fz = -fz; } ry = Math.atan2(fx, fz); const p = n / her, k = i % p; o.push({ c: [(A[0] + B[0]) / 2, (A[2] + A[3]) / 2, (A[1] + B[1]) / 2], w: w + .02, h: A[3] - A[2], ry, rx: A[4] || 0, rz: 0, uv: [k / p, (k + 1) / p, .1, .9], circle: 0, house: 1, helder: 1.3, lk: i % 5 ? 0 : 5 }); } return o; };

// ---- SoFi Stadium
{ const HX = 40, HZ = 61, BU = 58, zand = kl('#8d9096'), blauw = kl('#6f7d90');
  const dak = (x, z) => 70 - 13 * (x / 98) ** 2 - 17 * (z / 119) ** 2;
  const ov = t => { const a = t * PI * 2, c = Math.cos(a), s = Math.sin(a), e = .78; return [Math.sign(c) * Math.abs(c) ** e * 34, Math.sign(s) * Math.abs(s) ** e * 54.5]; };
  const hg = t => { const s = Math.abs(Math.sin(t * PI * 2)); return 7 + 5 * s ** 1.6; }; // hoogste panelen aan de kopse kanten, geschat
  const q = AL.ZALEN.sofi = AL.kuip({ HX, HZ, RH: 14, buiten: BU, dak, hoog: 52, vloer: '#8f9092', wand: 48, 
    R: [{ o: 0, y: 1.3, n: 27, st: .84, op: .33, k: .003, vol: .5, kl: v => v.s % 4 === 0 ? blauw : zand }, { o: 21.5, y: 18.4, n: 11, st: .86, op: .5, vol: .42, kl: () => zand }, { o: 30, y: 28, n: 22, st: .84, op: .62, vol: .3, kl: () => zand }],
    top(g, { strook, rondom, om, H }) { const st = [.7, .71, .72], lijn = (a, b, r) => g.tube(a, b, r, st, 0, 5), O = BU - 2;
      // Dak van folie: hier komt overdag het licht door. Kabelnet eronder, drukring langs de rand
      const pt = (f, u) => { const [x, z] = om(O, u); return [x * f, dak(x * f, z * f), z * f]; }; const N = 64, F = [0, .16, .32, .48, .64, .8, .92, 1]; for (let k = 0; k < N; k++) for (let i = 0; i < F.length - 1; i++) { const u = k / N * 8, w = (k + 1) / N * 8 - 1e-6; if (i) H.push([pt(F[i + 1], u), pt(F[i + 1], w), pt(F[i], w), pt(F[i], u), .5 + .1 * AL.hash(k >> 1, i)]); else H.push([pt(F[1], u), pt(F[1], w), pt(.001, w), pt(.001, u), .55]); }
      for (let k = 0; k < N; k++) { const u = k / N * 8, w = (k + 1) / N * 8 - 1e-6, A = pt(1, u), B = pt(1, w); lijn(A, B, 1.05); const c = om(O, u); if (k % 2 === 0) lijn([c[0], 0, c[1]], A, .55); }
      const lengte = (vast, langs) => { for (let i = -7; i <= 7; i++) { const c = i * (langs === 'z' ? 12.6 : 15.4); let P = null; for (let j = -24; j <= 24; j++) { const d = j * (langs === 'z' ? 4.9 : 4.1), x = langs === 'z' ? c : d, z = langs === 'z' ? d : c, [a, b] = [Math.abs(x) - (HX + O) + 14 + O, Math.abs(z) - (HZ + O) + 14 + O], uit = Math.hypot(Math.max(a, 0), Math.max(b, 0)) > 14 + O; if (uit) { P = null; continue; } const p = [x, dak(x, z) - .5, z]; if (P) lijn(P, p, .11); P = p; } } }; lengte(0, 'z'); lengte(0, 'x');
      // Open flanken tussen kuip en dak
      rondom((a, b, n) => strook(O - 6, 46, O - 1, 57, a, b, n * 2, 0, 0, .8), 5);
      // Kader van het scherm rondom, met kabels naar het dak en boxen erboven
      const M = 40; for (let i = 0; i < M; i++) { const A = ov(i / M), B = ov((i + 1) / M), h = hg(i / M), h2 = hg((i + 1) / M), a = [A[0], 0, A[1]], b = [B[0], 0, B[1]], z = (p, y) => [p[0], y, p[2]]; g.tube(z(a, 36.7), z(b, 36.7), .42, [.05, .05, .055], 0, 6); g.tube(z(a, 37.3 + h), z(b, 37.3 + h2), .42, [.05, .05, .055], 0, 6); for (const [y0, y1] of [[36.3, 36.3], [37.75 + h, 37.75 + h2]]) g.tube(z(a, y0), z(b, y1), .09, [.05, .3, .9], 16, 4); g.tube(z(a, 37.6 + h), [a[0] * 1.12, dak(a[0], a[2]) - 1, a[2] * 1.12], .07, C.steel, 0, 4); g.tube(z(a, 37.6 + h), [a[0] * .9, dak(a[0], a[2]) - 1, a[2] * .9], .07, C.steel, 0, 4); if (i % 2) g.box((a[0] + b[0]) / 2, 38.6 + h, (a[2] + b[2]) / 2, 1.3, 1.6, 1.3, C.black); } },
    z: { n: 'SoFi Stadium', stad: 'Los Angeles', cap: 70000, trim: 25, nok: 70, pucks: 1,
      st: 'Aantal plaatsen, het foliedak en de grootte en hoogte van het scherm komen uit de pers. Ringen, rijen, hellingen en vloermaat zijn geschat.',
      d: 'Een stadion onder een doorzichtig dak, met een ovaal scherm van ruim honderd meter boven je hoofd.',
      camN: { balkon: 'Tweede ring', zij: 'Eerste ring', dak: 'Onder het scherm' },
      cams: { foh: [[2.4, 3.4, 15.4], [0, 12, -46], 68], pit: [[8, 1.82, -30], [-.5, 8, -50], 86], midden: [[-10, 1.86, 2], [2, 17, -46], 84], balkon: [[14, 25.4, HZ + 28], [0, 21, -30], 66], zij: [[HX + 14, 9.6, 14], [-16, 13, -34], 82], dak: [[12, 25, 40], [-2, 13, -44], 78] } } });
  const M = 40; q.ring = band(t => { const [x, z] = ov(t), h = hg(t + .5 / M); return [x, z, 37, 37 + h]; }, M, 5);
  // Dubbelzijdig: de buitenkant heeft eigen panelen, voor de bovenste ring
  q.ring.push(...q.ring.map(s => ({ ...s, c: [s.c[0] - Math.sin(s.ry) * .7, s.c[1], s.c[2] - Math.cos(s.ry) * .7], ry: s.ry + PI, uv: [1 - s.uv[1], 1 - s.uv[0], .1, .9], lk: 0 })));
  for (let i = 0; i < 26; i++) { const [x, z] = ov((i + .5) / 26); q.LAMP.push([x * 1.03, 35.2, z * 1.03]); } }

// ---- Santiago Bernabeu, dak dicht
{ const HX = 38, HZ = 58, BU = 56, bl = kl('#141f3a'), bd = kl('#10182e'), wit = kl('#1a2747'), dakV = o => 54.6 - 2.2 * Math.max(0, o) / 52;
  const rnd = (x, z) => Math.max(Math.abs(x) - HX, Math.abs(z) - HZ), dak = (x, z) => dakV(rnd(x, z)), kl4 = (v, r, i) => AL.hash(v.s, v.i, r, i) > .93 ? wit : r % 2 ? bl : bd;
  const q = AL.ZALEN.bernabeu = AL.kuip({ HX, HZ, RH: 7, buiten: BU, dak, hoog: 44, vloer: '#7f8184', wand: 52, beton: '#85878a',
    R: [{ o: 0, y: 1.1, n: 25, st: .8, op: .34, k: .002, vol: .5, kl: kl4 }, { o: 18, y: 14.2, n: 12, st: .8, op: .5, vol: .45, kl: kl4 }, { o: 26.4, y: 24, n: 13, st: .8, op: .58, vol: .36, kl: kl4 }, { o: 35.4, y: 35, n: 17, st: .8, op: .64, vol: .26, kl: kl4 }],
    top(g, { strook, rondom, om, H }) { const st = [.66, .64, .58], lijn = (a, b, r) => g.tube(a, b, r, st, 0, 5);
      // Vast dak boven de tribunes: staalplaat, met spanten naar de ring rond de opening
      const O = [BU - 2, 40, 27, 14, 1.5]; for (let i = 0; i < 4; i++) rondom((a, b, n, s) => strook(O[i], dakV(O[i]), O[i + 1], dakV(O[i + 1]), a, b, n * (s % 2 ? 1 : 8), [.42, .43, .45], 12), 8);
      for (let k = 0; k < 56; k++) { const u = k / 56 * 8, P = [54, 40, 27, 14, 1.5].map(o => { const [x, z] = om(o, u); return [x, dakV(o), z]; }); for (let i = 0; i < 4; i++) { const A = P[i], B = P[i + 1], d = i ? 2.6 : .6, e = i === 3 ? 1 : 2.6; lijn([A[0], A[1] - .3, A[2]], [B[0], B[1] - .3, B[2]], .12); lijn([A[0], A[1] - d, A[2]], [B[0], B[1] - e, B[2]], .12); lijn([A[0], A[1] - d, A[2]], [B[0], B[1] - .3, B[2]], .07); } }
      for (const [o, y, r] of [[1.5, 53.6, .7], [14, 52, .2], [27, 51, .2], [40, 50.4, .2]]) rondom((a, b, n, s) => { const N = s % 2 ? 6 : 4; for (let i = 0; i < N; i++) { const p = om(o, a + (b - a) * i / N), w = om(o, a + (b - a) * (i + 1) / N); if (Math.hypot(p[0] - w[0], p[1] - w[1]) > .05) lijn([p[0], y, p[1]], [w[0], y, w[1]], r); } });
      // Schuifdak dicht: banen van membraan tussen dwarsliggers, met de naad in het midden
      const n = 18, X = HX + 1.5, Z = HZ + 1.5, kruin = x => 55.4 + 1.6 * (1 - (x / X) ** 2); for (let k = 0; k < n; k++) { const a = -Z + 2 * Z * k / n, b = -Z + 2 * Z * (k + 1) / n; for (let i = 0; i < 10; i++) { const x = -X + i * X / 5, w = x + X / 5, m = (a + b) / 2, zak = .5; H.push([[x, kruin(x), a], [w, kruin(w), a], [w, kruin(w) - zak, m], [x, kruin(x) - zak, m], .8]); H.push([[x, kruin(x) - zak, m], [w, kruin(w) - zak, m], [w, kruin(w), b], [x, kruin(x), b], .74]); } }
      for (let k = 0; k <= n; k++) { const z = -Z + 2 * Z * k / n; for (let i = 0; i < 10; i++) { const x = -X + i * X / 5, w = x + X / 5; lijn([x, kruin(x) - .3, z], [w, kruin(w) - .3, z], k === n / 2 ? .34 : .14); { lijn([x, kruin(x) - 2.2, z], [w, kruin(w) - 2.2, z], .16); lijn([x, kruin(x) - (i % 2 ? 2.2 : .3), z], [w, kruin(w) - (i % 2 ? .3 : 2.2), z], .08); } } }
      // Kader van de schermring
      const M = 60; for (let i = 0; i < M; i++) { const A = ring(i / M), B = ring((i + 1) / M); for (const j of [2, 3]) g.tube([A[0], A[j] + (j === 2 ? -.3 : .3), A[1]], [B[0], B[j] + (j === 2 ? -.3 : .3), B[1]], .26, [.05, .05, .055], 0, 5); for (const j of [2, 3]) g.tube([A[0], A[j] + (j === 2 ? -.6 : .6), A[1]], [B[0], B[j] + (j === 2 ? -.6 : .6), B[1]], .08, [.05, .3, .9], 16, 4); g.tube([A[0], A[3], A[1]], [A[0] * 1.04, dakV(8) - 1, A[1] * 1.03], .09, C.steel, 0, 4); } },
    z: { n: 'Santiago Bernabéu', stad: 'Madrid', cap: 75000, trim: 25, nok: 55,
      st: 'Veld, opening van het dak, dakhoogte en de hoogte van de schermring komen uit de pers. Kleuren, dak en schermring zijn nagebouwd van foto\'s uit 2024. Rijen, hellingen en vloermaat zijn geschat.',
      d: 'Vier steile ringen, het schuifdak dicht en een scherm dat helemaal rondloopt.',
      camN: { balkon: 'Vierde ring', zij: 'Eerste ring', dak: 'Boven de vloer' },
      cams: { foh: [[2.4, 3.4, 15.4], [0, 11, -46], 68], pit: [[8, 1.82, -30], [-.5, 8, -50], 86], midden: [[-10, 1.86, 2], [2, 15, -46], 82], balkon: [[12, 43.5, HZ + 44], [0, 12, -24], 58], zij: [[HX + 12, 8.6, 12], [-16, 12, -34], 82], dak: [[12, 25, 40], [-2, 10, -44], 78] } } });
  // Schermring: rechte zijden met schuine hoeken. Op de lange zijden 6,5 m hoog, op de korte 11 m, met een schuine onderrand in de hoek
  function ring(t) { const X = HX + 8, Z = HZ + 8, c = 9, P = [[X, -Z + c, 0], [X, Z - c, 0], [X - c, Z, 1], [-X + c, Z, 1], [-X, Z - c, 0], [-X, -Z + c, 0], [-X + c, -Z, 1], [X - c, -Z, 1]], n = [12, 5, 8, 5, 12, 5, 8, 5]; let i = Math.round(t * 60) % 60, s = 0; while (i >= n[s]) { i -= n[s]; s++; } const a = P[s], b = P[(s + 1) % 8], f = i / n[s], k = a[2] + (b[2] - a[2]) * (s % 2 ? (i + .5) / n[s] : 0); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 45.4 - 4.5 * k, 51.9, -.14]; }
  q.ring = band(ring, 60, 6).filter(s => s.w > .1);
  for (let i = 0; i < 28; i++) { const [x, z] = q.om(10, (i + .5) / 28 * 8); q.LAMP.push([x, 43, z]); } }
const zet = AL.zetZaal; AL.zetZaal = id => { const q = zet(id); if (q.LAMP && q === AL.ZALEN[id]) { AL.FLOODS.length = 0; for (const p of q.LAMP) AL.FLOODS.push(p.slice()); const l0 = q.z0 - 1, l1 = q.z1 + q.rand + 1; AL.U.uMs.value.set(q.muurX * 2 + 1, l1 - l0, .5, .5 - (l0 + l1) / 2 / (l1 - l0)); } return q; };
for (const id of ['sofi', 'bernabeu']) if (!AL.ZAALOK.includes(id)) AL.ZAALOK.push(id);
AL.OLIM.z[0] = Math.min(AL.OLIM.z[0], -62);
}
