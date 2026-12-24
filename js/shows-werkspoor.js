// Soenda Indoor in de Werkspoorkathedraal, 2022 tot en met 2026. Nagebouwd van foto's en vakbladen (zie werkspoor.md). Laadt na maps.js.
{
const Z = AL.ZALEN.werkspoor, S2 = [-1, 1], PI = Math.PI, S = AL.STRUCTS, E = AL.Engine.prototype, U = AL.U;
// Echte meters in de hal omrekenen naar de AFAS-maat waarin een structuur tekent (het omgekeerde van AL.pasZaal)
const W = (x, y, z) => [x / Z.fx, y < 2.6 ? y : y / Z.fy, (z - Z.z00) / Z.fz - 30.5], kop = n => n > 1 ? Math.round(n / Math.sqrt(Z.fx * Z.fz)) : n;
const lijn = (o, a, b, q = {}, x) => { const n = o.trusses.length; o.ab(W(...a), W(...b), { ...q, heads: kop(q.heads || 0) }); const t = o.trusses[n]; if (t && x) Object.assign(t, x); return t; };
const led = (o, a, b, q, x) => lijn(o, a, b, { bare: 1, stand: 1, heads: 0, led: 1, ...q }, x), strobe = (o, x, y, z, k, L = .8) => { const t = lijn(o, [x - L / 2, y, z], [x + L / 2, y, z], { k, bare: 1, stand: 1, led: 0 }); if (t) o.strobes.push({ t: t.id, f: .5, k }); };
const los = (o, x, y, z, k, mik) => lijn(o, [x, y, z - .35], [x, y, z + .35], { k, led: 0, heads: 1, bare: 1, stand: 1, grp: 'side' }, { mik });
const rij = (o, x, y, z0, z1, n, k, mik, q = {}) => { const m = Math.max(1, Math.round((z1 - z0) / 15)), s = (z1 - z0) / m; for (let i = 0; i < m; i++) lijn(o, [x, y, z0 + i * s], [x, y, z0 + (i + 1) * s - .1], { k: k + i, led: 0, heads: Math.round(n / m), ...q }, { mik, nr: i * Math.round(n / m) }); };

// 2022: vijf staande trussvierkanten van podium tot achterin, 36 lampen per vierkant
const V22 = [-20.5, -8.8, 2.9, 14.6, 26.3], H22 = 6.15, Y22 = [2.75, 14.25];
S.soenda22 = { n: 'Tunnel van trussvierkanten', d: 'Vijf staande vierkanten achter elkaar met 180 lampen die naar buiten stralen', def: { n: 5, size: 12, h: 11, tilt: 0, spread: 6, dens: 9, led: 1 }, b(p, o) { const [y0, y1] = Y22, x = H22, c = [0, (y0 + y1) / 2], X = { mik: 'poort', c }, d = p.dens;
  V22.slice(0, p.n).forEach((z, k) => { lijn(o, [-x, y1, z], [x, y1, z], { k, heads: d, led: 0 }, X); lijn(o, [-x, y0, z], [x, y0, z], { k, heads: d, led: 0, stand: 1 }, X); for (const s of S2) lijn(o, [s * x, y0 + .2, z], [s * x, y1 - .2, z], { k, heads: d, led: 0, stand: 1, grp: 'side' }, X); });
  // Witte rand om het scherm en losse spots die het staal van de hal aanlichten
  for (const s of S2) { led(o, [s * 3.75, 2.7, -34.9], [s * 3.75, 9.3, -34.9], { k: 0, big: 3 }); led(o, [-3.75, s < 0 ? 2.7 : 9.3, -34.9], [3.75, s < 0 ? 2.7 : 9.3, -34.9], { k: 0, big: 3 }); }
  AL.WSK.LIJN.forEach((z, i) => { for (const s of S2) for (const q of S2) los(o, s * 11.3, 6.4, z + q * .8, i, 'staal'); }); for (const s of S2) for (const x2 of [5.5, 8.5]) los(o, s * x2, 12.6, -36.4, 0, 'staal'); } };

// 2023: vier kantelbare kaders aan de kraanbanen met beeld erin, 32 led-washers rondom, lampen in een gordijn langs de zijkanten
const F23 = [-14.5, .5, 15.5, 30.5], R23 = 5.1, Y23 = 9.6, A23 = 48 * PI / 180, plek = (f, u, v, th, dy, n = 0) => [u, Y23 + dy + v * Math.sin(th) - n * Math.cos(th), F23[f] + v * Math.cos(th) + n * Math.sin(th)];
S.soenda23 = { n: 'Kantelende beeldkaders', d: 'Vier vierkanten met beeld die aan de kraanbanen kantelen, met een lichtgordijn van beide kanten', def: { n: 4, size: 10, h: 9.6, tilt: 48, spread: 10.7, dens: 15, led: 1 }, b(p, o) { const R = R23;
  const deel = (f, u0, v0, u1, v1, q, n = 0) => { const a = plek(f, u0, v0, A23, 0, n), b = plek(f, u1, v1, A23, 0, n), t = lijn(o, a, b, { k: f, ...q }); if (t) t.fr = [f, u0, v0, u1, v1, n]; };
  for (let f = 0; f < Math.min(4, p.n); f++) { for (const s of S2) { deel(f, -R, s * R, R, s * R, { led: 0, heads: 0, stand: s < 0 }); deel(f, s * R, -R, s * R, R, { led: 0, heads: 0, stand: 1 }); } deel(f, -R, 0, R, 0, { led: 0, heads: 0, stand: 1 }); deel(f, 0, -R, 0, R, { led: 0, heads: 0, stand: 1 });
    const q = { bare: 1, stand: 1, heads: 0, led: 1 }; for (let i = 0; i < 8; i++) { const c = -R + .72 + i * (2 * R - 1.44) / 7; for (const s of S2) { deel(f, c - .5, s * (R + .38), c + .5, s * (R + .38), { ...q, big: 3.2 }, .05); deel(f, s * (R + .38), c - .5, s * (R + .38), c + .5, { ...q, big: 3.2, k: f + 1 }, .05); } }
    // Dunne lijnen in het beeld: rand en kruis
    const r = R - .34; for (const s of S2) { deel(f, -r, s * r, r, s * r, { ...q, big: .8 }, .36); deel(f, s * r, -r, s * r, r, { ...q, big: .8 }, .36); deel(f, -r, -s * r, r, s * r, { ...q, big: .7 }, .36); } }
  o.kant = 1; for (const s of S2) rij(o, s * p.spread, 11.4, -21, 37, p.dens * 2, 0, 'gordijn', { grp: 'side' });
  AL.WSK.LIJN.slice(0, 5).forEach((z, i) => { for (const s of S2) for (const q of S2) los(o, s * 11.3, 7.4, z + q * .8, i, 'gobo'); }); } };

// 2024: 57 staande ledstroken (negen achter de dj, 24 per zijwand) en vier rechte trussen door de hele hal
const B24 = i => (i - 4) * 2.3;
S.soenda24 = { n: 'Stroken en rechte lijnen', d: 'Ledstroken langs beide wanden en achter de dj, met vier lange trussen vol strak gerichte lampen', def: { n: 8, size: 5, h: 11.4, tilt: 0, spread: 5.9, dens: 14, led: 1 }, b(p, o) { const h = p.h * Z.fy;
  for (const s of S2) { for (let i = 0; i < p.n * 3; i++) { const z = -20.4 + i * 2.5; led(o, [s * 11.35, 13 - p.size, z], [s * 11.35, 13, z], { k: i >> 1, face: .3 }); }
    rij(o, s * p.spread, h, -21, 39, p.dens * 3, 0, 'hoog'); rij(o, s * 10.3, 3.7, -18, 39, p.dens * 3, 1, 'laag', { grp: 'side' });
    for (let i = 0; i < 14; i++) led(o, [s * (p.spread + .42), h - .1, -19.6 + i * 4.2], [s * (p.spread + .42), h - .1, -17.6 + i * 4.2], { k: i >> 1, big: 2.4 });
    for (let i = 0; i < 10; i++) strobe(o, s * (p.spread - .5), h - .2, -18 + i * 6, i); for (const x of [4.2, 6.4, 8.6, 10.6]) los(o, s * x, 13.4, -35, 0, 'tegen'); }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) led(o, [B24(i) + .72, 3.1 + j * 1.42, -35], [B24(i) + 1.58, 3.1 + j * 1.42, -35], { k: j, big: 3 }); } };

