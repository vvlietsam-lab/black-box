// Live meeluisteren: tempo, tel en secties uit binnenkomend geluid (rekordbox op dezelfde pc of een ingang).
if (typeof window === 'undefined') globalThis.window = globalThis;
window.AL = window.AL || {};
{
const AL = window.AL;
const FR = 200, HOP = 1 / FR, N = 4096, M = N - 1; // 200 frames per seconde, geheugen van 20 s
const UIT = 0, WB = [.7, 1, 1.2, .5];
const NB = 9; // per tel: laag, laagmid, mid, hoog, vol, aanslag, vlak, vast, zwaartepunt
const NF = 9; // laag, laagmid, mid, hoog, vol, piek, vlak, vast, zwaartepunt

// Twee piepkleine netjes (12 knopen), geleerd op 265 tracks uit de bibliotheek: 'sec' = break / melo / build, 'terug' = echte kickterugkeer of losse klap
const NET = {"sec":[[-.702,-1.02,-.436,-.369,2.25,-.277,-1.18,-.297,.0601,.421,-.65,-.151,.206,-1.23,.437,.361,-1.62,.494,-.47,.386,-.333,-.28,.967,-1.1,-1.02,.0172,-1.67,.71,.196,.00902,-.00592,-.0104,.165,-.272,.16,.113,.0573,-.111,-1.02,-.0132,-.384,-1.22,-.701,1.14,.357,.307,.321,-1.13,.273,-.437,-.362,-.252,-1.49,.916,-.405,.747,.288,-.107,1.12,.86,.0673,.761,-.284,.711,-.13,.141,-.0367,.0484,.0181,.0567,-.0671,.3,.0621,.0708,-.673,.466,-.636,-.789,-.512,.137,.302,-.173,.199,-.506,-.62,-.0096,-.175,.67,.352,.958,.553,.124,.151,.386,-1.12,-.208,1.48,-.632,.147,-.0956,-.855,1.02,.027,-.00699,.0407,.151,-.0149,-.055,-.398,.117,.0381,-.301,-.152,-.371,.696,.611,-.379,.385,.217,.195,.113,-.436,.131,-.138,.55,-.00516,-.0446,.946,-.148,.0548,-.69,.11,-.113,-4.51,1.03,4.86,-.621,11.3,-1.97,-.0748,-.00202,.000337,.0108,-.0281,.0722,-.0858,-.108,.0221,.0948,-.0524,-.956,.31,-1.04,-.0967,.0491,-.304,.541,-.3,-.198,-.141,-.0798,-.192,-1.07,-.379,.428,.234,-.0139,.252,.302,-.816,-2.08,-.826,.0555,-2.0,1.71,-.0947,-.368,.0974,-.0489,.17,-.0759,.116,-.464,.0888,.0701,.0588,-1.16,-.34,.981,-3.02,.213,.155,1.2,-.0443,-.41,.37,.0605,-.197,.0189,-.634,.404,.876,-.261,-.245,.565,.117,-.218,-9.76,1.88,-2.73,.325,3.23,-1.14,.236,-.0122,.0168,-.0258,.0331,-.0609,.0605,-.0393,.0264,-.122,-.931,-.293,-.0852,-.0563,-.197,-.297,-.485,.712,-.0928,.244,.221,-.39,-.00414,.589,-.116,-.405,-.0794,-.507,-.535,.628,.224,3.59,1.24,-2.4,-.0289,-1.68,-1.81,.154,-.019,-.072,-.0808,-.118,-.0339,.188,-.201,.157,.168,.423,.208,.116,-.275,-.291,-.612,.766,.234,.68,.99,-.677,-.078,.493,.211,-.198,-.721,.201,-.231,.73,-.295,-.185,6.86,-.476,-.322,.385,-6.88,-.176,-.0122,-.013,-.00835,-.00165,-.0158,-.085,.0556,-.0837,-.156,-.546,1.8,.875,-.794,1.53,.518,.0532,-.00463,.43,-.138,-.331,.462,-.0444,-1.82,.372,.564,-2.39,-.22,-.503,-.127,-.226,-.533,-3.81,-.0155,.264,-.222,-3.56,.919,-.102,.0191,.00398,-.00472,.0036,-.000522,.0462,.178,.0687,-.0399,.0907,.0302,-.000682,1.25,.564,.165,-2.46,-.229,.253,.53,-.19,.0592,-.866,.143,-.423,-1.69,.573,.391,.292,.34,.577,.357,-.75,-2.93,.634,1.49,.386,.228,.00251,.0314,.0953,-.00948,.193,-.0984,.0211,.137,.514,.933,.412,.0657,-1.49,-.204,1.08,-1.47,-.65,-.593,.445,.685,-.183,.173,.623,-.686,-.988,-.329,.275,.187,-1.33,-1.01,.422,-.542,.548,.014,.165,.662,-.589,-.0219,-.0276,-.0582,.0923,-.0625,.0508,-.0339,-.123,.364,1.3,-.197,.054,-.41,-.606,-.227,-.12,.335,-1.14,-.637,.517,-.797,.236,.474,-.636,.582,.0462,-.655,.158,1.56,1.06,-1.92,1.99,1.72,.722,.735,-1.01,-.183,.00548,.0367,.022,.0202,.00547,-.241,-.047,-.177],[5.38,1.41,1.16,-5.69,.493,2.42,3.37,-.436,2.63,3.32,-1.22,-2.78],[.475,-.4,-.214,-.543,-.248,-.87,.333,.606,-.16,.627,.0449,-.319,.133,-.234,-.316,.743,-.318,.614,-.446,-.522,.685,-.301,-.566,-.248,-.608,.56,.493,-.214,.575,.156,.111,-.096,-.472,-.272,.417,.577],[-.266,-.212,-.278]],"terug":[[-.511,.0262,.213,.251,.205,.331,-.276,-.126,.164,-.0343,-.284,-.163,-1.98,-.324,-.362,-.0545,7.55e-43,-3.05,.162,.228,1.07,.174,-.28,1.49,.217,.049,.175,-.146,-.0672,-.069,-1.44,.032,-.64,.197,1.02e-42,.217,.0649,-.556,-1.44,-.304,.107,-1.55,-.414,.0541,.0191,.044,-.0591,.0357,.769,-.713,.754,-.074,7.96e-43,1.51,-.0662,-.562,.225,.923,1.32,.33,-.0378,-.0284,-.15,.249,-.064,-.0299,.899,.0827,.895,-.203,-9.42e-43,4.21,-.21,.0526,-.347,.739,-1.22,-.742,-.014,-.0506,.241,.201,.131,.0279,-.627,.338,-.51,-.146,4.71e-43,2.58,-.284,-.468,-.932,-.0739,.871,-.606,-.409,-.147,-.223,-.32,.0404,.0672,-.578,.262,-.461,.418,1.93e-43,-4.84,.134,.411,-.7,-.735,.159,-1.33,.226,.0655,.323,-.191,-.1,-.00889,.191,-.496,.552,-.0909,-3.42e-42,1.99,-.0598,.0995,.168,-.436,-.987,.798,-.346,.395,.0156,.138,.0332,-.0333,.165,.949,1.16,.62,-8.77e-43,-3.1,.255,.597,1.13,.636,1.01,1.01,.556,-.112,.0312,-.279,.0706,.0331,-.235,.616,.0729,5.35e-05,-2.73e-43,-7.16,.45,.147,.906,.0695,-.526,1.43,.0522,-.0467,.109,-.216,.0127,-.118,-.742,-.63,-1.06,.36,5.03e-41,-.964,.535,.458,.531,-.223,-.386,1.08,-.456,-.0102,-.0356,-.119,.00938,-.0136,.112,-.675,-.621,.861,7.68e-43,9.43,-.0912,.416,.363,-.446,.725,.956,-.566,-.0438,.0304,-.295,.204,-.132,-.0631,-1.08,-.808,.302,4.9e-44,15.8],[6.11,-.907,2.13,-6.57,-.828,7.36,-.124,.819,2.15,.256,-11.5,-16.0],[.849,.734,-.713,-.593,.57,-.663,-.615,.758,-.744,.707,.753,.871],[-.445]]};
const net = (n, x) => { const [W, b, V, c] = n, I = x.length, h = b.map((v, j) => { for (let i = 0; i < I; i++) v += W[j * I + i] * (x[i] === x[i] ? Math.max(-6, Math.min(6, x[i])) : 0); return v > 0 ? v : 0; }); return c.map((v, k) => { for (let j = 0; j < h.length; j++) v += V[k * h.length + j] * h[j]; return v; }); };

const mod = (a, n) => ((a % n) + n) % n;
// FFT (radix 2, ter plekke)
const mkFFT = n => { const c = new Float32Array(n / 2), s = new Float32Array(n / 2), r = new Uint16Array(n), b = Math.log2(n);
  for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = -Math.sin(2 * Math.PI * i / n); }
  for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < b; j++) q |= ((i >> j) & 1) << (b - 1 - j); r[i] = q; }
  return (R, I) => { for (let i = 0; i < n; i++) { const j = r[i]; if (j > i) { let t = R[i]; R[i] = R[j]; R[j] = t; t = I[i]; I[i] = I[j]; I[j] = t; } }
    for (let L = 1; L < n; L <<= 1) { const st = n / (2 * L); for (let k = 0; k < L; k++) { const wr = c[k * st], wi = s[k * st]; for (let i = k; i < n; i += 2 * L) { const j = i + L, xr = R[j] * wr - I[j] * wi, xi = R[j] * wi + I[j] * wr; R[j] = R[i] - xr; I[j] = I[i] - xi; R[i] += xr; I[i] += xi; } } } }; };

