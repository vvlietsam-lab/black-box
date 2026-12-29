// Cocoricò, Riccione: de zaal onder de glazen piramide. Laadt na zalen.js.
// Grondvlak van de piramide (16,4 x 16,4 m) en het driehoeksraster komen van de luchtfoto van Emilia-Romagna. Hoogtes en de zaal eromheen zijn van foto's geschat.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const H = 8.2, YB = 5.1, YT = 12.9, X = 12.4, Z0 = -13.2, Z1 = 12.6, N = 6; // halve zijde, onderrand, top, muren, rijen in het raster
const dakH = (x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)); return m < H ? YB + (YT - YB) * (1 - m / H) : YB; };
// Knooppunten per vlak: vlak v, rij r van onder naar boven, plek i in de rij
const HK = [[-1, -1], [1, -1], [1, 1], [-1, 1]], knoop = (v, r, i, n = N, uit = 0) => { const f = r / n, a = HK[v], b = HK[(v + 1) % 4], t = n - r ? i / (n - r) : 0, k = (H - uit) * (1 - f); return [(a[0] + (b[0] - a[0]) * t) * k, YB + (YT - YB) * f - uit * .5, (a[1] + (b[1] - a[1]) * t) * k]; };
const RAS = []; for (let v = 0; v < 4; v++) for (let r = 0; r < N; r++) for (let i = 0; i < N - r; i++) { RAS.push([v, r, [r, i], [r, i + 1], 'h']); RAS.push([v, r, [r, i], [r + 1, i], i ? 's' : 'k']); if (i < N - r - 1) RAS.push([v, r, [r, i + 1], [r + 1, i], 's']); }
AL.COCO = { H, YB, YT, N, RAS, knoop, dakH }; AL.AKOE.cocorico = { m: 'staal', vol: 1, leeg: 2.4 };
AL.ZALEN.cocorico = {
  n: 'Cocoricò', stad: 'Riccione', cap: 2000,
  st: 'De piramide is op de luchtfoto 16,4 bij 16,4 meter. 650 meter LED en zes lasers zijn door de club opgegeven. Hoogte, zaal eromheen en capaciteit van deze zaal zijn geschat.',
  d: 'Dansen onder een glazen piramide. Elke lijn van het raster is een LED-lijn, dus de hele piramide boven je hoofd doet mee met de show.',
  x: X, z0: Z0, z1: Z1, trim: 4.8, nok: YT, dak: dakH, fx: .52, fy: .5, fz: .46, z00: -11, fl: [4.6, 4.8, 4.9, -9.6], cr: 1.35, zlk: [.9, .93, 1], kop: .85,
  groot: 14, ver: 90, bundel: 36, demp: .03, doek: 28, nevel: .0095, kaats: 2, ledMax: 640, drone: 9.5, regie: [7, 9.4], start: [0, 0], boil: 'geen',
  kan: { foh: 1, laser: 1, co2: 1, vuur: 0, scherm: 1, pa: 'array', rig: 'productie', boothw: 4 }, vast: { type: 'kop', x: 0, z: -10.2, w: 9, d: 3.6, h: 1.15, boiler: 'geen', marge: 0 },
  camN: { balkon: 'Verhoging links', zij: 'Verhoging rechts', dak: 'In de piramide' },
  cams: { foh: [[.7, 3.7, 6.9], [-.2, 5.4, -7], 92], pit: [[1.6, 1.84, -3.6], [-.4, 4.4, -10], 96], midden: [[-1.4, 1.85, 4.4], [.3, 5.4, -5], 98], balkon: [[-10.4, 2.9, 5], [3.4, 4.4, -6], 86], dj: [[1.2, 3.2, -11], [-.6, 4, 6], 92], booth: [[2, 2.9, -10.8], [0, 2.1, -8.8], 66], zij: [[10.4, 2.9, -.6], [-5, 5, -4], 92], dak: [[4.6, 7.4, 5.4], [-2, 2, -6], 88] },
  in: (x, z, m = .5) => Math.abs(x) < X - m && z > Z0 + m && z < Z1 - m,
  vrij: (x, z) => Math.abs(x) > 9 || z < -7.7 || z > 11.4 || (Math.abs(Math.abs(x) - H) < .55 && Math.abs(Math.abs(z) - H) < .55),
  loop(p, loopt) { const m = loopt ? .7 : .4; p.x = Math.max(-X + m, Math.min(X - m, p.x)); p.z = Math.max(Z0 + m, Math.min(Z1 - m, p.z)); const v = Math.abs(p.x) > 9.2 ? .7 : 0; if (loopt) p.y = Math.max(p.y, v + 1.65); else p.y = Math.max(v + .5, Math.min(dakH(p.x, p.z) - .35, p.y)); },
  mens(L, r) { for (const s of S2) for (let z = -8.6; z < 11; z += .56) for (let x = 9.6; x < X - .5; x += .56) if (r() < .82) { const q = s * (x + (r() - .5) * .2); L.push([q, .7, z + (r() - .5) * .2, Math.atan2(-q, -10 - z) + (r() - .5) * .6, r()]); } },
  pa(g) { for (const a of S2) for (const b of S2) AL.lijnarray(g, a * 6.9, 4.55, b * 6.9, b < 0 ? a * -.45 + 0 : PI + a * .45, 5, 5.1); for (let i = 0; i < 8; i++) AL.kastje(g, (i - 3.5) * 1.3, .5, -7.95, 1.22, .92, .9); },
  geo(g) { const muur = [.022, .024, .034], wit = kl('#b9bcc4'), staal = [.09, .09, .1], vloer = kl('#33343a'), glas = [.012, .016, .026];
    g.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], vloer, 2); for (const s of S2) g.quad([s * X, 0, Z0], [s * X, 0, Z1], [s * X, YB + .1, Z1], [s * X, YB + .1, Z0], muur, 14); for (const z of [Z0, Z1]) g.quad([-X, 0, z], [X, 0, z], [X, YB + .1, z], [-X, YB + .1, z], muur, 14);
    // Vlak plafond rondom de piramide, randbalk en vier kolommen
    for (const [x0, x1, z0, z1] of [[-X, X, Z0, -H], [-X, X, H, Z1], [-X, -H, -H, H], [H, X, -H, H]]) g.quad([x0, YB + .1, z0], [x1, YB + .1, z0], [x1, YB + .1, z1], [x0, YB + .1, z1], [.03, .032, .042], 22);
    for (let v = 0; v < 4; v++) { const a = HK[v], b = HK[(v + 1) % 4], q = [a[0] * H, a[1] * H], w = [b[0] * H, b[1] * H]; g.box((q[0] + w[0]) / 2, YB - .16, (q[1] + w[1]) / 2, Math.abs(q[0] - w[0]) + .36, .42, Math.abs(q[1] - w[1]) + .36, wit); g.box(a[0] * H, (YB - .3) / 2, a[1] * H, .38, YB - .3, .38, staal); }
    // Glas en raster: hoofdlijnen als koker, in elke driehoek een kleiner vakwerk zoals op de foto's
    for (let v = 0; v < 4; v++) g.quad(knoop(v, 0, 0, 1), knoop(v, 0, 1, 1), knoop(v, 1, 0, 1), knoop(v, 1, 0, 1), glas, 5);
    for (const [v, r, a, b, s] of RAS) { if (s === 'k' && false) continue; const p = knoop(v, a[0], a[1], N, .08), q = knoop(v, b[0], b[1], N, .08); g.tube(p, q, s === 'k' ? .11 : .062, wit, 0, 5); }
    for (let v = 0; v < 4; v++) for (let r = 0; r < N; r++) for (let i = 0; i < N - r; i++) { const m = (p, q) => p.map((c, k) => (c + q[k]) / 2), dr = (A, B, D) => { const P = m(A, B), Q = m(B, D), R = m(D, A); for (const [p, q] of [[P, Q], [Q, R], [R, P]]) g.tube(p, q, .03, wit, 0, 4); }; dr(knoop(v, r, i, N, .06), knoop(v, r, i + 1, N, .06), knoop(v, r + 1, i, N, .06)); if (i < N - r - 1) dr(knoop(v, r, i + 1, N, .06), knoop(v, r + 1, i, N, .06), knoop(v, r + 1, i + 1, N, .06)); }
    // Verhogingen links en rechts, bar achterin
    for (const s of S2) { g.box(s * (9.2 + X) / 2, .35, 0, X - 9.2, .7, Z1 - Z0, [.03, .031, .036]); g.box(s * 9.2, .64, 0, .03, .04, 21, [.1, .35, 1.6], 3); g.rail([s * 9.35, .7, -8.8], [s * 9.35, .7, -1.2], 1, staal, 1.8); g.rail([s * 9.35, .7, .6], [s * 9.35, .7, 11.4], 1, staal, 1.8); g.box(s * 8.95, .18, -.3, .5, .36, 1.7, [.03, .031, .036]); }
    g.box(-1.5, .56, 11.9, 9, 1.12, .6, [.04, .04, .05]); g.box(-1.5, 1.14, 11.85, 9.2, .05, .8, [.12, .12, .13], 5); g.box(-1.5, 1, 11.58, 9, .04, .02, [.1, .35, 1.6], 3); for (const y of [1.6, 2.05, 2.5]) { g.box(-1.5, y, Z1 - .2, 8.6, .03, .3, staal); for (let i = 0; i < 34; i++) g.box(-5.6 + i * .25, y + .15, Z1 - .2, .07, .28, .07, [[.2, .08, .02], [.03, .12, .05], [.18, .18, .2]][i % 3], 5); } g.box(-1.5, 2.86, Z1 - .15, 8.8, .05, .05, [.4, .8, 2], 3);
    // Sterrendoek achter de dj: honderden kleine lichtpuntjes
    { let q = null; for (let i = 0; i <= 90; i++) { const x = -11.6 + i * 23.2 / 90, z = Z0 + .5 + .1 * Math.sin(i * 1.45); if (q) g.quad([q[0], .02, q[1]], [x, .02, z], [x, YB, z], [q[0], YB, q[1]], [.012, .013, .02], 9); q = [x, z]; } const r = AL.rng(8); for (let i = 0; i < 330; i++) { const x = -11 + r() * 22, y = 1.4 + r() * 3.3; if (Math.abs(x) < 3.4 && y < 4) continue; g.box(x, y, Z0 + .68, .035, .035, .02, [1.1, 1.3, 1.8], 3); } }
    for (const [x, z, a] of [[-X + .06, -7, 1], [X - .06, 4, 1], [6.8, Z1 - .06, 0]]) g.box(x, 2.9, z, a ? .05 : .5, .2, a ? .5 : .05, [.04, .7, .24], 3);
  }
};
if (!AL.ZAALOK.includes('cocorico')) { AL.ZAALOK.push('cocorico'); Object.defineProperty(AL.ZALEN.cocorico, 'uit', { get: () => !AL.ZAALOK.includes('cocorico') }); }
}
