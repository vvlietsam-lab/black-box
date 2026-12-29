// Awakenings Area A, 10 t/m 12 juli 2026: paarse lampen in de toren, bundels en lasers door het bladerdak. Van een foto, aantallen geschat
{
const S2 = [-1, 1], PI = Math.PI, SRC = 'awka', { ZT, RT, Y0, Y1, P6, PAX, PAAL } = AL.AWKA;
const lijn = (o, a, b, q = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); o.trusses.push({ a: a.slice(), b: b.slice(), L, piv: (a[1] + b[1]) / 2, k: q.k || 0, grp: q.grp || 'roof', mv: '', bare: true, stand: true, hoog: 1, led: !!q.led, gord: q.gord || 0, heads: q.heads || 0, id: o.trusses.length, face: 0, big: q.big || 0, src: SRC }); return o.trusses.length - 1; };
const flits = (o, a, b, n, k, warm) => { const t = lijn(o, a, b, { k }); for (let i = 0; i < n; i++) o.strobes.push({ t, f: (i + .5) / n, k: k + i, warm: !!warm, up: false }); };
AL.STRUCTS.bostoren = { n: 'Glazen toren in het bos', d: 'Een zeshoekige toren met lampen op elke verdieping, felle koppen aan de voet en lampen tussen de bomen', def: { n: 6, size: 10, h: 14, tilt: 0, spread: 4, dens: 2, led: 1 }, b(p, o) { const he = Math.max(1, p.dens | 0), n = Math.max(2, Math.min(9, p.n | 0));
  // Smalle LED-schermen achter het glas van de onderste helft, zoals de blokken licht op de foto
  for (const s of S2) o.screens.push({ c: [Math.sin(s * PI / 6) * 1.04, Y0 + 2.95, ZT + Math.cos(s * PI / 6) * 1.04], w: 1.12, h: 5.1, ry: s * PI / 6, rx: 0, rz: 0, uv: s < 0 ? [.05, .3, 0, 1] : [.7, .95, 0, 1], circle: 0, src: SRC, helder: .8 });
  // In de toren: per verdieping lampen achter het glas, en lichtlijnen langs de stijlen
  for (let j = 0; j < n; j++) { const y = Y0 + .75 + j * (Y1 - Y0 - 2.6) / n; for (const [a, b] of [[5, 0], [0, 1]]) { const A = P6(a, RT - .34, y), B = P6(b, RT - .34, y); if (j % 2 === (a ? 0 : 1)) lijn(o, A, B, { k: j % 6, heads: he }); } if (p.led) for (const [a, b] of [[5, 0], [0, 1]]) lijn(o, P6(a, RT - .5, y + .3), P6(b, RT - .5, y + .3), { k: j % 6, led: 1, big: .8 }); }
  if (p.led) for (const i of [0, 1, 5, 2, 4]) for (let j = 0; j < 4; j++) { const h = (Y1 - Y0) / 4; lijn(o, P6(i, RT + .2, Y0 + j * h + .1), P6(i, RT + .2, Y0 + (j + 1) * h - .1), { k: j, led: 1, big: .7 }); }
  for (let i = 0; i < 6; i++) { const q = P6(i, RT, Y1 + .42); lijn(o, [q[0] - .15, q[1], q[2]], [q[0] + .15, q[1], q[2]], { k: 1, heads: 1 }); }
  // Voet van de toren: twee felle lampen en een rij koppen
  for (const s of S2) { flits(o, [s * 1.35 - .3, Y0 + .75, -12.4], [s * 1.35 + .3, Y0 + .75, -12.4], 1, 0, 0); lijn(o, [s * 2.4, Y0 + .32, -11.6], [s * 5.3, Y0 + .32, -11.6], { k: 2, heads: he + 1 }); lijn(o, [s * 1, Y0 + .4, -12], [s * 2, Y0 + .4, -12], { k: 0, heads: he }); lijn(o, [s * 1.4, 1.4, -11.4], [s * 4.8, 1.4, -11.4], { k: 3, heads: he + 1, grp: 'floor' }); }
  for (const [x, h, z] of PAX) { lijn(o, [x - .1, h + 1, z - .1], [x + .1, h + 1, z - .1], { k: 2, heads: 1, grp: 'side' }); flits(o, [x - .55, h + .98, z - .1], [x + .55, h + .98, z - .1], 2, 1, 1); }
  // Koppen op palen tussen de stammen, die in het bladerdak schijnen
  for (const s of S2) PAAL.forEach(([x, z], i) => lijn(o, [s * x - .4, 2.7, z], [s * x + .4, 2.7, z], { k: 3 + i % 3, heads: he, grp: 'side' })); } };
let id = 1; const ob = (t, x, y, z, q = {}) => ({ ...AL.newObj(t, x, z, id++), y, ...q });
const laser = [...S2.flatMap(s => [ob('laser', s * 2.7, Y0 + .7, -11.9, { ry: s * 4, rz: 9 }), ob('laser', s * 1.7, 9.4, ZT + 1.1, { ry: s * 10, rz: -3 }), ob('laser', s * 4, 9.2, -13, { ry: -s * 6, rz: 3 }), ob('laser', s * 16.8, 3.1, 2.4, { ry: -s * 118, rz: 14 }), ob('laser', s * 16.8, 3.1, 11.6, { ry: -s * 128, rz: 16 })]), ob('laser', 0, Y1 + .5, ZT + 1.2, { ry: 0, rz: -8 })];
const zet = (name, pal, pal2, cols, note, zon, dark, obj) => AL.PRESETS.push({ ...AL.defaults(), stage: 'groot', screen: 'geen', side: 'geen', st2: '', boiler: 'geen', lasers: 0, co2: 0, fire: 0, pyro: 0, strobes: 0, fp: 'rij', floor: 0, name, note, zaal: 'awka', struct: 'bostoren', p: { ...AL.STRUCTS.bostoren.def }, pal, pal2, cols, dark, zon, obj });
const co2 = ob('co2', 0, 1.3, -11.3, { L: 9, k: 4 });
zet('Awakenings Area A 2026', 'paars', 'staal', '#9a3cff,#ffffff,#c08cff', 'Zaterdagavond 11 juli 2026: laag zonlicht door de bomen, paars licht in de toren. Aantallen lampen zijn geschat', .5, .5, [co2, ...laser.slice(0, 2).concat(laser.slice(5, 7))]);
zet('Area A, lasers in het bos', 'paars', 'cyaan', '#8a2cff,#eaf2ff,#2ad4ff', 'Zondagnacht 12 juli 2026: een dak van lasers onder de bladeren. De plek van de lasers is geschat', .12, .8, [co2, ...laser]);
const i = AL.MAPS.findIndex(m => m.g === 'eigen'); AL.MAPS.splice(i < 0 ? AL.MAPS.length : i, 0, ...[['Awakenings Area A 2026', 'Area A, avondzon', '11 juli 2026', 'Een glazen toren tussen de bomen, met de zon laag door het blad.'], ['Area A, lasers in het bos', 'Area A, nacht', '12 juli 2026', 'De toren gloeit paars en een dak van lasers hangt tussen de stammen.']].map(([p, n, d, x]) => ({ alleen: 1, p, n, d, g: 'elders', z: 'awka', v: 'Beekse Bergen, Hilvarenbeek', x })));
}