// 2025: twee ledkolommen achter de dj, drie banen lichtvakken door het dak en per kant een hoge en een lage rij lampen
S.soenda25 = { n: 'Lichtbanen naar de ledkolommen', d: 'Drie rijen lichtvakken in de lengte, met aan elke kant een hoge en een lage rij bundels', def: { n: 7, size: 2.9, h: 11.5, tilt: 0, spread: 9.5, dens: 11, led: 1 }, b(p, o) { const h = p.h * Z.fy;
  for (const x of [-p.size, 0, p.size]) { rij(o, x, h, -25, 32, 14, x ? 1 : 0, 'neer'); for (let i = 0; i < p.n * 2; i++) { const z = -23.4 + i * 4.1; led(o, [x + .34, h - .32, z], [x + .34, h - .32, z + .62], { k: i >> 1, big: 5.4 }); if (i % 2 === (x ? 1 : 0)) strobe(o, x - .36, h - .15, z + .3, i, .7); } }
  for (const s of S2) { rij(o, s * p.spread, 12.6, -26, 34, p.dens * 2, 0, 'bos', { grp: 'side' }); rij(o, s * 10.5, 6.1, -24, 34, 20, 1, 'bos', { grp: 'side' }); }
  lijn(o, [0, 2.8, -34.7], [0, 13.6, -34.7], { k: 0, led: 0, heads: 0, stand: 1 }); lijn(o, [-3.2, 13.6, -34.9], [3.2, 13.6, -34.9], { k: 0, led: 0, heads: 0 }); } };

