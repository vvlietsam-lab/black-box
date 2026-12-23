/* Operator: jij draait het licht. Eerst de regels (AL.Regie, zonder scherm, ook in node te testen), daarna het spel eromheen (AL.Game). */
(function () {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis, AL = root.AL = root.AL || {};
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, fr = v => v - Math.floor(v);
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s) { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/* ============================================================ de regels */

// Lichtbeelden zitten per soort onder één toets; nog een keer drukken geeft het volgende beeld uit die soort
const GROEP = {
  rust: { n: 'Rustig', k: '1', c: '#7c5cff', e: [0, .235], v: .1 },
  groove: { n: 'Groove', k: '2', c: '#4fd8ff', e: [.35, .66], v: .5 },
  hard: { n: 'Hard', k: '3', c: '#ff2e93', e: [.7, .93], v: .8 },
  opbouw: { n: 'Opbouw', k: '4', c: '#ffd21f', e: [0, 1], v: .6 },
  led: { n: 'LED', k: '5', c: '#39e08a', e: [.5, .75], v: .6 },
  straal: { kt: 'laser', n: 'Lasers', k: '6', c: '#ff5a1f', e: [.5, .86], v: .62 },
  muur: { kt: 'strobe', n: 'Strobemuur', k: '7', c: '#f5f3f8', e: [.84, 1], v: .92 }
};
const KNOP = {
  black: { n: 'Zwart', k: 'Spatie', c: '#8c8a96' }, strobe: { n: 'Strobe', k: 'F', c: '#ffffff' }, blind: { n: 'Blinder', k: 'V', c: '#ffc21a' },
  laser: { n: 'Laser', k: 'L', c: '#ff2e93' }, co2: { n: 'CO2', k: 'C', c: '#17e0f5' }, fire: { n: 'Vuur', k: 'G', c: '#ff5a1f' }
};
const SCHOT = { co2: 1, fire: 1 };
const DEEL = { intro: 'Intro', groove: 'Groove', break: 'Break', melo: 'Melodie', build: 'Opbouw', drop: 'Drop', outro: 'Outro', gat: 'Even stil' };
const HOORT = { intro: 'rust', groove: 'groove', break: 'rust', melo: 'rust', build: 'opbouw', drop: 'hard', outro: 'rust', gat: '' };

// Wat een genre van het licht vraagt. dal/piek schuiven het bereik van de drop, moe hoe snel strobe gaat vervelen,
// wissel na hoeveel tellen een beeld oud is, accent of de drop om strobe of CO2 vraagt, zwart hoe zwaar het donker voor de drop telt
const GS = {
  hard: { n: 'Hard techno', piek: 1, moe: 1, wissel: 32, accent: 1, zwart: 1, tip: 'Donker, hard en strak. Zwart voor de drop is de helft van de klap.' },
  schranz: { n: 'Schranz', piek: 1, moe: .9, wissel: 24, accent: 1, zwart: .7, tip: 'Dit loopt door zonder grote klappen. Wissel vaker, om de 16 of 24 tellen.' },
  reverse: { n: 'Reverse bass', piek: 1, moe: 1, wissel: 32, accent: 1, zwart: 1, tip: 'De bas zit tussen de kicks. Hard licht, korte strobe op het eind van de frase.' },
  raw: { n: 'Rawstyle', dal: .06, piek: 1, moe: .75, wissel: 24, accent: 1, zwart: 1, tip: 'Alles of niets. Veel zwart, harde klappen, strobe mag langer.' },
  gabber: { n: 'Gabber', dal: .06, piek: 1, moe: .7, wissel: 24, accent: 1, zwart: .8, tip: 'Snel en fel. Strobe mag hier meer dan ergens anders.' },
  uptempo: { n: 'Uptempo', dal: .06, piek: 1, moe: .75, wissel: 24, accent: 1, zwart: 1, tip: 'Snel en fel. Laat het tussendoor echt donker worden.' },
  hardstyle: { n: 'Hardstyle', piek: 1, moe: 1, wissel: 32, accent: 1, zwart: 1, melo: .12, tip: 'De melodie is het hoogtepunt. Daar mag het licht wat open.' },
  happy: { n: 'Happy hardcore', piek: 1, moe: 1.1, wissel: 24, accent: 1, zwart: .6, melo: .2, tip: 'Vrolijk en open. Weinig zwart, veel wissels.' },
  trance: { n: 'Trance', dal: -.08, piek: 1, moe: 1.3, wissel: 40, accent: 1, zwart: .9, melo: .15, tip: 'Laat de break ademen en ga pas open op de drop. Zuinig met strobe.' },
  techno: { n: 'Techno', dal: -.12, piek: .93, moe: 1.4, wissel: 48, accent: .5, zwart: .7, tip: 'Weinig wissels, lange lijnen. Strobe is een accent, geen behang.' },
  melodic: { n: 'Melodic techno', dal: -.2, piek: .85, moe: 1.8, wissel: 48, accent: .3, zwart: .7, melo: .1, tip: 'Langzaam en breed. Bijna geen strobe.' },
  techhouse: { n: 'Tech-house', dal: -.25, piek: .78, moe: 2, wissel: 48, accent: .2, zwart: .4, tip: 'Groove boven klap. Blijf onder vol vermogen.' },
  house: { n: 'House', dal: -.32, piek: .7, moe: 2.4, wissel: 64, accent: 0, zwart: .25, melo: .1, tip: 'Warm en rustig. Geen strobemuur, ook niet op de drop.' },
  pop: { n: 'Edits en remixes', piek: 1, moe: 1.1, wissel: 32, accent: 1, zwart: .9, melo: .1, tip: 'Het licht volgt de zang. Klap pas als de kick terug is.' }
};
const genre = g => GS[g] || GS.hard;

// Speelruimte in milliseconden: p precies, g goed, o nog net. haal is de score om de avond te halen
const NIVEAU = {
  1: { n: 'Rustig', p: 140, g: 300, o: 650, haal: 45, wacht: 1.6, macht: 1, wis: 1 },
  2: { n: 'Normaal', p: 65, g: 130, o: 230, haal: 60, wacht: 0, macht: 1.15, wis: 1 },
  3: { n: 'Zwaar', p: 28, g: 60, o: 120, haal: 75, wacht: 0, macht: 1.6, wis: .75, leeg: 1 }
};
const OORDEEL = [[95, 'Foutloos'], [85, 'Heel strak'], [72, 'Sterk'], [58, 'Goed'], [45, 'Net genoeg'], [0, 'Niet gehaald']];
const oordeel = p => OORDEEL.find(q => p >= q[0])[1];
const GEWICHT = { past: .3, frase: .2, drops: .3, doseer: .1, variatie: .1 };

// Secties opschonen: hapjes van 4 of 8 tellen tussen twee drops zijn één gat, geen aparte break en opbouw
function delen(track) {
  const spb = 60 / track.bpm, eind = track.dur > 0 ? (AL.tB ? AL.tB({ off: 0, ...track }, track.dur) : (track.dur - (track.off || 0)) / spb) : 1e9, S = (track.sections || []).map(s => ({ type: s.type, b0: s.b0, b1: Math.min(s.b1, eind) })).filter(s => s.b1 - s.b0 > .5), uit = [];
  for (let i = 0; i < S.length;) {
    if (S[i].type === 'drop') { const p = uit[uit.length - 1]; if (p && p.type === 'drop') p.b1 = S[i].b1; else uit.push({ ...S[i] }); i++; continue; }
    let j = i; while (j < S.length && S[j].type !== 'drop') j++;
    const R = S.slice(i, j).map(s => ({ ...s })), len = R[R.length - 1].b1 - R[0].b0;
    if (uit.length && j < S.length && len <= 12) uit.push({ type: 'gat', b0: R[0].b0, b1: R[R.length - 1].b1 });
    else { // korte stukjes bij de buren
      for (let k = 0; k < R.length;) { if (R.length > 1 && R[k].b1 - R[k].b0 < 8) { if (k + 1 < R.length) R[k + 1].b0 = R[k].b0; else R[k - 1].b1 = R[k].b1; R.splice(k, 1); } else k++; }
      for (const s of R) { const p = uit[uit.length - 1]; if (p && p.type === s.type) p.b1 = s.b1; else uit.push(s); }
    }
    i = j;
  }
  return uit;
}

class Regie {
  /** o: { niveau, genre, beelden: {groep: [{id, n, e, st}]}, nodig (lagen op de drop), co2, vuur (aantal schoten), van, tot, zw (zwart-wituitdaging) } */
  constructor(track, o = {}) {
    this.o = o; this.tr = track; this.niv = NIVEAU[o.niveau] || NIVEAU[2]; this.nr = NIVEAU[o.niveau] ? +o.niveau : 2; this.g = genre(o.genre || track.genre); this.msb = 60000 / track.bpm;
    this.D = delen(track); this.eind = this.D.length ? this.D[this.D.length - 1].b1 : 0; this.van = o.van || 0; this.tot = Math.min(o.tot || 1e9, this.eind - .5);
    this.w = { p: this.niv.p / this.msb, g: this.niv.g / this.msb, o: this.niv.o / this.msb };
    this.beelden = o.beelden || Object.fromEntries(Object.entries(GROEP).map(([k, q]) => [k, [0, 1, 2, 3, 4].map(i => ({ id: k + i, n: q.n + ' ' + (i + 1), e: q.v, kt: k }))]));
    this.aantal = Object.values(this.beelden).reduce((a, l) => a + l.length, 0); this.idx = {}; for (const k in this.beelden) this.idx[k] = 0;
    this.nu = null; this.groep = ''; this.b = this.van; this.tel = Math.ceil(this.van); this.stil = -1; this.aan = {}; this.zw = []; this.zwVan = null; this.wissels = []; this.klappen = []; this.schoten = []; this.wacht = null; this.gekozen = [];
    this.voorraad = { co2: o.co2 || 0, fire: o.vuur || 0 }; this.moe = 0; this.publiek = .45; this.juich = 0; this.boos = 0; this.laagst = 1; this.lijn = []; this.meld = []; this.log = [];
    this.T = { past: 0, n: 0, var: 0, over: 0, fout: 0, br: 0, brn: 0, str: 0, strTel: 0 }; this.F = []; this.reeks = 0; this.maxReeks = 0; this.chaosTot = -1; this.gemist = new Set(); this.klaar = false; this.leeg = 0; this.verspild = 0; this.raak = 0; this.uitgezaaid = false; this.kw = .6; this.contrast = [];
    this.drops = this.D.filter((s, i) => i && s.type === 'drop' && s.b0 >= this.van + 3 && s.b0 < this.tot - 2).map(s => { const v = this.D[this.D.indexOf(s) - 1]; return { b: s.b0, gat: v.type === 'gat', len: v.b1 - v.b0, w: v.type === 'gat' ? .5 : 1, c: null }; });
    this.vakken = []; for (const s of this.D) if (s.type === 'drop') for (let b = s.b0; b + 12 < s.b1; b += 32) if (b >= this.van - 1 && b < this.tot - 12) this.vakken.push({ b, e: Math.min(b + 32, s.b1), a: 0 });
  }
  deel(b) { let r = this.D[0]; for (const s of this.D) if (b >= s.b0) r = s; else break; return r; }
  volgende(b) { return this.D.find(s => s.b0 > b + .01); }
  zeg(b, soort, cijfer, tekst, extra) { const m = { b, soort, c: cijfer, t: tekst, ...extra }; this.meld.push(m); this.log.push(m); return m; }
  tijd(d) { d = Math.abs(d); return d <= this.w.p ? 1 : d <= this.w.g ? .75 : d <= this.w.o ? .4 : 0; }
  bereik(b, s = this.deel(b)) { // welk energieniveau past hier
    const g = this.g, p = cl((b - s.b0) / Math.max(4, s.b1 - s.b0));
    switch (s.type) {
      case 'intro': case 'outro': return [0, .52]; case 'groove': return [.28, Math.min(.74, g.piek)]; case 'break': return [0, .32]; case 'melo': return [0, .34 + (g.melo || 0) + .1 * p];
      case 'build': return [.1 + .4 * p, .5 + .5 * p]; case 'gat': return [0, 1]; case 'drop': return [cl((b - s.b0 < 16 ? .66 : .48) + (g.dal || 0)), g.piek];
    } return [0, 1];
  }
  get donker() { return this.zwVan !== null; }
  energie() { if (this.donker) return 0; let e = this.nu ? this.nu.e : .02; if (this.aan.blind) e = Math.max(e, .85); if (this.aan.laser) e = Math.max(e, .55); if (this.aan.strobe) e = 1; return e; }
  past(b) {
    const s = this.deel(b), nx = this.volgende(b), e = this.energie(), [lo, hi] = this.bereik(b, s);
    if (this.donker) { const d = b - this.zwVan; if (s.type === 'gat' || (nx && nx.type === 'drop' && nx.b0 - b <= 4.2)) return 1; return d <= 2.1 ? .9 : d <= 4.2 ? .5 : 0; }
    if (!this.nu) return s.type === 'break' || s.type === 'intro' ? .4 : 0;
    const kt = this.groep; if (s.type === 'drop' && kt === 'groove' && this.g.piek > .72 && this.laatst !== undefined && b - this.laatst > 17) return .4; if (kt === 'opbouw') return s.type === 'build' || s.type === 'gat' ? 1 : nx && nx.type === 'build' && nx.b0 - b <= 1 ? 1 : .25;
    let f = e < lo ? 1 - (lo - e) / .22 : e > hi ? 1 - (e - hi) / .22 : 1; if (s.type === 'build' && kt === 'rust' && b - s.b0 > 1.5) f = Math.min(f, .3); return cl(f);
  }

  /* --- invoer --- */
  kies(gr, b, id) {
    const L = this.beelden[gr]; if (!L || !L.length || this.klaar) return null;
    if (this.niv.wacht && !this.donker && b >= this.van + 1 && b > this.stil) { const s = this.deel(b), a = s.b0, vers = b - a < 3.5 && !(this.laatst > a - 1), n = Math.ceil((b - a) / 4 - 1e-6) * 4 + a, x = Math.min(n, s.b1), d = x - b; if (!vers && d > this.w.p && d <= this.niv.wacht) { this.wacht = { gr, b: x, id }; return null; } }
    return this.zet(gr, b, id);
  }
  zet(gr, b, id) {
    const L = this.beelden[gr]; let i = id ? L.findIndex(q => q.id === id) : this.idx[gr] % L.length; if (i < 0) i = 0; if (!id && L.length > 1 && this.nu && L[i].id === this.nu.id) i = (i + 1) % L.length; this.idx[gr] = i + 1;
    const oud = this.nu; this.nu = L[i]; this.groep = gr; this.wacht = null; if (b <= this.stil || b < this.van) { this.laatst = b; return this.nu; }
    const w = { b, gr, id: this.nu.id, zw: this.donker, eerst: !oud }; this.wissels.push(w); if (this.donker) this.klaargezet = w; else { this.klap(b, 'licht'); this.beoordeel(b, w); } this.laatst = b; return this.nu;
  }
  houd(k, aan, b) {
    if (this.klaar || !KNOP[k]) return; if (SCHOT[k]) { if (aan) this.schot(k, b); return; }
    if (!!this.aan[k] === !!aan) return; this.aan[k] = aan ? b : 0; if (aan && !b) this.aan[k] = 1e-6; const telt = b > this.stil && b >= this.van;
    if (k === 'black') { if (aan) this.zwVan = b; else { const a = this.zwVan; this.zwVan = null; if (telt) { this.zw.push([a, b]); if (b - a >= .35) { this.klap(b, 'licht'); if (this.o.zw) this.stoot(a, b); if (this.klaargezet) { const w = this.klaargezet; this.beoordeel(b, w); this.laatst = b; } } } this.klaargezet = null; } if (!aan && telt && !this.o.zw) { const z = this.zw, D = this.volgende(b - 1); if (z.length > 1 && b - z[z.length - 2][1] < 13 && !(D && D.type === 'drop' && D.b0 - b < 3)) { this.chaosTot = Math.max(this.chaosTot, b + 8); this.zeg(b, 'strobe', 0, 'Te vaak zwart, het valt niet meer op'); } } return; }
    if (!telt) return; if (aan) { this.klap(b, k); if (k === 'strobe') this.T.str++; this.accent(b, k); } else if (k === 'strobe') this.accentUit(b);
  }
  schot(k, b) { if (this.klaar || this.voorraad[k] <= 0) return false; this.voorraad[k]--; if (b <= this.stil || b < this.van) return true; this.klap(b, k); this.schoten.push({ b, k }); this.accent(b, k); return true; }
  klap(b, k) { this.klappen.push({ b, k }); }

  /* --- oordelen --- */
  beoordeel(b, w) { // een wissel: zit hij op een grens, en welke
    const n = Math.round(b), s = this.deel(n + .01), pos = n - s.b0, d = b - n, tq = this.tijd(d), sinds = this.vorige === undefined ? 99 : b - this.vorige, nieuw = pos === 0; this.vorige = b;
    if (w.eerst && b - this.van < 6) return; let q, t;
    const wat = nieuw ? 1 : pos % 16 === 0 ? 1 : pos % 8 === 0 ? .85 : pos % 4 === 0 ? .5 : 0;
    q = wat * tq; const laat = d > 0 ? 'laat' : 'vroeg';
    if (sinds < 7 && !nieuw && !(this.D.indexOf(s) > 0 && pos < 7 && pos % 4 === 0)) { q = 0; this.chaosTot = Math.max(this.chaosTot, b + 8); this.T.fout += .5; t = 'Te snel achter elkaar'; }
    else if (!wat) t = 'Midden in de maat'; else if (!tq) t = 'Naast de een, te ' + laat; else if (tq < 1) t = (nieuw ? 'Nieuw deel, iets te ' : 'Iets te ') + laat; else t = nieuw ? 'Precies op het nieuwe deel' : pos % 32 === 0 ? 'Precies op de 32' : pos % 16 === 0 ? 'Precies op de 16' : pos % 8 === 0 ? 'Precies op de 8' : 'Op de maat, niet op de frase';
    const p = this.past(n + .02); if (q > .3 && p < .5 && s.type !== 'gat') { const [lo] = this.bereik(n, s); t = this.energie() < lo ? `Te zacht voor de ${DEEL[s.type].toLowerCase()}` : this.groep === 'opbouw' ? 'Dit beeld hoort bij een opbouw' : `Te fel voor de ${DEEL[s.type].toLowerCase()}`; q *= .4; }
    if (nieuw) this.gemist.add(s.b0); w.q = q; w.d = d * this.msb; this.F.push({ b: n, q, w: nieuw ? 1.5 : 1 }); if (q >= .6) { this.reeks++; this.maxReeks = Math.max(this.maxReeks, this.reeks); } else this.reeks = 0;
    this.publiek = cl(this.publiek + (q >= .6 ? .02 : q < .2 ? -.035 : 0)); this.zeg(b, 'wissel', q, t, { gr: w.gr });
  }
  accent(b, k) { // strobe, blinder, CO2 en vuur: op een grens in de drop is het raak
    const n = Math.round(b), s = this.deel(n + .01), pos = n - s.b0, tq = this.tijd(b - n), v = this.vakken.find(q => n >= q.b - .5 && n < q.e);
    if (SCHOT[k]) { const goed = s.type === 'drop' && pos % 16 === 0 ? tq : s.type === 'drop' && pos % 8 === 0 ? tq * .7 : 0; if (goed >= .4) { this.raak++; if (v) v.a = Math.max(v.a, goed); this.juich = Math.max(this.juich, .6 * goed); this.publiek = cl(this.publiek + .03); if (pos) this.zeg(b, 'schot', goed, `${KNOP[k].n} op de ${pos % 32 ? pos % 16 ? 8 : 16 : 32}`); } else { this.verspild++; this.T.over += 3; this.publiek = cl(this.publiek - .03); this.zeg(b, 'schot', 0, s.type === 'drop' ? `${KNOP[k].n} naast de frase` : `${KNOP[k].n} is weg, bewaar het voor de drop`); } return; }
    if (v && s.type === 'drop' && (pos % 4 === 0 || pos % 16 >= 10)) v.a = Math.max(v.a, tq || .5);
  }
  accentUit(b) { const n = Math.round(b), s = this.deel(b - .3), pos = n - s.b0; if (s.type === 'drop' && pos % 16 === 0 && this.tijd(b - n) === 1 && b - (this.strVan || b) <= 6) this.zeg(b, 'strobe', 1, 'Strobe tot aan de frase'); }
  stoot(a, b) { const len = b - a, s = this.deel(a); if (len > 2.2 || (s.type !== 'drop' && s.type !== 'groove')) return; const q = this.tijd(b - Math.round(b)); this.contrast.push({ b, q }); if (q === 1) this.zeg(b, 'stoot', 1, 'Zwarte klap op de tel'); }
  eindDrop(D) {
    const Z = [...this.zw, ...(this.donker ? [[this.zwVan, 1e9]] : [])].filter(z => z[1] > D.b - 9 && z[0] < D.b + .5), mz = D.gat ? D.len + 1.2 : 4.4, g = this.g, h = this.nr < 3 ? .6 : .35; let zw = 0, zt = 'geen zwart vooraf';
    for (const [a, z] of Z) { let q = 0, t = ''; if (z < D.b - Math.max(h, this.w.g)) { q = z > D.b - 4.5 ? .35 : 0; t = 'licht te vroeg terug'; } else if (a > D.b - .4) { q = 0; t = 'zwart kwam te laat'; } else if (a < D.b - mz - .3) { q = .5; t = 'te lang donker'; } else { q = 1; t = 'zwart'; } if (q >= zw) { zw = q; zt = t; } }
    const K = this.klappen.filter(k => Math.abs(k.b - D.b) <= Math.max(this.w.o, .2)); let best = null; const Kl = K.filter(k => k.k === 'licht'); for (const k of Kl.length ? Kl : K) if (!best || Math.abs(k.b - D.b) < Math.abs(best.b - D.b)) best = k; const tq = best ? this.tijd(best.b - D.b) : 0, lagen = new Set(K.filter(k => this.tijd(k.b - D.b) >= .4).map(k => k.k)).size, nodig = this.o.nodig || 1, lf = nodig < 2 ? 1 : .7 + .3 * cl((lagen - 1) / (nodig - 1));
    const druk = this.klappen.filter(k => k.b > D.b - 4.6 && k.b < D.b - .45).length > 2; const [lo] = this.bereik(D.b + 1), e = this.energie(), na = this.donker ? 0 : cl(1 - (lo - e) / .3), wz = .35 * g.zwart; let klap = tq * lf * (na < .5 ? .45 : 1) * (druk ? .35 : 1); const c = (wz * zw + .5 * klap + .15 * na) / (wz + .65); D.c = c; D.zw = zw; D.klap = tq; D.lagen = lagen; D.ms = best ? (best.b - D.b) * this.msb : null;
    let t; const lt = best ? (best.b > D.b ? 'te laat' : 'te vroeg') : ''; if (this.donker) t = 'Nog donker na de drop'; else if (!best) t = zw >= .5 ? 'Zwart was goed, maar geen klap op de eerste kick' : 'Drop gemist'; else if (na < .5) t = 'Te zacht op de drop'; else if (druk) t = 'Zoveel geflits vooraf dat de drop niet opvalt'; else if (tq < .75) t = `Klap ${lt}`; else if (zw < .5 && g.zwart > .3) t = `Klap zit, ${zt}`; else if (tq < 1) t = `Goede drop, klap iets ${lt}`; else t = lf < .95 && nodig > 1 ? 'Precies, maar deze zaal vraagt meer lagen' : 'Precies op de eerste kick';
    this.zeg(D.b, 'drop', c, t, { D }); this.publiek = cl(this.publiek + (c - .5) * (D.gat ? .22 : .5)); if (c >= .65) this.juich = Math.max(this.juich, c); else if (c < .35) this.boos = 1; if (this.o.drop1) this.klaar = true;
  }

  /* --- de klok, één stap per tel --- */
  loop(b) {
    if (this.klaar || !(b > this.b)) return; if (this.wacht && b >= this.wacht.b) { const w = this.wacht; if (w.b > this.b - .5) { this.stap(w.b); this.zet(w.gr, w.b, w.id); } else this.wacht = null; } this.stap(b);
  }
  stap(b) {
    while (this.tel <= b && !this.klaar) { this.perTel(this.tel); this.tel++; }
    if (b > this.b) { this.b = b; } if (this.klaar) return;
    for (const D of this.drops) if (D.c === null && b >= D.b + Math.max(1.6, this.w.o + .1)) this.eindDrop(D); if (b >= this.tot) this.stop();
  }
  perTel(n) {
    if (n <= this.stil || n < this.van) return; const T = this.T, s = this.deel(n + .01), pos = n - s.b0, m = n + .5, g = this.g; this.juich = Math.max(0, this.juich - .055); this.boos = Math.max(0, this.boos - .12);
    // past het beeld
    const vrij = n - this.van < 3, f = this.past(n + .02) * (n < this.chaosTot ? .4 : 1), len = s.type === 'drop' && pos < 1.5 ? null : f; if (len !== null && !vrij && !(pos < 1 && this.nr < 3)) { T.past += f; T.n++; if (s.type === 'break' || s.type === 'melo') { T.br += f; T.brn++; } }
    // nieuw deel gemist
    if (pos === 3 && !this.gemist.has(s.b0) && s.b0 > this.van + 2 && s.type !== 'gat') { this.gemist.add(s.b0); if (f < .6) { this.F.push({ b: s.b0, q: 0, w: 1.5 }); this.reeks = 0; this.zeg(n, 'gemist', 0, s.type === 'drop' ? 'Het licht bleef hangen op de drop' : `Dit is de ${DEEL[s.type].toLowerCase()}, het licht staat nog op het vorige deel`); } }
    // variatie
    const oud = n - (this.laatst === undefined ? this.van : this.laatst), lim = s.type === 'build' ? 999 : s.type === 'break' || s.type === 'melo' ? 64 : s.type === 'intro' || s.type === 'outro' ? 64 : g.wissel * this.niv.wis; let v = n < this.chaosTot ? 0 : oud <= lim + 1 ? 1 : cl(1 - (oud - lim) / 32); T.var += v; if (oud === lim + 9 && !this.donker) this.zeg(n, 'lang', .3, 'Dit beeld staat al lang');
    // doseren
    const st = this.aan.strobe && !this.donker, mu = this.groep === 'muur' && !this.donker, bl = this.aan.blind && !this.donker; let over = 0;
    if (st) { this.strVan = this.strVan || this.aan.strobe; T.strTel++; this.moe += .13 * g.moe; } else { this.strVan = 0; if (mu) this.moe += .045 * g.moe; if (bl) this.moe += .06 * g.moe; if (!mu && !bl) this.moe -= .035; } this.moe = cl(this.moe);
    if (st && (s.type === 'break' || s.type === 'melo' || s.type === 'intro' || s.type === 'outro')) { over = 2; if (!this._sb || n - this._sb > 12) { this._sb = n; this.zeg(n, 'strobe', 0, `Strobe hoort niet in de ${DEEL[s.type].toLowerCase()}`); } } else if ((st || mu || bl) && this.moe > .62) { over = 1; if (!this._sm || n - this._sm > 16) { this._sm = n; this.zeg(n, 'strobe', 0, 'Te veel geflits, de zaal knijpt de ogen dicht'); } } T.over += over;
    // de zaal
    const kw = f * (.55 + .45 * v) * (over ? .35 : 1); this.kw += (kw - this.kw) * .12; const doel = .06 + .86 * Math.pow(this.kw, 1.4); this.publiek = cl(this.publiek + (doel - this.publiek) * (doel > this.publiek ? .03 : .045)); this.laagst = Math.min(this.laagst, n - this.van > 32 ? this.publiek : 1); if (n % 2 === 0) this.lijn.push([n, this.publiek]);
    if (this.niv.leeg && this.o.leegloop !== false) { this.leeg = this.publiek < .14 ? this.leeg + 1 : 0; if (this.leeg === 16) this.zeg(n, 'leeg', 0, 'De zaal loopt leeg'); if (this.leeg >= 40) { this.uitgezaaid = true; this.stop(); } }
  }
  stop() { if (this.klaar) return; this.klaar = true; this.tot = Math.min(this.tot, this.b); }

  uitslag() {
    const T = this.T, D = this.drops.filter(d => d.c !== null), sw = D.reduce((a, d) => a + d.w, 0), Fw = this.F.reduce((a, q) => a + q.w, 0), tel = Math.max(1, this.tel - Math.ceil(this.van)), min = Math.max(2, tel / 40);
    const past = T.n ? T.past / T.n : 0, frase = Fw ? this.F.reduce((a, q) => a + q.q * q.w, 0) / Fw * cl(this.F.length / min) : 0, drops = sw ? D.reduce((a, d) => a + d.c * d.w, 0) / sw : null;
    const V = this.vakken.filter(v => v.e <= this.b + 1), acc = this.g.accent && V.length ? cl(V.reduce((a, v) => a + v.a, 0) / V.length / (this.g.accent * .8)) : 1, rem = cl(1 - (T.over + T.fout) / (tel * .07)); let doseer = rem * (.4 + .6 * acc);
    const uniek = new Set(this.wissels.map(w => w.id)).size, nw = cl(uniek / Math.min(Math.max(2, tel / 40), this.aantal)); let variatie = T.var / tel * (.35 + .65 * nw);
    if (this.o.zw) { const blk = Math.max(1, this.D.filter(s => s.type === 'drop' || s.type === 'groove').reduce((a, s) => a + Math.max(0, Math.min(s.b1, this.b) - Math.max(s.b0, this.van)), 0) / 16), raak = this.contrast.reduce((a, q) => a + q.q, 0), te = Math.max(0, this.contrast.length - blk * 5); doseer = cl(raak / blk) * cl(1 - te / (blk * 3)); }
    const G = this.o.zw ? { past: .22, frase: .18, drops: .3, doseer: .22, variatie: .08 } : GEWICHT; let som = 0, gw = 0; for (const [k, v] of Object.entries({ past, frase, drops, doseer, variatie })) if (v !== null) { som += v * G[k]; gw += G[k]; }
    let punten = Math.round(Math.pow(som / gw, this.niv.macht) * 100); if (this.uitgezaaid) punten = Math.min(punten, 35);
    return { punten, delen: { past, frase, drops, doseer, variatie }, drops: this.drops, reeks: this.maxReeks, uniek, publiek: this.lijn.length ? this.lijn.reduce((a, q) => a + q[1], 0) / this.lijn.length : 0, laagst: Math.min(1, this.laagst), strobe: T.strTel, breuk: T.brn ? T.br / T.brn : 1, raak: this.raak, verspild: this.verspild, lijn: this.lijn, log: this.log, leeg: this.uitgezaaid, tellen: tel, bpm: this.tr.bpm, off: this.tr.off || 0, van: this.van, secties: this.D, nr: this.nr };
  }
  /** Wat nu het beste is. Voor de aanwijzingen op Rustig en voor de proefspelers. */
  raad(b) {
    if (this.klaar) return { doe: '' }; const s = this.deel(b), nx = this.volgende(b), over = nx ? nx.b0 - b : 1e9, wil = this.g.piek < .72 && s.type === 'drop' ? 'groove' : HOORT[s.type];
    if (nx && nx.type === 'drop' && this.g.zwart > .3 && s.type !== 'drop' && over <= 2.05) return { doe: 'zwart', knop: 'black', over, tot: nx.b0 };
    if (this.donker) return { doe: 'los', knop: 'black', over: 0 };
    if (wil && this.nu && this.past(b) >= .6 && this.groep && !(b - s.b0 < 12 && this.groep !== wil && (this.laatst || 0) < s.b0 - .5)) { const oud = b - (this.laatst || 0), p = b - s.b0; if (s.type === 'drop' && oud > 13 && s.b1 - b > 6) { const n = Math.ceil(p / 16) * 16 - p; return { doe: 'wissel', knop: wil, over: n }; } return nx ? { doe: 'straks', knop: nx.type === 'drop' ? 'black' : HOORT[nx.type] || 'black', over: nx.type === 'drop' ? over - 2 : over, naar: nx } : { doe: '', over }; }
    if (wil) return { doe: 'nu', knop: wil, over: 0, deel: s }; return { doe: '', over };
  }
}

/* ---- Eén lamp: alles met één knop, dus alleen ritme en donkerte */
class EenLamp {
  constructor(track, o = {}) { this.R = new Regie(track, { ...o, leegloop: false }); const R = this.R; this.o = o; this.tr = track; for (const k of ['niv', 'nr', 'D', 'w', 'msb', 'van', 'tot', 'drops']) this[k] = R[k]; this.meld = []; this.log = []; this.b = this.van; this.stil = -1; this.tik = []; this.aanVan = null; this.stuk = []; this.vak = Math.ceil(this.van / 8) * 8; this.publiek = .45; this.juich = 0; this.boos = 0; this.lijn = []; this.klaar = false; this.laagst = 1; this.voorraad = {}; this.nu = { n: 'Eén lamp', e: .5 }; this.aan = {}; }
  deel(b) { return this.R.deel(b); } volgende(b) { return this.R.volgende(b); } get donker() { return this.aanVan === null; } raad() { return { doe: '', over: 0 }; } kies() { return null; }
  tijd(d) { return this.R.tijd(d); } zeg(b, soort, c, t, x) { const m = { b, soort, c, t, ...x }; this.meld.push(m); this.log.push(m); }
  houd(k, aan, b) { if (k !== 'lamp' || this.klaar || (aan ? this.aanVan !== null : this.aanVan === null)) return; if (aan) this.aanVan = b; else { this.tik.push([this.aanVan, b]); this.aanVan = null; } }
  venster(a) {
    const s = this.deel(a + .01), Z = [...this.tik, ...(this.aanVan !== null ? [[this.aanVan, a + 8]] : [])].filter(z => z[1] > a && z[0] < a + 8), n = Z.filter(z => z[0] >= a - .3).length, aan = Z.reduce((v, z) => v + Math.min(z[1], a + 8) - Math.max(z[0], a), 0) / 8, op = Z.filter(z => z[0] >= a - .3), kwart = v => v - Math.round(v * 2) / 2, tq = op.length ? op.reduce((v, z) => v + this.tijd(kwart(z[0])), 0) / op.length : 0, p = cl((a + 4 - s.b0) / Math.max(8, s.b1 - s.b0)); let d = 0, t = '';
    const tussen = (v, l, h, r) => v < l ? cl(1 - (l - v) / r) : v > h ? cl(1 - (v - h) / r) : 1;
    if (s.type === 'break' || s.type === 'melo' || s.type === 'intro' || s.type === 'outro') { d = tussen(n, 0, 3, 3) * tussen(aan, .25, .92, .25); t = n > 5 ? 'Te onrustig voor dit deel' : aan < .1 ? 'De zaal staat in het donker' : ''; const q = d * (n ? .5 + .5 * tq : 1); this.zetVak(a, q, t); return; }
    if (s.type === 'gat') return; if (s.type === 'build') d = tussen(n, 1 + 5 * p, 5 + 11 * p, 3); else if (s.type === 'groove') d = tussen(n, 2, 9, 2); else d = tussen(n, 5, 16, 2.5); const rit = op.map(z => Math.round((z[0] - a) * 2)).join(), zelfde = this.stuk.slice(-3).length === 3 && this.stuk.slice(-3).every(q => q.rit === rit); if (zelfde) d *= .6;
    t = d < .4 ? n > 9 ? 'Te veel, je hoort de kick niet meer in het licht' : 'Te weinig licht op de kick' : tq < .5 ? 'De tikken vallen naast de tel' : zelfde ? 'Al vier keer hetzelfde ritme' : ''; this.zetVak(a, d * tq, t, rit);
  }
  zetVak(a, q, t, rit) { this.stuk.push({ b: a, q, rit }); this.publiek = cl(this.publiek + (.1 + .85 * q - this.publiek) * .22); if (t && q < .5) this.zeg(a + 8, 'ritme', q, t); else if (q > .9 && this.stuk.length % 3 === 0) this.zeg(a + 8, 'ritme', q, 'Strak op de tel'); }
  loop(b) {
    if (this.klaar || !(b > this.b)) return; const van = this.b; this.b = b; if (Math.floor(b) !== Math.floor(van)) { this.juich = Math.max(0, this.juich - .055); this.boos = Math.max(0, this.boos - .12); this.lijn.push([Math.floor(b), this.publiek]); if (b - this.van > 32) this.laagst = Math.min(this.laagst, this.publiek); } while (b >= this.vak + 8.5) { if (this.vak > this.stil) this.venster(this.vak); this.vak += 8; }
    for (const D of this.drops) if (D.c === null && b >= D.b + 1.6) { const Z = [...this.tik, ...(this.aanVan !== null ? [[this.aanVan, b]] : [])], voor = Z.filter(z => z[1] > D.b - 2 && z[0] < D.b - .35), licht = voor.reduce((v, z) => v + Math.min(z[1], D.b - .3) - Math.max(z[0], D.b - 2), 0), k = Z.map(z => z[0] - D.b).filter(d => Math.abs(d) <= Math.max(.2, this.w.o)).sort((p, q) => Math.abs(p) - Math.abs(q))[0], tq = k === undefined ? 0 : this.tijd(k), zw = cl(1 - licht / 1.2); D.c = tq * (.6 + .4 * zw); D.zw = zw; D.klap = tq; this.zeg(D.b, 'drop', D.c, !tq ? 'Geen licht op de eerste kick' : zw < .5 ? 'Klap zit, maar het was vooraf niet donker' : tq === 1 ? 'Precies op de eerste kick' : `Klap iets ${k > 0 ? 'te laat' : 'te vroeg'}`, { D }); this.publiek = cl(this.publiek + (D.c - .5) * .4); if (D.c > .65) this.juich = D.c; }
    if (b >= this.tot) this.stop();
  }
  stop() { this.klaar = true; }
  uitslag() { const S = this.stuk, D = this.drops.filter(d => d.c !== null), v = S.length ? S.reduce((a, q) => a + q.q, 0) / S.length : 0, dr = D.length ? D.reduce((a, d) => a + d.c * d.w, 0) / D.reduce((a, d) => a + d.w, 0) : null, p = dr === null ? v : v * .6 + dr * .4; return { punten: Math.round(Math.pow(p, this.niv.macht) * 100), delen: { ritme: v, drops: dr }, drops: this.drops, reeks: 0, uniek: 1, publiek: this.lijn.reduce((a, q) => a + q[1], 0) / (this.lijn.length || 1), laagst: this.laagst, strobe: 0, breuk: 1, raak: 0, verspild: 0, lijn: this.lijn, log: this.log, tellen: this.b - this.van, bpm: this.tr.bpm, off: this.tr.off || 0, van: this.van, secties: this.D, nr: this.nr }; }
}

/** Twee of drie dingen die goed gingen en die beter kunnen, met het moment erbij. */
function terugblik(U) {
  const tijd = b => { const t = Math.max(0, U.off + b * 60 / U.bpm); return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'); }, goed = [], beter = [], D = U.drops.filter(d => d.c !== null), nD = d => D.length > 1 ? `Drop ${D.indexOf(d) + 1}` : 'De drop', dl = U.delen;
  const M = U.log.filter(m => m.soort === 'drop'); for (const m of [...M].sort((a, b) => b.c * (b.D.w || 1) - a.c * (a.D.w || 1)).slice(0, 2)) if (m.c >= .75) goed.push({ b: m.b, t: tijd(m.b), s: `${nD(m.D)}: ${m.D.zw >= .9 ? 'eerst zwart, dan ' : ''}de klap ${m.D.klap === 1 ? 'precies' : 'bijna'} op de eerste kick` });
  if (U.reeks >= 4) goed.push({ s: `${U.reeks} wissels achter elkaar op de frase` }); if (dl.past > .85) goed.push({ s: 'Je licht paste bijna de hele track bij de muziek' }); else if (dl.ritme > .8) goed.push({ s: 'Je tikken zaten strak op de tel' }); if (dl.doseer > .85) goed.push({ s: 'Strobe en effecten zaten op de goede plek' }); if (dl.variatie > .9 && goed.length < 3) goed.push({ s: `${U.uniek} verschillende beelden, zonder onrust` });
  const K = { drop: 3, gemist: 2, strobe: 1.6, wissel: 1.2, schot: 1, lang: .9, ritme: 1.5, leeg: 3 }, raad = m => { switch (m.soort) { case 'drop': return m.D.klap >= .75 && m.D.zw < .5 ? `${nD(m.D)}: ${m.t.replace(/^Klap zit, /, '')}. Zet het licht twee tellen ervoor uit.` : m.D.klap ? `${nD(m.D)}: ${m.t.toLowerCase()}${m.D.ms ? `, ${Math.abs(Math.round(m.D.ms))} ms` : ''}. Tel de laatste vier mee en ga open op de een.` : `${nD(m.D)}: ${m.t.toLowerCase()}. Zet het vlak ervoor zwart en ga open op de eerste kick.`; case 'gemist': return `${m.t}. Wissel op de eerste tel van het nieuwe deel.`; case 'strobe': return /zwart/.test(m.t) ? `${m.t}. Bewaar zwart voor vlak voor de drop.` : `${m.t}. Vier tellen aan het eind van een frase is genoeg.`; case 'wissel': return m.t === 'Midden in de maat' || /Naast/.test(m.t) ? `${m.t}. Tel tot 16 en wissel op de een.` : `${m.t}.`; case 'lang': return `${m.t}. Druk op 16 of 32 nog een keer op dezelfde toets voor een nieuw beeld.`; default: return `${m.t}.`; } };
  const slecht = U.log.filter(m => m.c < .55 && K[m.soort]).map(m => ({ m, g: K[m.soort] * (1 - m.c) * (m.D ? m.D.w : 1) })).sort((a, b) => b.g - a.g), gez = {}; for (const { m } of slecht) { const k = m.soort + (m.soort === 'drop' ? '' : m.t); if ((gez[k] = (gez[k] || 0) + 1) > (m.soort === 'drop' ? 2 : 1)) continue; if (beter.length < 3) beter.push({ b: m.b, t: tijd(m.b), s: raad(m) }); }
  if (beter.length < 3 && dl.doseer !== undefined && dl.doseer < .6 && !slecht.some(q => q.m.soort === 'strobe' || q.m.soort === 'schot')) beter.push({ s: 'De drops misten accenten. Een korte strobe aan het eind van de frase maakt het af.' }); if (!beter.length && U.punten < 95) { const z = Object.entries(dl).filter(q => q[1] !== null).sort((a, b) => a[1] - b[1])[0][0]; beter.push({ s: { past: 'Wissel nog scherper mee met de delen.', frase: 'De wissels kunnen dichter op de een.', drops: 'De laatste winst zit in de klap: nog dichter op de kick.', doseer: 'Zet iets vaker een accent op de 16 of de 32.', variatie: 'Gebruik meer verschillende beelden.', ritme: 'Tik nog dichter op de tel.' }[z] }); }
  return { goed: goed.slice(0, 3), beter: beter.sort((a, b) => (a.b ?? 1e9) - (b.b ?? 1e9)) };
}

AL.Regie = Regie; AL.EenLamp = EenLamp; AL.SPEL = { GROEP, KNOP, GS, NIVEAU, DEEL, HOORT, SCHOT, genre, oordeel, delen, terugblik, rng, hash, cl, fr };
})();

/* ============================================================ het spel */
(function () {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis, AL = root.AL, { GROEP, KNOP, GS, NIVEAU, DEEL, SCHOT, genre, oordeel, terugblik, rng, hash, cl, fr } = AL.SPEL;
const HEAD = '"Barlow Condensed","Arial Narrow",sans-serif', SK = { drop: '#ff2e93', build: '#ffd21f', break: '#7c5cff', groove: '#c9c4d4', intro: '#7d768d', outro: '#7d768d', melo: '#4fd8ff', gat: '#5b5568' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `
body[data-m=op] #hTop{display:none}body[data-m=op] #stage{bottom:var(--sd,0px)}
.s-root{position:absolute;inset:0;pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;display:flex;flex-direction:column;justify-content:space-between}
.s-root *{box-sizing:border-box}.s-root button{pointer-events:auto}
.s-top{display:flex;align-items:flex-start;gap:10px;padding:max(12px,env(safe-area-inset-top)) 14px 0}.s-top>div:first-child{flex:1;overflow:hidden;text-shadow:0 1px 12px #000}.s-top b{display:block;font:italic 800 25px/1 ${HEAD};text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.s-top small{font-size:14.5px;display:block;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.s-raad{align-self:center;margin-top:auto;margin-bottom:12px;padding:9px 20px 10px 16px;background:var(--ink);color:#120d18;font:italic 800 25px/1.08 ${HEAD};max-width:min(640px,94%);text-align:center;clip-path:var(--cut)}.s-raad:empty{display:none}
.s-meld{align-self:flex-start;margin:0 0 8px 14px;padding:6px 20px 7px 12px;background:var(--pan);font:italic 800 23px/1.05 ${HEAD};clip-path:var(--cut);max-width:94%;visibility:hidden}.s-meld.aan{visibility:visible}.s-meld.goed{background:#17e0f5;color:#00171a}.s-meld.mis{background:#ff3b30;color:#180200}
.s-dock{background:var(--pan);padding:8px max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
.s-rij{display:flex;align-items:center;gap:16px;min-height:38px;margin-bottom:6px}.s-deel{min-width:216px;white-space:nowrap}.s-deel b{font:italic 800 32px/1 ${HEAD};text-transform:uppercase}.s-deel span{margin-left:10px;color:var(--dim);font-variant-numeric:tabular-nums}
.s-fr{flex:1;display:flex;gap:3px;max-width:420px}.s-fr i{flex:1;height:14px;background:#2c2739;position:relative;overflow:hidden}.s-fr i:nth-child(4){margin-right:7px}.s-fr i.aan{background:var(--ink)}.s-fr i.nu{background:linear-gradient(90deg,var(--ac) var(--q,0%),#2c2739 var(--q,0%))}
.s-zaal{margin-left:auto;width:250px;font-weight:600;font-size:14.5px}.s-zaal div{display:flex;justify-content:space-between}.s-zaal u{display:block;height:8px;background:#2c2739;margin-top:4px;text-decoration:none}.s-zaal u i{display:block;height:100%;background:#39e08a;transform-origin:0 50%}.s-zaal.laag u i{background:#ff3b30}.s-zaal.half u i{background:#ffd21f}
.s-baan{display:block;width:100%;height:60px;margin-bottom:7px}
.s-pads{display:flex;gap:4px;touch-action:none}.s-pads .gat{width:10px;flex:none}
.s-pad{position:relative;flex:1 1 0;min-width:0;height:72px;background:var(--pan2);border-bottom:5px solid var(--k);padding:7px 9px 0;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;text-align:left;touch-action:none;-webkit-tap-highlight-color:transparent;overflow:hidden}.s-pad b{font:italic 800 21px/1 ${HEAD};text-transform:uppercase;white-space:nowrap;position:relative}.s-pad small{font-size:12.5px;line-height:1.15;color:var(--dim);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;position:relative}.s-pad kbd{position:absolute;right:5px;bottom:4px;margin:0;font-size:11px;line-height:15px;min-width:16px;padding:0 4px;opacity:.65;border-width:1px}.s-pad::before{content:"";position:absolute;left:0;top:0;bottom:0;width:100%;background:var(--k);opacity:.34;transform:scaleX(var(--r,0));transform-origin:0 50%}
.s-pad.aan,.s-pad.in{background:var(--k);color:#0b0910}.s-pad.aan small,.s-pad.in small{color:inherit}.s-pad.raad{box-shadow:inset 0 0 0 4px var(--ink)}.s-pad.op{opacity:.35}.s-pad.zw{flex-grow:1.5}
.s-lamp .s-pad{height:96px;text-align:center;align-items:center;justify-content:center}.s-lamp .s-pad b{font-size:34px}.s-tien{display:flex;gap:4px;flex:1;max-width:560px}.s-tien i{flex:1;height:34px;background:#2c2739;font:italic 800 20px/34px ${HEAD};text-align:center}.s-tien i.nu{box-shadow:inset 0 0 0 3px var(--ink)}.s-tien i.goed{background:#17e0f5;color:#00171a}.s-tien i.half{background:#c9c4d4;color:#120d18}.s-tien i.mis{background:#ff3b30;color:#180200}
.s-over{position:fixed;inset:0;z-index:6;overflow-y:auto;overscroll-behavior:contain;background:rgb(8 6 12/.74);pointer-events:auto;display:flex;padding:14px}.s-vel{margin:auto;width:min(860px,100%);background:#14111c;padding:22px 26px 24px}.s-vel.smal{width:min(430px,100%)}.s-vel h2{font-size:38px}.s-vel h3{font-size:22px;margin:0 0 6px}.s-vel p{margin:6px 0 12px;color:#d6d1df}
.s-kop{display:flex;align-items:flex-end;gap:18px;flex-wrap:wrap}.s-kop em{font:italic 800 92px/.8 ${HEAD};color:var(--ac)}.s-kop.niet em{color:#ff3b30}.s-kop>div{flex:1;min-width:200px}.s-kop small{color:var(--dim);font-size:15px}
.s-graf{display:block;width:100%;height:112px;margin:16px 0 4px}.s-leg{color:var(--dim);font-size:13.5px;margin-bottom:14px}
.s-twee{display:grid;grid-template-columns:1fr 1fr;gap:6px 26px;margin-bottom:14px}.s-twee ul{list-style:none;margin:0;padding:0}.s-twee li{display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--line);line-height:1.3}.s-twee li>b{font:italic 800 19px/1.1 ${HEAD};min-width:38px;font-variant-numeric:tabular-nums}.s-twee li span{flex:1}.s-twee li button{align-self:center;background:var(--pan2);min-height:36px;padding:0 11px;font-weight:600;white-space:nowrap}.s-twee li button:hover{background:var(--ink);color:#120d18}
.s-del{display:flex;flex-wrap:wrap;gap:4px 24px;margin:0 0 14px;columns:auto}.s-del div{min-width:108px;flex:1}.s-del dt{font-weight:600;font-size:14px;color:var(--dim);margin:0}.s-del dd{margin:0;font:italic 800 25px/1.1 ${HEAD};color:var(--ink)}
.s-doel{list-style:none;margin:0 0 14px;padding:0}.s-doel li{padding:6px 0 6px 26px;position:relative;border-top:1px solid var(--line)}.s-doel li::before{content:"";position:absolute;left:2px;top:11px;width:11px;height:11px;border:2px solid var(--dim)}.s-doel li.ja::before{background:#39e08a;border-color:#39e08a}.s-doel li em{float:right;font-style:normal;color:var(--dim);margin-left:10px}
.s-vel>.row{position:sticky;bottom:-24px;margin:0 -26px -24px;padding:10px 26px 20px;background:#14111c}.s-vel.smal>.row{margin-top:6px}.s-vel .row .go{flex:1 1 auto;justify-content:center;min-height:50px}.s-knop{display:grid;gap:6px;margin-top:14px}.s-knop .go{justify-content:center}.s-schuif{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:14.5px}.s-schuif span{flex:1}.s-schuif button{background:var(--pan2);min-height:40px;padding:0 14px;font-weight:600}
@media(min-width:761px) and (max-width:1500px){.s-pads.vol .s-pad{padding-left:7px}.s-pads.vol .s-pad b{font-size:17.5px}.s-pads.vol .s-pad.zw{flex-grow:1.35}}
@media(max-width:760px){.s-top b{font-size:21px}.s-raad{font-size:21px;margin-bottom:8px;padding:8px 16px 9px 13px}.s-meld{font-size:19px;margin-left:8px;margin-bottom:6px}.s-dock{padding-left:8px;padding-right:8px;padding-top:6px}.s-rij{gap:6px 10px;flex-wrap:wrap;margin-bottom:5px}.s-deel{min-width:0;flex:1}.s-deel b{font-size:25px}.s-deel span{margin-left:7px;font-size:14px}.s-zaal{width:128px}.s-fr{order:3;flex-basis:100%;max-width:none}.s-fr i{height:9px}.s-baan{height:46px;margin-bottom:5px}.s-pads{display:grid;grid-template-columns:repeat(4,1fr)}.s-pads .gat{display:none}.s-pad{height:58px;padding:7px 7px 0}.s-pad b{font-size:17px;letter-spacing:-.01em}.s-pad small{font-size:11.5px;margin-top:3px}.s-pad.zw{grid-column:1/span 2}.s-lamp .s-pads{display:flex}.s-tien{order:3;flex-basis:100%}.s-tien i{height:26px;line-height:26px;font-size:16px}.s-vel{padding:18px 15px}.s-vel>.row{margin:0 -15px -18px;padding:8px 15px 14px;bottom:-14px}.s-vel h2{font-size:31px}.s-vel>.row .go{padding:0 10px;font-size:18px}.s-kop em{font-size:74px}.s-twee{grid-template-columns:1fr}.s-graf{height:84px}.s-del div{min-width:84px}}
@media(max-height:480px){.s-top b{font-size:19px}.s-rij{min-height:28px;margin-bottom:3px}.s-baan{height:34px;margin-bottom:4px}.s-pads{display:flex}.s-pad{height:50px}.s-pad small{display:none}.s-pad.zw{grid-column:auto}.s-raad{font-size:18px;margin-bottom:4px;padding:6px 12px}.s-meld{font-size:17px;margin-bottom:4px}.s-deel b{font-size:22px}.s-fr{order:0;flex-basis:0}}
`;
const mk = (tag, cls, ouder, tekst) => { const e = document.createElement(tag); if (cls) e.className = cls; if (tekst != null) e.textContent = tekst; if (ouder) ouder.appendChild(e); return e; };
const zaalWoord = p => p < .2 ? 'Staat stil' : p < .4 ? 'Kijkt toe' : p < .6 ? 'Danst' : p < .8 ? 'Gaat los' : 'Helemaal los';
const tel = n => n + (n === 1 ? ' tel' : ' tellen');

class Game {
  /** h: { el, E, show, player, app, seek, speel, icon, store, naam(lid), menu() } */
  constructor(h) { this.h = h; this.staat = 'leeg'; this.nr = 0; this.kd = e => this.toets(e, true); this.ku = e => this.toets(e, false); this.blur = () => this.losAlles(); this.vis = () => { if (document.hidden && this.staat === 'speel') this.pauze(); }; this.rs = () => { this.maat = 0; this.ruimte(); }; }
  get active() { return this.staat === 'speel' || this.staat === 'pauze'; }
  get publiek() { return this.R ? this.R.publiek : .5; }
  get juich() { return this.R ? this.R.juich : 0; }

  /** o: { soort, titel, niveau, tracks:[lid], eerste, kit:{groepen, blind, laser, co2, vuur}, nodig, haal, kort, blind, zw, klaar(res) -> {doelen, regels, knoppen} } */
  async begin(o) {
    this.stop(true); const my = ++this.nr; this.o = o; this.ti = 0; this.uit = []; this.tracks = o.tracks && o.tracks.length ? o.tracks : [null]; this.bouw(); this.staat = 'laden'; addEventListener('keydown', this.kd, true); addEventListener('keyup', this.ku, true); addEventListener('blur', this.blur); addEventListener('resize', this.rs); document.addEventListener('visibilitychange', this.vis);
    const P = this.h.player; this.mixP = P.mix.publiek; if (P.sectie) P.sectie = s => { P.type = s === 'drop' ? 'groove' : s; }; /* juichen verdien je hier, dus niet vanzelf op elke drop */ this.lampM = this.h.show.mast.lamp; if (o.soort === 'drops') { this.tien = []; this.lijst = []; } await this.laad(my);
  }
  async laad(my = this.nr) {
    const h = this.h, o = this.o, lid = this.tracks[this.ti]; this.staat = 'laden'; h.player.stop(); if (lid !== null && lid !== undefined && !(h.app.lid === lid && h.show.track && !h.show.track.live)) { const ok = await h.speel(lid, false); if (my !== this.nr) return; if (!ok) { this.over('<div class="s-vel smal"><h2>Track laadt niet</h2><p>Controleer je verbinding en probeer het nog een keer.</p><div class="row"><button class="go p" data-s="laad">Opnieuw</button><button class="go" data-s="weg">Terug</button></div></div>'); return; } }
    h.player.stop(); this.op = 0; this.klaarzetten(); if (o.soort === 'drops') { const R = new AL.Regie(h.show.track, {}), ruim = R.D.length && R.drops.filter(d => !d.gat && d.b >= 14); let nu = ruim.length ? ruim : R.drops; nu = nu.slice(0, Math.ceil((10 - this.tien.length) / Math.max(1, this.tracks.length - this.ti))); this.lijst = nu.map(d => d.b); if (!this.lijst.length) return this.volgendeTrack(); this.dropStart(); return; }
    let van = 0, tot = 1e9; const spb = 60 / h.show.track.bpm; if (this.oefen) { van = Math.max(0, this.oefen.b - 28); tot = this.oefen.b + 14; } else if (o.kort) { const D = AL.SPEL.delen(h.show.track), i = D.findIndex((s, k) => k && s.type === 'drop' && D[k - 1].type === 'build' && s.b0 >= 40 && D[k - 1].b1 - D[k - 1].b0 >= 12); const d = i > 0 ? D[i].b0 : 0; van = Math.max(0, d - (i > 1 ? Math.min(56, d - D[Math.max(0, i - 2)].b0) : 48)); tot = van + o.kort; } this.start(van, tot, spb);
  }
  // Kleur, lichttafel en de haak in de show: de speler bepaalt alles, de show doet niets vanzelf
  klaarzetten() {
    const { show, E } = this.h, o = this.o; this.R = null; this.vast = {}; this.vergrendeld = false; show.hand = null; show.kleuren(); if (o.zw || o.soort === 'lamp') { show.stijlen = null; show.set = { k: [[1, 1, 1], [.62, .78, 1]], w: 'cue', n: '' }; }
    if (!show._spel) { const S = AL.Show.prototype.cue; show._spel = 1; show.cue = b => { const c = S.call(show, b); if (show.hand && show.hand.spel) { const s = show.track.sections[c.i]; c.s = s; c.q = Math.max(0, b - s.b0); } return c; }; }
    const kit = o.kit || {}, r = rng(hash((o.titel || '') + show.track.kid + this.ti)), B = {}; for (const [k, G] of Object.entries(GROEP)) { if (kit.groepen && !kit.groepen.includes(k) || (k === 'led' && !E.leds.length)) continue; let L = Object.entries(AL.LOOKS).filter(([id, q]) => (q.kt === (G.kt || k) || (k === 'straal' && q.l && q.kt !== 'rust' && q.kt !== 'strobe' && q.kt !== 'opbouw')) && show.avail(id) && (k === 'straal' || !q.l || (kit.laser !== 0 && E.rig.lasers.length)) && (k === 'opbouw' || (q.e >= G.e[0] && q.e <= G.e[1]))).map(([id, q]) => ({ id, n: q.n, e: q.e, kt: k })); if (o.zw) L = L.filter(q => !AL.LOOKS[q.id].l); if (k === 'rust') L = L.filter(q => q.e >= .05); L = L.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]).slice(0, kit.lampen ? 3 + kit.lampen * 2 : 8); if (L.length) B[k] = L; } this.beelden = B;
    this.heeft = { black: 1, strobe: kit.strobe !== 0, blind: kit.blind !== 0, laser: !o.zw && kit.laser !== 0 && E.rig.lasers.length > 0, co2: !o.zw && kit.co2 !== 0 && E.rig.co2.length > 0, fire: !o.zw && kit.vuur !== 0 && E.rig.fire.length > 0 }; this.pads(); this.ruimte();
  }
  ruimte() { if (!this.dom) return; const d = this.dom.root.querySelector('.s-dock'); document.documentElement.style.setProperty('--sd', d.offsetHeight + 'px'); this.h.E.W = 0; this.h.E.resize(); this.h.camGoal && this.h.camGoal(true); }
  opties(x) { const o = this.o, k = o.kit || {}, len = this.h.show.track.dur || 150; return { niveau: o.niveau, genre: this.h.show.track.genre, beelden: this.beelden, nodig: Math.min(o.nodig || 1, 2 + (this.heeft.blind ? 1 : 0) + (this.heeft.co2 ? 1 : 0)), co2: this.heeft.co2 ? k.co2 || Math.ceil(len / 30) : 0, vuur: this.heeft.fire ? k.vuur || Math.ceil(len / 40) : 0, zw: o.zw, ...x }; }
  start(van, tot, spb) {
    const h = this.h, tr = h.show.track; this.R = new (this.o.soort === 'lamp' ? AL.EenLamp : AL.Regie)(tr, this.opties({ van, tot })); this.beat = van; this.vast = {}; this.vergrendeld = false; this.man(); h.show.mast.lamp = (this.lampM || 1) * (this.o.zw ? .7 : 1.25); h.show.hand = this.o.soort === 'lamp' ? this.beeld('eenling') : this.donkerBeeld(); if (this.o.soort === 'lamp') { const L = h.E.L, plek = l => l.p || [(l.t.A[0] + l.t.B[0]) / 2, (l.t.A[1] + l.t.B[1]) / 2, (l.t.A[2] + l.t.B[2]) / 2], kop = L.map(l => { const p = plek(l); return [Math.abs(p[0]) + Math.abs(p[2] + 3) * .5 + (l.grp === 'roof' ? 0 : 30), l]; }).sort((a, b) => a[0] - b[0])[0]; if (kop) { h.show.pat = (m, l) => m === 'spelEen' && l === kop[1] ? 1 : 0; h.show.hand = { ...h.show.hand, i: 'spelEen', h: 'crowd', g: kop[1].grp }; } h.show.man.black = 1; h.show.mast.lamp = 7; }
    h.seek(AL.tT(tr, van)); h.show.lastBeat = van; this.over(null); this.staat = 'speel'; h.E.house = this.o.soort === 'lamp' ? 0 : .3; this.gezegd = {}; this.kopje(); this.maat = 0; h.player.play(); h.icon();
  }
  dropStart() { const h = this.h, i = this.tien.length, D = this.lijst.shift(), van = Math.max(0, D - 16); this.R = new AL.Regie(h.show.track, this.opties({ van, tot: D + 9, drop1: 1, nodig: 1, niveau: i < 3 ? 1 : i < 7 ? 2 : 3 })); this.R.niv = { ...this.R.niv, wacht: 0 }; this.beat = van; this.vast = {}; this.vergrendeld = false; this.man(); this.R.zet('opbouw', van - .01); h.show.hand = this.beeld(this.R.nu.id); h.seek(AL.tT(h.show.track, van)); this.over(null); this.staat = 'speel'; this.kopje(); this.tienTeken(); h.player.play(); h.icon(); }
  man() { const M = this.h.show.man; for (const k of ['black', 'strobe', 'blind', 'laser', 'white']) M[k] = 0; M.look = M.moment = null; }
  beeld(id) { const k = AL.LOOKS[id], v = this.h.show.hand; const E = this.h.E, G = [...new Set(E.L.map(l => l.grp))]; let g = k.g; if (!(g && g.split(' ').some(q => G.includes(q))) && !(k.led !== 'off' && E.leds.length) && !(k.l && E.rig.lasers.length) || (g && !g.split(' ').some(q => G.includes(q)))) g = G.join(' '); /* ook een kleine huisrig geeft bij elk beeld licht */ return { ...k, g, spel: 1, id, bw: 0, t0: this.beat || 0, v: ((v && v.v) || 0) + 1, oud: v ? { ...v, oud: null } : null }; }
  donkerBeeld() { return { n: '', h: 'down', g: '', i: 'uit', led: 'off', l: 0, s: 0, st: 0, c: 1, w: 0, spel: 1, bw: 0, t0: 0, v: 0 }; }
  stop(stil) {
    if (this.staat === 'leeg') return; this.nr++; this.staat = 'leeg'; removeEventListener('keydown', this.kd, true); removeEventListener('keyup', this.ku, true); removeEventListener('blur', this.blur); removeEventListener('resize', this.rs); document.removeEventListener('visibilitychange', this.vis);
    const { show, player, E } = this.h; this.man(); show.hand = null; show.mast.lamp = this.lampM === undefined ? 1 : this.lampM; if (show._spel) { delete show.cue; delete show.pat; delete show._spel; } player.mix.publiek = this.mixP || 0; if (Object.prototype.hasOwnProperty.call(player, 'sectie')) delete player.sectie; show.boom = 0; if (!stil) show.kleuren(); void E; if (this.dom) { this.dom.root.remove(); this.dom = null; } this.over(null); this.oefen = null;
  }

  /* --- invoer --- */
  nu() { let b = this.beat; if (this.staat === 'speel' && this.tF) b += Math.min(100, Math.max(0, performance.now() - this.tF)) * this.h.show.track.bpm / 60000; return b - (this.h.store.get('opms', 0)) * this.h.show.track.bpm / 60000; }
  key(k, aan) { if (this.o && this.o.soort === 'lamp') { if (k === 'strobe' || k === 'black' || k === 'co2') this.doe('lamp', aan); return; } this.doe(k, aan); } // controller, via app.js
  toets(e, aan) {
    if (this.staat === 'leeg') return; const k = e.key.toLowerCase(), vat = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.staat !== 'speel') { if (!aan) { if (k === ' ') vat(); return; } if (k === 'escape' || (k === 'p' && this.staat === 'pauze')) { vat(); if (this.staat === 'pauze') this.verder(); else if (this.staat === 'uit') this.weg(); return; } const B = this.dlg ? [...this.dlg.querySelectorAll('button')] : [], d = { arrowright: 1, arrowdown: 1, arrowleft: -1, arrowup: -1 }[k]; if (d && B.length) { vat(); const i = B.indexOf(document.activeElement); B[(i + d + B.length) % B.length].focus({ focusVisible: true }); return; } if (k !== 'enter' && k !== ' ' && k !== 'tab') vat(); else e.stopImmediatePropagation(); return; }
    if (k === 'escape' || k === 'p') { vat(); if (aan) this.pauze(); return; } if (k === 'tab') return; if (k === 'm') { vat(); if (aan && !e.repeat) this.camera(); return; }
    if (this.o.soort === 'lamp') { if (k === ' ' || k === 'f' || k === 'j' || k === 'enter') { vat(); if (!e.repeat) this.doe('lamp', aan); } return; }
    const c = { ' ': 'black', b: 'black', f: 'strobe', v: 'blind', l: 'laser', c: 'co2', g: 'fire' }[k]; if (c) { vat(); if (!e.repeat) this.knop(c, aan); return; } const m = /^(?:Digit|Numpad)([1-7])$/.exec(e.code); if (m) { vat(); if (aan && !e.repeat) this.kies(Object.keys(GROEP)[m[1] - 1]); }
  }
  kies(gr) { if (this.staat !== 'speel' || !this.beelden[gr]) return; const b = this.nu(); this.R.loop(b); const was = this.R.nu; this.R.kies(gr, b); if (this.vergrendeld) { this.vergrendeld = false; this.doe('black', false); } if (this.R.nu && this.R.nu !== was) this.h.show.hand = this.beeld(this.R.nu.id); this.padStand(); }
  doe(k, aan) {
    if (this.staat !== 'speel' && aan) return; const { show, E, app } = this.h, M = show.man; if (k === 'lamp') { if (!!this.vast.lamp === !!aan) return; this.vast.lamp = aan; const b = this.nu(); if (this.R) { this.R.loop(b); this.R.houd('lamp', aan, b); } M.black = aan ? 0 : 1; this.padStand(); return; }
    if (!this.heeft || !this.heeft[k] || !!this.vast[k] === !!aan) return; this.vast[k] = aan ? 1 : 0; const b = this.nu(); if (this.R && this.staat === 'speel') this.R.loop(b);
    if (SCHOT[k]) { if (aan && this.R && this.R.voorraad[k] > 0) { this.R.schot(k, b); E.fireJet(k, AL.U.uT.value); } } else { if (this.R) this.R.houd(k, aan, b); if (k === 'black') M.black = aan ? 1 : 0; else if (k === 'laser') M.laser = aan ? 1 : 0; else if (k === 'blind') M.blind = aan ? 1 : 0; else if (k === 'strobe') { M.strobe = aan ? 1 : 0; if (!aan && !this.vast.blind) M.blind = 0; } } void app; this.padStand();
  }
  /** Aan en uit (nog eens drukken) of vasthouden: volgt de instelling Knoppen vasthouden. Een lichtbeeld kiezen zet zwart ook uit. */
  get wissel() { return !this.h.app.houd && this.o && this.o.soort !== 'lamp'; }
  knop(k, neer) { if (!this.wissel || SCHOT[k]) { this.doe(k, neer); return; } if (!neer) return; const aan = !this.vast[k]; this.vergrendeld = k === 'black' ? aan : this.vergrendeld; this.doe(k, aan); }
  losAlles() { this.vergrendeld = false; for (const k in this.vast) if (this.vast[k]) this.doe(k, false); }

  /* --- elke beeldslag --- */
  frame(beat, loopt, dt) {
    if (this.staat !== 'speel' || !isFinite(beat)) return; const R = this.R, was = R.nu; this.beat = beat; this.tF = performance.now(); this.dt = dt || .016; const b = this.nu(); if (loopt) { R.loop(b); this.liep = 1; } if (R.nu !== was && R.nu && this.o.soort !== 'lamp') { this.h.show.hand = this.beeld(R.nu.id); this.padStand(); }
    this.flits(b); this.dpad(); this.zaal(this.dt, beat); { const E = this.h.E, d = R.nu || this.vast.black || beat - R.van > 24 ? 0 : .3; E.house += (d - E.house) * (1 - Math.exp(-this.dt * 3)); } if (this.vast.strobe && !this.h.E.rig.strobes.length && !this.vast.blind) this.h.show.man.blind = this.h.show.soft ? .3 : fr(performance.now() / 1000 * 11) < .5 ? .9 : 0;
    this.teken(b); if (R.klaar || (this.liep && !loopt && !this.h.player.playing && (this.op || this.h.player.time >= this.h.player.dur - .3))) { this.liep = 0; this.op = 0; if (!R.klaar) R.stop(); this.eindTrack(); }
  }
  // De klap op de eerste kick: hoe preciezer je zit, hoe harder de zaal wit wordt
  flits(b) { const R = this.R, M = this.h.show.man; if (!R.klappen || !R.drops) return; let w = 0; for (const D of R.drops) { if (b < D.b - 1.2 || b > D.b + 4) continue; for (const k of R.klappen) if (k.b <= b && Math.abs(k.b - D.b) <= Math.max(R.w.o, .2)) { const q = R.tijd(k.b - D.b); w = Math.max(w, q * Math.exp(-(b - k.b) * 1.7)); } } M.white = R.donker || w < .03 ? 0 : w * (this.h.show.soft ? .3 : this.h.E.L.length > 60 ? .6 : .95); if (!this.vast.strobe) M.strobe = w > .3 && !this.h.show.soft && !R.donker && this.o.soort !== 'lamp' ? 1 : 0; }
  /** De speler meldt dat de track is afgelopen (de tijd staat dan al weer op nul). */
  trackOp() { if (this.staat === 'speel') this.op = 1; }
  camera() { const L = ['foh', 'midden', 'balkon', 'dj'], i = L.indexOf(this.h.app.cam); this.h.cam(L[(i + 1) % L.length]); }
  dpad() { const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!g) return; const P = this._gp = this._gp || {}; [[14, 'rust'], [12, 'groove'], [15, 'hard'], [13, 'opbouw']].forEach(([i, k]) => { const v = g.buttons[i] && g.buttons[i].pressed; if (v && !P[i]) this.kies(k); P[i] = v; }); }
  // Wat het publiek doet volgt uit hoe goed je draait: springen, handen, wiegen en geluid
  zaal(dt, b) {
    const { E, show, player } = this.h, R = this.R, s = R.deel(b), p = R.publiek, pr = cl((b - s.b0) / Math.max(4, s.b1 - s.b0)), J = { intro: .35, groove: .85, break: .1, melo: .06, build: .3 + .55 * pr, drop: 1.12, outro: .35, gat: .35 }[s.type], H = { intro: .06, groove: .14, break: .22, melo: .6, build: .16 + .6 * pr, drop: b - s.b0 < 16 ? .75 : .4, outro: .1, gat: .5 }[s.type], z = 1 - Math.exp(-dt * 4), dim = 1 - .75 * R.boos, m = E.matC && E.matC.uniforms; this.uit3 = this.uit3 || [.3, .1, .2]; const doel = [J * (.1 + p * p * 1.05) * dim, cl(H * (p * 1.5 - .15) + R.juich * .45, 0, .95) * dim, (s.type === 'melo' ? .9 : s.type === 'break' ? .55 : .15) * (.3 + p)]; doel.forEach((v, i) => this.uit3[i] += (v - this.uit3[i]) * z); if (m && m.uJump) { m.uJump.value = this.uit3[0]; m.uHands.value = this.uit3[1]; m.uSway.value = this.uit3[2]; } this.handen = this.uit3[1];
    player.mix.publiek = Math.max(this.mixP || 0, cl(.08 + .5 * p * (s.type === 'break' || s.type === 'melo' ? .8 : .5) + R.juich * .5 - R.boos * .4)); show.boom = R.juich * 1.4;
  }

  /* --- einde --- */
  eindTrack() {
    if (this.o.soort === 'drops') { const D = this.R.drops[0], c = D && D.c !== null ? D.c : 0; this.tien.push(Math.round(c * 100)); this.tienTeken(); const my = this.nr; this.staat = 'wacht'; this.meldNu(this.R.log[this.R.log.length - 1]); setTimeout(() => { if (my !== this.nr || this.staat !== 'wacht') return; this.h.player.stop(); this.h.icon(); this.losAlles(); if (this.tien.length >= 10) this.einde(); else if (this.lijst.length) this.dropStart(); else this.volgendeTrack(); }, 1500); return; }
    this.losAlles(); this.h.player.stop(); this.h.icon(); const U = this.R.uitslag(); U.naam = this.trackNaam(); U.lid = this.tracks[this.ti]; if (this.oefen) { this.staat = 'uit'; const D = U.drops.filter(d => d.c !== null)[0], c = Math.round(D ? D.c * 100 : U.punten); this.over(`<div class="s-vel smal"><h2>Oefening: ${c}</h2><p>${esc(U.log.length ? U.log.filter(m => !D || m.soort === 'drop')[0]?.t || U.log[0].t : 'Geen bijzonderheden')}.</p><div class="s-knop"><button class="go p" data-s="oef">Nog een keer</button><button class="go" data-s="uitslag">Terug naar de uitslag</button><button class="go" data-s="weer">Alles opnieuw</button></div></div>`); return; }
    this.uit.push(U); if (this.ti < this.tracks.length - 1 && !U.leeg) { this.staat = 'tussen'; const n = this.h.track(this.tracks[this.ti + 1]), T = terugblik(U); this.over(`<div class="s-vel smal"><h2>Track ${this.ti + 1} van ${this.tracks.length}: ${U.punten}</h2><p>${esc((T.beter[0] || T.goed[0] || { s: 'Mooi gedraaid.' }).s)}</p><h3>Hierna</h3><p><b>${esc(n.naam)}</b><br>${Math.round(n.bpm)} BPM, ${genre(n.genre).n}. ${genre(n.genre).tip}</p><div class="row"><button class="go p" data-s="volgende">Verder</button></div></div>`); return; } this.einde();
  }
  volgendeTrack() { this.ti++; if (this.ti >= this.tracks.length) { if (this.o.soort === 'drops' && this.tien.length < 10 && this.rond !== 2) { this.ti = 0; this.rond = (this.rond || 0) + 1; } else return this.einde(); } this.laad(); }
  totaal() {
    if (this.o.soort === 'drops') { const s = this.tien.reduce((a, b) => a + b, 0); return { punten: Math.round(s / 10), tien: this.tien, som: s, delen: {}, U: [] }; }
    const U = this.uit, w = U.reduce((a, u) => a + u.tellen, 0) || 1, gem = f => U.reduce((a, u) => a + f(u) * u.tellen, 0) / w, delen = {}; for (const k in U[0].delen) { const L = U.filter(u => u.delen[k] !== null); delen[k] = L.length ? L.reduce((a, u) => a + u.delen[k], 0) / L.length : null; } return { punten: Math.round(gem(u => u.punten)), delen, U, drops: U.flatMap(u => u.drops.filter(d => d.c !== null)), reeks: Math.max(...U.map(u => u.reeks)), uniek: Math.max(...U.map(u => u.uniek)), publiek: gem(u => u.publiek), laagst: Math.min(...U.map(u => u.laagst)), strobe: U.reduce((a, u) => a + u.strobe, 0) / U.length, breuk: Math.min(...U.map(u => u.breuk)), raak: U.reduce((a, u) => a + u.raak, 0), verspild: U.reduce((a, u) => a + u.verspild, 0), leeg: U.some(u => u.leeg) };
  }
  einde(op) {
    this.staat = 'uit'; this.losAlles(); this.h.player.stop(); this.h.icon(); const o = this.o, T = op ? this.res : this.res = this.totaal(), haal = o.haal || NIVEAU[o.niveau || 2].haal; T.haal = haal; T.gehaald = T.punten >= haal && !T.leeg; if (!op) this.extra = (o.klaar && o.klaar(T)) || {}; const X = this.extra, NM = { past: 'Past bij de muziek', frase: 'Op de frase', drops: 'Drops', doseer: o.zw ? 'Contrast' : 'Doseren', variatie: 'Afwisseling', ritme: 'Ritme' };
    const tb = T.U.map(terugblik), rij = (l, i, oef) => l.map(q => `<li>${q.t ? `<b>${T.U.length > 1 ? `${i + 1}/` : ''}${q.t}</b>` : ''}<span>${esc(q.s)}</span>${oef && q.b !== undefined && o.soort !== 'lamp' ? `<button data-oef="${i}:${q.b}">Oefen dit</button>` : ''}</li>`).join(''), per = T.U.length > 1 ? 2 : 3;
    const woord = T.leeg ? 'De zaal liep leeg' : o.soort === 'drops' ? `${T.som} van de 1000` : T.gehaald ? oordeel(Math.max(45, T.punten)) : 'Niet gehaald';
    this.over(`<div class="s-vel"><div class="s-kop ${T.gehaald || o.soort === 'drops' ? '' : 'niet'}"><em>${T.punten}</em><div><h2>${woord}</h2><small>${esc(o.titel || 'Vrij spelen')}, ${NIVEAU[o.niveau || 2].n.toLowerCase()}. ${o.soort === 'drops' ? 'Gemiddeld per drop.' : `Halen vanaf ${haal}.`}</small></div></div>${T.U.length ? `<canvas class="s-graf"></canvas><div class="s-leg">Hoe de zaal erbij stond. De streepjes zijn je drops en je missers.</div>` : `<div class="s-tien" style="margin:18px 0;max-width:none">${T.tien.map(c => `<i class="${c >= 75 ? 'goed' : c >= 40 ? 'half' : 'mis'}">${c}</i>`).join('')}</div><p>De eerste drie zijn ruim, daarna wordt de speelruimte per drop kleiner: van 140 naar 28 milliseconden voor een precieze klap.</p>`}
      ${X.doelen ? `<ul class="s-doel">${X.doelen.map(d => `<li class="${d.ja ? 'ja' : ''}">${esc(d.t)}<em>${esc(d.s || '')}</em></li>`).join('')}</ul>` : ''}${X.regels ? `<p>${X.regels.map(esc).join('<br>')}</p>` : ''}
      ${T.U.length ? `<div class="s-twee"><div><h3>Ging goed</h3><ul>${tb.map((t, i) => rij(t.goed.slice(0, per), i)).join('') || '<li><span>Nog niets dat eruit sprong. Begin met de drop: zwart, en loslaten op de kick.</span></li>'}</ul></div><div><h3>Kan beter</h3><ul>${tb.map((t, i) => rij(t.beter.slice(0, per), i, 1)).join('') || '<li><span>Niets aan te merken.</span></li>'}</ul></div></div><dl class="s-del">${Object.entries(T.delen).filter(q => q[1] !== null).map(([k, v]) => `<div><dt>${NM[k]}</dt><dd>${Math.round(v * 100)}</dd></div>`).join('')}</dl>` : ''}
      <div class="row">${X.verder && T.gehaald ? `<button class="go p" data-s="verder2">${X.verder}</button><button class="go" data-s="weer">Opnieuw</button>` : '<button class="go p" data-s="weer">Opnieuw</button>'}<button class="go" data-s="weg">Terug</button></div></div>`); const C = this.dlg.querySelector('.s-graf'); if (C) this.graf(C, T.U);
  }
  weg() { const o = this.o; this.stop(); if (o.terug) o.terug(); else this.h.menu(); }
  pauze() { if (this.staat !== 'speel') return; this.losAlles(); this.h.player.stop(); this.h.icon(); this.staat = 'pauze'; const n = NIVEAU[this.o.niveau || 2].n, ms = () => { const v = this.h.store.get('opms', 0); return v ? `${Math.abs(v)} ms ${v > 0 ? 'later' : 'eerder'}` : 'gelijk'; }; this.over(`<div class="s-vel smal"><h2>Pauze</h2><p>${esc(this.o.titel || 'Vrij spelen')}, ${n.toLowerCase()}. ${genre(this.h.show.track.genre).tip}</p><div class="s-knop"><button class="go p" data-s="door">Verder</button><button class="go" data-s="weer">Opnieuw</button><button class="go" data-s="weg">Stoppen</button></div><div class="s-schuif"><span>Geluid op bluetooth of via een zender? Schuif de telling: <b id="sMs">${ms()}</b></span><button data-s="ms-">Eerder</button><button data-s="ms+">Later</button></div></div>`); this.msT = ms; }
  verder() { const h = this.h, spb = 60 / h.show.track.bpm; this.R.stil = Math.max(this.R.stil, this.R.b + .01); this.over(null); this.staat = 'speel'; h.seek(Math.max(0, h.player.time - 4 * spb)); h.player.play(); h.icon(); }
  over(html) {
    if (this.dlg) { this.dlg.remove(); this.dlg = null; } if (!html) return; const d = this.dlg = mk('div', 's-over'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = html; document.body.appendChild(d); const b = d.querySelector('.go.p'); if (b) b.focus({ preventScroll: true, focusVisible: false });
    d.onclick = e => { const q = e.target.closest('button'); if (!q) return; if (q.dataset.oef) { const [i, bt] = q.dataset.oef.split(':'); this.ti = +i; this.oefen = { b: +bt }; this.laad(); return; } switch (q.dataset.s) { case 'laad': this.laad(); break; case 'weg': this.weg(); break; case 'door': this.verder(); break; case 'weer': this.oefen = null; this.begin(this.o); break; case 'oef': this.laad(); break; case 'uitslag': this.oefen = null; this.einde(true); break; case 'volgende': this.volgendeTrack(); break; case 'verder2': { const f = this.extra.doe; this.stop(); if (f) f(); break; } case 'ms-': case 'ms+': this.h.store.set('opms', cl(this.h.store.get('opms', 0) + (q.dataset.s === 'ms+' ? 10 : -10), -300, 300)); d.querySelector('#sMs').textContent = this.msT(); break; } };
  }

  /* --- scherm --- */
  trackNaam() { return this.h.naam(); }
  bouw() {
    if (!document.getElementById('s-css')) { const s = mk('style'); s.id = 's-css'; s.textContent = CSS; document.head.appendChild(s); }
    const lamp = this.o.soort === 'lamp', R = mk('div', 's-root' + (lamp ? ' s-lamp' : ''), this.h.el), D = this.dom = { root: R, pad: {}, L: {} }, t = mk('div', 's-top', R), n = mk('div', '', t); D.kop = mk('b', '', n); D.sub = mk('small', '', n); const p = mk('button', 'btn', t); p.innerHTML = '<kbd>P</kbd>Pauze'; p.onclick = () => this.pauze(); { const c = mk('button', 'btn'); c.innerHTML = '<kbd>M</kbd>Camera'; c.onclick = () => { this.camera(); c.blur(); }; t.insertBefore(c, p); }
    D.raad = mk('div', 's-raad', R); D.meld = mk('div', 's-meld', R); D.meld.setAttribute('role', 'status'); const k = mk('div', 's-dock', R), r = mk('div', 's-rij', k); if (this.o.soort === 'drops') { D.tien = mk('div', 's-tien', r); for (let i = 0; i < 10; i++) mk('i', '', D.tien); }
    else if (!this.o.blind) { const d = mk('div', 's-deel', r); D.deel = mk('b', '', d); D.over = mk('span', '', d); D.fr = mk('div', 's-fr', r); for (let i = 0; i < 8; i++) mk('i', '', D.fr); } else mk('div', 's-deel', r).innerHTML = '<b>Op gehoor</b>';
    D.zaal = mk('div', 's-zaal', r); const z = mk('div', '', D.zaal); mk('span', '', z, 'De zaal'); D.zw = mk('span', '', z); D.zb = mk('i', '', mk('u', '', D.zaal)); if (!this.o.blind && this.o.soort !== 'drops') { D.cv = mk('canvas', 's-baan', k); D.cv.setAttribute('aria-hidden', 'true'); } D.pads = mk('div', 's-pads', k); D.pads.setAttribute('role', 'group'); D.pads.setAttribute('aria-label', 'Lichttafel'); D.pads.addEventListener('contextmenu', e => e.preventDefault());
  }
  kopje() { const D = this.dom, o = this.o, tr = this.h.show.track; D.kop.textContent = this.oefen ? 'Oefenen' : o.titel || 'Vrij spelen'; D.sub.textContent = `${this.tracks.length > 1 && o.soort !== 'drops' ? `${this.ti + 1} van ${this.tracks.length}: ` : ''}${this.trackNaam()}, ${Math.round(tr.bpm)} BPM, ${genre(tr.genre).n}`; }
  pads() {
    const D = this.dom, P = D.pads; P.innerHTML = ''; P.classList.toggle('vol', Object.keys(this.beelden).length + Object.values(this.heeft).filter(Boolean).length > 9); D.pad = {}; D.L = {}; const maak = (k, n, kl, toets, cls) => { const b = mk('button', 's-pad ' + (cls || ''), P); b.type = 'button'; b.tabIndex = -1; b.style.setProperty('--k', kl); mk('b', '', b, n); b.s = mk('small', '', b); if (toets) mk('kbd', '', b, toets); D.pad[k] = b; return b; };
    const druk = (b, neer, op) => { const ids = new Set(); b.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); ids.add(e.pointerId); try { b.setPointerCapture(e.pointerId); } catch (x) { } neer(e); }); const u = e => { if (ids.delete(e.pointerId) && !ids.size && op) op(e); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, u); };
    if (this.o.soort === 'lamp') { const b = maak('lamp', 'Lamp', '#ffffff', 'Spatie'); b.s.textContent = 'Vasthouden is aan, loslaten is donker'; druk(b, () => this.doe('lamp', true), () => this.doe('lamp', false)); return; }
    for (const k in GROEP) if (this.beelden[k]) druk(maak(k, GROEP[k].n, GROEP[k].c, GROEP[k].k), () => this.kies(k)); mk('span', 'gat', P);
    for (const k in KNOP) if (this.heeft[k]) { const b = maak(k, KNOP[k].n, KNOP[k].c, KNOP[k].k, k === 'black' ? 'zw' : ''); if (k !== 'black' || this.wissel) druk(b, () => this.knop(k, true), () => this.knop(k, false)); else { let t0 = 0, was = false; druk(b, () => { was = this.vergrendeld; t0 = performance.now(); if (was) { this.vergrendeld = false; this.doe('black', false); } else this.doe('black', true); }, () => { if (was) return; if (performance.now() - t0 < 230 && !this.o.zw) { this.vergrendeld = true; this.padStand(); } else this.doe('black', false); }); } } this.padStand();
  }
  padStand() {
    const D = this.dom, R = this.R; if (!D) return; for (const k in D.pad) { const b = D.pad[k]; if (GROEP[k] && this.beelden[k]) { const L = this.beelden[k], aan = R && R.groep === k; let nx = L[R ? R.idx[k] % L.length : 0]; if (R && R.nu && L.length > 1 && nx.id === R.nu.id) nx = L[(R.idx[k] + 1) % L.length]; b.classList.toggle('aan', !!aan); b.s.textContent = aan ? R.nu.n : nx.n; b.title = `Hierna: ${nx.n}`; } else { b.classList.toggle('in', !!this.vast?.[k]); if (SCHOT[k] && R) { const v = R.voorraad[k] || 0; b.s.textContent = `nog ${v}`; b.classList.toggle('op', !v); } else if (k === 'black') b.s.textContent = this.wissel ? this.vast.black ? 'Aan. Kies een beeld op de drop' : 'Een keer drukken' : this.vergrendeld ? 'Staat vast, kies een beeld' : 'Houd vast'; } }
  }
  tienTeken() { const D = this.dom; if (!D || !D.tien) return; [...D.tien.children].forEach((e, i) => { const c = this.tien[i]; e.textContent = c === undefined ? '' : c; e.className = c === undefined ? i === this.tien.length ? 'nu' : '' : c >= 75 ? 'goed' : c >= 40 ? 'half' : 'mis'; }); }
  meldNu(m) { const D = this.dom; if (!m || !D) return; const e = D.meld; e.textContent = m.t; e.className = 's-meld aan ' + (m.c >= .75 ? 'goed' : m.c < .35 ? 'mis' : ''); this.meldT = performance.now() + (m.soort === 'drop' ? 2300 : 1500); this.meldP = m.soort === 'drop' ? 1 : 0; if (m.c >= .75 && e.animate && !this.h.show.soft) e.animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 120, easing: 'ease-out' }); }
  raadTekst(b) {
    const R = this.R, o = this.o, nx = R.volgende(b), les = o.eerste; if (this.oefen || o.blind || !(R.nr === 1 || les) || o.soort === 'lamp' && !les) return ['', '', 0]; if (o.soort === 'lamp') return ['', '', 0];
    if (R.donker) { const v = nx ? Math.ceil(nx.b0 - b) : 0; return nx && nx.type === 'drop' && v <= 8 ? this.wissel ? [`Druk op Hard op de eerste kick, over ${tel(v)}`, 'hard', 1] : [`Laat los op de eerste kick, over ${tel(v)}`, 'black', 1] : [this.wissel ? 'Het is donker. Kies een beeld' : 'Het is donker. Laat zwart los', 'black', 1]; }
    { const s = R.deel(b), q = (b - s.b0) % 32, v = R.vakken && R.vakken.find(z => b >= z.b && b < z.e); if (s.type === 'drop' && this.heeft.strobe && R.g.accent >= .5 && q > 23 && s.b1 - b > 3 && v && v.e - v.b === 32 && (v.a < .5 || this.vast.strobe) && R.moe < .7) return q < 28 ? [`Einde van de frase. Strobe over ${tel(Math.ceil(28 - q))}, vier tellen lang`, 'strobe', cl((q - 23) / 5) * .98] : [this.vast.strobe ? `${this.wissel ? 'Strobe uit' : 'Loslaten'} over ${tel(Math.ceil(32 - q))}` : this.wissel ? 'Strobe aan tot de streep' : 'Houd Strobe vast tot de streep', 'strobe', 1]; }
    const a = R.raad(b), g = GROEP[a.knop]; if (a.doe === 'zwart') return [this.wissel ? 'Zwart aan' : 'Houd Zwart vast', 'black', 1]; if (R.wacht) return [`${GROEP[R.wacht.gr].n} staat klaar`, '', 0];
    if (a.doe === 'nu' && g) return [les ? { rust: 'Dit stuk is rustig, dus rustig licht. Druk op Rustig', groove: 'De kick loopt door. Druk op Groove', opbouw: 'De spanning loopt op. Druk op Opbouw', hard: 'De drop is er. Druk op Hard' }[a.knop] || g.n : `${DEEL[a.deel.type]}: kies ${g.n}`, a.knop, 1];
    const n = Math.max(1, Math.ceil(a.over)); if (a.doe === 'wissel' && n <= 8) return [les ? `Tijd voor een nieuw beeld. Druk over ${tel(n)} nog eens op ${g.n}` : `Nieuw beeld over ${tel(n)}`, a.knop, 1 - a.over / 8]; if (a.doe === 'straks' && n <= 16 && n > 0) { const kn = a.knop === 'black' ? 'Zwart' : g.n; return [les ? a.knop === 'black' ? `Straks komt de drop. Zet het vlak ervoor donker: Zwart over ${tel(n)}` : `Het volgende deel is ${DEEL[a.naar.type].toLowerCase()}. ${kn} over ${tel(n)}` : `${kn} over ${tel(n)}`, a.knop, cl(1 - a.over / 16)]; }
    if (les && !this.gezegd.uitleg && R.wissels.length) return ['Goed. De witte streep hieronder is nu, van rechts komt het volgende deel', '', 0]; return ['', '', 0];
  }
  teken(b) {
    const D = this.dom, R = this.R, L = D.L, nu = performance.now(), zet = (k, v, f) => { if (L[k] !== v) { L[k] = v; f(v); } }; if (!D) return; const s = R.deel(b), nx = R.volgende(b);
    while (R.meld.length) { const m = R.meld.shift(); if (this.meldP && nu < this.meldT && m.soort !== 'drop') continue; if (m.soort === 'wissel' && (R.drops || []).some(d => Math.abs(d.b - m.b) < 1)) continue; if (m.soort === 'wissel' && m.c < .75 && m.c >= .35 && R.nr === 1) continue; this.meldNu(m); } if (this.meldT && nu > this.meldT) { D.meld.className = 's-meld'; this.meldT = 0; this.meldP = 0; }
    const [t, kn, r] = this.raadTekst(b); if (R.wissels && R.wissels.length > 2) this.gezegd.uitleg = 1; zet('raad', t, v => { D.raad.textContent = v; }); zet('rk', kn + (r === 1), () => { for (const k in D.pad) D.pad[k].classList.toggle('raad', k === kn && r === 1); }); zet('rr', kn + '|' + Math.round((r === 1 ? 0 : r) * 40), () => { for (const k in D.pad) D.pad[k].style.setProperty('--r', k === kn && r < 1 ? r : 0); });
    if (D.deel) { zet('deel', s.type, v => { D.deel.textContent = DEEL[v]; }); const ov = nx ? Math.ceil(nx.b0 - b) : 0; zet('over', this.o.niveau === 3 ? '' : nx ? `${DEEL[nx.type].toLowerCase()} over ${ov}` : '', v => { D.over.textContent = v; }); const q = ((b - s.b0) % 32 + 32) % 32, m = Math.floor(q / 4); zet('fr', m + '.' + Math.floor(q % 4 * 2), () => { [...D.fr.children].forEach((e, i) => { e.className = i < m ? 'aan' : i === m ? 'nu' : ''; if (i === m) e.style.setProperty('--q', (Math.floor(q % 4) + 1) * 25 + '%'); }); }); }
    zet('zaal', Math.round(R.publiek * 100), v => { D.zb.style.transform = `scaleX(${v / 100})`; D.zw.textContent = zaalWoord(v / 100); D.zaal.className = 's-zaal' + (v < 25 ? ' laag' : v < 50 ? ' half' : ''); }); if (D.cv) this.baan(b);
  }
  baan(b) {
    const C = this.dom.cv, R = this.R, tr = this.h.show.track; if (!this.maat) { const r = C.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; C.width = r.width * d; C.height = r.height * d; this.maat = [r.width, r.height, d]; } const [W, H, d] = this.maat, x = C.getContext('2d'), ver = this.o.niveau === 3 ? 20 : W < 700 ? 36 : 72, nul = Math.round(W * .16), P = (W - nul) / ver, X = q => nul + (q - b) * P, th = H > 50 ? 19 : 15; x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#0c0a12'; x.fillRect(0, 0, W, H); const l = b - nul / P, r = b + ver;
    const n = tr.wave.length, spb = 60 / tr.bpm; for (const s of R.D) { if (s.b1 < l || s.b0 > r) continue; const x0 = Math.max(0, X(s.b0)), x1 = Math.min(W, X(s.b1)); x.fillStyle = SK[s.type]; x.globalAlpha = 1; x.fillRect(x0 + 1, 0, x1 - x0 - 2, th); x.globalAlpha = .55; const y0 = th + 2, h = H - y0 - 9; for (let px = x0 - x0 % 4; px < x1; px += 4) { const bt = b + (px - nul) / P, v = tr.wave[Math.floor(AL.tT(tr, bt) / tr.dur * n)] || 0; x.fillRect(px, y0 + h * (1 - v), 3, h * v + 1); } x.globalAlpha = 1; x.fillStyle = '#0b0910'; x.font = `italic 800 ${th - 3}px ${HEAD}`; x.textBaseline = 'middle'; if (x1 - x0 > 44) x.fillText(DEEL[s.type].toUpperCase(), Math.max(6, x0 + 6), th / 2 + 1);
      for (let q = s.b0; q < s.b1; q += 4) { if (q < l || q > r) continue; const p = q - s.b0; x.fillStyle = p % 16 === 0 ? '#fff' : p % 8 === 0 ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.28)'; x.fillRect(X(q) - (p % 16 === 0 ? 1 : .5), p % 16 === 0 ? th : H - 9, p % 16 === 0 ? 2 : 1, H); } }
    if (this.o.niveau === 1 || this.o.eerste) for (const q of R.drops || []) if (q.b > l && q.b - 2 < r) { x.fillStyle = 'rgba(0,0,0,.82)'; x.fillRect(X(q.b - 2), th, 2 * P, H - th); x.fillStyle = '#fff'; x.font = `italic 800 13px ${HEAD}`; x.textAlign = 'right'; x.fillText('ZWART', X(q.b) - 5, th + 13); x.textAlign = 'left'; }
    for (const w of (R.wissels || []).slice(-8)) if (w.b > l) { x.fillStyle = GROEP[w.gr].c; x.fillRect(X(w.b) - 2, H - 9, 4, 9); } x.fillStyle = '#fff'; x.fillRect(nul - 1.5, 0, 3, H);
  }
  graf(C, U) {
    const r = C.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); C.width = r.width * d; C.height = r.height * d; const x = C.getContext('2d'), W = r.width, H = r.height; x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#0c0a12'; x.fillRect(0, 0, W, H); const som = U.reduce((a, u) => a + u.tellen, 0) || 1; let x0 = 0;
    for (const u of U) { const w = u.tellen / som * W, X = b => x0 + (b - u.van) / u.tellen * (w - 3); for (const s of u.secties) { const a = Math.max(x0, X(s.b0)), z = Math.min(x0 + w - 3, X(s.b1)); if (z <= a) continue; x.fillStyle = SK[s.type]; x.globalAlpha = 1; x.fillRect(a, H - 12, z - a - 1, 12); x.globalAlpha = .1; x.fillRect(a, 0, z - a - 1, H - 12); } x.globalAlpha = 1; x.strokeStyle = '#f5f3f8'; x.lineWidth = 2.5; x.beginPath(); u.lijn.forEach(([b, p], i) => { const y = (H - 18) * (1 - p) + 3; i ? x.lineTo(X(b), y) : x.moveTo(X(b), y); }); x.stroke(); for (const m of u.log) if (m.soort === 'drop' || (m.c < .3 && m.soort !== 'schot')) { x.fillStyle = m.c >= .75 ? '#17e0f5' : m.c >= .4 ? '#c9c4d4' : '#ff3b30'; x.fillRect(X(m.b) - 1.5, m.soort === 'drop' ? 0 : H - 30, 3, m.soort === 'drop' ? H - 12 : 18); } x0 += w; }
  }
}
AL.Game = Game;
})();
