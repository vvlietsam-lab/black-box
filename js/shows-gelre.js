// Shows in GelreDome, op het oog nagebouwd van foto's (zie ref/gelre.md). Geen logo's, figuren of decorstukken: alleen truss, licht, LED en vormen.
{
const Z = AL.ZALEN.gelre, W = (x, y, z) => [x / Z.fx, y < 2.2 ? y : y / Z.fy, (z - Z.z00) / Z.fz - 30.5], kop = n => n > 1 ? Math.max(2, Math.round(n / 1.3)) : n, S2 = [-1, 1], TAU = Math.PI * 2;
const lijn = (o, a, b, q = {}) => o.ab(W(...a), W(...b), { ...q, piv: q.piv === undefined ? undefined : q.piv / Z.fy, heads: kop(q.heads || 0) }), led = (o, a, b, q) => lijn(o, a, b, { bare: 1, stand: 1, heads: 0, led: 1, big: 1.9, ...q });
// Ring: middelpunt, straal, normaal als draaiing om x (kantel) en om y (draai)
const punt = (c, r, a, kx, dy) => { let x = Math.cos(a) * r, y = Math.sin(a) * r * Math.sin(kx), z = Math.sin(a) * r * Math.cos(kx); return [c[0] + x * Math.cos(dy) + z * Math.sin(dy), c[1] + y, c[2] - x * Math.sin(dy) + z * Math.cos(dy)]; };
const ring = (o, c, r, n, kx, dy, f) => { for (let i = 0; i < n; i++) f(punt(c, r, i / n * TAU, kx, dy), punt(c, r, (i + 1) / n * TAU, kx, dy), i); };
AL.STAGES.stadion = { n: 'Stadion, 42 x 12 m', t: 'kop', x: 0, z: -23.2, w: 36.6, d: 12, h: 3 };
AL.STRUCTS.nwringen = { n: 'Drie trussringen en een bol', d: 'Drie grote ringen boven de vloer met een bol van hoepels erin, en zes halve manen achter de dj', def: { n: 3, size: 17, h: 16.4, tilt: 0, spread: 0, dens: 2, led: 1 }, b(p, o) {
  const zc = -6, H = p.h, m = p.dens;
  // Drie ringen, naar binnen toe lager. Lampen boven en onder op de truss
  [[p.size, H, 24, 0], [p.size * .7, H - 1.4, 20, 1], [p.size * .47, H - 5.4, 16, 2]].slice(0, Math.max(1, p.n | 0)).forEach(([r, y, n, k]) => ring(o, [0, y, zc], r, n, 0, 0, (a, b, i) => lijn(o, a, b, { k: k * 2 + (i & 1), led: 0, heads: m, mv: 'ring', piv: y })));
  // Bol: drie staande hoepels om een lichtbuis, met een liggende hoepel op de helft
  const cy = H - 3.6; for (let h = 0; h < 3; h++) ring(o, [0, cy, zc], 3.5, 14, Math.PI / 2, h * Math.PI / 3, (a, b, i) => lijn(o, a, b, { k: 5 + h, led: 1, heads: i % 3 ? 0 : 1, mv: 'lift', piv: cy })); ring(o, [0, cy, zc], 3.5, 14, 0, 0, (a, b, i) => lijn(o, a, b, { k: 5, led: 0, heads: i % 2, mv: 'lift', piv: cy })); for (const e of [-.18, .18]) led(o, [e, cy - 3.3, zc], [e, cy + 3.3, zc], { k: 0, big: 3, mv: 'lift', piv: cy });
  // Podium: zes halve manen die naar het midden open staan, elk met een stippelring, en een stippelring om het ronde scherm
  for (const q of S2) [[9.6, 9.7, -55.4, .1], [14.6, 9.7, -53.8, .8], [20.6, 9.5, -51.4, .95]].forEach(([x, y, z, dr], j) => { const c = [q * x, y, z], r = 5.2; for (let i = 0; i < 12; i++) { const f = t => { const a = -Math.PI / 2 + t * Math.PI; return [c[0] - q * Math.cos(a) * r * Math.cos(dr), c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r * Math.sin(dr) * .8]; }; led(o, f(i / 12), f((i + 1) / 12), { k: j, big: 3.2 }); } for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i + .5) / 7 * Math.PI, d = .05, f = a => [c[0] + q * Math.cos(a) * r * Math.cos(dr), c[1] + Math.sin(a) * r, c[2] - Math.cos(a) * r * Math.sin(dr) * .8]; led(o, f(a - d), f(a + d), { k: j + 3, big: 1 }); } });
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, f = a => [Math.cos(a) * 4.5, 10 + Math.sin(a) * 4.5, -56]; led(o, f(a - .055), f(a + .055), { k: i % 4, big: 1.3 }); }
  // Lampen op de rand achter de dj, tussen de manen
  for (const x of [-22, -12, -5.8, 5.8, 12, 22]) lijn(o, [x - 1.2, 3.7, -56.4], [x + 1.2, 3.7, -56.4], { k: Math.abs(x) >> 2, led: 0, heads: 3, stand: 1 });
  // Lichtstaven op het hek voor het podium
  for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 1.55; led(o, [x, .3, -39.4], [x, 1.25, -39.4], { k: i % 5, big: 1 }); }
  // Kleine trussringen langs de zijtribunes met een schijf erin
  for (const q of S2) for (const [z, y] of [[-32, 11.5], [-6, 12.4], [20, 12.4]]) ring(o, [q * 37.5, y, z], 2.1, 12, Math.PI / 2, Math.PI / 2, (a, b, i) => lijn(o, a, b, { k: i % 3, led: 1, heads: 0, stand: 1, grp: 'side' }));
} };
AL.STRUCTS.qlwiel = { n: 'Vijfhoek met lichtwiel', d: 'Een vijfhoek van truss rond een wiel van LED, twee lampenwielen en een rij ringen boven het publiek', def: { n: 5, size: 11, h: 17.6, tilt: 32, spread: 20, dens: 8, led: 1 }, b(p, o) {
  const z = -44.6, h = p.h, V = [[0, h], [9.6, h * .655], [7, 1.6], [-7, 1.6], [-9.6, h * .655]]; for (let i = 0; i < 5; i++) { const a = V[i], b = V[(i + 1) % 5]; if (i === 2) continue; for (let j = 0; j < 2; j++) { const f = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]; lijn(o, f(j / 2), f((j + .98) / 2), { k: i, led: 1, heads: p.dens / 2, stand: a[1] < 2.5 || b[1] < 2.5 }); } }
  // Wiel: twee hoepels, zestien spaken en acht korte vlakken naar buiten
  const c = [0, 9, -50.5], R = p.size / 2, W2 = (a, r) => [Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]]; for (const [r, n] of [[R, 24], [R * .66, 20], [R * .3, 12]]) for (let i = 0; i < n; i++) led(o, W2(i / n * TAU, r), W2((i + 1) / n * TAU, r), { k: r > 4 ? 0 : r > 2 ? 1 : 2, big: 2.6 }); for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * TAU; led(o, W2(a, R * .36), W2(a, R * .6), { k: i % 5, big: 2 }); led(o, W2(a, R * .72), W2(a, R * .95), { k: (i + 2) % 5, big: 2 }); }
  // Lijst om de twee schuine schermen
  for (const q of S2) { const K = [[9.6, 12.6], [21, 14.6], [21, 9], [16.4, 5.2], [9.6, 5.2]].map(v => [q * v[0], v[1], -53.4]); for (let i = 0; i < 4; i++) led(o, K[i], K[i + 1], { k: i, big: 2 }); }
  // Lampenwielen links en rechts: krans van lampen om een rond scherm, aan een arm vanaf de vijfhoek
  for (const q of S2) { const cx = q * p.spread, cy = 14.4, cz = -43.4; for (let i = 0; i < 16; i++) { const f = a => [cx + Math.cos(a) * 3.9, cy + Math.sin(a) * 3.9, cz]; lijn(o, f(i / 16 * TAU), f((i + 1) / 16 * TAU), { k: i % 4, led: i % 2, heads: 2, stand: 1 }); } lijn(o, [q * 11.6, 8.6, -45.6], [cx - q * 3.4, cy - 2, cz], { k: 3, led: 0, heads: 3 }); }
  // Vijf paar ringen achter elkaar boven het midden van de vloer
  const n = Math.max(1, p.n | 0), t = p.tilt * Math.PI / 180; for (let k = 0; k < n; k++) { const zz = -22 + k * 40 / Math.max(1, n - 1 || 1); for (const s of S2) ring(o, [0, 16.2 + s * .3, zz + s * 1.2], 2.9, 14, s * t, 0, (a, b, i) => lijn(o, a, b, { k: k, led: 1, heads: i % 7 ? 0 : 1, mv: 'lift', piv: 16.2 })); }
  // Twee lange trussen schuin over de vloer, met lampen en vonken
  for (const q of S2) for (let j = 0; j < 5; j++) { const f = t => [q * (11 + 15 * t), 18.4, -34 + 70 * t]; lijn(o, f(j / 5), f((j + .98) / 5), { k: j, led: 0, heads: 5 }); }
  for (const q of S2) for (let j = 0; j < 3; j++) lijn(o, [q * (12 + j * 9), 3.4, -56], [q * (17 + j * 9), 3.4, -56], { k: j, led: 0, heads: 4, stand: 1 });
} };
let id = 1; const ob = (t, x, y, z, q = {}) => ({ ...AL.newObj(t, x, z, id++), y, ...q });
// Warme lichtpunten langs de voorrand van de zijtribunes en langs de dakrand
const slinger = () => { const u = []; for (const q of S2) for (let i = 0; i < 9; i++) { u.push(ob('blinder', q * 39.2, 3, -34 + i * 9.5, { ry: 90, kaal: 1 })); u.push(ob('blinder', q * 39.2, 16.6, -34 + i * 9.5, { ry: 90 })); } return u; };
AL.PRESETS.push({ ...AL.defaults(), name: 'Rave of the Year 2026', note: 'Naar Nacht Wacht Rave of the Year 2026 in GelreDome: drie trussringen met een bol erin, zes halve manen achter de dj', zaal: 'gelre', stage: 'stadion', struct: 'nwringen', p: { ...AL.STRUCTS.nwringen.def }, screen: 'geen', side: 'geen', st2: '', boiler: 'tribune', floor: 14, fp: 'rij', lasers: 14, lp: 'podium', co2: 8, fire: 6, pyro: 8, pal: 'cyaan', pal2: 'magenta', dark: .7, off: ['hek'],
  obj: [ob('rond', 0, 10, -56.2, { L: 7 }), ...S2.flatMap(q => [[-32, 11.5], [-6, 12.4], [20, 12.4]].map(([z, y]) => ob('rond', q * 37.6, y, z, { L: 3, ry: -q * 90 }))), ...slinger(), ...S2.map(q => ob('hek', q * 10.4, 0, -39.2, { L: 20 }))] });
