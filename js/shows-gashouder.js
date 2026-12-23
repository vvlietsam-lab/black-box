// Drie Awakenings-producties in de Gashouder, op het oog nagebouwd van foto's (zie gashouder-producties.md). Laadt na rigs.js, zalen.js en maps.js.
window.AL = window.AL || {};
{
const Q = { fx: .8, fy: .976, fz: .8, z0: -24.6, R: 26.9 }, TAU = Math.PI * 2, D2R = Math.PI / 180;
// Echte meters in de zaal omrekenen naar de AFAS-maat waarin een structuur tekent (het omgekeerde van AL.pasZaal)
const W = (x, y, z) => [x / Q.fx, y < 2.2 ? y : y / Q.fy, (z - Q.z0) / Q.fz - 30.5], kop = n => n > 1 ? Math.round(n / .883) : n;
const wand = (x, y, z) => { const v = W(x, y, z), L = Math.sqrt(Math.max(1, (Q.R - .7) ** 2 - z * z)); v[0] = Math.sign(x) * (20.6 - (L - Math.abs(x)) / Q.fx); return v; };
const lijn = (o, a, b, q = {}) => o.ab(W(...a), W(...b), { ...q, heads: kop(q.heads || 0) }), pol = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
// Rondom langs de wand. Het podium (z tot -17) en de entreesluis blijven vrij
const rondom = (o, n, r, y, L, f, q) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, c = pol(a, r, y); if (Math.abs(c[0]) < 7 || c[2] > 19 || c[2] < -21) continue; f(a, c, i); } };
Object.assign(AL.STRUCTS, {
  winchkaders: { n: 'Kaders aan lieren', d: 'Negen stapels LED-vierkanten op hun punt, in rijen van vier, drie en twee', def: { n: 9, size: 2.6, h: 4.3, tilt: 0, spread: 5.8, dens: 4, led: 1 }, b(p, o) {
    const s = p.size, sp = p.spread; let k = 0;
    for (const [m, z, dy] of [[4, -14.6, 0], [3, -11.6, 1.5], [2, -8.6, 2.9]]) for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * sp; if (k++ >= p.n) break;
      for (let e = 0; e < 2; e++) for (const [q, d] of [[1, 0], [.78, .22]]) { const r = s * .707 * q, y = p.h + dy + e * 1.15 + d, c = [[0, -r], [r, 0], [0, r], [-r, 0]], pv = (p.h + dy + .6) / Q.fy; for (let j = 0; j < 4; j++) { const a = c[j], b = c[(j + 1) % 4]; lijn(o, [x + a[0], y, z + a[1]], [x + b[0], y, z + b[1]], { k: (4 - m) * 2 + e, bare: 1, mv: 'lift', piv: pv }); } }
      lijn(o, [x - 1.6, 10.2, z - .6], [x + 1.6, 10.2, z - .6], { k: 4 - m, led: 0, heads: p.dens }); }
    for (const x of [-1, 1]) { lijn(o, [x * 13.5, 10, -13], [x * 13.5, 10, -5], { k: 1, led: 0, heads: p.dens + 2, grp: 'side' }); lijn(o, [x * 14.5, 9.8, 0], [x * 14.5, 9.8, 9], { k: 2, led: 0, heads: p.dens + 2, grp: 'side' }); } } },
  ringschip: { n: 'Grote LED-ring met trussringen', d: 'Een LED-band van 26 meter rond boven de zaal, daarbinnen twee trussringen en een zakkend platform', def: { n: 20, size: 26, h: 9.3, tilt: 0, spread: 13, dens: 1, led: 1 }, b(p, o) {
    const R = Math.min(16, p.size / 2), cirkel = (r, y, n, f) => { for (let i = 0; i < n; i++) f(pol(i / n * TAU, r, y), pol((i + 1) / n * TAU, r, y), i); }, m = 28;
    for (const y of [p.h, p.h + 1.15]) cirkel(R, y, m, (a, b, i) => lijn(o, a, b, { k: i >> 2, bare: 1 })); cirkel(R, p.h, m, (a, b, i) => lijn(o, a, [a[0], a[1] + 1.15, a[2]], { k: i >> 2, bare: 1 }));
    cirkel(6.7, 12, 16, (a, b, i) => lijn(o, a, b, { k: i % 4, led: 0, heads: p.dens })); cirkel(3.3, 11.9, 8, (a, b, i) => lijn(o, a, b, { k: i % 2, led: 0, heads: p.dens }));
    cirkel(2.6, 4.6, 8, (a, b, i) => lijn(o, a, b, { k: 0, mv: 'lift', piv: 6 / Q.fy, led: i % 2, heads: 1 }));
    for (const y of [6.6, 9]) rondom(o, 18, 23.6, y, 4, (a, c, i) => { const t = [Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9], q = { k: i % 5, grp: 'zij' }; o.ab(wand(c[0] - t[0], y, c[2] - t[2]), wand(c[0] + t[0], y, c[2] + t[2]), { ...q, led: 0, heads: 2 }); for (const s of [-.7, .7]) o.ab(wand(c[0] + t[0] * s, y - .7, c[2] + t[2] * s), wand(c[0] + t[0] * s, y + .7, c[2] + t[2] * s), { ...q, heads: 0, bare: 1 }); }); } },
  lierstrips: { n: 'Kantelende strips rondom', d: 'Negenenveertig LED-strips aan 98 lieren, straalsgewijs boven de vloer, met LED-lijnen langs de dakspanten', def: { n: 49, size: 2.86, h: 7.4, tilt: 16, spread: 15, dens: 3, led: 1 }, b(p, o) {
    const L = p.size, t = p.tilt * D2R; let k = 0;
    for (const [m, r0, dy] of [[12, 4.2, -.5], [16, 8, .1], [21, 11.8, .7]]) for (let i = 0; i < m; i++) { if (k++ >= p.n * 4.9 && p.n < 10) break; const a = (i + .5) / m * TAU, r1 = r0 + L * Math.cos(t), y = p.h + dy + .35 * Math.sin(i * 2.4), h = L * Math.sin(t) / 2; lijn(o, pol(a, r0, y - h), pol(a, r1, y + h), { k: i, bare: 1, mv: 'tilt' }); }
    for (let i = 0; i < 40; i++) { const a = (i - .5) / 40 * TAU; for (const [u, v] of [[2.6, 8.8], [9.8, 15.4]]) lijn(o, pol(a, u, 12.1), pol(a, v, 12.1), { k: i % 8, bare: 1 }); }
    for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU, c = pol(a, 13.4, 11.4), d = [Math.cos(a) * 1.4, -Math.sin(a) * 1.4]; lijn(o, [c[0] - d[0], c[1], c[2] - d[1]], [c[0] + d[0], c[1], c[2] + d[1]], { k: i % 5, led: 0, heads: p.dens }); }
    rondom(o, 26, 24.4, 5.7, 2, (a, c, i) => { const d = [Math.cos(a) * .9, -Math.sin(a) * .9]; o.ab(wand(c[0] - d[0], 5.7, c[2] - d[1]), wand(c[0] + d[0], 5.7, c[2] + d[1]), { k: i % 6, grp: 'zij', led: 0, heads: kop(p.dens) }); o.ab(wand(c[0], 7.6, c[2]), wand(c[0], 8.6, c[2]), { k: i % 4, grp: 'zij', bare: 1, heads: 0 }); }); } }
});
let id = 1; const ob = (t, x, y, z, q = {}) => ({ ...AL.newObj(t, x, z, id++), y, ...q }), P = (name, note, o) => { const d = AL.defaults(); return { ...d, zaal: 'gashouder', side: 'geen', screen: 'geen', st2: '', pyro: 0, fire: 0, boiler: 'klein', ...o, name, note, p: { ...AL.STRUCTS[o.struct].def, ...(o.p || {}) } }; };
AL.PRESETS.push(
  P('Lierkaders', 'Naar Awakenings ADE 2022 in de Gashouder: negen stapels LED-vierkanten die op lieren zakken en stijgen', { stage: 'breed', struct: 'winchkaders', pal: 'magenta', pal2: 'ijs', lasers: 0, co2: 4, floor: 8, dark: .72,
    obj: [ob('scherm', 0, 3.9, -21.2, { L: 3.7, h: 3.6 }), ob('scherm', -8.4, 6, -20.4, { L: 1.7, h: 3 }), ob('scherm', 8.4, 6, -20.4, { L: 1.7, h: 3 }), ob('scherm', -15.8, 5.2, -14.6, { L: 2.4, h: 3.2, ry: 38 }), ob('scherm', 15.8, 5.2, -14.6, { L: 2.4, h: 3.2, ry: -38 })] }),
  P('Ringschip', 'Naar Awakenings New Years 2023 in de Gashouder: een LED-ring boven de hele vloer met trussringen eronder', { stage: 'kop', struct: 'ringschip', pal: 'oranje', pal2: 'cyaan', lasers: 6, lp: 'podium', co2: 0, fire: 3, pyro: 6, floor: 6, dark: .84,
    obj: [ob('scherm', 0, 5.4, -21.4, { L: 4.4, h: 2.6 }), ob('scherm', -11.4, 5.4, -18.6, { L: 3.6, h: 1.4, ry: 28 }), ob('scherm', 11.4, 5.4, -18.6, { L: 3.6, h: 1.4, ry: -28 })] }),
  P('Lierstrips', 'Naar Awakenings ADE 2024 in de Gashouder: 49 LED-strips aan 98 lieren, straalsgewijs boven het publiek', { stage: 'smal', struct: 'lierstrips', pal: 'gif', pal2: 'ijs', lasers: 10, lp: 'zijkanten', co2: 0, floor: 6, dark: .8,
    obj: [ob('scherm', -9, 6.2, -19.8, { L: 3, h: 1, ry: 20 }), ob('scherm', 9, 6.2, -19.8, { L: 3, h: 1, ry: -20 }), ob('rond', 0, 6.4, 0, { L: 2.6 })] })
);
// Het ronde spiegelplafond hangt plat boven de vloer; een rond scherm staat rechtop, dus dat onderdeel laten we weg
AL.PRESETS[AL.PRESETS.length - 1].obj.pop();
const i = AL.MAPS.findIndex(m => m.g === 'eigen'), M = [
  { p: 'Lierkaders', n: 'Awakenings ADE 2022', d: 'okt 2022', x: 'Negen stapels LED-vierkanten op lieren, in rijen van vier, drie en twee. Nagebouwd van foto\'s.' },
  { p: 'Ringschip', n: 'Awakenings New Years 2023', d: '28 t/m 31 dec 2023', x: 'Een LED-ring van zo\'n 26 meter boven de vloer, met trussringen en een zakkend platform in het midden.' },
  { p: 'Lierstrips', n: 'Awakenings ADE 2024', d: 'okt 2024', x: '49 LED-strips aan 98 lieren die als een zon boven het publiek kantelen.' }
].map(m => ({ ...m, g: 'elders', z: 'gashouder', v: 'Gashouder' }));
AL.MAPS.splice(i < 0 ? AL.MAPS.length : i, 0, ...M);
}