// 2026: vijf poorten waarvan alleen de hoeken licht geven, met een rij grote lampen over het midden
const P26 = [-23.6, -10.8, 2, 14.8, 27.6];
S.soenda26 = { n: 'Hoeken van licht', d: 'Vijf poorten achter elkaar waarvan alleen de vier hoeken bestaan, met een lichtrug door het midden', def: { n: 5, size: 2.6, h: 11.1, tilt: 0, spread: 8.6, dens: 12, led: 1 }, b(p, o) { const x = p.spread, y0 = 3, y1 = p.h * Z.fy, L = p.size;
  P26.slice(0, p.n).forEach((z, k) => { for (const s of S2) {
    lijn(o, [s * (x + .3), y1, z], [s * (x - 3.8), y1, z], { k, led: 0, heads: 3 }, { mik: 'hoek' }); lijn(o, [s * (x + .3), y0, z], [s * (x - 4.6), y0, z], { k, led: 0, heads: 4 }, { mik: 'hoek' }); lijn(o, [s * x, y1 - .3, z], [s * x, y1 - 3.3, z], { k, led: 0, heads: 0, stand: 1 }); lijn(o, [s * x, y0 + .3, z], [s * x, y0 + 3.6, z], { k, led: 0, heads: 0, stand: 1 });
    const v = z + .34; for (const [y, d] of [[y1, -1], [y0, 1]]) { led(o, [s * (x - .15), y, v], [s * (x - .15 - L), y, v], { k, big: 4 }); led(o, [s * x, y + d * .25, v], [s * x, y + d * (.25 + L), v], { k, big: 4 }); }
    strobe(o, s * (x - 5.1), y0 + .5, z, k, 1); } });
  rij(o, 0, 13.6, -24, 32, p.dens, 0, 'ster'); } };

