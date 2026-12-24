// Speelpads van de Lichttafel: tien pads op de cijfertoetsen, eigen decks, wisselen op de tel, aftellen naar het volgende deel, hoofdfader en de klap.
// Alles loopt via de haken die app.js meegeeft (h), zodat opnemen en afspelen gewoon blijven werken.
window.AL = window.AL || {};
{
const licht = c => { const n = parseInt(c.slice(1), 16), f = v => (v /= 255) <= .04 ? v / 12.9 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BANK = { rust: 'Rustig', groove: 'Groove', opbouw: 'Opbouw', drop: 'Drop' }, SOORT = { intro: 'rust', outro: 'rust', break: 'rust', melo: 'rust', groove: 'groove', build: 'opbouw', drop: 'drop' };
const KV = [['Wit', '#ffffff'], ['Rood', '#ff1a12'], ['Oranje', '#ff7a10'], ['Geel', '#ffd21a'], ['Groen', '#1fff4a'], ['Cyaan', '#18e6ff'], ['Blauw', '#2447ff'], ['Paars', '#8a2bff'], ['Roze', '#ff2ea6'], ['Rood en wit', '#ff1a12,#ffffff'], ['Blauw en wit', '#2447ff,#ffffff'], ['Paars en cyaan', '#8a2bff,#18e6ff'], ['Roze en oranje', '#ff2ea6,#ff7a10'], ['Groen en paars', '#1fff4a,#8a2bff']];
AL.Pads = class {
  constructor(h) {
    this.h = h; this.el = h.el; const s = h.store; this.volgt = s.get('dpVolg', true); this.bank = 'rust'; this.tel = s.get('dpTel', 1); this.wacht = null; this.klapT = []; this.seed = 1; this.held = new Map(); this.bouw = false; this.sel = 0;
    let D = s.get('dpDecks', null); if (!Array.isArray(D) || !D.length) D = [{ n: 'Mijn deck', p: s.get('dpEigen', []) }]; this.decks = D.map(d => ({ n: String(d.n || 'Deck').slice(0, 18), p: Array.from({ length: 10 }, (_, i) => this.heel((d.p || [])[i])) }));
    this.el.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button > 0) return; const d = b.dataset; if (d.dp !== undefined) { e.preventDefault(); this.neer(+d.dp, 'p' + e.pointerId, e.shiftKey); } if (d.klap) { e.preventDefault(); this.klap(); } });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => this.op('p' + e.pointerId));
    this.el.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (e.detail === 0 && d.dp !== undefined) { this.neer(+d.dp, 'k', false); this.op('k'); } if (e.detail === 0 && d.klap) this.klap(); if (d.kv !== undefined) { h.kleurVast(d.kv); this.toon(1); } if (d.bank) this.kies(d.bank); if (d.volg) { this.volgt = !this.volgt; s.set('dpVolg', this.volgt); this.toon(1); } if (d.tel) { const T = [0, 1, 4]; this.tel = T[(T.indexOf(this.tel) + 1) % 3]; s.set('dpTel', this.tel); this.toon(1); } if (d.houd) { h.houd(!h.houd()); this.toon(1); } if (d.plek) h.plek(); if (d.bouwen) h.bouwen(); if (d.dl) { h.laag(d.dl); this.toon(1); } if (d.gooi) { this.seed++; this.lijst = null; this.toon(1); } });
    this.el.addEventListener('input', e => { if (e.target.classList.contains('dpF')) { e.stopPropagation(); this.fader(+e.target.value); } });
  }
  // Alleen bekende velden overnemen; een pad met iets onbekends wordt leeg
  heel(p) { if (!p) return null; if (p.fx) return this.h.fx[p.fx] ? { fx: p.fx } : null; if (p.id && !AL.LOOKS[p.id]) return null; if (!p.id && !p.bh) return null; const q = {}; for (const k of ['id', 'la', 'bh', 'cols', 'wis']) if (p[k]) q[k] = p[k]; return q; }
  get deckNr() { const m = /^deck(\d+)$/.exec(this.bank); return m ? Math.min(+m[1], this.decks.length - 1) : -1; }
  bewaar() { this.h.store.set('dpDecks', this.decks); }
  start() { this.wacht = null; this.klapT = []; this.lijst = null; this.held.clear(); this.fader(1); this.oud = ''; this.toon(1); }
  stop() { this.klapEinde(); this.wacht = null; this.bouw = false; this.h.show.meester = 1; }
  fader(v) { this.f = Math.max(0, Math.min(1, v)); this.h.show.meester = this.f; const F = this.el.querySelector('.dpF'), T = this.el.querySelector('.dpFt'); if (F) { F.value = this.f; F.style.setProperty('--v', this.f * 100 + '%'); } if (T) T.textContent = Math.round(this.f * 100) + '%'; }
  // De tien beelden van een bank: passend bij genre en deel, van zacht (1) naar hard (0), niet te veel van dezelfde soort
  beelden(bank) {
    const { show } = this.h, K = AL.LOOKS, P = AL.POOL || {}, van = { rust: [...(P.break || []), ...(P.melo || []), ...(P.intro || [])], groove: P.groove || [], opbouw: [...(P.build || []), 'strobe', 'zestien', 'stotter', 'vulop', 'triool', 'kern', 'knip', 'spin', 'raster', 'ventilator'], drop: P.drop || [] }[bank], S = AL.stijlVan ? AL.stijlVan(show.genre || show.track.genre) : null;
    const l = [...new Set([...van, ...Object.keys(K).filter(k => K[k].kt === { rust: 'rust', groove: 'groove', opbouw: 'opbouw', drop: 'hard' }[bank])])].filter(k => K[k] && show.avail(k) && k !== 'stil'), r = AL.rng(this.seed * 97 + bank.length * 13 + (show.track.kid || 0));
    const sc = l.map(k => [k, (S && AL.lookGewicht ? Math.log2(Math.max(.05, AL.lookGewicht(S, k, K[k]))) * .7 : 0) + r() * 1.6 + (van.includes(k) ? .8 : 0) + (bank === 'opbouw' && K[k].kt === 'opbouw' ? 3 : 0)]).sort((a, b) => b[1] - a[1]), n = {}, uit = []; for (const [k] of sc) { const t = K[k].kt; if ((n[t] = (n[t] || 0) + 1) > (bank === 'opbouw' && t === 'opbouw' ? 6 : 4)) continue; uit.push(k); if (uit.length === 10) break; } for (const [k] of sc) { if (uit.length >= 10) break; if (!uit.includes(k)) uit.push(k); }
    return uit.sort((a, b) => K[a].e - K[b].e).map(id => ({ id }));
  }
  kies(b) { this.volgt = false; this.h.store.set('dpVolg', false); this.bank = b; this.lijst = null; this.wacht = null; if (this.bouw && this.deckNr < 0) { this.bouw = false; } this.toon(1); if (this.deckNr >= 0) this.h.ververs(); }
  volgendeBank() { const B = [...Object.keys(BANK), ...this.decks.map((_, i) => 'deck' + i)]; this.kies(B[(B.indexOf(this.bank) + 1) % B.length]); }
  // Indrukken en loslaten. Aan en uit: nog eens drukken zet uit. Vasthouden: loslaten zet uit
  neer(i, bron, bewaar) {
    const { h } = this; if (bewaar) { this.zetOp(i, this.nuPad()); return; } const p = this.lijst && this.lijst[i];
    if (this.bouw && this.deckNr >= 0) { this.sel = i; if (p && !p.fx) this.doe(p); this.toon(1); h.ververs(); return; }
    if (!p) { h.say('Deze pad is leeg. Kies Deck bouwen en zet er iets op.'); return; } const houd = h.houd();
    if (p.fx === 'klap') { this.klap(); return; } if (p.fx) { h.effect(p.fx, houd ? true : !h.aan(p.fx)); if (houd) this.held.set(bron, p); this.toon(); return; }
    if (houd) { this.held.set(bron, p); this.doe(p); this.toon(1); return; }
    if (this.isAan(p) && !this.wacht) { h.zet('', null, null); this.toon(1); return; }
    const b = h.beat(), t = this.tel; if (!t || !h.speelt() || (b % t) < .2) { this.wacht = null; this.doe(p); } else this.wacht = { p, i, b: Math.ceil(b / t - 1e-4) * t }; this.toon(1);
  }
  op(bron) { const p = this.held.get(bron); if (!p) return; this.held.delete(bron); if (p.fx) this.h.effect(p.fx, false); else if (this.isAan(p)) { const r = [...this.held.values()].filter(q => !q.fx).at(-1); if (r) this.doe(r); else this.h.zet('', null, null); } this.toon(1); }
  isAan(p) { const q = this.h.nu(); if (!p || p.fx) return !!(p && this.h.aan(p.fx)); return this.actief ? this.actief === p && (q.id || q.bh) && (q.id || '') === (p.id || '') : !!p.id && p.id === q.id && !p.la; }
  doe(p) { if (p.cols) this.h.kleur(p.cols, p.wis); this.h.zet(p.id || '', p.la || null, p.bh || null); this.actief = p; }
  // De klap: wit, strobe en alles wat in deze zaal spuit, precies op de tel. Zwart gaat er vanzelf voor uit
  klap() { const { h } = this, b = h.beat(), t = !h.speelt() || (b % 1) < .2 ? b : Math.ceil(b - 1e-4); if (h.aan('b')) this.klapT.push({ b: t, aan: 0, w: ['b'] }); this.klapT.push({ b: t, aan: 1, w: ['v', 'c', 'g', 'h'] }, { b: t + .5, aan: 0, w: ['v'] }, { b: t + .5, aan: 1, w: ['f'] }, { b: t + 2, aan: 0, w: ['f', 'c', 'g', 'h'] }); if (!h.speelt()) { h.tik(['b'], false); h.tik(['v', 'c', 'g', 'h'], true); clearTimeout(this.kt); this.kt = setTimeout(() => h.tik(['v', 'c', 'g', 'h'], false), 220); this.klapT = []; } this.el.classList.add('klap'); setTimeout(() => this.el.classList.remove('klap'), 260); }
  klapEinde() { for (const q of this.klapT) if (!q.aan) this.h.tik(q.w, false); this.klapT = []; }
  // ---- Deck bouwen
  nuPad() { const q = this.h.nu(), k = this.h.kleurNu(); return q.id || q.bh ? { ...q, ...(k ? { cols: k[0], wis: k[1] } : {}) } : null; }
  zetOp(i, p) { if (!p) { this.h.say('Zet eerst een lichtbeeld aan'); return; } if (this.deckNr < 0) this.kies('deck0'); this.decks[this.deckNr].p[i] = this.heel(p); this.bewaar(); this.lijst = null; this.toon(1); this.h.ververs(); this.h.say(`Staat op pad ${(i + 1) % 10}`); }
  open() { this.bouw = true; if (this.deckNr < 0) { this.volgt = false; this.h.store.set('dpVolg', false); this.bank = 'deck0'; this.lijst = null; } this.sel = Math.max(0, this.decks[this.deckNr].p.findIndex(q => !q)); this.toon(1); }
  dicht() { if (!this.bouw) return; this.bouw = false; this.toon(1); }
  naam(p) { return !p ? 'Leeg' : p.fx ? this.h.fx[p.fx].n : (p.id ? AL.LOOKS[p.id].n : 'Eigen mix') + (p.la && Object.keys(p.la).length ? ' +' : ''); }
  kl(p) { return !p ? '#4a4557' : p.fx ? this.h.fx[p.fx].k : p.cols ? p.cols.split(',')[0] : p.id ? AL.LOOKS[p.id].kl : '#8c8a96'; }
  bouwHTML() {
    const nr = Math.max(0, this.deckNr), D = this.decks[nr], q = D.p[this.sel], G = AL.LOOKG, L = Object.entries(AL.LOOKS), st = p => { const k = this.kl(p); return `--k:${k};--t:${licht(k) < .32 ? '#fff' : '#0b0910'}`; };
    return `<h3>Jouw decks</h3><div class="chips w">${this.decks.map((d, i) => `<button data-dk="deck:${i}" aria-pressed="${i === nr}">${esc(d.n)}</button>`).join('')}${this.decks.length < 6 ? '<button data-dk="nieuw">Nieuw deck</button>' : ''}</div><label class="dkN">Naam<input id="dkNaam" maxlength="18" value="${esc(D.n)}" autocomplete="off"></label>
    <h3>Pad ${(this.sel + 1) % 10}: ${esc(this.naam(q))}</h3><p>Kies hieronder wat erop komt, of sleep het naar een pad. Je ziet het meteen in de zaal.</p><div class="row"><button class="btn hot" data-dk="nu">Beeld van nu erop</button><button class="btn" data-dk="leeg" ${q ? '' : 'disabled'}>Leeg maken</button></div><p>Zet met Dak, LED, Ritme en Kleur eerst je eigen mix aan. Beeld van nu bewaart dat met kleur en al.</p>
    <div class="row"><button class="btn" data-dk="vul">Vul lege pads</button><button class="btn" data-dk="weg" ${this.decks.length > 1 ? '' : 'disabled'}>Deck weggooien</button></div>
    <h3>Effecten</h3><div class="pads">${Object.entries(this.h.fx).map(([k, f]) => `<button data-dk="fx:${k}" style="${st({ fx: k })}">${f.n}</button>`).join('')}</div>${Object.entries(G).map(([g, n]) => `<h3>${n}</h3><div class="pads">${L.filter(([, k]) => k.kt === g).sort((a, b) => a[1].e - b[1].e).map(([k, v]) => `<button data-dk="id:${k}" style="${st({ id: k })}" ${this.h.show.avail(k) ? '' : 'class="nee" title="Deze lampen hangen hier niet"'}>${v.n}</button>`).join('')}</div>`).join('')}`;
  }
  bouwKlik(v) {
    const [k, x] = v.split(/:(.*)/), nr = Math.max(0, this.deckNr), D = this.decks[nr];
    if (k === 'deck') { this.kies('deck' + x); this.bouw = true; this.sel = 0; } else if (k === 'nieuw') { this.decks.push({ n: 'Deck ' + (this.decks.length + 1), p: Array(10).fill(null) }); this.kies('deck' + (this.decks.length - 1)); this.bouw = true; this.sel = 0; } else if (k === 'weg') { const oud = this.decks.splice(nr, 1)[0]; this.kies('deck' + Math.max(0, nr - 1)); this.bouw = true; this.h.say(`${oud.n} is weg`); } else if (k === 'leeg') D.p[this.sel] = null; else if (k === 'nu') { const p = this.nuPad(); if (!p) { this.h.say('Zet eerst een lichtbeeld aan'); return; } D.p[this.sel] = this.heel(p); this.volgendePad(D); } else if (k === 'vul') { const heeft = new Set(D.p.filter(Boolean).map(p => p.id)), B = ['rust', 'groove', 'groove', 'opbouw', 'opbouw', 'drop', 'drop', 'drop', 'drop', 'drop']; D.p = D.p.map((p, i) => { if (p) return p; const q = this.beelden(B[i]).filter(q => !heeft.has(q.id)); const c = q[B[i] === 'drop' ? q.length - 1 : Math.floor(q.length / 2)]; if (c) heeft.add(c.id); return c || null; }); } else if (k === 'fx' || k === 'id') { D.p[this.sel] = { [k]: x }; if (k === 'id') { this.h.kleur(null); this.doe(D.p[this.sel]); } this.volgendePad(D); }
    this.bewaar(); this.lijst = null; this.toon(1);
  }
  volgendePad(D) { for (let i = 1; i < 10; i++) { const j = (this.sel + i) % 10; if (!D.p[j]) { this.sel = j; return; } } this.sel = (this.sel + 1) % 10; }
  // Slepen vanuit de lijst naar een pad, of van pad naar pad
  sleep(e) {
    const b = e.target.closest('[data-dk^="id:"],[data-dk^="fx:"]'), d = !b && this.bouw && e.target.closest('#dp [data-dp]'); if ((!b && !d) || e.button > 0) return; const x0 = e.clientX, y0 = e.clientY, id = e.pointerId; let G = null, doel = null; if (e.pointerType === 'touch' && b) return;
    const bij = n => [...this.el.querySelectorAll('[data-dp]')].find(q => { const r = q.getBoundingClientRect(); return n.clientX >= r.left && n.clientX <= r.right && n.clientY >= r.top && n.clientY <= r.bottom; });
    const mv = n => { if (n.pointerId !== id) return; if (!G) { if (Math.hypot(n.clientX - x0, n.clientY - y0) < 9) return; G = document.createElement('div'); G.className = 'dkS'; G.textContent = (b || d).textContent.replace(/^\d/, ''); document.body.append(G); } G.style.transform = `translate(${n.clientX + 8}px,${n.clientY + 8}px)`; const t = bij(n); if (t !== doel) { doel && doel.classList.remove('doel'); doel = t; doel && doel.classList.add('doel'); } };
    const up = n => { if (n.pointerId !== id) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!G) return; G.remove(); this.net = performance.now(); if (!doel || n.type === 'pointercancel') { doel && doel.classList.remove('doel'); return; } const i = +doel.dataset.dp, D = this.decks[Math.max(0, this.deckNr)]; if (b) { const [k, x] = b.dataset.dk.split(/:(.*)/); D.p[i] = { [k]: x }; } else { const j = +d.dataset.dp;[D.p[i], D.p[j]] = [D.p[j], D.p[i]]; } this.sel = i; this.bewaar(); this.lijst = null; this.toon(1); this.h.ververs(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  // Elk beeldje
  loop(b) {
    if (this.wacht && (b >= this.wacht.b - .02 || b < this.wacht.b - 8)) { const p = this.wacht.p; this.wacht = null; this.doe(p); this.toon(1); }
    if (this.klapT.length) { if (b < this.klapT[0].b - 8 || !this.h.speelt()) this.klapEinde(); while (this.klapT.length && b >= this.klapT[0].b - .02) { const q = this.klapT.shift(); this.h.tik(q.w, !!q.aan); } }
    this.tellen(b); this.tip(b);
  }
  deel(b) { const S = this.h.show.track.sections; let i = 0; while (i < S.length - 1 && b >= S[i].b1) i++; let j = i + 1; while (j < S.length && S[j].type === S[i].type) j++; return { s: S[i], v: S[j], over: S[j] ? S[j].b0 - b : S[S.length - 1].b1 - b }; }
  tellen(b) {
    const q = this.deel(b), live = this.h.show.track.live && !this.h.weet();
    if (this.volgt) { const v = !live && q.v && q.over <= (q.v.type === 'drop' ? 4 : 1) ? q.v : q.s, bk = SOORT[v.type] || 'groove'; if (bk !== this.bank) { this.bank = bk; this.lijst = null; this.toon(1); } }
    const k = (this.h.show.genre || this.h.show.track.genre) + this.h.show.track.kid + this.h.show.cfg.zaal + this.h.show.e.rig.lasers.length; if (k !== this.oud) { this.oud = k; this.lijst = null; this.toon(1); }
    { const l = this.h.lagen().map(q => q[3] ? 1 : 0).join('') + Object.keys(this.h.fx).map(k => this.h.aan(k) ? 1 : 0).join('') + this.h.nu().id; if (l !== this.lt) { this.lt = l; this.toon(); } }
    const N = AL.SECN, C = this.el.querySelector('.dpT'); if (!C) return; const w = live ? this.h.liveTekst() : q.v ? `${N[q.v.type]} over` : 'Einde over', o = live ? '' : q.over > 32 ? Math.ceil(q.over / 4) + (Math.ceil(q.over / 4) === 1 ? ' maat' : ' maten') : Math.max(0, Math.ceil(q.over)), t = w + '|' + o, m = ((Math.floor(b) % 4) + 4) % 4;
    if (t !== this.tt) { this.tt = t; C.querySelector('span').textContent = w; C.querySelector('b').textContent = o; } const hot = !live && q.v && q.over <= 16 && q.v.type === 'drop'; if (hot !== this.hot) { this.hot = hot; C.classList.toggle('hot', !!hot); }
    if (m !== this.mt) { this.mt = m; C.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i === m)); }
  }
  // Tip: wat een lichtman hier zou doen, uit het deel van de track en hoe lang het nog duurt. Volgt je keuze: heb je gewisseld, dan zwijgt hij tot de volgende zin
  advies(b) {
    const h = this.h, live = h.show.track.live && !h.weet(), q = this.deel(b), K = AL.LOOKS, y = live ? 'groove' : q.s.type, in0 = Math.max(0, b - q.s.b0), naar = !live && q.v ? q.v.type : '', nu = h.nu(), iets = nu.id || nu.bh, kan = k => h.fx[k] && h.kan(k);
    if (naar === 'drop' && q.over <= 4) return { t: 'Houd <kbd>B</kbd> vast: zwart tot de drop', w: 'b' };
    if (naar === 'drop' && q.over <= 8) return { t: 'Vinger op <kbd>Enter</kbd>: klap op de drop', w: 'klap' };
    if (y === 'drop' && in0 >= 0 && in0 < 1.5) return { t: 'Nu: klap met <kbd>Enter</kbd>', w: 'klap' };
    const bk = SOORT[y] || 'groove'; if (!this.volgt && this.deckNr < 0 && this.bank !== bk && !(naar === 'drop' && this.bank === 'drop')) return { t: `Pak de bank ${BANK[bk]}`, w: 'bank:' + bk };
    if (naar === 'drop' && q.over > 8 && q.over <= 28 && y !== 'drop' && iets && h.rook() < .22) return { t: 'Vul de zaal: houd <kbd>,</kbd> vast voor rook', w: '' };
    const Z = y === 'build' ? 8 : y === 'drop' ? 32 : y === 'groove' ? 32 : 64, zin = Math.floor(in0 / Z), sl = y + q.s.b0 + ':' + zin; if (sl !== this.zin) { this.zin = sl; this.zinId = nu.id; this.fxOud = 0; }
    const L = (this.lijst || []).map((p, i) => ({ p, i, e: p && p.id ? K[p.id].e : -1 })).filter(q => q.e >= 0).sort((a, c) => a.e - c.e); if (!L.length) return null;
    const gewisseld = iets && nu.id !== this.zinId, rest = Z - (in0 - zin * Z), uit = Math.min(rest, live ? 99 : q.over);
    if (gewisseld || (iets && zin > 0 === false && in0 > 12 && y !== 'build')) { const m = Math.ceil(uit / 4);
      if (y === 'drop' && !this.fxOud && (in0 % 16) > 12) for (const [k, t] of [['c', 'CO2'], ['l', 'lasers']]) if (kan(k) && (zin + (k === 'l')) % 2 === 0) return { t: `Straks op de een: ${t} met <kbd>${k.toUpperCase()}</kbd>`, w: k };
      return { t: naar === 'drop' && uit === q.over ? `Laat staan. Drop over ${m} ${m === 1 ? 'maat' : 'maten'}` : `Laat staan. Wissel over ${m} ${m === 1 ? 'maat' : 'maten'}`, w: '', stil: 1 }; }
    const v = y === 'build' ? Math.min(1, .2 + .8 * in0 / Math.max(8, in0 + q.over)) : y === 'drop' ? [.95, .7, 1, .55][zin % 4] : y === 'groove' ? [.3, .55, .75, .45][((zin % 4) + 4) % 4] : [.05, .3, .15, .45][((zin % 4) + 4) % 4];
    const klemp = (i, n) => Math.max(0, Math.min(n - 1, i)); let j = Math.round((v || 0) * (L.length - 1)); if (L[j].p.id === nu.id) j = j > 0 ? j - 1 : j + 1; const c = L[klemp(j, L.length)], w = `<b>${esc(this.naam(c.p))}</b> <kbd>${(c.i + 1) % 10}</kbd>`;
    return { t: (!iets ? 'Zet aan: ' : y === 'build' ? 'Bouw op met ' : y === 'drop' ? 'Wissel naar ' : bk === 'rust' ? 'Maak het rustig met ' : 'Tijd voor ') + w, w: 'pad:' + c.i };
  }
  tip(b) {
    const C = this.el.querySelector('.dpS'); if (!C) return; const a = this.h.tips() && this.h.speelt() && !this.bouw ? this.advies(b) : null, k = a ? a.t + a.w : ''; if (k === this.tipk) return; this.tipk = k; C.hidden = !a; C.classList.toggle('stil', !!(a && a.stil)); if (a) C.innerHTML = '<i>Tip</i><span>' + a.t + '</span>';
    this.el.querySelectorAll('.tip').forEach(e => e.classList.remove('tip')); if (!a || !a.w) return; const [s, x] = a.w.split(':'), e = this.el.querySelector(s === 'pad' ? `[data-dp="${x}"]` : s === 'bank' ? `[data-bank="${x}"]` : s === 'klap' ? '.dpK' : '.niets'); if (e) e.classList.add('tip');
  }
  toon(alles) {
    const { h } = this, nr = this.deckNr; if (!this.lijst) { this.lijst = nr >= 0 ? this.decks[nr].p.slice() : this.beelden(this.bank); alles = 1; }
    if (alles) { const f = this.f === undefined ? 1 : this.f, houd = h.houd(); this.el.innerHTML = `<div class="dpT"><span></span><b></b><em>${'<i></i>'.repeat(4)}</em></div><div class="dpS" hidden></div><div class="dpB">${Object.entries(BANK).map(([k, n]) => `<button data-bank="${k}" aria-pressed="${k === this.bank}">${n}</button>`).join('')}${this.decks.map((d, i) => `<button class="dkB" data-bank="deck${i}" aria-pressed="${i === nr}">${esc(d.n)}</button>`).join('')}<button data-bouwen="1" aria-pressed="${this.bouw}">Deck bouwen</button><button data-volg="1" aria-pressed="${this.volgt}" title="De pads wisselen vanzelf mee met break, opbouw en drop">Volgt de muziek</button><button data-houd="1" title="Aan en uit: een keer drukken voor aan, nog eens voor uit. Vasthouden: loslaten is uit">${houd ? 'Vasthouden' : 'Aan en uit'}</button><button data-tel="1" ${houd ? 'disabled' : ''} title="Wanneer een lichtbeeld wisselt nadat je drukt">${{ 0: 'Direct', 1: 'Op de tel', 4: 'Op de maat' }[houd ? 0 : this.tel]}</button>${nr < 0 ? '<button data-gooi="1">Andere tien</button>' : ''}<button data-plek="1">${esc(h.plekNaam())}<kbd>P</kbd></button></div><div class="dpC" role="group" aria-label="Kleur van het licht"><span>Kleur</span><button data-kv="" class="au" aria-pressed="${!h.kleurVast()}">Auto</button>${KV.map(([n, c]) => `<button data-kv="${c}" aria-pressed="${h.kleurVast() === c}" title="${n}" aria-label="${n}" style="background:${c.includes(',') ? `linear-gradient(115deg,${c.split(',').map((q, i, A) => `${q} ${i * 100 / A.length}% ${(i + 1) * 100 / A.length}%`).join(',')})` : c}"></button>`).join('')}</div><div class="dpG">${h.lagen().map(q => `<button data-dl="${q[1]}" aria-pressed="${q[3]}">${q[2]}<kbd>${q[0].toUpperCase()}</kbd></button>`).join('')}</div><div class="dpR"><div class="dpP">${this.lijst.map((p, i) => { const k = this.kl(p); return `<button data-dp="${i}" style="--k:${k};--t:${licht(k) < .32 ? '#fff' : '#0b0910'}" class="${p ? p.fx ? 'fx' : '' : 'leeg'}"><kbd>${(i + 1) % 10}</kbd><span>${esc(this.naam(p))}</span></button>`; }).join('')}</div><button class="dpK" data-klap="1"><span>Klap</span><kbd>Enter</kbd></button><label class="dpL"><span class="dpFt">${Math.round(f * 100)}%</span><input type="range" class="dpF" min="0" max="1" step=".01" value="${f}" style="--v:${f * 100}%" aria-label="Hoofdfader"></label></div>`; this.tt = this.mt = this.hot = this.tipk = undefined; this.el.classList.toggle('bouw', this.bouw); }
    const G = h.lagen(); this.el.querySelectorAll('[data-dl]').forEach((b, i) => b.setAttribute('aria-pressed', !!G[i][3]));
    this.el.querySelectorAll('[data-dp]').forEach((b, i) => { const p = this.lijst[i]; b.setAttribute('aria-pressed', !!(p && this.isAan(p))); b.classList.toggle('wacht', !!(this.wacht && this.wacht.i === i)); b.classList.toggle('sel', this.bouw && nr >= 0 && this.sel === i); });
  }
  toets(e) {
    const k = e.key.toLowerCase(), c = /^Digit(\d)$/.exec(e.code || ''), n = c ? c[1] : /^\d$/.test(k) ? k : null; if (n !== null) { this.neer((+n + 9) % 10, 'k' + n, e.shiftKey); return 1; }
    if (k === 'enter') { this.klap(); return 1; } if (k === 'tab') { this.volgendeBank(); return 1; } if (k === '-' || k === '_') { this.fader(this.f - .1); return 1; } if (k === '=' || k === '+') { this.fader(this.f + .1); return 1; } if (k === 'p') { this.h.plek(); return 1; } if (k === '`' || k === '§') { this.volgt = true; this.h.store.set('dpVolg', true); this.toon(1); return 1; } return 0;
  }
  toetsOp(e) { const c = /^Digit(\d)$/.exec(e.code || ''), n = c ? c[1] : /^\d$/.test(e.key) ? e.key : null; if (n !== null) this.op('k' + n); }
};
}