// Voorkant: geluid naar 200 metingen per seconde
class Voor {
  constructor(sr, uit) {
    this.sr = sr; this.uit = uit; const a = f => 1 - Math.exp(-2 * Math.PI * f / sr); this.a = [a(130), a(800), a(3000)];
    this.l1 = this.l2 = this.m1 = this.h1 = 0; this.s = new Float64Array(6); this.c = 0; this.i = 0; this.e = Math.floor(sr / FR); this.f = new Float32Array(NF);
    this.D = Math.max(1, Math.round(sr / 11025)); this.da = this.dc = 0; this.ring = new Float32Array(1024); this.rp = 0; this.R = new Float32Array(1024); this.I = new Float32Array(1024); this.fft = mkFFT(1024);
    this.win = Float32Array.from({ length: 1024 }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / 1024)); this.oud = [0, 1, 2, 3].map(() => new Float32Array(512)); this.on = 0;
  }
  push(x) {
    const [aL, aM, aH] = this.a, S = this.s, D = this.D, g = this.ring; let { l1, l2, m1, h1, c, e, da, dc, rp } = this, s0 = S[0], s1 = S[1], s2 = S[2], s3 = S[3], s4 = S[4], pk = S[5];
    for (let j = 0, n = x.length; j < n; j++) {
      const v = x[j]; l1 += aL * (v - l1); l2 += aL * (l1 - l2); m1 += aM * (v - m1); h1 += aH * (v - h1);
      const b = m1 - l1, m = h1 - m1, h = v - h1; s0 += l2 * l2; s1 += b * b; s2 += m * m; s3 += h * h; s4 += v * v; const q = v < 0 ? -v : v; if (q > pk) pk = q;
      da += h1; if (++dc === D) { g[rp] = da / D; rp = (rp + 1) & 1023; da = 0; dc = 0; }
      if (++c === e) {
        const f = this.f; f[0] = Math.sqrt(s0 / e); f[1] = Math.sqrt(s1 / e); f[2] = Math.sqrt(s2 / e); f[3] = Math.sqrt(s3 / e); f[4] = Math.sqrt(s4 / e); f[5] = pk; s0 = s1 = s2 = s3 = s4 = pk = 0; c = 0;
        if (this.i % 10 === 0) { this.rp = rp; this.toon(); }
        this.i++; e = Math.floor((this.i + 1) * this.sr / FR) - Math.floor(this.i * this.sr / FR); this.uit(f);
      }
    }
    if (!(Math.abs(l1) > 1e-15)) l1 = l2 = 0; // geen denormale getallen of NaN laten hangen
    if (h1 !== h1) h1 = m1 = 0;
    this.l1 = l1; this.l2 = l2; this.m1 = m1; this.h1 = h1; this.c = c; this.e = e; this.da = da; this.dc = dc; this.rp = rp; S[0] = s0; S[1] = s1; S[2] = s2; S[3] = s3; S[4] = s4; S[5] = pk;
  }
  // Tonaal of ruis: vlakheid, hoe vast het spectrum staat (200 ms terug) en het zwaartepunt
  toon() {
    const { R, I, ring, win, rp } = this; for (let i = 0; i < 1024; i++) { R[i] = ring[(rp + i) & 1023] * win[i]; I[i] = 0; } this.fft(R, I);
    const hz = this.sr / this.D / 1024, a = Math.ceil(200 / hz), z = Math.min(511, Math.floor(4500 / hz)), P = this.oud[this.on & 3], f = this.f; let lg = 0, s = 0, x = 0, pp = 0, qq = 0, w = 0;
    for (let k = a; k < z; k++) { const p = R[k] * R[k] + I[k] * I[k] + 1e-12, m = Math.sqrt(p), o = P[k]; P[k] = m; lg += Math.log(p); s += p; x += m * o; pp += m * m; qq += o * o; w += m * k; }
    this.on++; let sm = 0; for (let k = a; k < z; k++) sm += P[k];
    f[6] = Math.exp(lg / (z - a)) / (s / (z - a)); f[7] = x / Math.sqrt(pp * qq + 1e-20); f[8] = w / (sm + 1e-12) * hz / 4500;
  }
}

