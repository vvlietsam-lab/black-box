// Track-analyse, versie 2. Laden na audio.js: vervangt AL.analyse (zelfde uitvoer) en voegt AL.analyseAsync toe (Worker, met terugval).
// De tel ligt op de kicktik (klik boven 3,5 kHz + sprong in 120-1500 Hz), niet op het aanzwellende laag. Secties vallen op hele maten vanaf de één.
window.AL = window.AL || {};
{
const kern = function (mono, sr) {
  const PI2 = 2 * Math.PI, F32 = Float32Array, cl = (x, a, b) => x < a ? a : x > b ? b : x;
  const pct = (a, p) => { const s = F32.from(a).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor((s.length - 1) * p + .5))] : 0; };
  // --- Eén keer door de samples: omhullenden voor de show (10 ms), hoog en vol (5 ms), en een gehalveerde kopie
  const hop = Math.round(sr * .01), HOP = hop / sr, n = Math.floor(mono.length / hop), DT = .005, dur = mono.length / sr;
  const low = new F32(n), full = new F32(n), high = new F32(n), peak = new F32(n), M = Math.floor(dur / DT), leeg = () => new F32(M);
  const dec = sr > 30000 ? 4 : 2, sd = sr / dec, half = new F32(Math.floor(mono.length / dec)), hi = leeg(), fu = leeg(), cn = new F32(M);
  const bq = (type, f, q, fs) => { const w = PI2 * f / fs, c = Math.cos(w), a = Math.sin(w) / (2 * q), k = type === 'hp' ? (1 + c) / 2 : (1 - c) / 2, d = 1 + a; return [k / d, (type === 'hp' ? -2 : 2) * k / d, k / d, -2 * c / d, (1 - a) / d]; };
  {
    const aL = 1 - Math.exp(-PI2 * 130 / sr), aH = 1 - Math.exp(-PI2 * 3000 / sr), Q1 = .5412, Q2 = 1.3066;
    const A = bq('hp', 3500, Q1, sr), B = bq('hp', 3500, Q2, sr), C = bq('lp', Math.min(6000, sr * .45), .7071, sr), D = bq('lp', sd * .42, Q1, sr), E = bq('lp', sd * .42, Q2, sr);
    let l1 = 0, l2 = 0, h1 = 0, a1 = 0, a2 = 0, b1 = 0, b2 = 0, c1 = 0, c2 = 0, d1 = 0, d2 = 0, e1 = 0, e2 = 0, i = 0, j = 0, sl = 0, sf = 0, sh = 0, pk = 0, k = 0, g = Math.round(sr * DT), next = g, S = 0, T = 0, last = 0, dc = 0, hj = 0;
    for (let s = 0; s < mono.length; s++) {
      const x = mono[s]; l1 += aL * (x - l1); l2 += aL * (l1 - l2); h1 += aH * (x - h1); const u = x - h1; sl += l2 * l2; sf += x * x; sh += u * u; const ab = x < 0 ? -x : x; if (ab > pk) pk = ab;
      if (++j === hop) { if (i < n) { low[i] = Math.sqrt(sl / hop); full[i] = Math.sqrt(sf / hop); high[i] = Math.sqrt(sh / hop); peak[i] = pk; i++; } j = 0; sl = sf = sh = pk = 0; }
      let y = A[0] * x + a1; a1 = A[1] * x - A[3] * y + a2; a2 = A[2] * x - A[4] * y; let z = B[0] * y + b1; b1 = B[1] * y - B[3] * z + b2; b2 = B[2] * y - B[4] * z; y = C[0] * z + c1; c1 = C[1] * z - C[3] * y + c2; c2 = C[2] * z - C[4] * y; S += y * y;
      y = D[0] * x + d1; d1 = D[1] * x - D[3] * y + d2 + 1e-20; d2 = D[2] * x - D[4] * y; z = E[0] * y + e1; e1 = E[1] * y - E[3] * z + e2; e2 = E[2] * y - E[4] * z; T += z * z;
      if (++dc === dec) { dc = 0; if (hj < half.length) half[hj++] = z; }
      if (s + 1 >= next) { if (k < M) { hi[k] = Math.sqrt(S / (s + 1 - last)); fu[k] = Math.sqrt(T / (s + 1 - last)); } k++; last = s + 1; next = Math.round((k + 1) * DT * sr); S = T = 0; }
    }
  }
  // Nul-fase banddoorlaat (heen en terug), daarna rms per 5 ms
  const band = (src, fs, f1, f2) => {
    const x = src.slice(), R = [bq('hp', f1, .5412, fs), bq('hp', f1, 1.3066, fs), bq('lp', f2, .5412, fs), bq('lp', f2, 1.3066, fs)];
    for (const c of R) for (const dir of [1, -1]) { const [b0, b1, b2, a1, a2] = c; let s1 = 0, s2 = 0; for (let q = 0, i = dir > 0 ? 0 : x.length - 1; q < x.length; q++, i += dir) { const v = x[i], y = b0 * v + s1; s1 = b1 * v - a1 * y + s2 + 1e-20; s2 = b2 * v - a2 * y; x[i] = y; } }
    const o = leeg(); for (let k = 0; k < M; k++) { const a = Math.floor(k * DT * fs), z = Math.min(x.length, Math.max(a + 1, Math.floor((k + 1) * DT * fs))); let s = 0; for (let i = a; i < z; i++) s += x[i] * x[i]; o[k] = Math.sqrt(s / Math.max(1, z - a) + 1e-12); } return o; };
  const pu = band(half, sd, 120, 1500);
  const q4 = new F32(Math.floor(half.length / 4)); { const c = bq('lp', sd * .08, .7071, sd); let s1 = 0, s2 = 0; for (let i = 0; i < half.length; i++) { const v = half[i], y = c[0] * v + s1; s1 = c[1] * v - c[3] * y + s2 + 1e-20; s2 = c[2] * v - c[4] * y; if (i % 4 === 3 && i >> 2 < q4.length) q4[i >> 2] = y; } }
  const lo = band(q4, sd / 4, 35, 120);
  // --- Tonaliteit 200-2000 Hz: harmonisch tegen percussief (mediaanfilters), stap 50 ms
  const FN = 2048, FH = Math.round(sd * .05), fm = Math.max(0, Math.floor((half.length - FN) / FH)), k0 = Math.round(200 * FN / sd), k1 = Math.round(2000 * FN / sd), KB = k1 - k0, ton = new F32(fm), flat = new F32(fm), harE = new F32(fm);
  if (fm > 12) {
    const W = new F32(FN), cs = new F32(FN / 2), sn = new F32(FN / 2), rev = new Uint16Array(FN), re = new F32(FN), im = new F32(FN), G = new F32(fm * KB); for (let i = 0; i < FN; i++) { W[i] = .5 - .5 * Math.cos(PI2 * i / (FN - 1)); let r = 0; for (let b = 0; b < 11; b++) r |= (i >> b & 1) << (10 - b); rev[i] = r; } for (let i = 0; i < FN / 2; i++) { cs[i] = Math.cos(PI2 * i / FN); sn[i] = -Math.sin(PI2 * i / FN); }
    const spec = (f1, f2) => { // twee frames per complexe FFT
      for (let i = 0; i < FN; i++) { const r = rev[i]; re[r] = half[f1 * FH + i] * W[i]; im[r] = half[f2 * FH + i] * W[i]; }
      for (let L = 2; L <= FN; L <<= 1) { const H = L >> 1, st = FN / L; for (let a = 0; a < FN; a += L) for (let j = 0, t = 0; j < H; j++, t += st) { const p = a + j, q = p + H, c = cs[t], s = sn[t], xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; } }
      for (let k = k0; k < k1; k++) { const m = FN - k, ar = re[k] + re[m], ai = im[k] - im[m], br = im[k] + im[m], bi = re[m] - re[k]; G[f1 * KB + k - k0] = .5 * Math.sqrt(ar * ar + ai * ai); G[f2 * KB + k - k0] = .5 * Math.sqrt(br * br + bi * bi); } };
    for (let f = 0; f < fm; f += 2) spec(f, Math.min(fm - 1, f + 1));
    // Lopende mediaan: gesorteerd venster, één eruit en één erin
    const HM = new F32(fm * KB), med = (get, set, len, w) => { const h = w >> 1, s = new F32(w), idx = i => i < 0 ? -i - 1 : i >= len ? 2 * len - 1 - i : i; for (let i = 0; i < w; i++) s[i] = get(idx(i - h)); s.sort(); set(0, s[h]); for (let i = 1; i < len; i++) { const uit = get(idx(i - h - 1)), v = get(idx(i + h)); if (uit !== v) { let p = 0, e = w - 1; while (p < e) { const m = (p + e) >> 1; if (s[m] < uit) p = m + 1; else e = m; } if (v > uit) { while (p < w - 1 && s[p + 1] < v) { s[p] = s[p + 1]; p++; } } else while (p > 0 && s[p - 1] > v) { s[p] = s[p - 1]; p--; } s[p] = v; } set(i, s[h]); } };
    for (let k = 0; k < KB; k++) med(i => G[i * KB + k], (i, v) => { HM[i * KB + k] = v; }, fm, 11);
    const pr = new F32(KB); for (let f = 0; f < fm; f++) { const o = f * KB; med(i => G[o + i], (i, v) => { pr[i] = v; }, KB, 15); let a = 0, b = 0, lg = 0; for (let k = 0; k < KB; k++) { const g = G[o + k] * G[o + k], h = HM[o + k] * HM[o + k], m = h / (h + pr[k] * pr[k] + 1e-9); a += m * g; b += g; lg += Math.log(g + 1e-9); } ton[f] = a / (b + 1e-9); flat[f] = Math.exp(lg / KB) / (b / KB + 1e-9); harE[f] = Math.sqrt(a / KB); }
  }
  // --- Kicks: sprong in de body (120-1500 Hz) met laag eronder; tijdstip = de klik
  const rp = pct(pu, .97) + 1e-9, rl = pct(lo, .97) + 1e-9, rh = pct(hi, .97) + 1e-9, up = leeg(), kt = [], ks = [];
  { const t4 = new F32(4); for (let i = 0; i < M; i++) { let mx = 0; for (let j = i; j < i + 24 && j < M; j++) if (lo[j] > mx) mx = lo[j]; if (mx / rl <= .3) continue; t4.fill(0); for (let j = i; j < i + 10 && j < M; j++) { let v = pu[j]; if (v > t4[0]) { let q = 0; while (q < 3 && t4[q + 1] < v) { t4[q] = t4[q + 1]; q++; } t4[q] = v; } } let past = 0; for (let j = Math.max(0, i - 6); j < i - 1; j++) past += pu[j]; up[i] = Math.max(0, (t4[0] + t4[1] + t4[2] + t4[3]) / 4 - past / 5) / rp; }
    const c = []; for (let i = 1; i < M - 1; i++) if (up[i] >= up[i - 1] && up[i] > up[i + 1] && up[i] > .22) c.push(i); c.sort((a, b) => up[b] - up[a]); const bez = new Uint8Array(M + 80), u = []; for (const i of c) if (!bez[i + 40]) { u.push(i); bez.fill(1, i + 14, i + 67); } u.sort((a, b) => a - b);
    const d = i => i < 2 ? (i < 0 || i >= M ? 0 : Math.max(0, Math.log((pu[i] / rp + .05) / .05)) + Math.max(0, Math.log((hi[i] / rh + .05) / .05))) : Math.max(0, Math.log((pu[i] / rp + .05) / (pu[i - 2] / rp + .05))) + Math.max(0, Math.log((hi[i] / rh + .05) / (hi[i - 2] / rh + .05)));
    for (const i of u) { let b = 0, bi = i; for (let j = Math.max(0, i - 5); j < Math.min(M, i + 7); j++) { const v = d(j); if (v > b) { b = v; bi = j; } } kt.push((bi - .5) * DT); ks.push(up[i]); } }
  const som = ks.reduce((a, b) => a + b, 0) + 1e-9, mod = (a, b) => ((a % b) + b) % b, rond = (x, p) => mod(x + p / 2, p) - p / 2;
  const fase = (bpm, T, S, fijn) => { const p = 60 / bpm, m = Math.round(p / .0025), h = new F32(m); for (let i = 0; i < T.length; i++) h[Math.floor(mod(T[i] / p, 1) * m) % m] += S[i]; let c = 0, b = 0, bi = 0; for (let j = -5; j < 5; j++) c += h[mod(j, m)]; for (let i = 0; i < m; i++) { if (c > b) { b = c; bi = i; } c += h[(i + 5) % m] - h[mod(i - 5, m)]; } if (!fijn) return b; let f = bi / m * p, a = 0, w = 0; for (let i = 0; i < T.length; i++) { const e = rond(T[i] - f, p); if (Math.abs(e) < .03) { a += e * S[i]; w += S[i]; } } return [mod(f + (w ? a / w : 0), p), b]; };
  // --- BPM: autocorrelatie voor het bereik, daarna de bundeling van de kicks op de honderdste
  const on = new F32(n); for (let i = 2; i < n; i++) on[i] = Math.max(0, low[i] - low[i - 2]) + .6 * Math.max(0, high[i] - high[i - 2]);
  const mL = 1000, ac = new F32(mL + 2); for (let L = 25; L <= mL; L++) { let s = 0; for (let i = 0; i + L < n; i += 2) s += on[i] * on[i + L]; ac[L] = s / Math.max(1, n - L); }
  const at = x => { const i = Math.floor(x), f = x - i; return i < mL ? ac[i] * (1 - f) + ac[i + 1] * f : 0; }, kam = b => { const g = 60 / b / HOP; let s = 0, w = 0; for (const m of [1, 2, 3, 4, 8, 16]) if (g * m < mL) { s += at(g * m); w++; } return s / w * Math.exp(-(((b - 155) / 60) ** 2)); };
  let bpm = 150; { let kb = 0, kbb = 150; for (let b = 100; b <= 220; b += .1) { const v = kam(b); if (v > kb) { kb = v; kbb = b; } }
    let best = 0; bpm = kbb; if (kt.length > 20) { const st = Math.min(.05, 1.2 / Math.max(60, dur) * 5); for (let b = 100; b <= 220; b += st) { const v = fase(b, kt, ks) / som * (.35 + .65 * Math.min(1, Math.max(kam(b - .15), kam(b), kam(b + .15)) / (kb + 1e-12))) * Math.exp(-(((b - 155) / 90) ** 2)); if (v > best) { best = v; bpm = b; } }
      let q = 0; const c0 = bpm; for (let b = c0 - .4; b <= c0 + .4; b += .01) { const v = fase(b, kt, ks); if (v > q) { q = v; bpm = b; } } const c1 = []; for (let b = bpm - .06; b <= bpm + .06; b += .01) if (fase(b, kt, ks) > q * .985) c1.push(b); bpm = c1.length ? c1.reduce((a, b) => a + b, 0) / c1.length : bpm; let h = [Math.round(bpm), Math.round(bpm * 2) / 2]; for (const r of h) if (Math.abs(r - bpm) < .3 && (fase(r, kt, ks) * 1.12 > q || fase(r, kt, ks) + .05 * som > q)) { bpm = r; break; } } }
  bpm = Math.round(bpm * 100) / 100; const p = 60 / bpm;
  // --- Fase: kandidaten uit het histogram, gekozen op het profiel van een kick (smalle klik, body, daarna pas het laag)
  let off = 0;
  if (kt.length > 8) {
    const C = []; let T = kt, S = ks; for (let r = 0; r < 4; r++) { const [f, c] = fase(bpm, T, S, 1); C.push([f, c / som]); const k = T.map((t, i) => i).filter(i => Math.abs(rond(T[i] - f, p)) > .035); T = k.map(i => T[i]); S = k.map(i => S[i]); if (S.reduce((a, b) => a + b, 0) < .12 * som) break; }
    const nb = Math.max(1, Math.floor(dur / p) - 1), m = Math.floor(p / DT), en = new F32(nb); for (let b = 0; b < nb; b++) { let s = 0, c = 0; for (let i = Math.floor(b * p / DT); i <= (b + 1) * p / DT && i < M; i++) { s += lo[i]; c++; } en[b] = s / (c || 1); } const gr = pct(en, .4), I = []; for (let b = 0; b < nb; b++) if (en[b] > gr) I.push(b); if (!I.length) I.push(0);
    const vouw = x => { const o = new F32(m), v = new F32(I.length); let mx = 1e-9; for (let j = 0; j < m; j++) { for (let q = 0; q < I.length; q++) { const t = (I[q] + j / m) * p / DT - .5, a = cl(Math.floor(t), 0, M - 2), f = cl(t - a, 0, 1); v[q] = x[a] * (1 - f) + x[a + 1] * f; } v.sort(); o[j] = v[v.length >> 1]; if (o[j] > mx) mx = o[j]; } return o.map(q => q / mx); }, PR = { l: vouw(lo), p: vouw(pu), h: vouw(hi) };
    const g = (q, f, a, z, mn) => { let s = 0, c = 0, w = 9; for (let i = Math.trunc((f + a / 1000) / DT); i <= Math.trunc((f + z / 1000) / DT); i++) { const v = PR[q][mod(Math.trunc(i * m / (p / DT)), m)]; s += v; c++; if (v < w) w = v; } return mn ? w : s / c; };
    const K = C.map(([f, c]) => [.7 * c + .7 * Math.max(0, g('h', f, 0, 15) - .5 * g('h', f, -40, -12) - .5 * g('h', f, 35, 75)) + .9 * Math.max(0, g('p', f, 10, 45) - .5 * g('p', f, -40, -8) - .5 * g('p', f, 90, 150)) + .5 * (g('l', f, 60, 140) - g('l', f, -10, 45, 1)), f]).sort((a, b) => b[0] - a[0]);
    off = K[0][1]; if (K.length > 1 && K[0][0] - K[1][0] < .35) { const r = f => { const D = nov(f, nb, 2); return Array.from(D).sort((a, b) => b - a).slice(0, 14).reduce((a, b) => a + b, 0) / 14; }; if (r(K[1][1]) > r(K[0][1]) + .05) off = K[1][1]; }
  }
  // Sterkte van de overgang op elke tel (w beats ervoor tegen erna)
  function nov(f, nb, w) { const D = new F32(nb); for (const x of [lo, pu, hi, fu]) { const r = pct(x, .95) + 1e-9, c = new Float64Array(M + 1); for (let i = 0; i < M; i++) c[i + 1] = c[i] + Math.log(x[i] / r + .03); const a = t => c[cl(Math.trunc(t / DT), 0, M)]; for (let b = 4; b < nb - 4; b++) { const t = f + b * p; D[b] += Math.abs(a(t + w * p) - 2 * a(t) + a(t - w * p)) / (w * p / DT); } } return D; }
  if (p - off < .012) off -= p; // eerste tel hooguit 12 ms voor het begin
  const N = Math.max(0, Math.floor((n * HOP - off) / p)), D = nov(off, N, 4);
  let bo = 0; { const top = Array.from(D).sort((a, b) => b - a)[Math.min(24, N >> 3) - 1] || 0, m = [0, 0, 0, 0]; let s = 1e-9; for (let b = 0; b < N; b++) if (D[b] >= top) { m[b % 4] += D[b] * D[b]; s += D[b] * D[b]; } if (Math.abs(off) < .013) m[0] += .3 * s; bo = m.indexOf(Math.max(...m)); }
  const start = off + bo * p, bars = Math.max(0, Math.floor((N - bo) / 4));
  // --- Per maat: niveau, kickgelijkenis, tonaliteit
  const cum = x => { const c = new Float64Array(x.length + 1); for (let i = 0; i < x.length; i++) c[i + 1] = c[i] + x[i]; return c; };
  const perBeat = (x, dt, sh) => { const c = cum(x), o = new F32(N), I = b => cl(Math.trunc((off + sh + b * p) / dt), 0, x.length); for (let b = 0; b < N; b++) o[b] = (c[I(b + 1)] - c[I(b)]) / Math.max(1, I(b + 1) - I(b)); return o; }, norm = o => { const q = pct(o, .85) + 1e-9; return o.map(v => v / q); };
  const maat = o => { const r = new F32(bars); for (let b = 0; b < bars; b++) for (let j = 0; j < 4; j++) r[b] += o[bo + 4 * b + j] / 4; return r; };
  const fb = perBeat(fu, DT, 0), l = maat(norm(perBeat(lo, DT, 0))), fmt = maat(norm(fb)), TT = maat(perBeat(ton, FH / sd, -.085)), FF = maat(perBeat(flat, FH / sd, -.085)), HH = maat(norm(perBeat(harE, FH / sd, -.085)));
  const onb = new Uint8Array(N); { const ok = []; kt.forEach((t, i) => { const b = Math.round((t - off) / p); if (b >= 0 && b < N && Math.abs(t - off - b * p) < .03) ok.push([b, ks[i]]); }); const ref = ok.length > 10 ? pct(ok.map(q => q[1]), .5) : pct(ks, .5) || 1; for (const [b, s] of ok) if (s >= .35 * ref) onb[b] = 1; }
  const on4 = new F32(bars), J = new F32(bars); for (let b = 0; b < bars; b++) for (let j = 0; j < 4; j++) on4[b] += onb[bo + 4 * b + j];
  if (N > 8) { const w = 29, V = 3 * w, X = new F32(N * V), bn = [lo, pu, hi].map(x => { const r = pct(x, .95) + 1e-9; return x.map(v => Math.log(v / r + .05)); }); for (let b = 0; b < N; b++) for (let q = 0; q < 3; q++) { let s = 0; const o = b * V + q * w, x = bn[q]; for (let i = 0; i < w; i++) { const t = (off + b * p + (i - 9) * DT) / DT - .5, a = cl(Math.floor(t), 0, M - 2), f = cl(t - a, 0, 1); s += X[o + i] = x[a] * (1 - f) + x[a + 1] * f; } s /= w; for (let i = 0; i < w; i++) X[o + i] -= s; }
    const lu = pct(fb, .6), I = []; for (let b = 0; b < N; b++) if (fb[b] >= lu) I.push(b); const Zz = new F32(V), v = new F32(I.length); for (let i = 0; i < V; i++) { for (let q = 0; q < I.length; q++) v[q] = X[I[q] * V + i]; v.sort(); Zz[i] = v[v.length >> 1]; }
    const nm = (o, X) => { let s = 0; for (let i = 0; i < V; i++) s += X[o + i] * X[o + i]; return Math.sqrt(s); }, dot = o => { let s = 0; for (let i = 0; i < V; i++) s += X[o + i] * Zz[i]; return s; };
    for (let r = 0; r < 2; r++) { const c = I.map(b => dot(b * V) / (nm(b * V, X) + 1e-9)), g = pct(c, .5), U = I.filter((b, i) => c[i] > g); if (!U.length) break; Zz.fill(0); for (const b of U) for (let i = 0; i < V; i++) Zz[i] += X[b * V + i] / U.length; }
    const z2 = nm(0, Zz) ** 2 + 1e-9; for (let b = 0; b < bars; b++) for (let j = 0; j < 4; j++) J[b] += dot((bo + 4 * b + j) * V) / z2 / 4; }
  // --- Kickmaten naar secties
  const gem = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i]; return s / Math.max(1, b - a); }, k = [], raw = []; for (let b = 0; b < bars; b++) { const o3 = (on4[Math.max(0, b - 1)] + on4[b] + on4[Math.min(bars - 1, b + 1)]) / 3; raw.push(+((J[b] >= .45 && l[b] >= .27) || (J[b] >= .33 && on4[b] >= 3 && l[b] >= .45) || (on4[b] >= 2 && l[b] >= .45 && o3 >= 2.6) || (fmt[b] >= .85 && l[b] >= .75))); k.push(raw[b]); }
  for (let b = 1; b < bars - 1; b++) if (raw[b - 1] === raw[b + 1]) k[b] = raw[b - 1]; if (bars > 2) k[0] = k[1];
  const runs = () => { const r = []; for (let b = 0; b < bars; b++) { const e = r[r.length - 1]; if (e && e[2] === k[b]) e[1] = b + 1; else r.push([b, b + 1, k[b]]); } return r; }, lk = pct(Array.from(l).filter((_, b) => k[b]), .5) || 1;
  for (const [a, b, y] of runs()) if (y && a > 0 && b < bars && b - a < 4 && gem(l, a, b) < .6 * lk) k.fill(0, a, b);
  { const r = runs(); for (let i = 1; i < r.length - 1; i++) { const [a, b, y] = r[i]; if (y && b - a < 4 && r[i - 1][1] - r[i - 1][0] >= 4 && r[i + 1][1] - r[i + 1][0] >= 4 && gem(J, a, b) < .6) k.fill(0, a, b); } }
  const rr = runs(), E = (a, b) => .5 * gem(fmt, a, b) + .5 * gem(l, a, b), mx = Math.max(.01, ...rr.filter(r => r[2] && r[1] - r[0] >= 4).map(r => E(r[0], r[1]))), S = [];
  rr.forEach(([a, b, x], i) => {
    const L = b - a, e = E(a, b), last = i === rr.length - 1, nx = rr[i + 1];
    if (x) {
      const pl = i ? rr[i - 1][1] - rr[i - 1][0] : 0, vd = S.length > 1 && S.slice(-3).some(q => q[2] === 'drop' && a - q[1] <= 2); let t = (pl >= 2 && e > mx * .74) || (pl >= 4 && L >= 8 && e > mx * .66) || (vd && e > mx * .8) ? 'drop' : 'groove';
      if (!i) { t = 'intro'; let c = 0; for (let z = 4; z < L - 7 && !c; z++) if (E(z, z + 4) > .8 * mx && E(0, z) < .6 * mx) c = z; if (!c) for (let z = 4; z < Math.min(17, L - 7) && !c; z++) if (l[z - 1] < .55 * l[z] && z % 4 === 0 && E(z, z + 4) > .8 * mx && b - z >= 12 && E(0, z) < .85 * E(z, b)) c = z; if (c && E(c, b) > .66 * mx) { const u = c >= 8 ? 4 : c >> 1; S.push([0, c - u, 'intro'], [c - u, c, 'build'], [c, b, 'drop']); return; } }
      if (last && t !== 'drop') t = i ? 'outro' : 'groove';
      if (t === 'drop' && L > 40) S.push([a, a + 32, 'drop'], [a + 32, b, last && E(a + 32, b) < .66 * mx ? 'outro' : 'groove']); else S.push([a, b, t]); return;
    }
    let u = 0; if (nx && nx[1] - nx[0] >= 4) { u = L >= 16 ? 8 : L >= 8 ? 4 : L >= 4 ? 2 : 1; if (L >= 8) { const d = q => D[bo + 4 * (b - q)] || 0; for (const q of [4, 8]) if (q !== u && q <= L / 2 && d(q) > 1.35 * d(u)) { u = q; break; } } }
    if (L === 1 && u) { S.push([a, b, 'build']); return; }
    const z = b - u; if (z > a) { let kc = 0; for (let q = a; q < z; q++) if ((J[q] >= .4 && l[q] > .2) || (on4[q] >= 3 && l[q] > .4)) kc++; const mel = z - a >= (!i || last ? 8 : 2) && kc / (z - a) < .15 && gem(HH, a, z) >= .35 && (gem(TT, a, z) - .52) / .08 + (.24 - gem(FF, a, z)) / .08 > 0; S.push([a, z, mel ? 'melo' : !i ? 'intro' : last ? 'outro' : 'break']); } if (u) S.push([z, b, 'build']);
  });
  const sec = []; for (const s of S) { const q = sec[sec.length - 1]; if (q && q[2] === s[2] && s[2] !== 'drop') q[1] = s[1]; else sec.push(s); }
  if (!sec.length) sec.push([0, Math.max(1, bars), 'groove']);
  // --- Golfvorm en omhullenden, gelijk aan versie 1
  const WW = 1600, wave = new F32(WW), bass = new F32(WW); let mw = 1e-9; for (let x = 0; x < WW; x++) { const a = Math.floor(x / WW * n), z = Math.max(a + 1, Math.floor((x + 1) / WW * n)); let q = 0, u = 0, f = 0; for (let i = a; i < z && i < n; i++) { if (peak[i] > q) q = peak[i]; u += low[i]; f += full[i]; } wave[x] = q * .35 + f / (z - a) * 1.5; bass[x] = Math.min(1, u / (f || 1) * 1.3); if (wave[x] > mw) mw = wave[x]; } for (let x = 0; x < WW; x++) wave[x] /= mw;
  const ml = pct(low, .97) || 1e-6, mh = pct(high, .97) || 1e-6, env = low.map(v => Math.min(1, v / ml)), henv = high.map(v => Math.min(1, v / mh));
  return { bpm, off: Math.max(0, start), dur: n * HOP, bars: Math.max(1, bars), sections: sec.map(s => ({ b0: s[0] * 4, b1: s[1] * 4, type: s[2] })), wave, bass, env, henv, hop: HOP };
};
AL.analyse = kern;

