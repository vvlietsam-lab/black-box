// Awakenings Festival, Area D in het bos op de Beekse Bergen: de open koepel van 2023 en de schuur van 2024. Laadt na zaal-awka.js en voor buiten-*.
// Koepel teruggerekend uit een foto recht van voren: camera op 22 m van het midden, brandpunt 570 beeldpunten, 20 ribben en 20 spaken. Schaal: een spiegelbol van 1 m.
{
const T = THREE, C = AL.COL, S2 = [-1, 1], PI = Math.PI, TAU = PI * 2, kl = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, { veelhoek } = AL.PAPAYA;
const N = 20, RO = 22.2, HO = 15.3, ZP = -18.4, pol = (a, r, y) => [Math.sin(a) * r, y, -Math.cos(a) * r], boog = h => RO * Math.sqrt(Math.max(0, 1 - (h / HO) ** 2)), RINGH = [4.6, 7.4, 10, 12.3, 14], TRS = [8, 10.7], WAND = 4.5;
const PAX = { gasdome: [[-6.9, 8.3, ZP + .5], [6.9, 8.3, ZP + .5]], schuur: [[-10.6, 7.4, ZP + 1.4], [10.6, 7.4, ZP + 1.4]] };
// Schermen naast de booth: x, midden y, breedte, hoogte
const LEDS = [[2.15, 3.45, 1.24, 2], [4.6, 4.75, .62, 3.7], [5.85, 6.6, .5, 1.1], [8, 6.95, .55, 1.1], [8, 4.75, .55, 1.3], [7, 2.75, 1.5, .85], [12, 2.75, 1.5, .85]];
AL.AWKD = { N, RO, HO, ZP, pol, boog, RINGH, TRS, WAND, PAX, LEDS }; AL.AKOE.awkd = { m: 'buiten', vol: .5, leeg: .7 };
AL.ZALEN.awkd = {
  n: 'Awakenings, Area D', stad: 'Hilvarenbeek', cap: 5000, buiten: 1, cr: 1.45, stil: 1, uit: 0, dag: '2023-07-08',
  st: 'De koepel van 2023 is teruggerekend uit een foto: 44 meter breed, 15 meter hoog, 20 ribben en 20 spaken. De kijkrichting volgt uit de stand van de zon. Het bos, de capaciteit en de aantallen lampen zijn geschat.',
  d: 'Het dak van de Gashouder nagebouwd in het bos, helemaal open naar de lucht. Stalen spanten lopen naar een korf met een spiegelbol boven het publiek.',
  x: 21.6, z0: -23, z1: 21.6, trim: 10.5, nok: 60, kabel: 11, fx: .8, fy: .8, fz: .8, z00: -21, fl: [8, 8, 10, -14], groot: 26, ver: 1700, schaduwR: 46, boomR: 28, noord: 319.5, grond: [.24, .2, .13], horizon: { bomen: 1, molens: 0, gebouwen: 0, richting: 0 }, kleding: 1, nevel: .0018, gebied: [0, 0, 44, 44], drone: 52, blad: [.95, 1, .72, 1.2], regie: [0, 13.6], start: [0, 6], boil: 'geen', camVast: 'regiepost foh balkon', gloed: [[0, 5, ZP, 1, .4, .15, 1]],
  kan: { foh: 1, laser: 1, co2: 1, vuur: 0, scherm: 1, pa: 'array', rig: 'productie', boothw: 4 }, vast: { type: 'kop', x: 0, z: ZP, w: 12.4, d: 5, h: 1.4, boiler: 'geen' },
  in: (x, z, m = .5) => Math.hypot(x, z) < 21.4 - m && z > -14.2 + m, vrij: (x, z) => z < -13.4 || (Math.abs(x) < 3.6 && Math.abs(z - 13.6) < 2.8),
  loop(p, lopen) { if (!lopen) { p.x = Math.max(-120, Math.min(120, p.x)); p.z = Math.max(-120, Math.min(120, p.z)); p.y = Math.max(.6, Math.min(90, p.y)); return; } const r = Math.hypot(p.x, p.z); if (r > 21) { p.x *= 21 / r; p.z *= 21 / r; } p.z = Math.max(-13, p.z); },
  camN: { balkon: 'Onder de spiegelbol', zij: 'Langs het doek', dak: 'Drone', regiepost: 'Tussen de bomen' },
  cams: { foh: [[0, 2.35, 21], [0, 9.1, 1.8], 58], pit: [[2.2, 1.85, -11], [-.6, 4.6, ZP], 90], midden: [[-2.6, 1.9, 4], [0, 4.6, ZP], 74], balkon: [[1.5, 1.9, -1.5], [-.4, 8.5, -7], 88], dj: [[1.4, 3.3, ZP - .9], [-1.6, 4.6, 6], 84], booth: [[1.9, 3.2, ZP - .4], [-.3, 2.4, ZP + 2.2], 64], regiepost: [[7, 8, 33], [0, 6, -4], 54], zij: [[18.6, 2.6, 3], [-3, 6.2, -9], 76], dak: [[-27, 32, 34], [0, 5, -3], 56] },
  lampen: [[-24.5, 3, 13, 1, .66, .34, 6, 11], [24.5, 3, 13, 1, .66, .34, 6, 11], ...[0, 1, 2, 3, 4, 5].map(i => { const a = 1 + i * .86, r = 27; return [Math.sin(a) * r, 5, -Math.cos(a) * r, 1, .72, .45, 8, 10]; })],
  mens(L, r) { const zet = (x, z, f, y = 0) => L.push([x, y, z, f, r()]); for (let i = 0; i < 110; i++) { const a = r() * 6.283, d = 24 + r() * 9; if (Math.cos(a) > .35) continue; zet(Math.sin(a) * d, -Math.cos(a) * d, r() * 6.3); } for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; zet(s * (2.8 + r() * 2.6), ZP - 1.6 + r() * 2.2, (r() - .5) * .8, 1.4); } },
  pa(g, rig) { const nu = rig && rig.decor === 'schuur' ? 'schuur' : 'gasdome'; for (const [x, h, z] of PAX[nu]) AL.lijnarray(g, x, h - .5, z + .3, -Math.sign(x) * .06, 10, h + .3); for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 1.4; AL.kastje(g, x, .5, ZP + 3.5, 1.3, .96, .95); } if (nu === 'schuur') for (const s of S2) for (let i = 0; i < 2; i++) AL.kastje(g, s * 3.6, 1.9 + i * .96, ZP + 1.2, 1.2, .94, .9); },
  geo(g) { const zw = [.02, .02, .022], staal = kl('#8d9095');
    // Bosgrond, paden, bars buiten de koepel
    { const rond = R => [...Array(36)].map((_, i) => [Math.sin(i / 36 * TAU) * R, Math.cos(i / 36 * TAU) * R]), s = new T.Shape([[-1600, -1600], [1600, -1600], [1600, 1600], [-1600, 1600]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path(rond(36).map(p => new T.Vector2(p[0], -p[1])))); const q = new T.ShapeGeometry(s); q.rotateX(-PI / 2); g.add(q, kl('#4c5a34'), 17); veelhoek(g, rond(36), 0, kl('#5b4632'), 42); }
    for (const s of S2) { const a = s * 2.07, m = new T.Matrix4().makeRotationY(-a + (s > 0 ? PI : PI)), P = (t, y, d) => { const e = new T.Vector3(t, y, d).applyMatrix4(m), c = pol(a, 27.4, 0); return [c[0] + e.x, y, c[2] + e.z]; }; g.box(...P(0, 3, 0), 10, .14, 3.4, kl('#c9c2b2'), 0, m); g.box(...P(0, .55, -1.2), 9.4, 1.1, .6, kl('#4a3a2b'), 33.5, m); g.box(...P(0, 1.13, -1.2), 9.7, .06, .8, kl('#9a7a50'), 33, m); g.box(...P(0, 1.4, 1.2), 9.4, 2.4, .3, zw, 0, m); g.box(...P(0, 2.4, 1), 9, .08, .05, [2, 1.4, .8], 6, m); for (let i = 0; i < 4; i++) for (const e of S2) g.box(...P(-4.8 + i * 3.2, 1.5, e * 1.6), .1, 3, .1, kl('#6b5137'), 33, m); }
    g.rail([-11, 0, ZP + 4.4], [11, 0, ZP + 4.4], 1.1, C.alu, 1.1);
    // Bos rondom: eiken, dennen en wat berk, met struiken eronder
    if (AL.Buiten) { const B = AL.Buiten.boom, r = AL.rng(83), L = []; for (let i = 0; i < 16000 && L.length < 350; i++) { const a = r() * TAU, d = 26 + Math.pow(r(), .8) * 58, x = Math.sin(a) * d, z = -Math.cos(a) * d; if ((Math.abs(Math.abs(a - PI) - (PI - 2.07)) < .3 && d < 32.5) || (Math.abs(a - PI) < .22 && d < 38) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < (d < 44 ? 4.1 : 5.4))) continue; L.push([x, z]); const den = r() < .4, h = 14 + r() * 6; B(x, z, den ? 3 + r() : 3.4 + r() * 1.2, h, den ? 'pijn' : r() < .1 ? 'berk' : 'loof'); }
      for (let i = 0; i < 150; i++) { const a = r() * TAU, d = 25.5 + r() * 24; if ((Math.abs(Math.abs(a - PI) - (PI - 2.07)) < .32 && d < 33) || Math.abs(a - PI) < .2) continue; B(Math.sin(a) * d, -Math.cos(a) * d, 1.2 + r() * 1.3, 1.8 + r() * 2.8, r() < .75 ? 'struik' : 'els'); } }
  }
};
if (!AL.ZAALOK.includes('awkd')) { AL.ZAALOK.push('awkd'); Object.defineProperty(AL.ZALEN.awkd, 'uit', { get: () => !AL.ZAALOK.includes('awkd') }); }
}
