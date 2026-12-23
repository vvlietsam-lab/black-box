// Welke track speelt er en waar? Herkenning tegen een eigen bank van vingerafdrukken (pieken in tijd en toonhoogte).
if (typeof window === 'undefined') globalThis.window = globalThis;
window.AL = window.AL || {};
{
const SR = 11025, NF = 1024, HOP = 128, FPS = SR / HOP, MID = NF / 2 / SR, OCT = 48, F0 = 200; // toonhoogte in stappen van een kwart halve toon vanaf 200 Hz
const BND = [60, 115, 170], K0 = 39, K1 = 930, W = 5, RAND = 20;
const KR = 3, BR = 64, KQ = 7, KS = 2, BQ = 16; // bank: 3 pieken per band per 64 frames (~16/s); live: 7 per 16 frames, waarvan 2 om mee te zoeken (1 als er al een track vaststaat)
const DT0 = 8, DTS = 3, NDT = 12, DC = 72, NC = 114, FAN = 4, NBK = NC * DC * NDT; // sleutel van een piekpaar
// Zoekklassen: toonhoogte schuift mee met het tempo (zonder key lock) of staat vast (met key lock)
const KL = [-3, -2, -1, 0, 1, 2, 3].map(s => ({ s, r: Math.pow(2, -s * 2 / OCT), lock: 0 })).concat([.945, 1.055].map(r => ({ s: 0, r, lock: 1 }))), NK = KL.length;

const mkFFT = n => { const c = new Float32Array(n / 2), s = new Float32Array(n / 2), r = new Uint16Array(n), b = Math.log2(n);
  for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = -Math.sin(2 * Math.PI * i / n); }
  for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < b; j++) q |= ((i >> j) & 1) << (b - 1 - j); r[i] = q; }
  return (R, I) => { for (let i = 0; i < n; i++) { const j = r[i]; if (j > i) { let t = R[i]; R[i] = R[j]; R[j] = t; t = I[i]; I[i] = I[j]; I[j] = t; } }
    for (let L = 1; L < n; L <<= 1) { const st = n / (2 * L); for (let k = 0; k < L; k++) { const wr = c[k * st], wi = s[k * st]; for (let i = k; i < n; i += 2 * L) { const j = i + L, xr = R[j] * wr - I[j] * wi, xi = R[j] * wi + I[j] * wr; R[j] = R[i] - xr; I[j] = I[i] - xi; R[i] += xr; I[i] += xi; } } } }; };