AL.PRESETS.push({ ...AL.defaults(), name: 'Qlimax 2023', note: 'Naar Qlimax 2023 in GelreDome: vijfhoek van truss rond een lichtwiel, twee lampenwielen en ringen boven het publiek. Zonder de beelden en decorstukken', zaal: 'gelre', stage: 'stadion', struct: 'qlwiel', p: { ...AL.STRUCTS.qlwiel.def }, screen: 'geen', side: 'geen', st2: '', boiler: 'geen', floor: 16, fp: 'rij', lasers: 16, lp: 'podium', co2: 6, fire: 12, pyro: 8, pal: 'paars', pal2: 'magenta', dark: .55, off: ['hek'],
  obj: [ob('rond', 0, 9, -50.7, { L: 3 }), ...S2.map(q => ob('rond', q * 20, 14.4, -43.6, { L: 5.6 })), ...S2.map(q => ob('scherm', q * 13, 9, -53.8, { L: 6.8, h: 7.2 })), ...S2.map(q => ob('scherm', q * 18.7, 11.4, -53.8, { L: 4.4, h: 5 })), ob('hek', 0, 0, -39.2, { L: 40 })] });
const M = [{ p: 'Rave of the Year 2026', n: 'Nacht Wacht Rave of the Year', d: '7 mrt 2026', x: 'Drie trussringen boven de vloer met een bol van hoepels erin, en zes halve manen van LED achter de dj. Nagebouwd van foto\'s.' }, { p: 'Qlimax 2023', n: 'Qlimax 2023', d: '18 nov 2023', x: 'Een vijfhoek van truss rond een groot lichtwiel, met ringen in een rij boven het publiek. Zonder de decorstukken.' }].map(m => ({ ...m, g: 'elders', z: 'gelre', v: 'GelreDome' })), i = AL.MAPS.findIndex(m => m.g === 'eigen'); AL.MAPS.splice(i < 0 ? AL.MAPS.length : i, 0, ...M);
}
