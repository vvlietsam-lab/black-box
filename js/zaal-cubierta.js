// La Cubierta, Leganés bij Madrid: overdekte stierenvechtersarena. Laadt na zalen.js.
// Middellijn van dak en gebouw van de luchtfoto (PNOA, zie ref/zrce.md); ring 1.600 m2 en 35 m hoogte opgegeven door de zaal. Rijen, kolommen en randhoogte zijn van foto's geschat.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, TAU = PI * 2, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const R = 22.5, RT = 24.6, RD = .8, RO = .45, Y0 = 1.9, N1 = 8, N2 = 9, GANG = 1.5, RB = 47.4, YR = 16.5, YT = 33.6, RK = 40.4; // ring, begin tribune, rij diep en hoog, onderste en bovenste vak, omloop, dakrand, dakhoogte, kolommen
const P = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r], rij = i => i < N1 ? [RT + i * RD, Y0 + i * RO] : [RT + i * RD + GANG, Y0 + i * RO + .5], dakH = (x, z) => { const q = Math.min(1, (x * x + z * z) / (RB * RB)); return YR + (YT - YR) * (1 - q); };
const TRAP = 20, bijTrap = a => { const u = a / TAU * TRAP; return Math.abs(u - Math.round(u)) / TRAP * TAU; };
AL.CUB = { R, RT, dakH };
AL.AKOE.cubierta = { m: 'staal', vol: 2, leeg: 4.6 };
const LAMP = [...Array(20)].map((_, k) => P(37.2, k / 20 * TAU, YR - .5));
AL.ZALEN.cubierta = {
  LAMP,
  n: 'La Cubierta', stad: 'Leganés, Madrid', cap: 10000,
  st: 'Middellijn van dak en gebouw komen van de Spaanse luchtfoto, de 1.600 m2 ring en 35 meter hoogte van de zaal zelf. Rijen en kolommen zijn van foto\'s geschat.',
  d: 'Een overdekte stierenvechtersarena: ronde vloer achter een rode houten schutting, steile betonnen tribune rondom en een stalen koepel die open kan schuiven.',
  x: R, z0: -R, z1: R, muurX: RB, rand: 13, trim: 15, nok: YT, dak: dakH, fx: 1.05, fy: 1.15, fz: .8, z00: -21, fl: [8, 9, 14.6, -14], cr: 1, zlk: [1, .95, .88],
  groot: 34, ver: 170, bundel: 90, demp: .014, doek: 60, nevel: .0062, kaats: 3, ledMax: 640, drone: 26, regie: [0, 12.5], start: [0, 2],
  kan: { foh: 1, laser: 1, co2: 1, vuur: 1, scherm: 1, pa: 'array', rig: 'productie', boothw: 9 }, vast: { type: 'kop', x: 0, z: -15.6, w: 23, d: 6.4, h: 1.7, boiler: 'geen' },
  camN: { balkon: 'Achterste tribune', zij: 'Zijtribune', dak: 'Onder de koepel' },
  cams: { foh: [[2.2, 3.3, 15.4], [0, 7.2, -18], 66], pit: [[4.6, 1.8, -8.4], [-.6, 7, -18], 90], midden: [[-5.6, 1.86, 2.5], [.6, 7.4, -18], 84], balkon: [[4, 11.6, 39], [0, 7.4, -14], 58], zij: [[31.5, 7.6, 5], [-5, 5.6, -13], 78], dak: [[13, 21, 25], [-1, 3, -11], 76] },
  in: (x, z, m = .5) => Math.hypot(x, z) < R - .6 - m && z > -12 + m,
  loop(p, loopt) { const r = Math.hypot(p.x, p.z), M = loopt ? R - 1 : 45; if (r > M) { p.x *= M / r; p.z *= M / r; } if (loopt) { p.z = Math.max(-11.4, p.z); } else { const q = Math.min(r, M); if (q > RT) p.y = Math.max(p.y, Y0 + Math.min(17, (q - RT) / RD) * RO + 1.6); p.y = Math.min(p.y, dakH(p.x, p.z) - 1); } },
  mens(L, r) { for (let i = 0; i < N1 + N2; i++) { const [q, y] = rij(i), n = Math.floor(TAU * q / .58); for (let k = 0; k < n; k++) { const a = k / n * TAU, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z < -8.5 || bijTrap(a) * q < .75) continue; const gr = AL.hash(Math.floor(a * q / 2.6), i >> 1, 4), vol = i < 3 ? .9 : z > 16 ? .74 : .6; if (gr > vol || r() > .86) continue; L.push([x, y, z, Math.atan2(-x, -17 - z) + (r() - .5) * .35, r()]); } } },
  pa(g) { for (const s of S2) { AL.lijnarray(g, s * 12.6, 13.4, -12.4, s * .1, 14, dakH(12, -12) - .6); AL.lijnarray(g, s * 19.6, 12, -7, s * .7, 9, dakH(19, -7) - .6); } for (let i = 0; i < 16; i++) for (const y of [.46, 1.4]) { const x = (i - 7.5) * 1.3; if (y > 1 && Math.abs(x) < 6) continue; AL.kastje(g, x, y, -11.8, 1.22, .92, .95); } },
  geo(g) {
    const bet = kl('#8b8781'), betD = kl('#55524e'), rood = kl('#7d1712'), wit = kl('#c9c8c4'), zwart = [.022, .022, .025], plaat = kl('#7c8288'), geel = [.42, .33, .05], N = 80, st = TAU / N;
    const ringvlak = (r0, y0, r1, y1, k, t, van = 0, tot = N) => { for (let i = van; i < tot; i++) g.quad(P(r0, i * st, y0), P(r1, i * st, y1), P(r1, (i + 1) * st, y1), P(r0, (i + 1) * st, y0), k, t); };
    // Vloerplaten over het zand, met de rand van de ring eromheen
    for (let i = 0; i < N; i++) g.quad([0, 0, 0], P(R, i * st, 0), P(R * Math.cos(st / 2), (i + .5) * st, 0), P(R, (i + 1) * st, 0), kl('#6d6a64'), 2); ringvlak(R, .001, RT, .001, kl('#8f7a55'), 0);
    // Rode schutting met witte lijn en opstap, burladeros ervoor en poorten erin
    for (let i = 0; i < N; i++) { const a = i * st, b = a + st, poort = i % 20 === 10; for (const [r, h] of [[R, 1.5], [RT - .12, 1.9]]) g.quad(P(r, a, 0), P(r, a, h), P(r, b, h), P(r, b, 0), r === R && poort ? kl('#5c100c') : r === R ? rood : betD, r === R ? 33 : 22); g.quad(P(R - .012, a, .92), P(R - .012, a, 1.02), P(R - .012, b, 1.02), P(R - .012, b, .92), wit); g.quad(P(R - .24, a, .42), P(R, a, .42), P(R, b, .42), P(R - .24, b, .42), wit, 33); g.quad(P(R - .24, a, .34), P(R - .24, b, .34), P(R - .24, b, .42), P(R - .24, a, .42), wit); g.box(...P(R, a, .8), .14, 1.6, .14, kl('#5c100c'), 33, new T.Matrix4().makeRotationY(a)); g.quad(P(R - .06, a, 1.5), P(R + .06, a, 1.5), P(R + .06, b, 1.5), P(R - .06, b, 1.5), rood, 33); }
    for (const a of [PI / 4, PI / 2 + .3, -PI / 4, -PI / 2 - .3]) { const m = new T.Matrix4().makeRotationY(a), q = P(R - .75, a, .75); g.box(...q, 2.1, 1.5, .09, rood, 33, m); const w = P(R - .81, a, .97); g.box(...w, 2.1, .1, .02, wit, 0, m); }
    // Betonnen tribune: treden, trappen met gele rand, omloop met reling en doorgangen
    for (let i = 0; i < N1 + N2; i++) { const [r, y] = rij(i), y0 = i ? rij(i - 1)[1] : 0; ringvlak(r - .3, i === N1 ? y - .5 : y0, r - .3, y, betD, 22); ringvlak(r - .3, y, r + RD - .3, y, bet, 22); ringvlak(r - .3, y + .004, r - .24, y + .004, [.62, .6, .55], 0); }
    { const [r, y] = rij(N1), a = r - .3 - GANG; ringvlak(a, y - .5, r - .3, y - .5, betD, 22); for (let i = 0; i < N; i += 2) g.rail(P(r - .34, i * st, y), P(r - .34, (i + 1.92) * st, y), .95, C.alu, 2); }
    for (let i = 0; i < N; i += 2) g.rail(P(RT - .1, i * st, 1.9), P(RT - .1, (i + 2) * st, 1.9), .9, C.alu, 2);
    for (let k = 0; k < TRAP; k++) { const a = k / TRAP * TAU, m = new T.Matrix4().makeRotationY(a); for (let i = 0; i < N1 + N2; i++) { const [r, y] = rij(i), h = P(r - .5, a, y - RO * .75), e = P(r - .3, a, y + .012); if (i) g.box(...h, 1.1, RO / 2, .4, bet, 22, m); g.box(...e, 1.1, .02, .06, geel, 0, m); }
      if (k % 2) { const [r, y] = rij(N1), q = P(r - .26, a + .16, y + .75); m.makeRotationY(a + .16); g.box(q[0], q[1], q[2], 2.2, 2.4, .1, zwart, 0, m); const b = P(r - .36, a + .16, y + 2.06); g.box(...b, .62, .22, .05, [.04, .7, .24], 3, m); } }
    // Omloop boven, met kolommen, borstwering, bars en de buitenmuur
    { const [r, y] = rij(N1 + N2 - 1), e = r + RD - .3; ringvlak(e, y, RB, y, betD, 22); ringvlak(RB, 0, RB, YR + .2, kl('#7a6f66'), 22); ringvlak(RK - .3, YR - 1.5, RK - .3, YR - .3, bet, 22); ringvlak(RK - .3, YR - 1.5, RB, YR - 1.5, betD, 22); ringvlak(e, y, e, y + 1, bet, 22);
      for (let k = 0; k < 40; k++) { const a = (k + .5) / 40 * TAU, m = new T.Matrix4().makeRotationY(a), q = P(RK, a, (y + YR - 1.4) / 2); g.box(...q, .55, YR - 1.4 - y, .7, bet, 22, m); if (k % 5 === 2) { const b = P(RB - 1.6, a, y + .56), c = P(RB - .2, a, y + 2.5); g.box(...b, 5.4, 1.12, .7, [.05, .05, .055], 12, m); g.box(...c, 5, .1, .06, [1.4, .9, .4], 3, m); } else if (k % 5 === 0) { const c = P(RB - .1, a, y + 1.7); g.box(...c, 3, 3.2, .1, zwart, 0, m); } } }
    // Koepel: golfplaat op witte spanten, twee helften met een naad, lichte stroken in elke helft
    const ST = 8, rr = i => RB * (1 - i / ST), yy = r => dakH(r, 0), H = 32, hs = TAU / H, naad = .3; // naad staat 17 graden uit het noorden op de luchtfoto
    for (let k = 0; k < H; k++) for (let i = 0; i < ST; i++) { const a = k * hs + naad, b = a + hs, r0 = rr(i), r1 = rr(i + 1), licht = i === 1 && (k % 16 > 4 && k % 16 < 9), A = P(r0, a, yy(r0) + .25), B = P(r0, b, yy(r0) + .25), D = P(r1, b, yy(r1) + .25), E = P(r1, a, yy(r1) + .25); g.quad(A, E, D, B, licht ? [.46, .48, .5] : plaat, licht ? 31 : 12); }
    const spant = (a, r0, r1, dik = .1, hg = 1.1) => { const n = Math.max(2, Math.round((r0 - r1) / 2.6)); let u = null, o = null; for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n, U = P(r, a, yy(r) + .05), O = P(r, a, yy(r) - hg); if (u) { g.tube(u, U, dik, wit, 0, 5); g.tube(o, O, dik, wit, 0, 5); g.tube(i & 1 ? u : o, i & 1 ? O : U, dik * .5, wit, 0, 4); } u = U; o = O; } };
    for (let k = 0; k < H; k++) { const a = k * hs + naad; spant(a, RB - .4, k % 2 ? 24 : 9, .1); for (let i = 1; i < ST - 1; i++) { const r = rr(i); g.tube(P(r, a, yy(r) - .1), P(r, a + hs, yy(r) - .1), .07, wit, 0, 4); } if (k % 2 === 0) g.tube(P(rr(1), a, yy(rr(1)) - .1), P(rr(2), a + hs, yy(rr(2)) - .1), .04, wit, 0, 3); }
    for (const e of [-.02, .02]) for (const s of [0, PI]) spant(naad + s + e, RB - .4, .5, .13, 1.4); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, b = a + TAU / 24; for (const [r, d] of [[9, .1], [9, 1.1]]) g.tube(P(r, a, yy(r) - d), P(r, b, yy(r) - d), .13, wit, 0, 5); }
    // Ringtruss met schijnwerpers op de kolommen, en ventilatiebuizen dwars door de koepel
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, b = a + TAU / 40, r = 37.5, y = YR - .4; for (const [q, h] of [[r, y], [r, y + .8], [r + .7, y + .4]]) g.tube(P(q, a, h), P(q, b, h), .06, C.alu, 0, 4); g.tube(P(r, a, y), P(r, b, y + .8), .035, C.alu, 0, 3); g.tube(P(r + .7, a, y + .4), P(RK, a, y), .05, C.alu, 0, 3); if (k % 2 === 0) { const m = new T.Matrix4().makeRotationY(a), q = P(r - .3, a, y - .2); g.box(...q, .6, .5, .3, C.black, 0, m); const f = P(r - .47, a, y - .2); g.box(...f, .48, .38, .02, [2.2, 2, 1.7], 6, m); } }
    for (const z of [-4, 15]) { let q = null; for (let i = 0; i <= 14; i++) { const x = -34 + i * 68 / 14, w = [x, Math.min(dakH(x, z) - 2, 24.5), z]; if (q) g.tube(q, w, .5, kl('#9aa0a4'), 0, 14); q = w; } for (let x = -30; x <= 30; x += 6) g.box(x, Math.min(dakH(x, z) - 2, 24.5) - .52, z, 1.2, .08, .5, C.black); }
    // Zwart doek dat het deel van de tribune achter het podium afsluit
    { let q = null; for (let i = 0; i <= 110; i++) { const x = -34 + i * 68 / 110, w = [x, -21.6 + .13 * Math.sin(i * 1.5) + Math.abs(x) * .16]; if (q) g.quad([q[0], .02, q[1]], [w[0], .02, w[1]], [w[0], 14.6, w[1]], [q[0], 14.6, q[1]], [.016, .016, .018], 9); q = w; } }
  }
};
if (!AL.ZAALOK.includes('cubierta')) { AL.ZAALOK.push('cubierta'); Object.defineProperty(AL.ZALEN.cubierta, 'uit', { get: () => !AL.ZAALOK.includes('cubierta') }); }
}