AL.LiveKern = class {
  // Externe tempobron (Ableton Link-brug). tijd = zelfde klok als push/stand (s). Herhaal minstens elke paar seconden; link(null) of 5 s stilte = terug naar het gehoor
  static link(l) { AL.LiveKern.brug = l && l.bpm > 20 && l.bpm < 400 && isFinite(l.beat) && isFinite(l.tijd) ? { bpm: +l.bpm, beat: +l.beat, tijd: +l.tijd } : null; }
  constructor(sr) { this.sr = sr || 48000; this.reset(); }
  reset() {
    this.v = new Voor(this.sr, f => this._frame(f)); this.T0 = null; this.sm = 0; this.i = 0; const A = () => new Float32Array(N);
    this.lo = A(); this.lm = A(); this.md = A(); this.hi = A(); this.vo = A(); this.pk = A(); this.on = A(); this.os = A(); this.cl = new Float64Array(N); this.sl = 0;
    this.fft = this.fft || mkFFT(4096); this.R = new Float32Array(4096); this.I = new Float32Array(4096);
    this.bd = [this.lo, this.lm, this.md, this.hi]; this.nv = new Float64Array(4); this.vast = false; this.per = 80; this.ph = 0; this.nb = 0; this.B = 0; this.rate = 0; this.uitB = 0; this.zek = 0; this.twijfel = 0; this.kand = null; this.dl = A(); this.refK = this.refL = 0; this.aan = false; this.ks = 0; this.kw = 0; this.pres = 0; this.sprongen = 0;
    this.som = new Float64Array(NB + 1); this.tel = Array.from({ length: 128 }, () => new Float32Array(NB)); this.tn = 0; this.tb = -1; this.niv = new Float64Array(NB); this.ref = new Float64Array(NB).fill(1e-4); this.gl = new Float64Array(5); this.gp = new Float64Array(5); this.pkv = 0; this.lk = 0; this.gelinkt = false; this.r = 0;
    this.kans = [1, 0, 0]; this.k1 = 0; this.type = 'stil'; this.t0 = 0; this.vorig = 'intro'; this.vt0 = 0; this.zonder = false; this.z0 = 0; this.stilte = 0; this.drops = 0; this.lb = 0; this.wacht = null; this.maat = new Float64Array(4); this.frase = new Float64Array(32); this.x = null;
  }
  push(x, t) {
    const nu = this.sm / this.sr;
    if (t !== undefined && t !== null && t === t) { if (this.T0 === null) this.T0 = t; else { const d = t - nu - this.T0; if (Math.abs(d) > .08) this.gat(d); else this.T0 += d * .02; } } else if (this.T0 === null) this.T0 = 0;
    this.sm += x.length; this.v.push(x);
  }
  // Gat in de aanvoer: korte stukken vullen met wat er een maat eerder klonk, zodat de tel doorloopt
  gat(d) {
    if (d < 0 || d > 8) { this.T0 += d; return; }
    const n = Math.round(d * FR), b = Math.round(4 * this.per), f = new Float32Array(NF); for (let q = 0; q < n; q++) { const j = this.i - b; f.fill(0); if (d < 1 && j > 0) { f[0] = this.lo[j & M]; f[1] = this.lm[j & M]; f[2] = this.md[j & M]; f[3] = this.hi[j & M]; f[4] = this.vo[j & M]; f[5] = this.pk[j & M]; } f[6] = .3; f[7] = .8; f[8] = .2; this._frame(f); }
    this.sm += Math.round(n * HOP * this.sr);
  }
  _frame(f) {
    const i = this.i, k = i & M, o = (i - 4) & M; this.lo[k] = f[0]; this.lm[k] = f[1]; this.md[k] = f[2]; this.hi[k] = f[3]; this.vo[k] = f[4]; this.pk[k] = f[5]; this.sl += f[0]; this.cl[k] = this.sl;
    // Aanslag: stijging over 15 ms in alle vier de banden, elk op eigen niveau. Bij harde kicks komt de tik (mid en hoog) eerst; het laag zwelt soms pas 50-150 ms later op.
    const n = this.on, v = this.nv, o3 = (i - 3) & M; let q = 0; if (i > 3) { const B = this.bd, u = i < 800 ? 6 / (i + 10) : .0025; for (let c = 0; c < 4; c++) { const x = f[c]; v[c] += u * (x > v[c] ? .85 : -.15) * Math.max(v[c], x * .3); const d = x - B[c][o3]; if (d > 0) q += WB[c] * Math.min(1.5, d / (v[c] + 1e-5)); } this.dl[k] = Math.max(0, f[0] - this.lo[o]); } n[k] = q;
    const S = this.som; for (let c = 0; c < 5; c++) S[c] += f[c]; S[5] += q; S[6] += f[6]; S[7] += f[7]; S[8] += f[8]; S[9]++;
    if (i > 4) this.os[(i - 2) & M] = (n[k] + n[o] + 2 * (n[(i - 1) & M] + n[(i - 3) & M]) + 3 * n[(i - 2) & M]) / 9;
    this.i = i + 1;
    if (i % 5 === 0 && i > 100) this.kickmeet(i);
    const ex = this.extern(i);
    if (!ex && i > 500 && i % 50 === 0) this.schat(i % 100 ? 1800 : 900);
    if (this.vast) { if (i % 20 === 10 && !ex) this.volg(); const doel = this.nb + (i - this.ph) / this.per, e = doel - this.B; this.rate = Math.max(.5, Math.min(1.6, 1 + e * .8)) / this.per; this.B += this.rate; }
    this.sectie(i, f);
  }
  // Is er een volle kick? Los van de fase: hardste lage aanslag en gemiddeld laag over de laatste tel, tegen het niveau van eerdere kicks
  kickmeet(i) {
    const p = Math.round(this.per); let m = 0; for (let j = 0; j < p; j++) { const v = this.dl[(i - j) & M]; if (v > m) m = v; } const l = (this.cl[i & M] - this.cl[(i - p) & M]) / p;
    this.kf = m; this.lf = l; this.refK += (m - this.refK) * (m > this.refK ? .03 : .0005); this.refL += (l - this.refL) * (l > this.refL ? .03 : .0005);
    this.pres = Math.min(m / (this.refK * .45 + 1e-6), l / (this.refL * .5 + 1e-6)); const a = this.pres > (this.aan ? .9 : 1.1);
    if (a !== this.aan) { this.aan = a; if (a) { this.ks = i - p / 2; let q = 0, j = 0; for (let d = 0; d < p; d++) if (this.dl[(i - d) & M] > q) { q = this.dl[(i - d) & M]; j = d; } q = 0; this.k1 = i - j; for (let d = j - 2; d < j + 32; d++) if (d >= 0 && this.on[(i - d) & M] > q) { q = this.on[(i - d) & M]; this.k1 = i - d; } } else this.kw = i; }
  }
  // ---- Secties ----
  zet(type, b) { if (type === this.type) return; this.type = type; this.t0 = b; }
  sectie(i, f) {
    const G = this.gl, Q = this.gp; for (let c = 0; c < 5; c++) { const x = f[c]; G[c] += (x - G[c]) * (c === 4 ? .012 : x > G[c] ? .5 : .06); Q[c] += (G[c] - Q[c]) * (G[c] > Q[c] ? .02 : .00015); } this.pkv = Math.max(f[5], this.pkv * .985);
    this.stilte = f[4] < .0015 ? this.stilte + 1 : 0; if (this.stilte > 300) { if (this.type !== 'stil') { this.zet('stil', this.B); this.zonder = true; this.z0 = this.B; } }
    const b = this.B, tb = this.vast ? Math.floor(b) : Math.floor(i / 80); if (tb !== this.tb) { this.tb = tb; this.telklaar(b); }
    if (!this.vast) { if (this.type === 'stil' && this.stilte === 0 && i > 100) this.zet('intro', 0); return; }
    if (i % 5 || this.stilte > 300) return;
    if (this.type === 'stil') { this.zet('intro', b); this.zonder = !this.aan; this.z0 = b; }
    const nk = !this.aan ? (i - this.kw) / this.per : 0, wk = this.aan ? (i - this.ks) / this.per : 0;
    if (!this.zonder) {
      if (nk > this.DMIN) { this.zonder = true; this.kans = [.5, .3, .2]; this.z0 = b - nk - .5; this.zet(this.type === 'intro' && this.B - this.t0 < 4 ? 'intro' : 'break', this.z0); }
      else if (this.type === 'drop' && b - this.t0 > 128) this.zet('groove', b); else if (this.type === 'intro' && b - this.t0 > 128) this.zet('groove', b);
    } else if (this.aan) {
      // Eerste zware klap na een stuk zonder kick: meteen 'drop' als het er echt op lijkt, anders pas als er nog een kick volgt
      const p = this.terug(b, wk), w = (i - this.k1) / this.per; if (p < (w < 1 ? this.DR[0] : w < 2.1 ? this.DR[1] : w < 4.1 ? this.DR[2] : this.DR[3])) return;
      this.zonder = false; if (this.type === 'intro' && b - this.t0 < 8 && this.lb === 0) { this.lb = Math.round(b - w); return; } this.zet('drop', b - w); this.drops++; this.een(Math.round(b - w), 12); this.lb = Math.round(this.t0);
    } else if (this.type !== 'intro' || b - this.t0 > 16) this.zet(this.kies(b), b);
  }
  telklaar() { const S = this.som, n = S[9] || 1, t = this.tel[this.tn++ & 127]; for (let c = 0; c < NB; c++) { t[c] = S[c] / n; const r = this.ref; if (c < 6) r[c] += (t[c] - r[c]) * (t[c] > r[c] ? .2 : .004); } S.fill(0);
    // Maat 1: grote sprongen in klank of energie vallen op een één (4) en liefst op een frasegrens (32)
    if (this.vast && this.tn > 12) { let d = 0; for (let c = 0; c < 6; c++) d += Math.abs(this.gem(c, 0, 4) - this.gem(c, 4, 8)) / this.ref[c]; const n = this.tb - 4; for (let c = 0; c < 4; c++) this.maat[c] *= .996; for (let c = 0; c < 32; c++) this.frase[c] *= .996; this.een(n, d * d); }
    if (this.zonder) this.x = this.kenmerk();
    // Eerste drop: in een intro is nog niet bekend hoe hard de volle kick is, dus let op een sprong in laag en volume
    else if (this.type === 'intro' && this.vast && this.aan && this.tn > 14 && this.gem(0, 0, 1) > this.SPR[0] * this.gem(0, 1, 9) && this.gem(4, 0, 1) > this.SPR[1] * this.gem(4, 1, 9)) { this.zet('drop', this.tb - 1); this.drops++; this.lb = this.tb - 1; this.een(this.lb, 12); }
  }
  een(n, w) { this.maat[mod(n, 4)] += w; this.frase[mod(n, 32)] += w; }
  gem(c, a, z) { let s = 0, n = 0; for (let q = a; q < z; q++) if (this.tn - 1 - q >= 0 && q < 127) { s += this.tel[(this.tn - 1 - q) & 127][c]; n++; } return n ? s / n : 0; }
  kenmerk() {
    const g = (c, a, z) => this.gem(c, a, z), r = this.ref, D = Math.max(0, this.B - this.z0), P = this.B - this.lb, x = [Math.log1p(D) / 3, Math.min(1, D / 8), Math.min(1, D / 32), Math.min(1, D / 96)];
    for (let c = 0; c < 6; c++) { const a = g(c, 0, 4) / r[c], m = g(c, 4, 12) / r[c], o = g(c, 8, 24) / r[c]; x.push(a, a - m, a - o); }
    for (let c = 6; c < 9; c++) { const a = g(c, 0, 4), m = g(c, 4, 12); x.push(a, (a - m) * 3); }
    x.push(this.pres < 2 ? this.pres : 2); for (const q of [8, 16, 32, 64]) { const w = 2 * Math.PI * P / q; x.push(Math.cos(w), Math.sin(w)); } return x;
  }
  kterug(b, wk) {
    const i = this.i - 1, r = this.ref, w = Math.max(8, Math.min(80, i - this.k1)), m = A => { let s = 0; for (let d = 0; d < w; d++) s += A[(i - d) & M]; return s / w; }, d = (b - (i - this.k1) / this.per) - this.lb, D = b - this.z0, af = q => Math.abs(d / q - Math.round(d / q)) * q;
    let on = 0; for (let q = -4; q < 5; q++) on = Math.max(on, this.on[(this.k1 + q) & M]);
    return [Math.min(2.5, this.kf / this.refK), Math.min(1.5, this.lf / this.refL), m(this.vo) / r[4], m(this.hi) / r[3], m(this.md) / r[2], m(this.lm) / r[1], m(this.lo) / r[0], on, Math.min(2, af(4)), Math.min(2, af(8)), Math.min(4, af(16)), Math.min(8, af(32)) / 2, Math.log1p(D) / 3, this.gem(4, 1, 3) / r[4], this.gem(0, 1, 5) / r[0], Math.min(2, (i - this.k1) / this.per), this.kans[2], Math.min(1, D / 8)];
  }
  terug(b, wk) { return 1 / (1 + Math.exp(-net(NET.terug, this.kterug(b, wk))[0])); }
  // Gladgestreken kansen per tel, wisselen alleen bij duidelijk verschil
  kies(b) {
    if (this.x && this.xt !== this.tn) { this.xt = this.tn; const o = net(NET.sec, this.x).map((v, c) => v + this.VOOR[c]), m = Math.max(...o), e = o.map(v => Math.exp(v - m)), t = e[0] + e[1] + e[2]; for (let c = 0; c < 3; c++) this.kans[c] += (e[c] / t - this.kans[c]) * .3; }
    const K = this.kans, T = ['break', 'melo', 'build'], nu = T.indexOf(this.type); let j = 0; for (let c = 1; c < 3; c++) if (K[c] > K[j]) j = c; return nu < 0 || (K[j] > K[nu] + .12 && b - this.t0 > 3) ? T[j] : this.type;
  }
  extern(i) {
    const l = AL.LiveKern.brug, t = this.T0 + i * HOP; if (!l || t - l.tijd > 5 || l.tijd - t > 60) { this.gelinkt = false; return false; }
    const L = l.beat + (t - l.tijd) * l.bpm / 60; this.per = 60 * FR / l.bpm; if (!this.vast) { this.vast = true; this.B = 0; this.lock = i; } if (!this.gelinkt || Math.abs(L - this.lk - this.B) > .75) { this.gelinkt = true; this.lk = Math.round(L - this.B); this.maat.fill(0); this.frase.fill(0); this.een(-this.lk, 100); }
    const F = Math.floor(L); this.nb = F - this.lk; this.ph = i - (L - F) * this.per; this.r = 1; return true;
  }
  os1(x) { const a = Math.floor(x), f = x - a; return this.os[a & M] * (1 - f) + this.os[(a + 1) & M] * f; }
  // Kamsom: hoeveel aanslag valt er op dit raster
  kam(per, x, K, d) { let s = 0, w = 1, t = 0; const min = Math.max(5, this.i - N + 8), z = this.i - 4; for (let k = 0; x >= min && k < K; x -= per) { if (x <= z) { s += w * this.os1(x); t += w; w *= d; k++; } } return t ? s / t : 0; }
  // Tempo uit de autocorrelatie over W frames, voorkeur 130-180
  schat(W) {
    const { R, I, os } = this, z = this.i - 3; W = Math.min(W, z - 5); let m = 0; for (let j = 0; j < W; j++) m += os[(z - W + j) & M]; m /= W; if (m < 1e-6) { this.r = 0; return; }
    // Vermogensspectrum van 4096 op een venster tot 1800: vertragingen tot 1100 blijven vrij van omslag
    R.fill(0); I.fill(0); for (let j = 0; j < W; j++) R[j] = os[(z - W + j) & M] - m; this.fft(R, I); for (let j = 0; j < 4096; j++) { R[j] = R[j] * R[j] + I[j] * I[j]; I[j] = 0; } this.fft(R, I);
    const a0 = R[0] / W || 1e-20, at = x => { const a = Math.floor(x), f = x - a; return (R[a] / (W - a) * (1 - f) + R[a + 1] / (W - a - 1) * f) / a0; };
    let best = -1, bp = 0; const mx = Math.min(1120, W * .7), MM = [1, 2, 3, 4, 8, 16];
    for (let b = 105; b <= 205; b *= 1.0025) { const L = 60 * FR / b; let s = 0, w = 0; for (const q of MM) if (L * q < mx) { s += at(L * q); w++; } s = s / w * Math.exp(-(((b - 155) / 60) ** 2)); if (s > best) { best = s; bp = L; } }
    const e = this.fase(bp, Math.min(16, Math.floor(W / bp) - 1)); e.r = best; e.m = m; this.est = e; this.r = best; this.zek += ((this.aan ? Math.min(1, best / .45) : Math.max(this.zek * .97, Math.min(.6, best))) * (this.twijfel > 1 ? .6 : 1) - this.zek) * .3; this.beslis(e, W);
  }
  fase(per, K) { const z = this.i - 4; let b = -1, ph = z, pp = per; for (let g = -3; g <= 3; g++) { const p = per * (1 + g * .0012); for (let d = 0; d < per; d += 2) { const s = this.kam(p, z - d, K, .97); if (s > b) { b = s; ph = z - d; pp = p; } } } return { per: pp, ph, s: b }; }
  beslis(e, W) {
    if (e.r < .22) { if (!this.vast) this.kand = null; return; }
    if (!this.vast) { const q = this.kand; this.kand = e; if (q && Math.abs(q.per / e.per - 1) < .012) { this.vast = true; this.per = e.per; this.ph = e.ph; this.nb = 0; this.B = (this.i - e.ph) / e.per; this.lock = this.i; } return; }
    const dp = Math.abs(e.per / this.per - 1), x = (e.ph - this.ph) / this.per, df = Math.abs(x - Math.round(x)), K = Math.min(12, Math.floor(W / e.per) - 1), nu = this.kam(this.per, this.ph + Math.floor((this.i - 4 - this.ph) / this.per) * this.per, K, .95), an = this.kam(e.per, e.ph, K, .95);
    if (dp < .015 && df < .12) { this.twijfel = Math.max(0, this.twijfel - 1); return; }
    if (!this.aan) { this.twijfel = Math.max(0, this.twijfel - .5); return; }
    if (an > nu * 1.2) { this.twijfel++; if (this.twijfel >= 4) this.spring(e); } else this.twijfel = Math.max(0, this.twijfel - .5);
  }
  spring(e) { const d = this.nb + (e.ph - this.ph) / this.per, c = this.B + (e.ph - this.i) / e.per; this.per = e.per; this.ph = e.ph; this.nb = Math.round(c); this.twijfel = 0; this.sprongen = (this.sprongen || 0) + 1; }
  // Fijn volgen: raster een beetje schuiven en rekken tot de aanslagen er het best op vallen
  volg() {
    const z = this.i - 4, n = Math.floor((z - this.ph) / this.per), p0 = this.per, x0 = this.ph + n * p0, K = Math.max(3, Math.min(10, Math.floor((z - this.ks) / p0))); this.ph = x0; this.nb += n; if (this.r < .15 || !this.aan || z - this.ks < 2.2 * p0) return;
    let b = -1, bg = 0, bd = 0; const S = (g, d) => this.kam(p0 * (1 + g * .003), x0 + d, K, .9) * (1 - .0015 * d * d / 4 - .003 * g * g);
    const D = Math.round(p0 * .1); for (let g = -4; g <= 4; g++) for (let d = -D; d <= D; d++) { const s = S(g, d); if (s > b) { b = s; bg = g; bd = d; } }
    const par = (a, m, c) => { const q = a - 2 * m + c; return q < 0 ? Math.max(-.5, Math.min(.5, .5 * (a - c) / q)) : 0; };
    if (Math.abs(bd) < D) bd += par(S(bg, bd - 1), b, S(bg, bd + 1)); if (Math.abs(bg) < 4) bg += par(S(bg - 1, bd), b, S(bg + 1, bd));
    this.ph = x0 + bd * .3; this.per = p0 * (1 + bg * .003 * .15);
  }
  // Aanslag zit ~10 ms voor het meetpunt (verschil over 20 ms)
  stand(t) {
    const x = t === undefined ? 0 : (t - this.T0) * FR - this.i + 1; let b = this.B + (x + UIT) * this.rate; if (!(b > this.uitB)) b = this.uitB; this.uitB = b;
    let m1 = 0, ms = 0, f1 = 0; if (this.gelinkt) { m1 = mod(-this.lk, 4); ms = 1; } else for (let c = 0; c < 4; c++) { ms += this.maat[c]; if (this.maat[c] > this.maat[m1]) m1 = c; } f1 = m1; for (let c = m1; c < 32; c += 4) if (this.frase[c] > this.frase[f1]) f1 = c;
    const G = this.gl, g = c => Math.min(1, G[c] / (this.gp[c] + 1e-4)), stil = this.type === 'stil', kr = this.aan ? Math.min(1, this.pres) : 0;
    return { beat: b, bpm: this.vast ? 60 * FR / this.per : 0, zeker: this.gelinkt ? 1 : this.vast && !stil ? Math.max(0, Math.min(1, this.zek)) : 0, type: this.type, sinds: Math.max(0, b - this.t0), niveau: stil ? 0 : g(4), kick: kr * Math.exp(-5 * (b - Math.floor(b))), laag: g(0), mid: g(2), hoog: g(3), piek: Math.min(1, this.pkv),
      maat: mod(b - m1, 4), frase: mod(b - f1, 32), maatZeker: this.gelinkt ? 1 : ms ? Math.max(0, (this.maat[m1] / ms - .25) / .75) : 0, kickAan: this.aan, drops: this.drops, link: !!this.gelinkt };
  }
};
AL.LiveKern.prototype.DR = [.85, .75, .65, .5]; // zekerheid nodig voor 'drop' na 0, 1, 2 en 4 tellen kick
AL.LiveKern.prototype.VOOR = [.2, -.2, .5]; // voorkeur break / melo / build
AL.LiveKern.prototype.SPR = [2, 1.4]; // sprong in laag en vol waarmee een intro overgaat in de eerste drop
AL.LiveKern.prototype.DMIN = 5.3; // zoveel tellen zonder kick heet een break