// Zelfde analyse buiten de hoofdthread. Let op: de samples verhuizen mee (geen kopie), gebruik mono daarna niet meer.
AL.analyseAsync = (mono, sr) => new Promise((goed, fout) => {
  const hier = () => { try { goed(kern(mono, sr)); } catch (e) { fout(e); } }; let W, url, klaar = false, weg = false, tik;
  const op = () => { klaar = true; clearTimeout(tik); if (W) W.terminate(); if (url) URL.revokeObjectURL(url); };
  try {
    url = URL.createObjectURL(new Blob([`const kern=${kern.toString()};onmessage=e=>{const{m,sr}=e.data;try{const r=kern(m,sr);postMessage({r},[r.wave.buffer,r.bass.buffer,r.env.buffer,r.henv.buffer])}catch(x){postMessage({fout:String(x&&x.message||x)})}};postMessage({er:1})`], { type: 'text/javascript' }));
    W = new Worker(url);
    W.onmessage = e => { if (klaar) return; const d = e.data; if (d.er) { clearTimeout(tik); weg = true; W.postMessage({ m: mono, sr }, mono.byteLength === mono.buffer.byteLength ? [mono.buffer] : []); return; } op(); d.r ? goed(d.r) : fout(new Error(d.fout)); };
    W.onerror = e => { if (klaar) return; if (e.preventDefault) e.preventDefault(); op(); weg ? fout(new Error(e.message || 'analyse mislukt')) : hier(); };
    tik = setTimeout(() => { if (!klaar && !weg) { op(); hier(); } }, 2500);
  } catch (e) { if (!klaar) { op(); hier(); } }
});
}