// ---- Beeld in de juiste vlakken, en zijlampen van andere shows binnen de kolommen in plaats van achter in de zijbeuk
const maak = AL.compile; AL.compile = cfg => { const r = maak(cfg); if (cfg.zaal !== 'werkspoor') return r;
  for (const t of r.trusses) if (t.grp === 'zij' && !t.src) for (const v of [t.a, t.b, t.A, t.B]) if (v && Math.abs(v[0]) > 15) v[0] -= Math.sign(v[0]) * 15.5;
  if ((cfg.off || []).includes('dak') || (cfg.off || []).includes('scherm')) return r; const sc = (c, w, h, uv, rx = 0) => r.screens.push({ c, w, h, ry: 0, rx, rz: 0, uv, circle: 0, src: 'wsk' });
  if (cfg.struct === 'soenda22') sc([0, 6, -35.1], 7.2, 6.4, [.2, .8, 0, 1]);
  if (cfg.struct === 'soenda23') { r.kv = r.screens.length; for (let f = 0; f < Math.min(4, cfg.p.n); f++) sc(plek(f, 0, 0, A23, 0, .3), 2 * R23 - .5, 2 * R23 - .5, [0, 1, 0, 1], PI / 2 - A23); }
  if (cfg.struct === 'soenda24') for (let i = 0; i < 9; i++) sc([B24(i), 7.6, -35.2], .56, 10.4, [.08 + i * .1, .12 + i * .1, 0, 1]);
  if (cfg.struct === 'soenda25') for (const s of S2) sc([s * 1.55, 8, -35], 2.3, 10.8, s < 0 ? [.3, .48, 0, 1] : [.52, .7, 0, 1]);
  return r; };
// ---- De kaders van 2023 draaien stijf om hun midden, met het beeld erin
const houding = E.updateTruss, M4 = new THREE.Matrix4(), vx = new THREE.Vector3(1, 0, 0), vy = new THREE.Vector3(), vn = new THREE.Vector3();
E.updateTruss = function (p, force) { const r = this.rig; if (!r.kant || AL.HALL.id !== 'werkspoor') return houding.call(this, p, force); const th = A23 * p.s, dy = Math.max(-1.4, p.dy) * .5;
  for (const t of r.trusses) if (t.fr) { const [f, u0, v0, u1, v1, n] = t.fr; t.a = plek(f, u0, v0, th, dy, n); t.b = plek(f, u1, v1, th, dy, n); t.piv = (t.a[1] + t.b[1]) / 2; } houding.call(this, p, force);
  if (r.kv !== undefined) for (let f = 0; f < 4; f++) { const m = this.screens.children[r.kv + f], s = r.screens[r.kv + f]; if (!m || !s) continue; s.c = plek(f, 0, 0, th, dy, .3); s.rx = PI / 2 - th; vy.set(0, Math.sin(th), Math.cos(th)); vn.crossVectors(vx, vy); M4.makeBasis(vx, vy, vn).setPosition(...s.c); m.matrix.copy(M4); m.matrixWorld.copy(M4); m.matrixWorldNeedsUpdate = false; } };