// Voorkant: geluid -> 11025 Hz -> spectrum elke 11,6 ms -> pieken, per band de sterkste van elk blok
class Oor {
  constructor(sr, blok, uit) {
    this.blok = blok; this.uit = uit; this.stap = sr / SR; const fc = Math.min(.46, .46 / this.stap), H = this.H = Math.ceil(10 * Math.max(1, this.stap));
    this.tap = Array.from({ length: 65 }, (_, p) => { const f = p / 64, h = new Float32Array(2 * H); let s = 0; for (let i = 0; i < 2 * H; i++) { const x = i - H + 1 - f, w = .5 + .5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, x / H))); h[i] = w * (x ? Math.sin(2 * Math.PI * fc * x) / (Math.PI * x) : 2 * fc); s += h[i]; } for (let i = 0; i < 2 * H; i++) h[i] /= s; return h; });
    this.in = new Float32Array(16384); this.n = H; this.p = H - 1; // begin met stilte, zodat monster 0 op tijd 0 valt
    this.x = new Float32Array(NF + 2 * HOP); this.xn = 0; this.fr = 0; this.S = Array.from({ length: 16 }, () => new Float32Array(1024)); this.R = new Float32Array(2048); this.I = new Float32Array(2048);
    this.fft = Oor.fft = Oor.fft || mkFFT(2048); this.win = Float32Array.from({ length: NF }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / NF)); this.bak = [[], [], [], []]; this.bi = 0;
  }
  push(m) {
    const H = this.H, st = this.stap, x = this.x;
    for (let a = 0; a < m.length;) {
      const n = Math.min(m.length - a, this.in.length - this.n), g = this.in; g.set(m.subarray(a, a + n), this.n); a += n; this.n += n;
      let p = this.p; for (; p + H < this.n; p += st) { const i = Math.floor(p), h = this.tap[Math.round((p - i) * 64)], o = i - H + 1; let s = 0; for (let j = 0, z = 2 * H; j < z; j++) s += g[o + j] * h[j]; x[this.xn++] = s === s ? s : 0; if (this.xn === NF + HOP) this.twee(); }
      const w = Math.max(0, Math.floor(p) - H); g.copyWithin(0, w, this.n); this.n -= w; this.p = p - w;
    }
  }
  // Twee frames in één FFT
  twee() {
    const { x, win, R, I, S, fr } = this; R.fill(0); I.fill(0); for (let i = 0; i < NF; i++) { R[i] = x[i] * win[i]; I[i] = x[i + HOP] * win[i]; } this.fft(R, I);
    const a = S[fr & 15], b = S[(fr + 1) & 15]; for (let k = K0 - RAND; k < K1 + RAND; k++) { const m = 2048 - k, p = R[k] + R[m], q = I[k] - I[m], r = I[k] + I[m], s = R[m] - R[k]; a[k] = p * p + q * q; b[k] = r * r + s * s; }
    x.copyWithin(0, 2 * HOP, NF + HOP); this.xn = NF - HOP; this.fr += 2; for (let t = fr - W; t < fr - W + 2; t++) if (t >= 0) this.piek(t);
  }
  piek(t) {
    const S = this.S, a = S[t & 15], n = Math.floor(t / this.blok); if (n !== this.bi) { this.klaar(); this.bi = n; }
    for (let k = K0; k < K1; k++) {
      const v = a[k]; if (v < 1e-3 || v <= a[k - 1] || v < a[k + 1]) continue; const r = Math.max(2, Math.round(k * .0905)); let ok = 1; for (let d = 2; d <= r; d++) if (a[k - d] > v || a[k + d] > v) { ok = 0; break; } if (!ok) continue;
      const q = r >> 1; for (let d = 1; d <= W && ok; d++) { const p = S[(t - d) & 15], w = S[(t + d) & 15]; for (let j = k - q; j <= k + q; j++) if (p[j] >= v || w[j] > v) { ok = 0; break; } } if (!ok) continue;
      const lg = x => Math.log(x + 1e-9), l = lg(a[k - 1]), h = lg(a[k + 1]), u = lg(v), c = OCT * Math.log2((k + .5 * (l - h) / (l - 2 * u + h)) * SR / 2048 / F0), pt = lg(S[(t - 1) & 15][k]), nt = lg(S[(t + 1) & 15][k]), e = .5 * (pt - nt) / (pt - 2 * u + nt - 1e-9);
      if (c >= 0 && c < 226) this.bak[c < BND[0] ? 0 : c < BND[1] ? 1 : c < BND[2] ? 2 : 3].push({ t: t + (e > -1 && e < 1 ? e : 0), c, v });
    }
  }
  klaar() { const o = []; for (const b of this.bak) { b.sort((p, q) => q.v - p.v); this.uit(b, o); b.length = 0; } this.uit(null, o, (this.bi + 1) * this.blok); }
}