// ---- Browserlaag: geluid binnenhalen, nooit afspelen ----
const WORKLET = `registerProcessor('al-luister', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(512); this.n = 0; this.t = 0; }
  process(inp) { const q = inp[0], L = 128; if (!this.n) this.t = currentTime; const k = q && q.length ? q.length : 0, m = k ? q[0].length : L;
    for (let i = 0; i < m; i++) { let v = 0; for (let c = 0; c < k; c++) v += q[c][i]; this.b[this.n++] = k ? v / k : 0; if (this.n === 512) { this.port.postMessage({ b: this.b, t: this.t }, [this.b.buffer]); this.b = new Float32Array(512); this.n = 0; this.t = currentTime + (i + 1) / sampleRate; } }
    return true; } });`;
const fout = (code, tekst, e) => Object.assign(new Error(tekst), { code, oorzaak: e });
AL.LiveBron = class {
  constructor(o = {}) { this.vertraging = o.vertraging || 0; this.opStop = o.opStop || null; this.opMelding = o.opMelding || null; this.kern = null; this.bezig = false; this.wijze = ''; this.soort = ''; }
  static kan() {
    const m = typeof navigator !== 'undefined' && navigator.mediaDevices, ua = typeof navigator !== 'undefined' ? navigator.userAgent : '', pp = f => { const q = typeof document !== 'undefined' && (document.permissionsPolicy || document.featurePolicy); try { return q && q.allowsFeature ? q.allowsFeature(f) : true; } catch (e) { return true; } };
    return { veilig: typeof isSecureContext === 'undefined' || isSecureContext, scherm: !!(m && m.getDisplayMedia) && pp('display-capture'), ingang: !!(m && m.getUserMedia) && pp('microphone'), schermBeleid: pp('display-capture'), ingangBeleid: pp('microphone'), kader: typeof window !== 'undefined' && window.top !== window, mac: /Mac/.test(ua) && !/iP(hone|ad)/.test(ua), firefox: /Firefox/.test(ua), safari: /Safari/.test(ua) && !/Chrom|Edg/.test(ua), mobiel: /Android|iP(hone|ad|od)/.test(ua) };
  }
  // Ingangen. Zonder eerdere toestemming geeft de browser geen namen; vraagNamen vraagt die toestemming
  async lijst(vraagNamen) {
    const m = navigator.mediaDevices; if (!m || !m.enumerateDevices) throw fout('niet-ondersteund', 'Deze browser kan geen geluidsingangen opvragen. Gebruik Chrome of Edge via https.');
    let l = (await m.enumerateDevices()).filter(d => d.kind === 'audioinput');
    if (vraagNamen && !l.some(d => d.label)) { let s; try { s = await m.getUserMedia({ audio: true }); } catch (e) { throw this.vertaal(e, 'ingang'); } l = (await m.enumerateDevices()).filter(d => d.kind === 'audioinput'); s.getTracks().forEach(t => t.stop()); }
    return l.map((d, i) => ({ id: d.deviceId, naam: d.label || 'Ingang ' + (i + 1), bekend: !!d.label }));
  }
  vertaal(e, soort) {
    const k = AL.LiveBron.kan(), n = e && e.name, scherm = soort === 'scherm', eigen = 'Open de game in een eigen tabblad (niet ingesloten in een andere pagina) en probeer het opnieuw.';
    if (e && e.code && typeof e.code === 'string') return e;
    if (scherm ? !k.schermBeleid : !k.ingangBeleid) return fout('iframe', 'Deze pagina zit in een kader dat ' + (scherm ? 'schermgeluid' : 'geluidsingangen') + ' blokkeert. ' + eigen, e);
    if (n === 'NotAllowedError' || n === 'SecurityError') return k.kader && /policy|permission.*(disallow|denied by)/i.test(e.message || '') ? fout('iframe', 'De browser staat dit niet toe binnen een kader. ' + eigen, e) : fout('geweigerd', scherm ? 'Delen is geannuleerd of geweigerd. Klik opnieuw, kies het hele scherm en zet "Systeemaudio delen" aan.' : 'Geen toestemming voor de geluidsingang. Klik op het slotje naast het adres en sta de microfoon toe.', e);
    if (n === 'NotFoundError' || n === 'OverconstrainedError') return fout('niet-gevonden', scherm ? 'Er is niets gevonden om te delen.' : 'Deze geluidsingang is er niet (meer). Kies een andere in de lijst.', e);
    if (n === 'NotReadableError' || n === 'AbortError') return fout('bezet', scherm ? 'Windows of de browser gaf het geluid niet vrij. Sluit andere programma\'s die het scherm opnemen en probeer opnieuw.' : 'De ingang is bezet, vaak doordat een ander programma hem exclusief (ASIO) gebruikt.', e);
    if (n === 'InvalidStateError') return fout('klik', 'Start het meeluisteren met een klik op de knop.', e);
    return fout('onbekend', 'Meeluisteren lukte niet: ' + (e && e.message || e), e);
  }
  geenGeluid() { const k = AL.LiveBron.kan(); return fout('geen-audio', k.firefox || k.safari ? 'Deze browser deelt geen systeemgeluid. Gebruik Chrome of Edge op Windows, of kies een geluidsingang.' : k.mac ? 'Er kwam geen geluid mee. Op een Mac geeft de browser vaak alleen geluid van een tabblad. Werkt "Systeemaudio delen" niet, gebruik dan een virtuele geluidskabel (bijvoorbeeld BlackHole) en kies die als ingang.' : 'Er kwam geen geluid mee. Kies "Hele scherm" en zet de schakelaar "Systeemaudio ook delen" aan; bij een los venster ontbreekt die vaak.'); }
  async start(soort = 'scherm', id) {
    this.stop(); const beurt = this.beurt = {}, k = AL.LiveBron.kan(), m = typeof navigator !== 'undefined' && navigator.mediaDevices, uit = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }; let s;
    if (!m) throw fout('niet-ondersteund', k.veilig ? 'Deze browser kan geen geluid opvangen. Gebruik Chrome of Edge.' : 'Meeluisteren werkt alleen via https of localhost.');
    // Context meteen in de klik maken, anders blijft hij op pauze staan
    const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); C.resume().catch(() => { });
    try {
      if (soort === 'scherm') {
        if (!m.getDisplayMedia) throw k.schermBeleid ? fout('niet-ondersteund', k.mobiel ? 'Op telefoon en tablet kan een website geen systeemgeluid opvangen. Gebruik een computer of een geluidsingang.' : 'Deze browser kan het scherm niet delen. Gebruik Chrome of Edge.') : new DOMException('policy', 'NotAllowedError');
        const a = { ...uit, suppressLocalAudioPlayback: false }, sc = m.getSupportedConstraints ? m.getSupportedConstraints() : {}; if (sc.restrictOwnAudio) a.restrictOwnAudio = true;
        s = await m.getDisplayMedia({ video: true, audio: a, systemAudio: 'include', monitorTypeSurfaces: 'include', selfBrowserSurface: 'exclude', surfaceSwitching: 'include' });
        if (!s.getAudioTracks().length) { s.getTracks().forEach(t => t.stop()); throw this.geenGeluid(); }
        // Beeld niet stoppen (kan het delen beëindigen), wel zo klein en traag mogelijk
        for (const v of s.getVideoTracks()) { try { v.contentHint = 'detail'; await v.applyConstraints({ width: { max: 160 }, height: { max: 90 }, frameRate: { max: 1 } }); } catch (e) { } }
      } else s = await m.getUserMedia({ audio: { ...uit, channelCount: { ideal: 2 }, ...(id ? { deviceId: { exact: id } } : {}) }, video: false });
    } catch (e) { const f = this.vertaal(e, soort); if (this.beurt === beurt) this.stop(); else C.close().catch(() => { }); throw f; }
    if (this.beurt !== beurt) { s.getTracks().forEach(t => t.stop()); C.close().catch(() => { }); throw fout('gestopt', 'Meeluisteren is intussen gestopt.'); }
    this.stream = s; this.soort = soort; this.kern = new AL.LiveKern(C.sampleRate); this.gehoord = false; this.begin = C.currentTime;
    for (const t of s.getTracks()) t.addEventListener('ended', () => { if (this.stream === s) { this.stop(); this.opStop && this.opStop('Het delen is gestopt.'); } });
    const src = this.src = C.createMediaStreamSource(new MediaStream(s.getAudioTracks())), nul = this.nul = C.createGain(); nul.gain.value = 0; nul.connect(C.destination); // volume 0: alleen nodig om de verwerking te laten lopen
    try { await this.worklet(C, src, nul); } catch (e) { if (this.ctx !== C) throw fout('gestopt', 'Meeluisteren is intussen gestopt.'); this.terugval(C, src, nul); }
    if (this.ctx !== C) throw fout('gestopt', 'Meeluisteren is intussen gestopt.');
    this.bezig = true; this.wacht = setInterval(() => { if (C.state === 'suspended') C.resume().catch(() => { }); if (!this.gehoord && C.currentTime - this.begin > 5) { this.begin = 1e9; this.opMelding && this.opMelding('Er komt nog geen geluid binnen. Speelt rekordbox via je controller of een andere geluidskaart, zet dan in rekordbox "PC MASTER OUT" aan of kies die kaart als ingang.'); } }, 1000);
    return this;
  }
  async worklet(C, src, nul) {
    if (!C.audioWorklet) throw 0; const laad = async u => { await C.audioWorklet.addModule(u); }, u = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
    try { await laad(u); } catch (e) { await laad('data:application/javascript,' + encodeURIComponent(WORKLET)); } finally { URL.revokeObjectURL(u); }
    if (this.ctx !== C) return; const n = this.node = new AudioWorkletNode(C, 'al-luister', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] }); n.port.onmessage = e => this.blok(e.data.b, e.data.t); src.connect(n); n.connect(nul); this.wijze = 'worklet';
  }
  terugval(C, src, nul) {
    if (C.createScriptProcessor) { const n = this.node = C.createScriptProcessor(1024, 2, 1); let t = null; n.onaudioprocess = e => { const b = e.inputBuffer, a = b.getChannelData(0), z = b.numberOfChannels > 1 ? b.getChannelData(1) : a, m = new Float32Array(a.length); for (let i = 0; i < m.length; i++) m[i] = (a[i] + z[i]) / 2; const nu = e.playbackTime - 2048 / C.sampleRate; t = t === null || Math.abs(nu - t) > .1 ? nu : t; this.blok(m, t); t += m.length / C.sampleRate; }; src.connect(n); n.connect(nul); this.wijze = 'scriptprocessor'; return; }
    const n = this.node = C.createAnalyser(); n.fftSize = 32768; const g = new Float32Array(32768); let v = C.currentTime; src.connect(n); this.klok = setInterval(() => { const nu = C.currentTime, k = Math.min(32768, Math.round((nu - v) * C.sampleRate)); if (k < 1) return; n.getFloatTimeDomainData(g); this.blok(g.slice(32768 - k), nu - k / C.sampleRate); v = nu; }, 25); this.wijze = 'analyser';
  }
  blok(b, t) { if (!this.kern) return; if (!this.gehoord) for (let i = 0; i < b.length; i += 16) if (Math.abs(b[i]) > .002) { this.gehoord = true; break; } this.kern.push(b, t); }
  get tijd() { return this.ctx ? this.ctx.currentTime : 0; }
  // vertraging (ms): hoeveel later het geluid hier binnenkomt dan je het hoort (positief = show eerder)
  stand() { return this.kern && this.kern.T0 !== null ? this.kern.stand(this.tijd + this.vertraging / 1000) : null; }
  // Link-brug die op performance.now() (ms) loopt omzetten naar de klok van het geluid
  link(l) { AL.LiveKern.link(l && { bpm: l.bpm, beat: l.beat, tijd: this.tijd - (l.ms === undefined ? 0 : (performance.now() - l.ms) / 1000) }); }
  stop() {
    if (this.ctx) AL.LiveKern.link(null); this.beurt = null; this.bezig = false; clearInterval(this.wacht); clearInterval(this.klok); if (this.node) { if (this.node.port) this.node.port.onmessage = null; this.node.onaudioprocess = null; try { this.node.disconnect(); } catch (e) { } this.node = null; }
    if (this.src) { try { this.src.disconnect(); } catch (e) { } this.src = null; } if (this.stream) { const s = this.stream; this.stream = null; s.getTracks().forEach(t => t.stop()); } if (this.ctx) { this.ctx.close().catch(() => { }); this.ctx = null; } this.kern = null; this.wijze = '';
  }
};
AL._LiveVoor = Voor;
if (typeof module !== 'undefined') module.exports = AL;
}