// ---- Lampen per editie: rijen die als een geheel richten in plaats van elk voor zich
const MIK = {
  poort(m, l, p, b, o) { const c = l.t.c, x = p[0] - c[0], y = p[1] - c[1], r = Math.max(Math.abs(x), Math.abs(y)) || 1, X = x / r, Y = y / r; if (m === 'cross') return [-X, -Y, .55]; if (m === 'zij') return [-X, -Y, .05]; if (m === 'down' || m === 'fandown') return [X * .12, Y * .12, 1]; if (m === 'spin' || m === 'draai') { const a = b * (m === 'spin' ? .39 : .2) + l.k * .5, q = Math.cos(a), w = Math.sin(a); return [X * q - Y * w, X * w + Y * q, .6]; } const a = m === 'open' || m === 'adem' ? .75 + .6 * Math.sin(b * .0982 + l.k * .5) : m === 'sweep' ? .9 + .7 * Math.sin(b * .19635 + l.k * .8) : .85; return [X, Y, a]; },
  staal: (m, l, p, b) => [-Math.sign(p[0]) * .22, 1, .25 * Math.sin(b * .06 + l.k)], gobo: (m, l, p, b) => [-Math.sign(p[0]) * (.55 + .3 * Math.sin(b * .05 + l.k)), .8, .3 * Math.cos(b * .05 + l.k * 1.3)], tegen: (m, l, p) => [-p[0] * .03, -.42, 1],
  gordijn(m, l, p, b) { const s = -Math.sign(p[0]), n = (l.t.nr || 0) + l.i; if (m === 'spin' || m === 'draai') return [s, -.32 + .36 * Math.sin(b * .3927 + n * .45), 0]; if (m === 'crowd' || m === 'fan' || m === 'open' || m === 'rise') return [s * .62, -.72, .12]; if (m === 'sky') return [s * .3, .06, .9]; if (m === 'sweep' || m === 'adem') return [s, -.45 + .4 * Math.sin(b * .098), .25 * Math.cos(b * .07)]; return [s, -.025, 0]; },
  hoog(m, l, p, b) { const s = Math.sign(p[0]); if (m === 'cross' || m === 'zij') return [-s, -.62, 0]; if (m === 'crowd' || m === 'sky') return [0, -.42, 1]; if (m === 'spin' || m === 'draai' || m === 'sweep') { const a = b * (m === 'sweep' ? .098 : .196); return [s * Math.sin(a), -.75, .5 * Math.cos(a)]; } if (m === 'down') return [0, -1, 0]; return [s * .62, -.8, .1]; },
  laag(m, l, p, b) { const s = Math.sign(p[0]); if (m === 'cross' || m === 'zij') return [-s, .34, 0]; if (m === 'crowd' || m === 'sky') return [-s * .15, .22, 1]; if (m === 'spin' || m === 'draai' || m === 'sweep') { const a = b * (m === 'sweep' ? .098 : .196); return [-s * (.6 + .4 * Math.cos(a)), .8 + .3 * Math.sin(a), 0]; } if (m === 'down') return [0, 1, 0]; return [-s * .55, .85, .05]; },
  neer: (m, l, p, b) => m === 'crowd' || m === 'sky' ? [0, -.8, .75] : m === 'sweep' || m === 'draai' || m === 'spin' ? [.45 * Math.sin(b * .19635 + l.k * .4), -1, 0] : [0, -1, 0],
  bos(m, l, p, b) { const s = Math.sign(p[0]), n = l.i % 3 - 1, w = m === 'open' || m === 'adem' ? .16 + .14 * Math.sin(b * .098) : .26; if (m === 'cross' || m === 'zij') return [-s, -.1 + n * w, .2 + n * .1]; if (m === 'down') return [n * .2, -1, .12]; if (m === 'spin' || m === 'draai') { const a = b * .3 + l.k + n * .5; return [s * .5 + .6 * Math.cos(a), .3 + .6 * Math.sin(a), .6]; } return [s * .72, .26 + n * w, .62 - n * w * .7]; },
  hoek(m, l, p, b) { const s = -Math.sign(p[0]), v = p[1] > 8 ? -1 : 1; if (m === 'crowd' || m === 'sky' || m === 'open') return [s * .2, v * .28, 1]; if (m === 'spin' || m === 'draai' || m === 'sweep') { const a = b * .196 + l.i * .35; return [s * (.5 + .5 * Math.cos(a)), v * (.55 + .45 * Math.sin(a)), .25]; } return [s, v * (.45 + l.i * .12), .1]; },
  ster(m, l, p, b) { const n = (l.t.nr || 0) + l.i, a = n * 2.4 + (m === 'spin' || m === 'draai' ? b * .3927 : m === 'sweep' || m === 'adem' || m === 'open' ? b * .098 : Math.floor(b / 4) * .8); if (m === 'down') return [0, -1, 0]; return [Math.cos(a), -.35 + .75 * Math.sin(a), .4]; }
};
const richt = AL.Show.prototype.dir; AL.Show.prototype.dir = function (mode, l, p, b, cu, out) { const f = l.t && l.t.mik && mode !== 'point' && MIK[l.t.mik]; if (!f) return richt.call(this, mode, l, p, b, cu, out); const v = f(mode, l, p, b * (this.beweeg || 1), out), L = Math.hypot(v[0], v[1], v[2]) || 1; out[0] = v[0] / L; out[1] = v[1] / L; out[2] = v[2] / L; };