const naar64 = u => { if (typeof Buffer !== 'undefined') return Buffer.from(u.buffer, u.byteOffset, u.length).toString('base64'); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
const van64 = s => { if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(s, 'base64')); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

// Vingerafdruk van een hele track: per piek 2 bytes (frames sinds de vorige, toonhoogte)
AL.vingerMaak = (mono, sr) => {
  const P = [], oor = new Oor(sr, BR, (b, o, z) => { if (b) for (const p of b.slice(0, KR)) { if (p.v > .5) P.push(p); } });
  for (let i = 0; i < mono.length; i += 8192) oor.push(mono.subarray(i, i + 8192)); oor.push(new Float32Array(Math.ceil(sr * .3))); oor.klaar();
  P.forEach(p => { p.t = Math.max(0, Math.round(p.t)); }); P.sort((a, b) => a.t - b.t || a.c - b.c); const u = []; let v = 0; for (const p of P) { let d = p.t - v; while (d > 254) { u.push(254, 255); d -= 254; } u.push(d, Math.min(254, Math.round(p.c))); v = p.t; }
  return { d: +(mono.length / sr).toFixed(2), n: u.length, b: naar64(Uint8Array.from(u)) };
};
// Alles samen: [{f, d, n, b}] -> {v, f, d, n, b}
AL.vingerBank = l => { const t = l.map(x => van64(x.b)), u = new Uint8Array(t.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of t) { u.set(x, p); p += x.length; } return { v: 1, f: l.map(x => x.f), d: l.map(x => x.d), n: t.map(x => x.length), b: naar64(u) }; };

// Zoekindex: piekparen per sleutel
class Index {
  constructor(bank) {
    const u = van64(bank.b), max = u.length >> 1, T = new Int32Array(max + 1), C = new Uint8Array(max + 1), tr = this.tr = []; let n = 0, g = 2000, p = 0;
    bank.f.forEach((f, i) => { const a = n, g0 = g; let t = 0; for (const z = p + bank.n[i]; p < z; p += 2) { t += u[p]; if (u[p + 1] === 255) continue; T[n] = g0 + t; C[n++] = u[p + 1]; } tr.push({ f, d: bank.d[i], a, z: n, g: g0, e: g0 + t }); g = g0 + Math.ceil(bank.d[i] * FPS) + 2000; });
    this.T = T; this.C = C; this.n = n; this.len = g; const B = this.B = new Uint32Array(NBK + 1); let E = null;
    for (let r = 0; r < 2; r++) { for (const q of tr) for (let i = q.a; i < q.z; i++) { let f = 0; for (let j = i + 1; j < q.z && f < FAN; j++) { const d = T[j] - T[i]; if (d < DT0) continue; const b = ((d - DT0) / DTS) | 0; if (b >= NDT) break; const c = (C[j] - C[i] + DC) >> 1; if (c < 0 || c >= DC) continue; f++; const s = ((C[i] >> 1) * DC + c) * NDT + b; if (r) E[--B[s]] = T[i]; else B[s]++; } }
      if (!r) { let s = 0; for (let i = 0; i <= NBK; i++) { s += B[i]; B[i] = s; } E = this.E = new Uint32Array(s); } }
  }
  track(g) { let a = 0, z = this.tr.length - 1; while (a < z) { const m = (a + z + 1) >> 1; if (this.tr[m].g - 300 <= g) a = m; else z = m - 1; } return this.tr[a]; }
  eerste(g) { let a = 0, z = this.n; while (a < z) { const m = (a + z) >> 1; if (this.T[m] < g) a = m + 1; else z = m; } return a; }
}

const PN = 4096, PM = PN - 1, ZON = 10.5, QN = 1024, HB = 17, HN = 1 << HB, TOL = 1.6, TOC = 1.1, P0 = .08, MAXB = 1500, HALF = Math.pow(.5, 1 / (2.2 * FPS)), ONT = Float32Array.from({ length: 2048 }, (_, i) => Math.pow(HALF, i));
AL.Herken = class {
  constructor(bank) { this.ix = [new Index(bank)]; this.extra = []; this.reset(); }
  // Eigen tracks erbij: v = AL.vingerMaak(...), kleine tweede index zodat dit vlot blijft
  voegToe(f, v) { this.extra = this.extra.filter(x => x.f !== f); this.extra.push({ f, d: v.d, b: v.b }); this.ix[1] = new Index(AL.vingerBank(this.extra)); for (const [t, e] of this.per) if (e.s.ix !== this.ix[0]) this.per.delete(t); this.stem(1); }
  stem(i) { const v = this.hv || (this.hv = []); v[i] = { k: new Int32Array(HN).fill(-1), v: new Float32Array(HN), t: new Int32Array(HN), g: new Int32Array(HN) }; }
  reset() { this.oor = null; this.sr = 0; this.T0 = null; this.sm = 0; this.PT = new Float32Array(PN); this.PC = new Float32Array(PN); this.PZ = new Uint8Array(PN); this.PU = new Uint8Array(PN); this.pn = 0; this.tn = new Float32Array(260); this.FI = new Int32Array(QN); this.nu = 0; this.q0 = 0; this.hv = []; this.ix.forEach((_, i) => this.stem(i)); this.wie = this.twee = null; this.per = new Map(); this.gezien = -1; this.al = []; }
  push(m, sr, t) {
    if (sr !== this.sr) { this.reset(); this.sr = sr; this.oor = new Oor(sr, BQ, (b, o, z) => { if (b) b.slice(0, KQ).forEach((p, i) => { p.z = i < 1 ? 2 : i < KS ? 1 : 0; o.push(p); }); else this.blok(o, z); }); }
    const nu = this.sm / sr; if (t !== undefined && t !== null && t === t) { if (this.T0 === null) this.T0 = t; else { const d = t - nu - this.T0; if (Math.abs(d) > .08) this.gat(d); else this.T0 += d * .02; } } else if (this.T0 === null) this.T0 = 0;
    this.sm += m.length; this.oor.push(m);
  }
  gat(d) { if (d > 0 && d < 8) { const n = Math.round(d * this.sr); this.sm += n; this.oor.push(new Float32Array(n)); } else this.T0 += d; }
  // Elke 16 frames (186 ms): sporen bijwerken, dan zoeken met wat nog niet verklaard is
  blok(o, z) {
    const { FI, PT } = this, van = this.nu; o.sort((a, b) => a.t - b.t); let i = 0;
    for (let t = van; t < z; t++) { FI[t & (QN - 1)] = this.pn; while (i < o.length && (o[i].t < t + .5 || t === z - 1)) { const p = o[i++], j = this.pn++ & PM; PT[j] = p.t; this.PC[j] = p.c; this.PZ[j] = p.z; this.PU[j] = 0; } }
    this.nu = z; if (o.length > 5) this.gezien = z; const N = this.tn; N.fill(0); for (let j = this.fi(z - 430); j < this.pn; j++) N[Math.round(this.PC[j & PM]) + 2]++; /* hoe vaak klonk elke toon de laatste 5 s */ for (const e of [...this.per.values()].sort((a, b) => (b === this.wie) - (a === this.wie) || b.st - a.st)) this.volg(e.s); this.zoek(van); this.kies();
  }
  fi(t) { return t >= this.nu ? this.pn : this.FI[Math.max(t, this.nu - QN + 40, 0) & (QN - 1)]; } // eerste piek vanaf frame t
  // Hoe goed past track-positie g (op tijd nu) met tempo r en verstemming h op de laatste w frames? Zoekt ook tempo (±G stappen) en plaats (±D frames) af
  meet(ix, tr, g, r, h, w, G, D, GS, TOC) {
    const { T, C } = ix, { PT, PC, nu } = this, a = Math.max(tr.g, g - w * r), H = this.hist = this.hist || new Float32Array(2048), HC = this.hisc = this.hisc || new Float32Array(2048), n = 2 * D + 1; H.fill(0, 0, n * (2 * G + 1)); HC.fill(0, 0, n * (2 * G + 1)); let m = 0;
    for (let i = Math.max(tr.a, ix.eerste(a)); i < tr.z; i++) { const x = (T[i] - g) / r; if (x > -1) break; m++; const lo = C[i] - h - TOC, hi = lo + 2 * TOC, y = nu + x, t0 = Math.floor(y) - D - G;
      for (let j = this.fi(t0), z = this.fi(t0 + 2 * (D + G) + 2); j < z; j++) { const c = PC[j & PM]; if (c < lo || c > hi) continue; const d = PT[j & PM] - y; for (let q = -G; q <= G; q++) { const k = Math.round(d + x * q * GS) + D; if (k >= 0 && k < n) { H[(q + G) * n + k]++; HC[(q + G) * n + k] += c - lo - TOC; } } } }
    let b = 0, bq = 0, bd = 0, s = 0; for (let q = 0; q <= 2 * G; q++) for (let j = 0; j < n; j++) { const y = q * n + j, v = H[y] + (j ? H[y - 1] : 0) + (j < n - 1 ? H[y + 1] : 0); s += v; const u = v - Math.abs(q - G) * .01 - Math.abs(j - D) * .001; if (u > b) { b = u; bq = q - G; bd = j - D; } }
    const p0 = Math.max(.04, (s - b) / Math.max(1, n * (2 * G + 1) - 1) / Math.max(1, m)); const y = (bq + G) * n + bd + D, hh = H[y] + (bd > -D ? H[y - 1] : 0) + (bd < D ? H[y + 1] : 0), hc = (HC[y] + (bd > -D ? HC[y - 1] : 0) + (bd < D ? HC[y + 1] : 0)) / (hh || 1); b = Math.min(m, Math.round(b)); return { m, h: hc, d: bd, q: bq, f: m ? b / m : 0, z: (b - m * p0) / Math.sqrt(m * p0 * (1 - Math.min(.9, p0)) + 1) };
  }
  zoek(van) {
    const { PT, PC, PU, PZ, nu } = this, kan = [], A = [], mz = this.wie && this.wie.st > .6 ? 2 : 1;
    for (let j = this.fi(van - DT0 - DTS * NDT); j < this.pn; j++) { const k = j & PM; if (PZ[k] >= mz && !PU[k]) A.push(k); }
    this.ix.forEach((ix, xi) => {
      const { B, E } = ix, { k: Vk, v: Vv, t: Vt, g: Vg } = this.hv[xi], nieuw = new Set();
      for (const j of A) { const qt = PT[j], qc = PC[j]; if (qt < van - .5) continue;
        for (const i of A) { const d = qt - PT[i]; if (d < DT0 - 1) break; if (d > DT0 + DTS * NDT + 2) continue; const dc = Math.round(qc - PC[i] + DC) >> 1; if (dc < 0 || dc >= DC) continue; const c0 = Math.round(PC[i]) >> 1, na = nu - PT[i];
          for (let k = 0; k < NK; k++) { const K = KL[k], c1 = c0 + K.s; if (c1 < 0 || c1 >= NC) continue; const r = K.r, u = (d * r - DT0) / DTS, b0 = Math.floor(u - .2), b1 = Math.floor(u + .2);
            for (let b = b0 < 0 ? 0 : b0; b <= b1 && b < NDT; b++) { const y = (c1 * DC + dc) * NDT + b, e0 = B[y], e1 = B[y + 1]; if (e1 - e0 > MAXB) continue; const pr = PT[i] * r, gr = Math.round(na * r);
              for (let e = e0; e < e1; e++) { const g = E[e], key = (Math.floor((g - pr) / 16) & 0xffffff) * NK + k, x = Math.imul(key, 0x9E3779B1) >>> (32 - HB), l = nu - Vt[x]; let v = l < 1024 ? Vv[x] * ONT[l] : 0;
                if (Vk[x] !== key) { if (v > 1.5) continue; v = 0; } Vk[x] = key; Vv[x] = ++v; Vt[x] = nu; Vg[x] = g + gr; if (v > 3.5) nieuw.add(x); } } } } }
      for (const x of nieuw) kan.push({ ix, v: Vv[x], g: Vg[x], k: Vk[x] % NK });
    });
    if (!kan.length) return; kan.sort((a, b) => b.v - a.v); const al = this.al = this.al.filter(a => nu - a.t < 1.2 * FPS); let n = 0;
    for (const c of kan) { if (n >= 8) break; const K = KL[c.k], bij = (a, d) => a.ix === c.ix && Math.abs(a.g + (a.t ? (nu - a.t) * a.r : 0) - c.g) < d; const tr = c.ix.track(c.g), oud = this.per.get(tr); if (oud && oud.s.f > .6 && oud.s.zk > 4 || al.some(a => bij(a, 20) && a.k === c.k && c.v < a.v * 1.4)) continue;
      n++; al.push({ ix: c.ix, g: c.g, r: K.r, k: c.k, t: nu, v: c.v }); this.proef(c.ix, tr, c.g, K.r, K.s || K.lock ? (K.lock ? 0 : -OCT * Math.log2(K.r)) : 0); }
  }
  // Kandidaat nameten; goed genoeg wordt een spoor
  proef(ix, tr, g, r, h) {
    // Eerst ruim (tempo ±3%, toonhoogte ruim), dan fijn op een langer stuk
    let b = this.meet(ix, tr, g, r, h, Math.min(2.5 * FPS, this.nu), 6, 20, .005, 1.8); if (b.z < 3) return; r *= 1 - b.q * .005; g -= b.d * r; h -= b.h;
    b = this.meet(ix, tr, g, r, h, Math.min(2.5 * FPS, this.nu), 3, 6, .003, TOC); if (this.nu > 3 * FPS) { const e = this.meet(ix, tr, g, r, h, Math.min(5 * FPS, this.nu), 4, 6, .002, TOC); if (e.z > b.z) { b = e; b.q *= 2 / 3; } }
    if (b.z < 5 || b.f < .22 || b.m < 12) return; r *= 1 - b.q * .003; g -= b.d * r; h -= b.h; const oud = this.per.get(tr); if (oud && oud.s.z > b.z * .87) return;
    const s = { ix, tr, g, r, h, z: b.z, f: b.f, kort: b.f, zk: 0, goed: this.nu, id: this.ids = (this.ids || 0) % 250 + 1 }; this.volg(s, 1); if (oud) { oud.s = s; oud.van = this.nu; } else this.per.set(tr, { s, aan: 0, st: s.kort, w: 0, van: this.nu });
  }
  // Waar in deze track? Legt de laatste w frames langs de hele track; zeldzame tonen tellen zwaarder dan de kick die elke tel terugkomt
  plaats(s, w) {
    const { ix, tr } = s, { PT, PC, nu } = this, n = tr.e - tr.g + 400; if (!tr.cs) { const cs = tr.cs = new Int32Array(258), ci = tr.ci = new Int32Array(tr.z - tr.a); for (let i = tr.a; i < tr.z; i++) cs[ix.C[i] + 1]++; for (let c = 0; c < 257; c++) cs[c + 1] += cs[c]; const p = cs.slice(); for (let i = tr.a; i < tr.z; i++) ci[p[ix.C[i]]++] = ix.T[i] - tr.g + 200; }
    let H = this.ph; if (!H || H.length < n) H = this.ph = new Float32Array(n + 4000); H.fill(0, 0, n); const N = this.cn = this.cn || new Float32Array(260); N.fill(0); const j0 = this.fi(Math.floor(nu - w)), z = this.pn;
    for (let j = j0; j < z; j++) N[Math.round(PC[j & PM]) + 2]++;
    for (let j = j0; j < z; j++) { const k = j & PM, c = PC[k], y = Math.round(c) + 2, u = 1 / (N[y - 1] + N[y] + N[y + 1]), q = c + s.h, dt = s.r * (PT[k] - nu); for (let v = Math.max(0, Math.ceil(q - TOC)), v1 = Math.min(255, Math.floor(q + TOC)); v <= v1; v++) for (let i = tr.cs[v], e = tr.cs[v + 1]; i < e; i++) { const o = Math.round(tr.ci[i] - dt); if (o >= 0 && o < n) H[o] += u; } }
    // De beste plekken precies nameten: gewogen deel van de verwachte pieken dat er echt is
    const S = i => H[i - 1] + H[i] + H[i + 1], L = Math.round(s.g - tr.g + 200), K = []; let b = 0; for (let i = 1; i < n - 1; i++) b = Math.max(b, S(i));
    for (let i = 1; i < n - 1; i++) { const v = S(i); if (v < b * .55 || v < S(i - 1) || v <= S(i + 1) || Math.abs(i - L) < 7) continue; const o = K[K.length - 1]; if (o && i - o.i < 7) { if (v > o.v) { o.i = i; o.v = v; } } else K.push({ i, v }); }
    K.sort((p, q) => q.v - p.v); K.length = Math.min(K.length, 40); const nu0 = this.pas(s, s.g, w); let top = 0; for (const k of K) { k.g = k.i + tr.g - 200; k.f = this.pas(s, k.g, w); top = Math.max(top, k.f); }
    return { nu: nu0, top, k: K.filter(k => k.f > top - .04).sort((p, q) => p.i - q.i), L };
  }
  pas(s, g, w) {
    const { ix, tr } = s, { T, C } = ix, { PT, PC, nu } = this, N = this.cn; let a = 0, b = 0;
    for (let i = Math.max(tr.a, ix.eerste(g - w * s.r)); i < tr.z; i++) { const x = (T[i] - g) / s.r; if (x > -1) break; const c = C[i] - s.h, y = nu + x, t = Math.floor(y), q = Math.max(0, Math.round(c)) + 2, u = 1 / Math.max(1, N[q - 1] + N[q] + N[q + 1]); a += u; for (let j = this.fi(t - 2), z = this.fi(t + 4); j < z; j++) { const k = j & PM; if (Math.abs(PC[k] - c) < TOC && Math.abs(PT[k] - y) < 2.2) { b += u; break; } } }
    return a > 2 ? b / Math.max(a, .3 * w / 5 / 86 * 10) : 0;
  }
  // Spoor bijwerken: voorspellen, treffers zoeken, plaats en tempo bijstellen
  volg(s, eerst) {
    const { ix, tr } = s, { T, C } = ix, { PT, PC, nu } = this; if (!eerst) s.g += BQ * s.r;
    const w = Math.min(nu, 5 * FPS), kw = 1.5 * FPS; let m = 0, n = 0, mk = 0, nk = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, sc = 0, sw = 0, cl = 0, wa = 0, wn = 0; const tref = [];
    for (let i = Math.max(tr.a, ix.eerste(s.g - w * s.r)); i < tr.z; i++) { const x = (T[i] - s.g) / s.r; if (x > -1) break; const c = C[i] - s.h, y0 = nu + x, t0 = Math.floor(y0), ci = Math.max(0, Math.round(c)) + 2, wt = 1 / Math.max(1, this.tn[ci - 1] + this.tn[ci] + this.tn[ci + 1]); m++; wa += wt; const kt = -x < kw; if (kt) mk++; let bp = -1, be = 9;
      for (let j = this.fi(t0 - 2), z = this.fi(t0 + 4); j < z; j++) { const k = j & PM, e = Math.abs(PC[k] - c), y = Math.abs(PT[k] - y0); if (e < TOC && y < TOL && e + y < be) { be = e + y; bp = k; } }
      if (bp >= 0) { n++; wn += wt; if (this.PU[bp] && this.PU[bp] !== s.id) cl++; if (kt) nk++; const y = PT[bp] - y0; sx += x; sy += y; sxx += x * x; sxy += x * y; sc += PC[bp] - c; sw++; if (x > -BQ * 2 - 8) tref.push(bp); } }
    s.f = m ? n / m : 0; s.fw = wa ? wn / wa : 0; const me = m - cl; s.fe = me ? (n - cl) / me : 0; s.ze = (n - cl - me * P0) / Math.sqrt(me * P0 * (1 - P0) + 1); s.kort = mk ? nk / mk : 0; s.m = m; const p0 = P0; s.z = (n - m * p0) / Math.sqrt(m * p0 * (1 - P0) + 1); s.zk = (nk - mk * p0) / Math.sqrt(mk * p0 * (1 - P0) + 1);
    if (s.kort > .3) for (const p of tref) if (!this.PU[p]) this.PU[p] = s.id;
    if (sw > 8) { const mx = sx / sw, my = sy / sw, vx = sxx / sw - mx * mx, b = vx > 100 ? (sxy / sw - mx * my) / vx : 0; s.g -= (my - mx * b) * s.r * .35; s.r *= 1 - Math.max(-.004, Math.min(.004, b)) * .3; s.r = Math.max(.88, Math.min(1.13, s.r)); if (Math.abs(sc / sw) < 1.5) s.h -= sc / sw * .2; }
    if (s.zk > 2.5) s.goed = nu;
  }
  // Per track één spoor: klopt de plek nog, is er gesprongen? Dan de dominante en de tweede track kiezen
  kies() {
    const nu = this.nu, stil = nu - this.gezien > FPS / 2; this.bk = (this.bk || 0) + 1;
    for (const [tr, e] of this.per) {
      let s = e.s; if (nu - s.goed > (stil ? 6 : 3.5) * FPS || s.g > tr.e + 2 * FPS) { this.per.delete(tr); continue; }
      const slecht = s.zk < 3 || s.kort < e.st * .5, jong = nu - e.van < 4 * FPS; e.ref = Math.max(s.kort, (e.ref || 0) * .997); const half = !slecht && s.kort < e.ref * .82; e.sl = slecht ? (e.sl || 0) + 1 : 0;
      if (!stil && (s.z > 7 || e.aan) && (slecht || half || jong || this.bk % 4 === 0)) {
        const w = Math.min(nu, slecht || half ? (1.3 + Math.min(12, e.sl) * .18) * FPS : Math.min(11 * FPS, 2.5 * FPS + nu - e.van)), p = this.plaats(s, w);
        const oudg = s.g, dicht = l => l.reduce((a, k) => Math.abs(k.i - p.L) < Math.abs(a.i - p.L) ? k : a), naar = k => { s.g = k.g; this.volg(s, 1); e.w = 0; };
        if (p.k.length) { if (slecht || half) { const k = dicht(p.k); e.tw = k.f > Math.max(.4, p.nu + .2) ? (e.tw || 0) + 1 : 0; if (e.tw && (k.f > .85 || k.f > .7 && e.tw > 1 || e.tw > 3)) { const m = this.meet(s.ix, tr, k.g, s.r, s.h, w, 1, 5, .003, TOC); if (m.z > 6 && m.f > Math.max(.3, s.kort + .15)) { k.g -= m.d * s.r; if (!e.thuis && nu - (e.sprong || e.van) > 6 * FPS) e.thuis = { g: oudg, t: nu }; naar(k); e.tw = 0; s.goed = nu; e.van = nu - w; e.sl = 0; e.sprong = nu; } } }
          else { const eerst = jong && !e.sprong, k = eerst ? p.k[0] : dicht(p.k); if (k.f > p.nu + (nu - (e.sprong || e.van) > 12 * FPS ? .15 : .06) || eerst && k.i < p.L && k.f > p.nu - .03) { if (++e.w > 1) naar(k); } else e.w = 0; } }
        // Na een sprong: past de oude lijn toch (bijna) even goed, dan was het geen sprong
        if (e.thuis) { const h = e.thuis, g = h.g + (nu - h.t) * s.r; if (nu - h.t > 30 * FPS || g > tr.e) e.thuis = null; else if (Math.abs(g - s.g) > 6 && nu - h.t > FPS) { const a = this.pas(s, g, Math.min(w, nu - h.t + FPS)), b = this.pas(s, s.g, Math.min(w, nu - h.t + FPS)); if (a > .4 && a > b - .06) { naar({ g }); e.sprong = h.t - 7 * FPS; e.thuis = null; } } }
        e.n = p.k.filter(k => k.f > p.nu - .04).length + 1;
      }
      e.st += (s.kort - e.st) * .15; const h = this.wie && this.wie !== e && this.per.has(this.wie.s.tr) ? this.wie.st : 0, eis = .3 + Math.max(0, h - .7) * 1.4, sz = h ? s.ze : s.z, sf = h ? s.fe : s.f; if (e.aan && (h > .7 && (sf < eis * .7 || sz < 4) || s.fw < (h ? .12 : .2) && s.z < 9)) { if (++e.uit > 8) e.aan = 0; } else e.uit = 0; if (!e.aan && sz > ZON && sf > eis && s.fw > (h ? .27 : .52) + .25 * Math.max(0, 1 - (nu - e.van) / (3 * FPS))) { e.aan = nu; e.st = s.kort; }
    }
    const A = [...this.per.values()].filter(e => e.aan).sort((a, b) => b.st - a.st); let w = A[0] || null; if (w && this.wie && this.wie !== w && A.includes(this.wie) && w.st < this.wie.st * 1.2) w = this.wie; this.wie = w; this.twee = A.find(e => e !== w) || null;
  }
  stand(t) {
    if (!this.wie) return null; const x = t === undefined ? this.sm / this.sr : t - this.T0, uit = e => { const s = e.s; return { f: s.tr.f, pos: Math.max(0, Math.min(s.tr.d, (s.g - s.tr.g + s.r * ((x - MID) * FPS - this.nu)) / FPS + MID)), ratio: s.r, lock: Math.abs(s.h) < .4 * Math.abs(OCT * Math.log2(s.r)), zeker: +Math.max(0, Math.min(1, (s.fw - .1) / .5) * Math.max(.3, 1 - (this.nu - s.goed) / FPS / 4)).toFixed(2), deel: +e.st.toFixed(2), plekken: e.n }; };
    return { ...uit(this.wie), tweede: this.twee ? uit(this.twee) : null };
  }
};
// Van herkenning naar show: waar in de track zitten we en wat komt er (lib = array of {f: track})
AL.showtijd = (st, lib) => {
  if (!st) return null; const x = Array.isArray(lib) ? (AL._lm && AL._ml === lib ? AL._lm : (AL._ml = lib, AL._lm = Object.fromEntries(lib.map(q => [q.f, q]))))[st.f] : lib[st.f]; if (!x) return null;
  const beat = (st.pos - x.o) * x.bpm / 60, S = x.s; let i = 0; while (i < S.length - 1 && beat >= S[i + 1][0]) i++; let j = i + 1; while (j < S.length && S[j][2] === S[i][2]) j++; const v = S[j];
  return { beat, bpm: x.bpm * st.ratio, sectie: S[i][2], sinds: beat - S[i][0], tellenTotVolgende: v ? v[0] - beat : Math.max(0, S[S.length - 1][1] - beat), volgende: v ? v[2] : null, genre: x.g };
};
AL._Oor = Oor;
if (typeof module !== 'undefined') module.exports = AL;
}