// ---- Daglicht door dak en ramen: het feest begint om 13.30 uur, in november is het rond 17.00 uur donker
const UUR = [13.5, 23], dag = v => { const u = UUR[0] + (UUR[1] - UUR[0]) * (v === undefined || v === null ? .6 : v), t = Math.max(0, Math.min(1, (17.1 - u) / 1.3)); return [t * t * (3 - 2 * t), Math.max(0, Math.min(1, (u - 15.2) / 1.2))]; };
const bouw = () => { const P = [], K = [], I = []; for (const [a, b, c, d, k] of AL.WSK.GLAS) { const n = P.length / 3; P.push(...a, ...b, ...c, ...d); K.push(k, k, k, k); I.push(n, n + 1, n + 2, n, n + 2, n + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals(); return g; };
const stof = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uC: { value: new THREE.Vector3() } }, vertexShader: 'attribute float aK; varying float vK; varying vec3 vP,vN; void main(){ vK=aK; vP=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 uC; varying float vK; varying vec3 vP,vN; ${AL.HASH} void main(){ vec3 n=abs(normalize(vN)); vec2 q=n.y>.75?vP.xz:n.x>n.z?vP.zy:vP.xy, s=vec2(1.05,1.35), f=fract(q/s); float e=min(min(f.x,1.-f.x)*s.x,min(f.y,1.-f.y)*s.y), w=fwidth(q.x)+fwidth(q.y), r=mix(smoothstep(.02,.05,e),.9,clamp(w*4.,0.,1.)), h=h21(floor(q/s)); gl_FragColor=vec4(uC*vK*r*(.72+.4*h)+.004,1.); }` });
const teken = E.render; E.render = function (dt, t) { if (AL.HALL.id !== 'werkspoor') { this.ambK = 1; if (this.dagM) this.dagM.visible = false; return teken.call(this, dt, t); }
  if (!this.dagM) { const m = this.dagM = new THREE.Mesh(bouw(), stof()); m.frustumCulled = false; m.matrixAutoUpdate = false; this.S.add(m); } const [d, laag] = dag(this.dagV); this.dagM.visible = d > .002; AL.HALL.q.kaats = 1.15 + 1.95 * d; AL.HALL.q.nevel = .003 + .0016 * d; this.ambK = .3 + .7 * d; this.dagM.material.uniforms.uC.value.set(1.5, 1.62 - .42 * laag, 1.8 - 1.05 * laag).multiplyScalar(d); teken.call(this, dt, t); };
const voer = E.submit; E.submit = function (st) { if (AL.HALL.id === 'werkspoor') { const [d, laag] = dag(this.dagV); if (d > .002) for (const z of [-30, -8, 16, 40]) for (const x of [-18, 0, 18]) { const k = d * (x ? 26 : 62); this.addLight(x, x ? 9 : 14, z, k * .95, k * (1 - .25 * laag), k * (1.1 - .55 * laag)); } } voer.call(this, st); };
const beeld = AL.Show.prototype.update; AL.Show.prototype.update = function (...a) { this.e.dagV = this.cfg.avond; return beeld.apply(this, a); };

// ---- De shows
const P = (name, note, struct, q) => AL.PRESETS.push({ ...AL.defaults(), name, note, zaal: 'werkspoor', stage: 'breed', struct, p: { ...S[struct].def }, screen: 'geen', side: 'geen', st2: '', boiler: 'vol', fp: 'rij', lasers: 0, co2: 0, fire: 0, pyro: 0, floor: 0, ...q });
P('Soenda Indoor 2023', 'Naar Soenda Indoor 2023: vier kantelende kaders met beeld aan de kraanbanen en een lichtgordijn van opzij', 'soenda23', { pal: 'cyaan', pal2: 'staal', cols: '#8fe6ea,#ffffff,#ff1a10', dark: .7, floor: 4, fp: 'zijkanten', bw: .6, off: ['strobe'], seed: 23 });
P('Soenda Indoor 2022', 'Naar Soenda Indoor 2022: vijf trussvierkanten met 180 lampen vormen een tunnel naar de dj', 'soenda22', { pal: 'gif', pal2: 'staal', cols: '#19ff6a,#e8fff2,#ffe14a', dark: .72, floor: 6, fp: 'zijkanten', off: ['strobe'], seed: 22 });
P('Soenda Indoor 2024', 'Naar Soenda Indoor 2024: 57 staande ledstroken en vier rechte trussen door de hele hal', 'soenda24', { pal: 'gif', pal2: 'bloed', cols: '#19ff6a,#6fe9ff,#ff3a14', dark: .68, off: ['strobe'], seed: 24, floor: 8 });
P('Soenda Indoor 2025', 'Naar Soenda Indoor 2025: twee ledkolommen, drie banen lichtvakken in het dak en groene bundels langs de zijkanten', 'soenda25', { pal: 'oranje', pal2: 'gif', cols: '#ff6a14,#5dffb0,#ffd9a0', dark: .6, lt: 'naald', off: ['strobe'], seed: 25, floor: 6, fp: 'zijkanten', co2: 6 });
P('Soenda Indoor 2026', 'Naar Soenda Indoor 2026: vijf poorten waarvan alleen de hoeken oplichten, met een rij grote lampen door het midden', 'soenda26', { pal: 'paars', pal2: 'cyaan', cols: '#b98cff,#ffffff,#7fe0cf', dark: .76, off: ['strobe'], seed: 26, floor: 4 });
const M = [
  { p: 'Soenda Indoor 2023', d: '17 en 18 nov 2023', x: 'Vier kaders van tien bij tien meter die aan de kraanbanen kantelen, met beeld erin en 60 lampen als gordijn. Ontwerp T.Y.S.' },
  { p: 'Soenda Indoor 2022', d: '18 nov 2022', x: 'Vijf staande vierkanten met samen 180 lampen, van het podium tot achter in de hal. Ontwerp Lars Aarts (T.Y.S.).' },
  { p: 'Soenda Indoor 2024', d: '16 nov 2024', x: '57 ledstroken langs de wanden en achter de dj, vier lange trussen met 168 lampen. Ontwerp Lars Aarts (T.Y.S.).' },
  { p: 'Soenda Indoor 2025', d: '22 nov 2025', x: 'Twee hoge ledkolommen, drie rijen lichtvakken door het dak en bundels langs beide kanten. Nagebouwd van foto\'s.' },
  { p: 'Soenda Indoor 2026', d: '21 nov 2026', x: 'Vijf poorten achter elkaar waarvan je alleen de hoeken ziet. Nagebouwd van een paar videobeelden, dus grover dan de andere jaren.' }
].map(m => ({ ...m, n: m.p, g: 'elders', z: 'werkspoor', v: 'Werkspoorkathedraal' })), i = AL.MAPS.findIndex(m => m.g === 'eigen'); AL.MAPS.splice(i < 0 ? AL.MAPS.length : i, 0, ...M);
}
