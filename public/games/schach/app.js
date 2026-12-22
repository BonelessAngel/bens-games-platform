{
ChessEngine(window); ChessCoach(window); ChessNet(window);
const { Pos, replay, uci, mFrom, mTo, mPromo, mFlags, sqName, sqOf, START, F_CAP, F_CASTLE } = Chess;
const BOTS = Coach.BOTS, $ = id => document.getElementById(id), KEY = 'schach-2', OLD = 'schach-erklaert-1';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const WORD = ['', 'Bauer', 'Springer', 'Läufer', 'Turm', 'Dame', 'König'];
const CLS = [['brillant', '!!', 'Brillant'], ['stark', '!', 'Großartig'], ['best', '★', 'Bester Zug'], ['gut', '✓', 'Gut'], ['buch', '≡', 'Eröffnung'], ['ungenau', '?!', 'Ungenau'], ['fehler', '?', 'Fehler'], ['verpasst', '×', 'Verpasst'], ['patzer', '??', 'Patzer']];
const SYM = Object.fromEntries(CLS.map(c => [c[0], c[1]])), BAD = ['fehler', 'patzer', 'verpasst'], WEAK = ['ungenau', ...BAD];
const badge = (c, s) => `<span class="bdg ${c}" ${s ? '' : 'aria-hidden="true"'}>${SYM[c]}</span>`;
const TCS = [[0, 0, 'Ohne Uhr'], [3, 2, '3+2'], [5, 0, '5 Min'], [10, 0, '10 Min'], [15, 10, '15+10']];
const CROWN = g => `<svg class="crown${g ? ' gold' : ''}" viewBox="0 0 24 18" role="img" aria-label="${g ? 'Ohne Hilfe besiegt' : 'Besiegt'}"><path d="M2 5l5 5 5-9 5 9 5-5-2 12H4z"/></svg>`,
  wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- Porträts ----------
const FACE = {
  mia: ['#f2a65a', '#f6d3b3', '#7a3f1d', 'M14 34C10 12 54 12 50 34 46 24 40 21 32 21 24 21 18 24 14 34zM8 30a6 6 0 1 1 9-6zM56 30a6 6 0 1 0-9-6z'],
  ben: ['#5fa8d3', '#e8b98f', '#2f2a26', 'M16 30C14 14 24 10 34 12c12-2 17 8 14 18-3-7-8-9-14-8-8 2-14 0-18 8z'],
  lotte: ['#c98bb9', '#f4d6bf', '#d9b24c', 'M13 46C8 14 24 11 32 11s24 3 19 35l-5 2c2-14-1-22-6-25-8 4-16 4-20 2-3 5-4 14-2 23z'],
  emil: ['#d9604a', '#d9a47a', '#b5471f', 'M15 31l-2-12 7 3 2-10 8 6 5-8 5 8 8-5v10l5-1-4 10c-4-8-9-11-17-10-8 0-14 3-17 9z'],
  nora: ['#4c9a8f', '#a86f4a', '#231a16', 'M12 34c-4-6 0-12 3-13 0-8 8-11 13-9 5-4 13-2 15 3 7 0 10 8 7 13 1 3 0 5-2 7-1-9-7-13-16-13s-16 5-17 13z'],
  oskar: ['#d8b13c', '#f0c8a4', '#4a5a3a', 'M13 27c0-12 9-16 19-16s19 4 19 16l6 1c1 3-2 4-5 4-12-4-28-4-39-3z'],
  frieda: ['#7fae6a', '#e9bf98', '#5b3420', 'M15 52C6 16 24 10 33 10s26 8 16 42l-5-6c5-14 1-19-5-23-6 4-13 5-18 5-3 6-3 12 0 19z'],
  karl: ['#a35d4e', '#eec3a2', '#8d8a84', 'M16 31c-3-9-1-13 2-15 2 4 2 7 1 12zM48 31c3-9 1-13-2-15-2 4-2 7-1 12zM22 40c4-4 8-3 10-1 2-2 6-3 10 1-3 3-7 3-10 1-3 2-7 2-10-1z'],
  viktor: ['#5b5f73', '#e6bd9c', '#3a3a40', 'M15 28c0-14 10-17 17-17s17 3 17 17c-3-5-8-8-17-8s-14 3-17 8zM18 40c2 16 26 16 28 0-4 4-9 3-14 3s-10 1-14-3z'],
  ida: ['#8c7ad1', '#f0cbb0', '#a9adb5', 'M14 33C11 13 53 13 50 33c-4-9-9-12-18-12s-14 3-18 12zM25 9a7 7 0 1 1 14 0z'],
  theo: ['#b08a4f', '#8a5a3c', '#e7e4de', 'M17 24c2-10 28-10 30 0-6-4-24-4-30 0zM17 39c1 17 29 17 30 0-3 3-8 2-15 2s-12 1-15-2z'],
  orakel: ['#26303a', '#9fd6e8', '#57707f', 'M14 20h36v6H14zM30 6h4v14h-4zM27 4a5 5 0 1 1 10 0 5 5 0 0 1-10 0z']
};
const ME = '<svg class="av" viewBox="0 0 64 64" aria-hidden="true"><path fill="#6b6e66" d="M0 0h64v64H0z"/><path fill="#d6d7ce" d="M32 12a12 12 0 1 1 0 24 12 12 0 0 1 0-24zM8 64c0-16 10-23 24-23s24 7 24 23z"/></svg>';
const pfp = me => { const u = mode === 'online' && L.pic && L.pic[me ? 0 : 1]; return u && /^\/avatars\/[\w-]+\.svg$/.test(u) ? `<img class="av" src="${u}" alt="">` : ME; };
function face(id) {
  const f = FACE[id]; if (!f) return ME; const o = id === 'orakel', g = ['ida', 'theo', 'karl'].includes(id);
  return `<svg class="av" viewBox="0 0 64 64" aria-hidden="true"><path fill="${f[0]}" d="M0 0h64v64H0z"/><path fill="#0002" d="M0 64L64 0v64z"/><path fill="${o ? '#57707f' : '#f3f3ee'}" d="M10 64c0-12 9-16 22-16s22 4 22 16z"/>` +
    (o ? `<rect x="14" y="18" width="36" height="32" rx="7" fill="#c7d3d8"/><path fill="#26303a" d="M18 26h28v12H18z"/><path fill="${f[1]}" d="M22 29h7v6h-7zM35 29h7v6h-7zM24 43h16v3H24z"/>` : `<path fill="${f[1]}" d="M27 42h10v12H27z"/><ellipse cx="32" cy="32" rx="15.500" ry="17" fill="${f[1]}"/>`) +
    `<path fill="${f[2]}" d="${f[3]}"/>` + (o ? '' : `<circle cx="26" cy="32" r="2" fill="#23241f"/><circle cx="38" cy="32" r="2" fill="#23241f"/><path d="M27 ${id === 'viktor' || id === 'theo' ? '42h10' : '40q5 4 10 0'}" fill="none" stroke="#6b2f22" stroke-width="2" stroke-linecap="round"/>`) +
    (g ? '<path fill="none" stroke="#23241f" stroke-width="1.600" d="M20 32a6 6 0 1 1 12 0 6 6 0 1 1-12 0M32 32a6 6 0 1 1 12 0 6 6 0 1 1-12 0"/>' : '') + '</svg>';
}

// ---------- Rechner im Hintergrund ----------
const src = `(${ChessEngine})(self);(${ChessCoach})(self);self.Coach.serve(self);`;
function mkWorker() {
  const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))), m = new Map(); let id = 0;
  w.onmessage = e => { const f = m.get(e.data.id); m.delete(e.data.id); f && f(e.data.r); };
  return q => new Promise(res => { m.set(++id, res); w.postMessage({ ...q, id }); });
}
const coach = mkWorker(), rival = mkWorker(), pool = [];
const crew = () => { const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)); while (pool.length < n) pool.push(mkWorker()); return pool; };

// ---------- Zustand ----------
const rec = o => ({ fen: START, moves: [], rev: {}, ev: {}, me: 0, bot: 1, tc: 0, clk: null, over: null, acc: null, help: 0, ...o });
let D = { cfg: { pause: true, bar: true, sound: true, anim: true, board: 'gruen' }, G: null, A: rec(), hist: [], pz: { r: 800, streak: 0, best: 0, n: 0, ok: 0, done: {}, curve: [800] }, set: { bot: 1, color: 0, tc: 0 }, wins: {}, err: {}, v: 2 };
let mode = 'play', setup = true, L = rec(), Z = null, view = 0, busy = false, held = false, gen = 0, sel = -1, pre = null, marks = [], arrows = [], mine = [], reds = [], msg = null, prev = null, pos = new Pos(), focus = 60, flip = false, job = null, eng = null, theme = '';
let chat = '', lastChat = '', offer = -99, rush = null;
const cfg = () => D.cfg, ply = () => L.moves.length, live = () => view === ply() && !prev;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
const at = (n, l = L) => replay(l.fen, l.moves.slice(0, n)), sideAt = (i, l = L) => ((l.fen.split(' ')[1] === 'b' ? 1 : 0) + i) & 1;
const playing = () => mode === 'play' && !setup && !L.over;
const canMove = () => !prev && (mode === 'analysis' ? !job : mode === 'puzzle' ? Z && Z.state === 'solve' && live() : mode === 'online' ? netTurn() : playing() && live() && !busy && !held && pos.side === L.me);
const canPre = () => mode === 'online' ? !!(O && O.s) && !L.over && live() && pos.side !== L.me : playing() && live() && busy && !held && !prev;

// ---------- Töne ----------
let ac = null;
function snd(k) {
  if (!cfg().sound) return;
  try {
    ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime;
    const tone = (f, a, d, v, ty) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t + a); g.gain.setValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); o.connect(g).connect(ac.destination); o.start(t + a); o.stop(t + a + d); };
    const tock = (f, a, v) => { tone(f, a, .07, v, 'triangle'); tone(f * 2.700, a, .03, v * .5, 'square'); };
    if (k === 'move') tock(230, 0, .3); if (k === 'cap') { tock(300, 0, .34); tock(170, .035, .3); } if (k === 'chk') { tock(260, 0, .3); tone(740, .05, .16, .12); } if (k === 'castle') { tock(230, 0, .3); tock(200, .11, .3); }
    if (k === 'end') { tone(392, 0, .35, .14); tone(523, .14, .5, .14); } if (k === 'ok') { tone(587, 0, .14, .13); tone(880, .1, .28, .13); } if (k === 'no') tone(165, 0, .25, .16, 'triangle');
  } catch (e) {}
}
const sndFor = (p, m) => { p.st.length && snd(p.inCheck() ? 'chk' : p.st[p.st.length - 1].cap ? 'cap' : mFlags(m) & F_CASTLE ? 'castle' : 'move'); };

// ---------- Brett ----------
const board = $('board'), cells = [];
for (let i = 0; i < 64; i++) { const b = document.createElement('button'); b.type = 'button'; board.append(b); cells.push(b); }
board.insertAdjacentHTML('beforeend', '<svg id="arrows" viewBox="0 0 80 80" aria-hidden="true"></svg>');
const flipped = () => (L.me === 1) !== flip;
const sqAt = i => { const r = i >> 3, f = i & 7; return flipped() ? r * 16 + 7 - f : (7 - r) * 16 + f; };
const idx = s => { const r = s >> 4, f = s & 7; return flipped() ? r * 8 + 7 - f : (7 - r) * 8 + f; };
const pic = p => `<svg class="p ${p & 8 ? 'k' : 'w'}" aria-hidden="true"><use href="#p${p & 7}"/></svg>`;
const evTxt = e => Math.abs(e) > 29000 ? 'M' + Math.ceil((30000 - Math.abs(e)) / 2) : (e > 0 ? '+' : e < 0 ? '−' : '') + (Math.abs(e) / 100).toFixed(1).replace('.', ',');
const evAt = v => { for (let i = v; i >= 0; i--) if (L.ev[i] !== undefined) return L.ev[i]; return 0; };
const pct = e => Math.abs(e) > 29000 ? (e > 0 ? 100 : 0) : 100 / (1 + Math.exp(-e / 300));

function draw() {
  const p = prev ? prev.pos[prev.i] : at(view); pos = p;
  const lastM = p.st.length ? p.st[p.st.length - 1].m : 0, chk = p.inCheck() ? p.kings[p.side] : -1, tg = new Map();
  if (sel >= 0 && canMove()) for (const m of p.legal()) if (mFrom(m) === sel) tg.set(mTo(m), m);
  const rv = !prev && view && L.rev[view - 1] && mode !== 'puzzle' ? L.rev[view - 1] : null;
  cells.forEach((b, i) => {
    const s = sqAt(i), x = p.b[s], n = sqName(s), c = [];
    if (!((s >> 4) + (s & 7) & 1)) c.push('d');
    if (lastM && (s === mFrom(lastM) || s === mTo(lastM))) c.push('last');
    if (reds.includes(n)) c.push('red'); if (s === sel) c.push('sel'); if (pre && pre.includes(s)) c.push('pre'); if (s === chk) c.push('chk');
    if (tg.has(s)) { c.push('to'); if (x) c.push('cap2'); } if (marks.includes(n)) c.push('mark');
    b.className = c.join(' '); b.tabIndex = i === focus ? 0 : -1;
    b.innerHTML = (x ? pic(x) : '') + (i > 55 ? `<b class="f">${n[0]}</b>` : '') + (i % 8 === 0 ? `<b class="r">${n[1]}</b>` : '') + (rv && lastM && s === mTo(lastM) ? badge(rv.cls) : '');
    b.setAttribute('aria-label', n + (x ? `, ${WORD[x & 7]} ${x & 8 ? 'schwarz' : 'weiß'}` : ', leer') + (tg.has(s) ? ', mögliches Ziel' : ''));
  });
  $('arrows').innerHTML = [...arrows, ...mine].map(([a, b, col]) => {
    const [x1, y1, x2, y2] = [a, b].flatMap(n => { const i = idx(sqOf(n)); return [(i & 7) * 10 + 5, (i >> 3) * 10 + 5]; }), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, ex = x2 - ux * 4.200, ey = y2 - uy * 4.200;
    return `<g fill="${col}" stroke="${col}" opacity=".85"><path d="M${x1 + ux * 2.500} ${y1 + uy * 2.500}L${ex} ${ey}" stroke-width="1.800" stroke-linecap="round"/><path stroke="none" d="M${x2 - ux * .5} ${y2 - uy * .5}L${ex - uy * 2.300} ${ey + ux * 2.300}L${ex + uy * 2.300} ${ey - ux * 2.300}z"/></g>`;
  }).join('');
  const e = evAt(view), show = cfg().bar && mode !== 'puzzle' && mode !== 'online' && !(mode === 'play' && setup);
  $('bar').firstElementChild.style.height = pct(e) + '%'; $('bar').classList.toggle('flip', flipped()); $('bar').setAttribute('aria-label', 'Bewertung ' + evTxt(e)); $('wrap').classList.toggle('nobar', !show);
  if (theme !== cfg().board) { theme = cfg().board; document.body.dataset.board = theme; }
  who(p); feet();
}
function who(p) {
  const top = flipped() ? 0 : 1, real = mode === 'play' && !setup || L.game || L.foe, st = new Pos(L.fen);
  for (const [x, c] of [['T', top], ['B', top ^ 1]]) {
    const cnt = (q, k) => { const a = [0, 0, 0, 0, 0, 0, 0]; for (let s = 0; s < 128; s++) if (!(s & 0x88) && q.b[s] && q.b[s] >> 3 === k) a[q.b[s] & 7]++; return a; };
    const a = cnt(st, c ^ 1), b = cnt(p, c ^ 1); let h = ''; for (let t = 1; t < 6; t++) for (let n = b[t]; n < a[t]; n++) h += pic(t | (c ^ 1) << 3);
    const V = [0, 1, 3, 3, 5, 9, 0], own = cnt(p, c), diff = V.reduce((s, v, t) => s + v * (own[t] - b[t]), 0);
    const me = c === L.me, B = BOTS[mode === 'play' && setup ? D.set.bot : L.bot], bot = mode === 'play' || L.game && !L.foe;
    const nm = mode === 'puzzle' || !(mode === 'play' || real) ? (c ? 'Schwarz' : 'Weiß') : me ? 'Du' : L.foe || B.name;
    $('who' + x).innerHTML = (bot && !me ? face(B.id) : pfp(me)) + `<div><b>${esc(nm)}</b>${bot && !me ? ` <span class="mut">Stufe ${BOTS.indexOf(B) + 1}</span>` : ''}<div class="cap">${h}${diff > 0 ? `<i>+${diff}</i>` : ''}</div></div>` + ((mode === 'play' && !setup || mode === 'online') && L.clk ? `<span class="clk" id="clk${c}" role="timer"></span>` : '');
  }
  clock();
}
// Bewegung der zuletzt gezogenen Figur
function slide(m, back) {
  if (!cfg().anim || !m || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const run = (a, b) => { const A = idx(a), B = idx(b), c = cells[B], g = c.querySelector('svg.p'); if (!g) return; const w = c.clientWidth; c.classList.add('mv'); g.animate([{ transform: `translate(${((A & 7) - (B & 7)) * w}px,${((A >> 3) - (B >> 3)) * w}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }).onfinish = () => c.classList.remove('mv'); };
  const f = mFrom(m), t = mTo(m); back ? run(t, f) : run(f, t);
  if (mFlags(m) & F_CASTLE) { const a = t > f ? t + 1 : t - 2, b = t > f ? t - 1 : t + 1; back ? run(b, a) : run(a, b); }
}

// ---------- Uhr ----------
let tick0 = Date.now();
const mmss = t => { t = Math.max(0, t); const s = Math.ceil(t / 1000); return t < 10000 ? (t / 1000).toFixed(1).replace('.', ',') : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function clock() { if (!L.clk) return; const run = sideAt(ply()); for (const c of [0, 1]) { const e = $('clk' + c); if (e) { e.textContent = mmss(L.clk[c]); e.className = 'clk' + (!L.over && run === c && ply() ? ' run' : '') + (L.clk[c] < 20000 ? ' low' : ''); } } }
setInterval(() => {
  const n = Date.now(), d = n - tick0; tick0 = n; if (O && O.s) netClock(); if (!playing() || !L.clk || held || !ply() || (prev && !busy)) return;
  const c = sideAt(ply()); L.clk[c] -= d; if (L.clk[c] <= 0) { L.clk[c] = 0; const bare = at(ply()); gen++; finish(bare.insufficient() ? 'material' : 'time', c !== L.me); } else clock();
}, 100);

// ---------- Trainer ----------
function say(o) { msg = o; talk(); }
function talk() {
  const o = msg, el = $('coach'); el.hidden = !o; el.style.display = o ? '' : 'none'; if (!o) return;
  el.innerHTML = (mode === 'play' ? face(BOTS[setup ? D.set.bot : L.bot].id) : L.game && !L.foe ? face(BOTS[L.bot].id) : mode === 'online' ? pfp(false) : face('orakel')) + `<div id="say"><h2>${o.cls ? badge(o.cls) : ''}${esc(o.title)}</h2>${(o.text || []).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}${o.meta ? `<p class="meta">${esc(o.meta)}</p>` : ''}${o.chat ? `<p class="chat">${esc(BOTS[L.bot].name)}: „${esc(o.chat)}“</p>` : ''}</div>`
    + (o.btn && o.btn.length ? `<div class="row">${o.btn.map((b, i) => `<button type="button" class="b${b.main ? ' main' : ''}" data-b="${i}">${esc(b.t)}</button>`).join('')}</div>` : '')
    + (prev ? `<div class="steps">${prev.line.map((x, i) => `<button type="button" data-p="${i + 1}"${prev.i === i + 1 ? ' class="on"' : ''}>${esc(x.s)}</button>`).join('')}<button type="button" data-p="x">Zurück</button></div>` : '');
}
$('coach').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.b) msg.btn[b.dataset.b].f(); else if (b.dataset.p === 'x') endPrev(); else if (b.dataset.p) { clearTimeout(prev.t); prev.i = +b.dataset.p; draw(); talk(); }
};
const HOLD = () => [{ t: 'Nochmal versuchen', main: true, f: undo }, { t: 'Weiterspielen', f: () => { if (prev) endPrev(); held = false; marks = []; arrows = []; const i = ply() - 1; botMove(i); } }];
function showReview(i, extra) {
  const r = L.rev[i]; if (!r) return; const bad = BAD.includes(r.cls), weak = bad || r.cls === 'ungenau', btn = extra ? [...extra] : [];
  if (weak && r.line && r.line.length) btn.push({ t: r.bot ? 'Beste Antwort zeigen' : 'Antwort zeigen', f: () => startPrev(i + 1, r.line) });
  if (weak && r.bestLine) btn.push({ t: 'Besseren Zug zeigen', f: () => startPrev(i, r.bestLine) });
  const here = view === i + 1; marks = here && weak ? r.marks || [] : []; arrows = here && weak && r.refute && (held || !live() || L.over || mode === 'analysis') ? [[r.refute.slice(0, 2), r.refute.slice(2, 4), '#d8391a']] : [];
  if (job === null && (L.acc || L.over) && view < ply()) btn.push({ t: 'Weiter', main: true, f: () => go(view + 1) });
  say({ cls: r.cls, title: r.title, text: [r.text.join(' ')], meta: weak && r.best && !r.bot ? `Besser war ${r.best.san}. ${r.best.why}`.trim() : '', btn });
}
function startPrev(n, line) {
  if (prev) clearTimeout(prev.t); const ps = [at(n)]; for (let k = 1; k <= line.length; k++) ps.push(replay(L.fen, [...L.moves.slice(0, n), ...line.slice(0, k).map(y => y.u)]));
  prev = { pos: ps, line, i: 0, keep: prev ? prev.keep : { marks, arrows } }; marks = []; arrows = []; sel = -1;
  const step = () => { if (!prev || prev.i >= line.length) return; prev.i++; draw(); const m = pos.st[pos.st.length - 1].m; slide(m); sndFor(pos, m); talk(); prev.t = setTimeout(step, 1100); };
  draw(); talk(); prev.t = setTimeout(step, 450);
}
function endPrev() { if (!prev) return; clearTimeout(prev.t); ({ marks, arrows } = prev.keep); prev = null; draw(); talk(); }

// ---------- rechte Spalte ----------
function movesHtml() {
  const p = new Pos(L.fen); let h = '';
  L.moves.forEach((u, i) => { const m = p.find(u), r = L.rev[i]; if (!i || !p.side) h += `<span class="n">${p.full}.</span>`; if (!i && p.side) h += '<span class="n">…</span>'; h += `<button type="button" data-i="${i + 1}"${view === i + 1 ? ' class="on"' : ''}>${esc(p.san(m, true))}${r && (r.bot === undefined && L.acc === null ? WEAK.includes(r.cls) : ['brillant', 'stark', ...WEAK].includes(r.cls)) ? badge(r.cls) : ''}</button>`; p.make(m); });
  return `<div id="log"><div id="open">${esc(L.fen === START ? Coach.opening(L.moves) : 'Eigene Startstellung')}</div><div id="moves">${h}</div></div>`;
}
const seg = (id, a, v) => `<div class="seg" data-seg="${id}">${a.map((t, i) => t === null ? '' : `<button type="button" data-v="${i}"${i === v ? ' class="on"' : ''}>${t}</button>`).join('')}</div>`;
const count = (c, s) => Object.entries(L.rev).filter(([i, r]) => r.cls === c && sideAt(+i) === s).length;
function reviewHtml() {
  if (job) return `<h2>Partie wird ausgewertet</h2><div class="prog"><i style="width:${job.done / job.all * 100}%"></i></div><p class="mut">${job.done} von ${job.all} Zügen</p>`;
  if (!L.acc) return '';
  const nm = c => c === L.me ? 'Du' : L.foe || BOTS[L.bot].name, w = 400, n = Math.max(1, ply()), pt = Array.from({ length: n + 1 }, (_, i) => [i / n * w, 92 - pct(evAt(i)) * .92]);
  return `<h2>Partieanalyse</h2><div class="acc">${[0, 1].map(c => `<div class="${c ? '' : 'w'}">${esc(nm(c))}<strong>${L.acc[c] === null ? '–' : L.acc[c].toFixed(1).replace('.', ',')}</strong>Genauigkeit</div>`).join('')}</div>
  <svg id="graph" viewBox="0 0 400 92" preserveAspectRatio="none" role="img" aria-label="Verlauf der Bewertung"><path fill="#f3f3ee" d="M0 92L${pt.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}L400 92z"/><path stroke="#8a8d84" d="M0 46H400" vector-effect="non-scaling-stroke"/>${Object.entries(L.rev).filter(([, r]) => ['brillant', 'stark', ...BAD].includes(r.cls)).map(([i, r]) => `<path stroke="${{ brillant: '#1fa99a', stark: '#4b7fb8', fehler: '#d5702a', patzer: '#d63a2e', verpasst: '#cf4f62' }[r.cls]}" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke" d="M${pt[+i + 1].map(v => v.toFixed(1)).join(' ')}h.01"/>`).join('')}<path stroke="#7fb045" stroke-width="2" vector-effect="non-scaling-stroke" d="M${view / n * w} 0V92"/></svg>
  ${view < ply() ? '' : `<div class="cls"><span></span><span>Weiß</span><span></span><span>Schwarz</span>${CLS.map(([c, , t]) => `<span>${t}</span><span>${count(c, 0)}</span>${badge(c)}<span>${count(c, 1)}</span>`).join('')}</div>`}`;
}
function body() {
  const B = $('body'), top = B.scrollTop; $('ctl').style.display = mode === 'history' || mode === 'play' && setup || mode === 'puzzle' || mode === 'online' && !(O && O.s) ? 'none' : '';
  if (mode === 'play' && setup) {
    const S = D.set, b = BOTS[S.bot], W = D.wins[b.id] || [0, 0, 0], best = Math.min(BOTS.length - 1, BOTS.reduce((m, x, i) => (D.wins[x.id] || [])[0] ? i + 1 : m, 1));
    B.innerHTML = `<h2>Wähle deinen Gegner</h2><div class="bots">${BOTS.map((x, i) => `<button type="button" data-bot="${i}"${i === S.bot ? ' class="on"' : ''}>${face(x.id)}${x.name}<small>${i === best ? 'Empfohlen' : 'Stufe ' + (i + 1)}</small>${(D.wins[x.id] || [])[0] ? CROWN(D.wins[x.id][3]) : ''}</button>`).join('')}</div><p class="mut">${W[0] + W[1] + W[2] ? `Gegen ${b.name}: ${W[0]} gewonnen, ${W[1]} remis, ${W[2]} verloren. ` : ''}Eine goldene Krone gibt es für einen Sieg ohne Tipps und Zurücknehmen.</p><h3>Deine Farbe</h3>${seg('color', ['Weiß', 'Schwarz', 'Zufall'], S.color)}<h3>Bedenkzeit</h3>${seg('tc', TCS.map(t => t[2]), S.tc)}<p class="mut">${S.tc ? 'Die Uhr hält an, solange dir ein Fehler erklärt wird.' : ''}</p>`;
  } else if (mode === 'play') B.innerHTML = reviewHtml() + movesHtml();
  else if (mode === 'online') B.innerHTML = netHtml();
  else if (mode === 'analysis') B.innerHTML = (job ? '' : `<h3>Beste Fortsetzungen <span class="mut" id="dep"></span></h3><div class="eng" id="eng"></div>`) + reviewHtml() + movesHtml();
  else if (mode === 'puzzle') {
    const P = D.pz, th = ['Alle', ...new Set(PUZZLES.map(x => x.theme.startsWith('Matt') ? 'Matt' : x.theme))];
    if (rush) B.innerHTML = `<div class="pz" style="margin-top:14px"><div><strong id="rt" role="timer"></strong>Zeit</div><div><strong>${rush.score}</strong>Gelöst</div><div><strong class="loss">${'×'.repeat(rush.miss) || '0'}</strong>Fehler</div></div><p class="mut">Drei Minuten, drei Fehler, die Aufgaben werden schwerer. Dein Rekord: ${P.rush || 0}</p>`;
    else B.innerHTML = `<div class="pz" style="margin-top:14px"><div><strong>${P.r}</strong>Wertung</div><div><strong>${P.streak}</strong>Serie</div><div><strong>${P.ok}/${P.n}</strong>Gelöst</div></div>${P.curve.length > 2 ? curve(P.curve) : ''}<h3>Thema</h3><select id="theme" aria-label="Thema">${th.map(t => `<option${t === (D.pz.th || 'Alle') ? ' selected' : ''}>${t}</option>`).join('')}</select><p class="mut">${Z && Z.state === 'done' ? `Thema: ${Z.p.theme}. Schwierigkeit: ${Z.p.rating} (geschätzt)` : ''}</p><button type="button" class="b rush" data-rush="1"><b>Aufgabensturm starten</b><small>3 Minuten, so viele wie möglich. Rekord: ${P.rush || 0}</small></button>`; rushClock();
  } else {
    const H = D.hist, c = k => H.filter(h => h.res === k).length, a = H.filter(h => h.acc != null);
    B.innerHTML = `<h2>Deine Partien</h2><div class="pz"><div><strong class="win">${c(1)}</strong>Siege</div><div><strong>${c(0)}</strong>Remis</div><div><strong class="loss">${c(-1)}</strong>Niederlagen</div></div>${a.length ? `<p class="mut">Durchschnittliche Genauigkeit: ${(a.reduce((s, h) => s + h.acc, 0) / a.length).toFixed(1).replace('.', ',')}</p>` : ''}` +
      (H.length ? `<div class="hist">${H.map((h, i) => `<button type="button" data-h="${i}">${h.foe ? ME : face(BOTS[h.bot].id)}<span><b>${h.foe ? esc(h.foe) : BOTS[h.bot].name}</b><small>${new Date(h.t).toLocaleDateString('de-DE')}, ${Math.ceil(h.moves.length / 2)} Züge, ${h.me ? 'Schwarz' : 'Weiß'}</small></span><span><em class="${h.res > 0 ? 'win' : h.res < 0 ? 'loss' : ''}">${h.res > 0 ? 'Sieg' : h.res < 0 ? 'Verloren' : 'Remis'}</em><small>${h.acc != null ? h.acc.toFixed(1).replace('.', ',') + ' %' : 'Analysieren'}</small></span></button>`).join('')}</div>` : '<p>Noch keine Partie beendet. Spiel eine Runde, dann erscheint sie hier und du kannst sie auswerten.</p>');
  }
  if (mode === 'history') {
    const E = Object.entries(D.err).filter(([k]) => ERR[k]).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = E.length ? E[0][1] : 1;
    if (E.length) B.querySelector('.pz').insertAdjacentHTML('afterend', `<h3>Woran es bei dir am häufigsten liegt</h3><div class="err6">${E.map(([k, n]) => `<div><span>${ERR[k][0]}</span><i><u style="width:${n / mx * 100}%"></u></i><b>${n}</b>${ERR[k][1] ? `<button type="button" class="b" data-th="${ERR[k][1]}">Üben</button>` : '<span></span>'}</div>`).join('')}</div><h3>Letzte Partien</h3>`);
  }
  B.scrollTop = top; const on = $('moves') && $('moves').querySelector('.on'); if (on && !(L.acc && view === ply())) { const box = innerWidth < 900 ? $('log') : B, y = on.getBoundingClientRect().top - box.getBoundingClientRect().top; if (y < 0 || y > box.clientHeight - 36) box.scrollTop += y - box.clientHeight / 2; }
  if (eng) engShow();
}
const ERR = { haengt: ['Figur ungeschützt', 'Materialgewinn'], gabel: ['Gabel übersehen', 'Gabel'], spiess: ['Spieß übersehen', 'Spieß'], fesselung: ['Fesselung übersehen', 'Fesselung'], abzug: ['Abzug übersehen', 'Abzug'], grundreihe: ['Schwache Grundreihe', 'Matt'], matt: ['Matt zugelassen', 'Matt'], 'matt verpasst': ['Matt verpasst', 'Matt'], chance: ['Material liegen gelassen', 'Materialgewinn'], angriff: ['Figur gefangen', 'Materialgewinn'], variante: ['Tiefere Taktik', 'Materialgewinn'], stellung: ['Ungenauer Plan', ''] };
const curve = a => { const lo = Math.min(...a) - 20, hi = Math.max(...a) + 20; return `<svg viewBox="0 0 400 70" preserveAspectRatio="none" style="width:100%;height:70px;background:var(--card);border-radius:8px" role="img" aria-label="Verlauf deiner Wertung"><path fill="none" stroke="#7fb045" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="M${a.map((v, i) => `${(i / (a.length - 1) * 400).toFixed(1)} ${(66 - (v - lo) / (hi - lo) * 62).toFixed(1)}`).join('L')}"/></svg>`; };
let footKey = '', footF = [];
function feet() {
  let a = [];
  if (mode === 'play' && setup) a = [['Spielen', start, 1, 0, 'big']];
  else if (mode === 'play' && !L.over) a = [['Tipp', hint, 0, !canMove()], ['Was droht?', threat, 0, !canMove()], ['Zurücknehmen', undo, 0, !L.moves.some((_, i) => sideAt(i) === L.me)], ['Remis?', draw12, 0, !canMove() || ply() < 2], ['Aufgeben', () => { gen++; if (prev) endPrev(); finish('resign', false); }, 0, !ply()], ['Drehen', turn]];
  else if (mode === 'play') a = [...(L.acc || job ? [] : [['Partie analysieren', () => analyse(L), 1, !ply()]]), ['Neue Partie', newGame, L.acc ? 1 : 0], ['Revanche', () => { D.set = { bot: L.bot, color: L.me ^ 1, tc: L.tc }; start(); }], ['PGN kopieren', copy], ['Drehen', turn]];
  else if (mode === 'analysis') a = [...(L.main ? [['Zurück zur Partie', () => { const v = L.main.v; D.A = L = L.main.rec; go(v); save(); }, 1]] : ply() && !L.acc && !job ? [['Ganze Partie analysieren', () => analyse(L), 1]] : []), ['Laden', () => { $('lerr').textContent = ''; $('load').showModal(); }], ['Leeren', () => { stop(); D.A = L = rec(); go(0); }], ['Ab hier spielen', fromHere, 0, !!at(view).result()], ['PGN kopieren', copy], ['Drehen', turn]];
  else if (mode === 'online') a = netFeet();
  else if (mode === 'puzzle' && rush) a = [['Sturm beenden', endRush]];
  else if (mode === 'puzzle' && Z) a = Z.state === 'done' ? [['Nächste Aufgabe', nextPz, 1], ['Analysieren', () => { const f = Z.p.fen, m = L.moves.slice(); D.A = rec({ fen: f, moves: m, me: L.me }); swap('analysis'); }]] : [['Tipp', pzHint, 0, Z.state !== 'solve'], ['Lösung zeigen', pzSolve, 0, Z.state === 'wait'], ['Überspringen', () => nextPz()]];
  const k = JSON.stringify(a.map(x => [x[0], x[2], !!x[3], x[4]])); footF = a.map(x => x[1]); if (k === footKey) return; footKey = k;
  $('foot').firstElementChild.innerHTML = a.map((x, i) => `<button type="button" class="b${x[2] ? ' main' : ''} ${x[4] || ''}" data-f="${i}"${x[3] ? ' disabled' : ''}>${x[0]}</button>`).join('');
}
$('foot').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) footF[+b.dataset.f](); };
$('body').onclick = e => {
  const b = e.target.closest('button'), g = e.target.closest('#graph'); if (g) { const r = g.getBoundingClientRect(); return go(Math.round((e.clientX - r.left) / r.width * ply())); } if (!b) return; const d = b.dataset;
  if (d.net) netDo(d.net); else if (d.th) { D.pz.th = d.th; swap('puzzle'); } else if (d.rush) startRush(); else if (d.i) go(+d.i); else if (d.bot) { D.set.bot = +d.bot; save(); greet(); body(); draw(); } else if (d.v && b.parentNode.dataset.seg) { D.set[b.parentNode.dataset.seg] = +d.v; if (b.parentNode.dataset.seg === 'color' && +d.v < 2) L.me = +d.v; save(); body(); draw(); } else if (d.h) openHist(+d.h);
  else if (d.l) { const ln = eng.lines[+d.l].line; startPrev(view, ln); }
};
$('body').onchange = e => { if (e.target.id === 'theme') { D.pz.th = e.target.value; save(); nextPz(); } };
$('ctl').onclick = e => { const b = e.target.closest('button'); if (b) go({ 0: 0, '-': view - 1, '+': view + 1, e: ply() }[b.dataset.g]); };
const turn = () => { flip = !flip; draw(); };

// ---------- Partie ----------
const fail = r => { if (r && r.error) { console.error(r.error); busy = false; say({ title: 'Da ging etwas schief', text: ['Die Berechnung ist abgebrochen. Nimm den Zug zurück oder starte eine neue Partie.'] }); draw(); return true; } };
const ask = (w, o) => w({ fen: L.fen, moves: L.moves.slice(), ...o });
function think() { const g = gen, n = ply(), l = L; ask(coach, { type: 'think' }).then(r => { if (g === gen && !r.error) { l.ev[n] = r.score; save(); if (l === L) draw(); } }); }
const greet = () => { const b = BOTS[setup ? D.set.bot : L.bot]; say({ title: b.name, text: [b.hi], meta: b.about + '.' }); };
function clear() { sel = -1; pre = null; marks = []; arrows = []; mine = []; reds = []; if (prev) { clearTimeout(prev.t); prev = null; } }
function refresh() { draw(); body(); save(); }
const botAsk = () => ask(rival, { type: 'move', level: L.bot, cap: L.clk ? Math.max(50, L.clk[L.me ^ 1] / 30) : 0 });
function push(m, quiet) { const c = sideAt(ply()); L.moves.push(uci(m)); view = ply(); if (mode === 'play' && L.clk && ply() > 1) L.clk[c] += TCS[L.tc][1] * 1000; draw(); if (!quiet) slide(m); sndFor(pos, m); }

function newGame() { stop(); gen++; busy = held = false; clear(); setup = true; flip = false; L = rec({ me: D.set.color & 1, bot: D.set.bot }); view = 0; greet(); refresh(); }
function start(o) {
  gen++; offer = -99; stop(); busy = held = false; clear(); flip = false; const S = D.set, tc = TCS[S.tc];
  D.G = L = rec({ me: S.color === 2 ? Math.random() * 2 | 0 : S.color, bot: S.bot, tc: S.tc, clk: tc[0] ? [tc[0] * 6e4, tc[0] * 6e4] : null, ...(o && o.fen ? o : {}) });
  setup = false; view = 0; greet(); refresh(); const end = pos.result(); if (end) return finish(end); pos.side === L.me ? think() : botMove();
}
async function play(m, quiet) {
  if (prev) endPrev(); const before = L.moves.slice(), i = ply(), g = ++gen; busy = true; clear(); push(m, quiet); body(); save();
  const end = pos.result(), rq = coach({ type: 'review', fen: L.fen, moves: before, move: uci(m) }), ans = end ? null : botAsk();
  const r = await rq; if (g !== gen || fail(r)) return; L.rev[i] = r; L.ev[i + 1] = r.after; if (WEAK.includes(r.cls) && r.motif) D.err[r.motif] = (D.err[r.motif] || 0) + 1;
  if (end) return finish(end);
  if (cfg().pause && r.hold) { held = true; pre = null; sel = -1; if (mode === 'play') { showReview(i, HOLD()); refresh(); } else save(); return; }
  if (mode === 'play') { showReview(i); refresh(); } reply(ans, g, i);
}
function botMove(i) { busy = true; const g = ++gen; draw(); reply(botAsk(), g, i); }
// Was sagt der Bot dazu? Nur zu echten Ereignissen und nicht jedes Mal
function quip(i, u) {
  const T = Coach.TALK[BOTS[L.bot].id], rv = L.rev[i], st = pos.st, big = x => x && (x.cap & 7) > 1; let k = -1;
  if (rv && rv.hold) k = 1; else if (rv && ['brillant', 'stark'].includes(rv.cls)) k = 0; else if (big(st[st.length - 1]) && !big(st[st.length - 2])) k = 2; else if (big(st[st.length - 2]) && !big(st[st.length - 1])) k = 3; else if (pos.inCheck()) k = 4;
  if (k < 0 || T[k] === lastChat || Math.random() > .75) return ''; return lastChat = T[k];
}
// aus Sicht des Bots, in Hundertstelbauern
const botEv = n => (L.ev[n] ?? 0) * (L.me ? 1 : -1);
function draw12() {
  if (!canMove()) return; const v = botEv(ply()), n = BOTS[L.bot].name; if (ply() - offer < 10) return say({ title: n, text: ['Ich habe doch gerade erst abgelehnt. Spielen wir noch ein paar Züge.'] });
  offer = ply(); if (v < -250 || ply() >= 40 && Math.abs(v) < 35 || pos.half > 40 && v < 120) { gen++; return finish('agreed'); }
  say({ title: n + ' lehnt ab', text: [v > 80 ? 'Ich stehe besser und möchte weiterspielen.' : ply() < 40 ? 'Dafür ist es mir noch zu früh.' : 'In dieser Stellung ist noch etwas los.'] });
}
async function reply(ans, g, i) {
  const G = L, [a] = await Promise.all([ans, wait((L.clk ? 200 : 350) + Math.random() * 500)]); if (g !== gen || fail(a)) return; if (prev) endPrev();
  if (L.bot > 6 && ply() > 30 && [0, 2, 4].every(d => botEv(ply() - d) < -1100 && botEv(ply() - d) > -29000)) return finish('resign', true);
  view = ply(); marks = []; arrows = []; busy = false; push(at(ply()).find(a.move)); const end = pos.result(); if (end) return finish(end);
  if (i === undefined) greet(); else showReview(i);
  { const c = quip(i, a.move); if (c) { msg = { ...msg, chat: c }; talk(); } }
  if (pos.inCheck()) { msg.text = [...msg.text, 'Achtung, du stehst im Schach.']; talk(); }
  const p = pre; pre = null; sel = -1; refresh();
  if (p) { const m = pos.legal().filter(x => mFrom(x) === p[0] && mTo(x) === p[1]); if (m.length) return play(m.find(x => mPromo(x) === 5) || m[0]); }
  think();
}
const END = { agreed: 'durch Einigung', mate: 'durch Schachmatt', time: 'auf Zeit', resign: 'durch Aufgabe', gone: 'weil dein Gegner weg war', left: 'weil dein Gegner gegangen ist', stalemate: 'durch Patt: kein erlaubter Zug, aber auch kein Schach', material: 'weil niemand mehr mattsetzen kann', fifty: 'nach 50 Zügen ohne Schlagen und Bauernzug', repetition: 'durch dreifache Stellungswiederholung' };
function finish(kind, w) {
  const won = kind === 'mate' ? at(ply()).side !== L.me : kind === 'time' || kind === 'resign' ? !!w : null, res = won === null ? 0 : won ? 1 : -1; clear(); busy = held = false; view = ply(); L.over = { kind, res };
  if (kind === 'mate') L.ev[ply()] = won === (L.me === 0) ? 30000 : -30000; else if (!res) L.ev[ply()] = 0;
  { const w = D.wins[BOTS[L.bot].id] ??= [0, 0, 0, 0]; if (L.fen === START) { w[res > 0 ? 0 : res ? 2 : 1]++; if (res > 0 && !L.help) w[3]++; } }
  L.t = Date.now(); D.hist.unshift({ t: L.t, fen: L.fen, moves: L.moves.slice(), me: L.me, bot: L.bot, res, over: L.over, acc: null }); D.hist.length = Math.min(D.hist.length, 60); summary(); refresh(); snd('end');
}
function summary() {
  const { kind, res } = L.over;
  say({ title: res > 0 ? 'Du hast gewonnen!' : res < 0 ? BOTS[L.bot].name + ' hat gewonnen' : 'Unentschieden', text: [`Entschieden ${END[kind]}.`.replace(res ? '' : 'Entschieden', res ? '' : 'Remis'), L.acc ? 'Geh die Partie mit den Pfeiltasten durch. Ich erkläre jeden Zug.' : ply() ? 'Soll ich dir zeigen, wo die Partie gekippt ist?' : ''], btn: L.acc && ply() ? [{ t: 'Durchgehen', main: true, f: () => go(1) }] : [], chat: Coach.TALK[BOTS[L.bot].id][res > 0 ? 6 : res < 0 ? 5 : 7] });
}
function undo() {
  if (prev) endPrev(); let n = ply(); do n--; while (n > 0 && sideAt(n) !== L.me); if (n < 0 || sideAt(n) !== L.me) return; gen++; L.help++; busy = held = false; clear();
  L.moves.length = n; cut(n); view = n; say({ title: 'Du bist am Zug', text: ['Der Zug ist zurückgenommen. Such dir einen anderen aus.'] }); refresh(); think();
}
function cut(n) { for (const k of Object.keys(L.rev)) if (+k >= n) delete L.rev[k]; for (const k of Object.keys(L.ev)) if (+k > n) delete L.ev[k]; L.acc = null; }
function go(n) {
  if (mode === 'puzzle' || mode === 'history' || mode === 'online' && !(O && O.s) || mode === 'play' && setup) return; n = Math.max(0, Math.min(ply(), n)); const old = view; clear(); view = n; draw();
  if (Math.abs(n - old) === 1) { const m = n > old ? pos.st[pos.st.length - 1].m : (() => { const p = at(old); return p.st[p.st.length - 1].m; })(); slide(m, n < old); if (n > old) sndFor(pos, m); }
  comment(); draw(); body(); if (mode === 'analysis') engine();
}
function comment() {
  const n = view, i = n - 1;
  if (mode === 'online') return netSay();
  if (mode === 'play' && held && n === ply()) return showReview(i, HOLD());
  if (mode === 'play' && L.over && n === ply()) return summary();
  if (L.rev[i]) return showReview(i); if (mode === 'play' && n === ply() && L.rev[i - 1]) return showReview(i - 1);
  if (mode === 'analysis') return say(L.acc ? { title: 'Partieanalyse', text: ['Geh mit den Pfeiltasten durch die Partie. Zu jedem Zug sage ich dir, was ich davon halte.'], btn: [{ t: 'Durchgehen', main: true, f: () => go(1) }] } : ply() ? null : { title: 'Freies Analysebrett', text: ['Zieh für beide Seiten oder lade eine Partie. Ich rechne laufend mit.'] });
  if (n) { const p = at(i), m = p.find(L.moves[i]), w = Coach.purpose(p, m, [m], c => c === L.me ? 'dein' : 'mein'); say({ title: 'Mein Zug ' + p.san(m, true), text: [w.length ? `Der Zug ${w.slice(0, 2).join(' und ')}.` : 'Damit wollte ich meine Stellung verbessern.'], btn: n < ply() ? [{ t: 'Zur aktuellen Stellung', f: () => go(ply()) }] : [] }); } else greet();
}
async function hint() {
  if (!canMove()) return; L.help++; const g = gen, h = await ask(coach, { type: 'hint' }); if (g !== gen || !live() || mode !== 'play' || fail(h)) return; marks = [h.from]; arrows = []; draw();
  say({ title: 'Ein Tipp', text: [h.idea], btn: [{ t: 'Zug verraten', f: () => { if (g !== gen) return; marks = []; arrows = [[h.move.slice(0, 2), h.move.slice(2, 4), '#4f8a1c']]; draw(); say({ cls: 'best', title: 'Spiel ' + h.san, text: [h.why] }); } }] });
}
async function threat() { if (!canMove()) return; L.help++; const g = gen, t = await ask(coach, { type: 'threat' }); if (g !== gen || !live() || mode !== 'play' || fail(t)) return; marks = []; arrows = t.move ? [[t.move.slice(0, 2), t.move.slice(2, 4), '#d8391a']] : []; draw(); say({ title: 'Was ich vorhabe', text: t.text }); }

// ---------- Partieanalyse ----------
function stop() { job = null; }
async function analyse(l) {
  if (job) return; clear(); const J = job = { done: 0, all: l.moves.length }, Q = l.moves.map((_, i) => i), show = () => { if (job === J && l === L) body(); }; say(null); draw(); show();
  await Promise.all(crew().map(async w => { while (Q.length && job === J) { const i = Q.shift(); if (!(l.rev[i] && l.rev[i].bot === undefined && sideAt(i, l) === l.me)) { const r = await w({ type: 'grade', fen: l.fen, moves: l.moves.slice(0, i), move: l.moves[i], me: l.me, ms: 350 }); if (job !== J) return; if (!r.error) { l.rev[i] = r; l.ev[i + 1] = r.after; if (!i) l.ev[0] = r.before; } } J.done++; show(); } }));
  if (job !== J) return; job = null;
  // Genauigkeit je Zug aus verlorener Gewinnchance; gemittelt arithmetisch und harmonisch, damit grobe Fehler zählen
  l.acc = [0, 1].map(c => { const a = Object.entries(l.rev).filter(([i]) => sideAt(+i, l) === c).map(([, r]) => Math.max(0, Math.min(100, 103.17 * Math.exp(-4.354 * Math.max(0, r.loss)) - 3.17))); const n = a.length; return n ? (a.reduce((s, x) => s + x, 0) / n + n / a.reduce((s, x) => s + 1 / Math.max(5, x), 0)) / 2 : null; });
  const h = D.hist.find(x => x.t === l.t); if (h) h.acc = l.acc[l.me]; save(); if (l !== L) return; comment(); $('body').scrollTop = 0; refresh(); if (mode === 'analysis') engine();
}
function openHist(i) { const h = D.hist[i]; if (D.G && D.G.t === h.t && D.G.over) { D.A = { ...D.G, game: true }; } else D.A = rec({ fen: h.fen, moves: h.moves.slice(), me: h.me, bot: h.bot, over: h.over, t: h.t, game: true, ...(h.foe ? { foe: h.foe } : {}) }); swap('analysis'); go(ply()); if (!L.acc) analyse(L); }

// ---------- Analysebrett ----------
let engT = 0;
async function engine() {
  const g = ++engT, v = view, l = L, n = at(v).result(); eng = null; const e = $('eng'); if (e) e.innerHTML = ''; if (n) { l.ev[v] = n === 'mate' ? (at(v).side ? 30000 : -30000) : 0; draw(); if (e) e.innerHTML = `<p class="mut">${n === 'mate' ? 'Schachmatt' : 'Remis'}</p>`; return; }
  for (const ms of [250, 1500]) { const r = await rival({ type: 'lines', fen: l.fen, moves: l.moves.slice(0, v), ms }); if (g !== engT || mode !== 'analysis' || r.error) return; eng = r; if (r.lines[0] && !job) { l.ev[v] = r.lines[0].score; if (!prev) draw(); } engShow(); }
}
function engShow() { const e = $('eng'); if (!e || !eng) return; $('dep').textContent = 'Tiefe ' + eng.depth; e.innerHTML = eng.lines.map((x, i) => `<button type="button" data-l="${i}"><b class="${x.score < 0 ? 'bl' : ''}">${evTxt(x.score)}</b><span>${esc(x.line.map(y => y.s).join(' '))}</span></button>`).join(''); }
function freeMove(m, quiet) { if (view < ply()) { if (L.acc && !L.main) { const v = view, r = L; D.A = L = { ...r, moves: r.moves.slice(0, v), rev: Object.fromEntries(Object.entries(r.rev).filter(([k]) => +k < v)), ev: { ...r.ev }, main: { v, rec: r } }; } L.moves.length = view; cut(view); } else if (L.acc && !L.main) { const r = L; D.A = L = { ...r, moves: r.moves.slice(), rev: { ...r.rev }, ev: { ...r.ev }, acc: null, main: { v: view, rec: r } }; } L.over = null; clear(); push(m, quiet); comment(); refresh(); engine(); }
function fromHere() { const p = at(view), f = p.fen(); mode = 'play'; tabs(); start({ fen: f, me: p.side, tc: 0, clk: null }); }
function parse(t) {
  t = t.trim(); if (!t) throw new Error('Füge zuerst eine Partie oder Stellung ein.');
  if (/^([pnbrqk1-8]+\/){7}[pnbrqk1-8]+(\s|$)/i.test(t)) return { fen: new Pos(t).fen(), moves: [] };
  const hd = k => (t.match(new RegExp('\\[' + k + '\\s+"([^"]*)"\\]', 'i')) || [])[1], fen = hd('FEN') ? new Pos(hd('FEN')).fen() : START, names = [hd('White'), hd('Black')];
  t = t.replace(/\[[^\]]*\]/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' '); for (let o; o !== t;) { o = t; t = t.replace(/\([^()]*\)/g, ' '); }
  const p = new Pos(fen), moves = [], cl = s => s.replace(/[+#!?=]/g, '').replace(/0/g, 'O');
  for (let w of t.replace(/\$\d+/g, ' ').replace(/\d+\s*\.(\.\.)?|…/g, ' ').split(/\s+/)) { if (!w || /^(1-0|0-1|1\/2-1\/2|\*|\.+)$/.test(w)) continue; const k = cl(/^[O0]-/.test(w) ? w : w.replace(/^P/, '')); const kk = /^O-/.test(k) ? k : w.replace(/[+#!?=]/g, ''); const m = p.legal().find(m => [cl(p.san(m)), p.san(m).replace(/[+#=]/g, ''), p.san(m, true).replace(/[+#=]/g, ''), uci(m)].includes(kk)); if (!m) throw new Error(`Zug ${moves.length + 1} („${w.slice(0, 12)}“) ist hier nicht möglich.`); p.make(m); moves.push(uci(m)); }
  if (!moves.length && !hd('FEN')) throw new Error('Darin stecken keine lesbaren Züge.'); return { fen, moves, names };
}
$('lgo').onclick = () => { try { const r = parse($('pgn').value), me = +$('lside').querySelector('.on').dataset.v; stop(); D.A = L = rec({ fen: r.fen, moves: r.moves, me, game: !!r.moves.length, foe: (r.names && r.names[me ^ 1]) || 'Gegner' }); if (!r.moves.length) { L.game = false; } $('load').close(); $('pgn').value = ''; flip = false; swap('analysis'); if (ply()) analyse(L); } catch (e) { $('lerr').textContent = e.message.replace('FEN: ', 'Diese Stellung geht nicht: '); } };
$('lside').onclick = e => { const b = e.target.closest('button'); if (b) for (const x of $('lside').children) x.classList.toggle('on', x === b); };
async function copy() {
  const p = new Pos(L.fen), me = L.me, res = !L.over ? '*' : !L.over.res ? '1/2-1/2' : (L.over.res > 0) === (me === 0) ? '1-0' : '0-1', n = [0, 1].map(c => c === me ? 'Ich' : L.foe || BOTS[L.bot].name);
  let t = `[White "${n[0]}"]\n[Black "${n[1]}"]\n[Result "${res}"]\n` + (L.fen !== START ? `[SetUp "1"]\n[FEN "${L.fen}"]\n` : '') + '\n'; L.moves.forEach((u, i) => { const m = p.find(u); t += (p.side ? (i ? '' : p.full + '... ') : p.full + '. ') + p.san(m) + ' '; p.make(m); });
  const b = [...$('foot').querySelectorAll('button')].find(x => x.textContent === 'PGN kopieren'); let ok = 1; try { await navigator.clipboard.writeText(t + res); } catch (e) { ok = 0; } if (b) { b.textContent = ok ? 'Kopiert' : 'Nicht möglich'; setTimeout(() => { footKey = ''; feet(); }, 1500); }
}

// ---------- Aufgaben ----------
function rushClock() { const e = $('rt'); if (e && rush) e.textContent = mmss(rush.end - Date.now()); }
setInterval(() => { if (rush) { rushClock(); if (Date.now() >= rush.end) endRush(); } }, 200);
function startRush() {
  const k = PUZZLES.map((p, i) => [p, p.rating + Math.random() * 160]).sort((a, b) => a[1] - b[1]).map(x => x[0]), n = Math.min(60, k.length), q = []; for (let i = 0; i < n; i++) q.push(k[Math.floor(i * k.length / n)]);
  rush = { end: Date.now() + 18e4, score: 0, miss: 0, q }; footKey = ''; nextPz();
}
function endRush() { const R = rush, P = D.pz; if (!R) return; rush = null; gen++; clear(); const rec = R.score > (P.rush || 0); if (rec) P.rush = R.score; Z.state = 'done'; Z.first = false; snd('end'); say({ title: rec ? 'Neuer Rekord!' : 'Sturm vorbei', text: [`Du hast ${R.score} ${R.score === 1 ? 'Aufgabe' : 'Aufgaben'} gelöst.`], btn: [{ t: 'Noch einmal', main: true, f: startRush }] }); footKey = ''; refresh(); }
function rushStep(ok) { if (ok) { rush.score++; snd('ok'); } else { rush.miss++; snd('no'); } if (rush.miss > 2 || !rush.q.length) return endRush(); Z.state = 'wait'; say({ cls: ok ? 'best' : 'fehler', title: ok ? 'Richtig' : 'Daneben', text: [ok ? '' : `Richtig war ${at(ply() - 1).san(at(ply() - 1).find(Z.p.sol[Z.k]), true)}.`] }); body(); const g = gen; setTimeout(() => { if (g === gen && rush) nextPz(); }, ok ? 250 : 1100); }
async function nextPz() {
  const P = D.pz, th = P.th || 'Alle', all = PUZZLES.map((p, i) => ({ p, i })).filter(({ p }) => th === 'Alle' || p.theme.startsWith(th)); let c = all.filter(x => !P.done[x.p.fen]); const again = !c.length; if (again) c = all;
  c.sort((a, b) => Math.abs(a.p.rating - P.r) - Math.abs(b.p.rating - P.r)); const p = rush ? rush.q.shift() : c[Math.random() * Math.min(6, c.length) | 0].p, g = ++gen;
  clear(); flip = false; Z = { p, k: 0, state: 'wait', first: !rush, rated: !again && !rush }; L = rec({ fen: p.fen, me: p.fen.split(' ')[1] === 'b' ? 0 : 1 }); view = 0; say({ title: 'Schau genau hin', text: ['Ich ziehe zuerst.'] }); refresh();
  await wait(rush ? 350 : 700); if (g !== gen || mode !== 'puzzle') return; push(at(0).find(p.pre)); Z.state = 'solve'; say({ title: L.me ? 'Schwarz am Zug' : 'Weiß am Zug', text: ['Finde den besten Zug.', again && !rush ? 'Du hast alle Aufgaben zu diesem Thema gesehen. Diese zählt nicht für die Wertung.' : ''] }); refresh();
}
function rate(ok) { if (!Z.first) return; Z.first = false; const P = D.pz; P.done[Z.p.fen] = 1; if (!Z.rated) return; const d = Math.round(32 * ((ok ? 1 : 0) - 1 / (1 + Math.pow(10, (Z.p.rating - P.r) / 400)))); P.r = Math.max(100, P.r + d); P.n++; if (ok) { P.ok++; P.streak++; P.best = Math.max(P.best, P.streak); } else P.streak = 0; P.curve.push(P.r); if (P.curve.length > 80) P.curve.shift(); Z.d = d; save(); }
async function pzMove(m, quiet) {
  const g = gen, want = Z.p.sol[Z.k], before = L.moves.slice(); clear(); push(m, quiet); const mate = pos.result() === 'mate';
  if (uci(m) !== want && !mate) {
    if (rush) return rushStep(false);
    snd('no'); rate(false); Z.state = 'wrong'; const back = () => { if (g !== gen) return; clear(); L.moves.length = before.length; L.rev = {}; view = ply(); Z.state = 'solve'; say({ title: 'Neuer Versuch', text: ['Welcher Zug ist noch stärker?'] }); refresh(); };
    say({ cls: 'fehler', title: 'Nicht der beste Zug', text: ['Ich prüfe, was daran nicht passt.'], btn: [{ t: 'Nochmal versuchen', main: true, f: back }] }); refresh();
    const r = await coach({ type: 'review', fen: L.fen, moves: before, move: uci(m), ms: 500 }); if (g !== gen || Z.state !== 'wrong' || r.error) return;
    const leak = r.cls === 'verpasst' || r.motif === 'matt verpasst' || /^Du hast eine Chance/.test(r.text[0]) || !r.text.length || !WEAK.includes(r.cls); if (!leak && r.refute) arrows = [[r.refute.slice(0, 2), r.refute.slice(2, 4), '#d8391a']];
    say({ cls: 'fehler', title: 'Nicht der beste Zug', text: [leak ? 'Der Zug verliert nichts, aber hier steckt mehr drin.' : r.text.join(' ')], btn: [{ t: 'Nochmal versuchen', main: true, f: back }] }); draw(); return;
  }
  Z.k++; if (mate || Z.k >= Z.p.sol.length) return rush ? rushStep(true) : pzDone();
  Z.state = 'wait'; say({ cls: 'best', title: 'Richtig, weiter so', text: [''] }); refresh(); await wait(550); if (g !== gen || mode !== 'puzzle') return; push(at(ply()).find(Z.p.sol[Z.k++])); Z.state = 'solve'; say({ title: 'Du bist am Zug', text: ['Was kommt jetzt?'] }); refresh();
}
function pzDone(shown) {
  rate(true); Z.state = 'done'; if (!shown) snd('ok'); const p = at(1), ms = []; { const q = at(1); for (const u of Z.p.sol) { const m = q.find(u); ms.push(m); q.make(m); } } const mo = Coach.motif(p, ms[0], ms, c => c === L.me ? 'dein' : 'mein'), w = Coach.purpose(p, ms[0], ms, c => c === L.me ? 'dein' : 'mein'), san = p.san(ms[0], true);
  say({ cls: shown ? undefined : 'stark', title: shown ? 'Das war die Lösung' : 'Gelöst!', text: [mo ? `${san}: ${mo.text}` : w.length ? `${san} ${w.slice(0, 2).join(' und ')}.` : `${san} war der einzige Gewinnzug.`], meta: Z.d ? `Wertung ${Z.d > 0 ? '+' : '−'}${Math.abs(Z.d)}` : '' }); refresh();
}
function pzHint() { rate(false); marks = [Z.p.sol[Z.k].slice(0, 2)]; draw(); say({ title: 'Ein Tipp', text: [`Diese Figur muss ziehen. Thema: ${Z.p.theme}.`] }); body(); }
async function pzSolve() { const g = ++gen; rate(false); clear(); if (Z.state === 'wrong') L.moves.length--; Z.state = 'wait'; view = ply(); refresh(); while (Z.k < Z.p.sol.length) { await wait(650); if (g !== gen || mode !== 'puzzle') return; push(at(ply()).find(Z.p.sol[Z.k++])); } pzDone(true); }

// ---------- Online ----------
const NET = Net.client(), NETSET = { tc: 3, color: 2 }, hosted = location.pathname.startsWith('/games/');
let O = null, netErr = '', netBusy = false, netHello = '';
const netFoe = () => O.room.players.find(p => p.seat !== O.seat), NERR = { room_not_found: 'Diesen Raum gibt es nicht mehr. Lass dir einen neuen Code geben.', room_full: 'In diesem Raum spielen schon zwei.', already_started: 'Diese Partie läuft schon.', too_many_attempts: 'Zu viele Versuche. Warte kurz und probier es dann noch einmal.', validation: 'Der Code hat 6 Zeichen.', no_server: 'Online spielen geht nur auf bens-games.de.', unknown_game: 'Online spielen ist hier noch nicht freigeschaltet.' };
const netTurn = () => !!(O && O.s) && !L.over && live() && !O.pend && pos.side === L.me;
const link = () => `${location.origin}${location.pathname}?raum=${O.room.code}`;
function netBoot() { const c = (new URLSearchParams(location.search).get('raum') || '').toUpperCase(); if (c) history.replaceState(null, '', location.pathname); if (NET.session() && (!c || NET.session().code === c)) { netRun(); return true; } if (/^[A-Z0-9]{6}$/.test(c)) { NET.forget(); netGo(() => NET.join(c)); return true; } return false; }
function netOpen() { L = O && O.s ? O.L : rec(); view = ply(); netSay(); refresh(); netDot(); }
const netDot = on => { const b = document.querySelector('nav [data-m=online]'); b.classList.toggle('dot', !!on && mode !== 'online'); };
async function netGo(f) {
  if (netBusy) return; netBusy = true; netErr = ''; if (mode === 'online') { netSay(); refresh(); }
  try { const r = await f(); netRun(r.room); } catch (e) { netErr = NERR[e.code] || 'Keine Verbindung. Prüf dein Internet und versuch es noch einmal.'; }
  netBusy = false; if (mode === 'online') { netSay(); refresh(); }
}
async function netRun(room) {
  const o = O = { seat: NET.session().seat, room: room || null, s: null, L: null, seq: 0, pend: null, bad: 0, off: 0, seen: 0, skew: 0, n: -1 };
  while (O === o) {
    try {
      const r = await NET.poll(o.seq); if (O !== o) return; const was = o.bad; o.bad = 0; if (r.date) o.skew = r.date - Date.now(); netTake(o, r); if (was > 2 && mode === 'online') { netSay(); refresh(); }
      if (r.actions.length === 200) continue;
      if (o.room.status === 'waiting' && o.room.host_seat === o.seat && o.room.players.length === 2) { await NET.start().catch(() => {}); continue; }
    } catch (e) {
      if (O !== o) return; if (e.status === 403 || e.status === 404) { NET.forget(); if (o.s && !o.L.over) { netErr = 'Der Raum wurde geschlossen.'; } else if (!o.s) netErr = NERR.room_not_found; if (!o.s || !o.L.over) O = null; else o.dead = true; if (mode === 'online') netOpen(); return; }
      if (++o.bad === 3 && mode === 'online') { netSay(); refresh(); }
    }
    await new Promise(f => { o.wake = f; setTimeout(f, o.s ? 1000 : 2000); });
  }
}
function netTake(o, r) {
  const old = JSON.stringify(o.room), first = !o.s; o.room = r.room; let ch = false;
  if (!o.s && r.room.status !== 'waiting') { o.s = Net.create(r.room, r.room.players.map(p => p.seat).sort()); ch = true; }
  if (o.s) for (const a of r.actions) { if (a.seq <= o.seq) continue; o.seq = a.seq; if (Net.apply(o.s, a)) { ch = true; if (a.data.t === 'e' && a.seat !== o.seat && !first) { netHello = Net.SAY[a.data.i]; snd('ok'); } if (a.data.t === 'm' || a.data.t === 'r') { o.seen = Date.now(); if (a.seat !== o.seat) netHello = ''; } } }
  if (o.pend && o.pend.seq && o.seq >= o.pend.seq) { o.pend = null; ch = true; }
  if (o.s) { const f = netFoe(); if (f && !f.online) o.off = o.off || Date.now(); else o.off = 0; netSync(o, first); }
  if (mode !== 'online') { if (ch) netDot(true); return; }
  if (ch || JSON.stringify(o.room) !== old) { netSay(); refresh(); }
}
// Anzeige an den gemeinsamen Stand angleichen
function netSync(o, first) {
  const s = o.s, g = s.g, f = netFoe() || { name: 'Gegner' }, me = o.room.players.find(p => p.seat === o.seat), here = mode === 'online'; let fresh = false;
  if (o.n !== g.n) { o.n = g.n; o.pend = null; netHello = ''; o.L = rec({ me: Net.colorOf(s, o.seat), foe: f.name, game: true, tc: s.tc, pic: [me && me.avatar_url, f.avatar_url], clk: g.clk && g.clk.slice() }); fresh = true; o.seen = o.seen || Date.now(); if (here) { clear(); flip = false; L = o.L; view = 0; draw(); if (!first) snd('ok'); } }
  const l = o.L, tgt = o.pend && o.pend.n === g.moves.length ? [...g.moves, o.pend.u] : g.moves, k = l.moves.length;
  if (tgt.join() !== l.moves.join()) {
    const ext = l.moves.join() === tgt.slice(0, k).join();
    if (!here || !ext || tgt.length - k > 1 || fresh) { l.moves = tgt.slice(); if (here) { clear(); view = ply(); draw(); if (ext && !fresh) sndFor(pos, pos.st[pos.st.length - 1].m); } }
    else { const p = pre; if (prev) endPrev(); if (view !== ply()) view = ply(); marks = []; pre = null; push(at(ply()).find(tgt[k])); if (p && !g.over && pos.side === l.me) { const m = pos.legal().filter(x => mFrom(x) === p[0] && mTo(x) === p[1]); if (m.length) setTimeout(() => { if (O === o && netTurn() && o.s.g === g && ply() === tgt.length) netMove(m.find(x => mPromo(x) === 5) || m[0]); }, 60); } }
  }
  const gone = f.left && !g.over, ov = g.over || (gone ? { kind: 'left', win: o.seat } : null);
  if (ov && !l.over) {
    const res = ov.win === null ? 0 : ov.win === o.seat ? 1 : -1; l.over = { kind: ov.kind, res }; if (here) { clear(); view = ply(); }
    const id = `${o.room.code}-${g.n}`; if (l.moves.length > 1 && !D.hist.some(h => h.net === id)) { l.t = Date.now(); D.hist.unshift({ t: l.t, net: id, fen: START, moves: l.moves.slice(), me: l.me, bot: 1, foe: l.foe, res, over: l.over, acc: null }); D.hist.length = Math.min(D.hist.length, 60); save(); if (here) snd('end'); }
  }
}
function netClock() {
  const o = O, g = o.s.g; if (!g.clk || !o.L.clk) return; o.L.clk = g.clk.slice();
  if (!o.L.over && g.moves.length) {
    const c = g.pos.side, srv = Date.now() + o.skew - g.last, used = o.pend ? o.pend.ms : Math.max(0, Math.min(srv + 1000, Math.max(Date.now() - o.seen, srv - Net.LAG))); o.L.clk[c] = Math.max(0, g.clk[c] - used);
    const mineTurn = c === o.L.me, due = mineTurn ? !o.pend && used >= g.clk[c] : srv - Net.LAG - 1000 >= g.clk[c]; if (due && Date.now() - (o.flag || 0) > 3000) { o.flag = Date.now(); netAct({ t: 'f' }); }
  }
  if (L === o.L && mode === 'online') clock();
}
async function netAct(d) {
  const o = O; if (!o || !o.s) return null; d = { g: o.s.g.n, ...d };
  for (let i = 0; i < 5 && O === o; i++) { try { const r = await NET.act(d); if (o.wake) o.wake(); return r; } catch (e) { if (e.status && e.status !== 429 && e.status < 500) return null; await wait(700 * (i + 1)); } }
  return null;
}
async function netMove(m, quiet) {
  const o = O, n = ply(), ms = Math.max(0, Date.now() - o.seen), p = o.pend = { n, u: uci(m), ms, seq: 0 }; netHello = ''; clear(); push(m, quiet); netSay(); refresh();
  const r = await netAct({ t: 'm', n, u: p.u, ms }); if (O !== o || o.pend !== p) return; if (r) p.seq = r.seq; else o.pend = null; netSync(o); if (mode === 'online') { if (!r) netErr = 'Dein Zug kam nicht an. Versuch es noch einmal.'; netSay(); refresh(); netErr = ''; }
}
async function netLeave() { const o = O; if (!o) return; if (o.s && !o.L.over) await netAct({ t: 's' }); O = null; netHello = ''; if (!o.dead) NET.leave(); netOpen(); }
const netAn = () => { D.A = { ...O.L, moves: O.L.moves.slice(), rev: {}, ev: {}, acc: null, clk: null }; swap('analysis'); analyse(L); };
function netSay() {
  if (mode !== 'online') return; const o = O;
  if (!o || !o.s) return say(o && o.room ? { title: 'Warte auf deinen Gegner', text: [o.room.visibility === 'public' ? 'Sobald jemand mit derselben Bedenkzeit sucht, geht es los.' : 'Schick den Link oder den Code weiter. Die Partie startet von selbst, sobald jemand beitritt.'] } : { title: netBusy || o ? 'Verbinde …' : 'Mit Freunden spielen', text: [netErr || 'Erstell einen Raum und schick den Link weiter. Ein Konto braucht niemand.'] });
  const g = o.s.g, f = netFoe(), nm = l => l ? l.name : 'Dein Gegner', foe = nm(f), t = [], btn = []; if (netErr) t.push(netErr); if (netHello) t.push(`${foe}: „${netHello}“`); let title;
  if (o.L.over) {
    const { kind, res } = o.L.over; title = res > 0 ? 'Du hast gewonnen!' : res < 0 ? foe + ' hat gewonnen' : 'Unentschieden'; t.push(res ? `Entschieden ${kind === 'gone' && res < 0 ? 'weil deine Verbindung weg war' : END[kind]}.` : `Remis ${END[kind]}.`);
    if (f && f.left || o.dead) t.push('Dein Gegner ist nicht mehr da.'); else if (g.again.includes(o.seat)) t.push(`Warte, ob ${foe} auch noch einmal will.`); else { if (g.again.length) t.push(`${foe} möchte eine Revanche.`); btn.push({ t: g.again.length ? 'Revanche annehmen' : 'Revanche', main: true, f: () => netAct({ t: 'r' }) }); }
  } else {
    title = pos.side === L.me && live() && !o.pend ? 'Du bist am Zug' : view === ply() ? foe + ' ist am Zug' : 'Frühere Stellung'; if (view < ply()) btn.push({ t: 'Zur aktuellen Stellung', f: () => go(ply()) }); else if (pos.inCheck() && pos.side === L.me) t.push('Achtung, du stehst im Schach.');
    if (!ply()) t.push(`Du spielst mit ${L.me ? 'Schwarz' : 'Weiß'} gegen ${foe}.`); if (g.offer === o.seat) t.push('Dein Remisangebot liegt auf dem Tisch.');
    if (g.offer !== null && g.offer !== o.seat) { t.push(`${foe} bietet Remis an.`); btn.push({ t: 'Annehmen', main: true, f: () => netAct({ t: 'd' }) }, { t: 'Ablehnen', f: () => netAct({ t: 'x' }) }); }
    if (o.bad > 2) t.push('Deine Verbindung ist gerade weg. Ich versuche es weiter.');
    else if (o.off) { t.push(`${foe} ist gerade nicht verbunden.`); if (pos.side !== L.me) { if (Date.now() - o.off > Net.GONE && Date.now() + o.skew - g.last > Net.GONE + 2000) btn.push({ t: 'Sieg beanspruchen', f: () => netAct({ t: 'g' }) }); else setTimeout(() => { if (O === o && o.off && mode === 'online') netSay(); }, 10000); } }
  }
  say({ title, text: t, btn });
}
function netHtml() {
  if (O && O.s) return movesHtml() + `<div class="seg says" aria-label="Kurze Nachricht">${Net.SAY.map((x, i) => `<button type="button" data-net="e${i}">${x}</button>`).join('')}</div>`;
  if (O && O.room) return O.room.visibility === 'public' ? `<p class="mut">Bedenkzeit: ${TCS[+O.room.mode.slice(-1)][2]}</p>` : `<h2>Dein Raum</h2><div class="code" aria-label="Raum-Code">${esc(O.room.code)}</div><div class="row"><button type="button" class="b main" data-net="share">Link teilen</button><button type="button" class="b" data-net="copy">Link kopieren</button></div><p class="mut" id="copied" role="status"></p><p class="mut">Bedenkzeit: ${TCS[+O.room.mode.slice(-1)][2]}. Lass diese Seite offen, bis die Partie beginnt.</p>`;
  if (O || netBusy) return '';
  const off = hosted ? '' : ' disabled';
  return `${hosted ? '' : '<p>Online spielen geht nur auf bens-games.de.</p>'}<h3>Bedenkzeit</h3><div class="seg">${TCS.map((t, i) => `<button type="button" data-net="t${i}"${i === NETSET.tc ? ' class="on"' : ''}>${t[2]}</button>`).join('')}</div><h3>Mit einem Freund</h3><div class="seg" style="margin-bottom:10px">${['Weiß', 'Schwarz', 'Zufall'].map((t, i) => `<button type="button" data-net="c${i}"${i === NETSET.color ? ' class="on"' : ''}>${t}</button>`).join('')}</div><button type="button" class="b main big" data-net="create"${off}>Raum erstellen</button><h3>Code bekommen?</h3><div class="join"><input id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" aria-label="Raum-Code"><button type="button" class="b" data-net="join"${off}>Beitreten</button></div><h3>Gegen irgendwen</h3><button type="button" class="b" style="width:100%" data-net="quick"${off}>Schnelles Spiel suchen</button>`;
}
function netDo(k) {
  if (/^t\d$/.test(k)) { NETSET.tc = +k[1]; return body(); } if (/^c\d$/.test(k)) { NETSET.color = +k[1]; return body(); }
  if (/^e\d$/.test(k)) { if (Date.now() - (O.said || 0) < 2500) return; O.said = Date.now(); const b = document.querySelector(`[data-net=${k}]`); if (b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 1200); } return netAct({ t: 'e', i: +k[1] }); }
  if (k === 'create') return netGo(() => NET.create(NETSET.tc, NETSET.color)); if (k === 'quick') return netGo(() => NET.quick(NETSET.tc)); if (k === 'join') { const c = $('code').value.trim().toUpperCase(); return netGo(() => NET.join(c)); }
  const done = t => { const e = $('copied'); if (e) e.textContent = t; }, cp = () => navigator.clipboard.writeText(link()).then(() => done('Link kopiert. Schick ihn deinem Freund.')).catch(() => done(link()));
  if (k === 'copy') return cp(); if (k === 'share') { if (navigator.share) navigator.share({ title: 'Schach auf Bens Games', text: 'Spiel eine Partie Schach gegen mich!', url: link() }).catch(e => { if (e.name !== 'AbortError') cp(); }); else cp(); }
}
$('body').addEventListener('keydown', e => { if (e.target.id === 'code' && e.key === 'Enter') netDo('join'); });
function netFeet() {
  if (!O) return []; if (!O.s) return [['Abbrechen', netLeave]];
  if (!O.L.over) return [['Remis?', () => netAct({ t: 'd' }), 0, ply() < 2 || O.s.g.offer !== null], ['Aufgeben', () => { if ($('quit').open) return; $('quit').showModal(); }], ['Drehen', turn]];
  return [['Partie analysieren', netAn, 1, ply() < 2], ['Raum verlassen', netLeave], ['PGN kopieren', copy], ['Drehen', turn]];
}
$('quitok').onclick = () => { $('quit').close(); netAct({ t: 's' }); };

// ---------- Bereiche ----------
const tabs = () => document.querySelectorAll('nav [data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === mode); b.setAttribute('aria-current', b.dataset.m === mode ? 'page' : 'false'); });
function swap(m) {
  clear(); stop(); engT++; eng = null; rush = null; if (mode === 'puzzle') gen++; mode = m; flip = false; tabs(); footKey = '';
  if (m === 'play') { if (D.G && !setup) { L = D.G; view = ply(); comment(); refresh(); if (!L.over && !held && !busy) resume(); } else newGame(); }
  else { if (busy && !held) { gen++; busy = false; } if (m === 'analysis') { L = D.A; view = L.acc || L.over ? ply() : ply(); comment(); refresh(); engine(); } if (m === 'puzzle') nextPz(); if (m === 'online') netOpen(); if (m === 'history') { L = rec(); view = 0; say(null); refresh(); } }
}
// nach Neuladen oder Rückkehr weiterspielen
function resume() { if (pos.side !== L.me) { const i = ply() - 1; if (cfg().pause && L.rev[i] && L.rev[i].hold) { held = true; showReview(i, HOLD()); return draw(); } botMove(L.rev[i] ? i : undefined); } else think(); }
document.querySelector('nav').onclick = e => { const b = e.target.closest('[data-m]'); if (b && b.dataset.m !== mode) swap(b.dataset.m); };

// ---------- Eingabe ----------
const commit = (m, q) => mode === 'analysis' ? freeMove(m, q) : mode === 'puzzle' ? pzMove(m, q) : mode === 'online' ? netMove(m, q) : play(m, q);
function tryMove(a, b, quiet) {
  const ms = pos.legal().filter(m => mFrom(m) === a && mTo(m) === b); if (!ms.length) return false; if (ms.length === 1) { commit(ms[0], quiet); return true; }
  const box = $('promo'); box.lastElementChild.innerHTML = [5, 2, 4, 3].map(t => `<button type="button" class="b" data-t="${t}" aria-label="${WORD[t]}">${pic(t | pos.side << 3)}</button>`).join('');
  box.lastElementChild.onclick = e => { const x = e.target.closest('button'); if (x) { box.close(); commit(ms.find(m => mPromo(m) === +x.dataset.t), quiet); } }; sel = -1; draw(); box.showModal(); return true;
}
const own = s => pos.b[s] && pos.b[s] >> 3 === (canPre() ? L.me : pos.side) && (canMove() || canPre());
function target(a, b, q) { if (canPre()) { if (a === b) return false; pre = [a, b]; sel = -1; draw(); return true; } return canMove() && tryMove(a, b, q); }
function tap(s) { if (!canMove() && !canPre()) return; if (sel >= 0 && sel !== s && !(canPre() && own(s)) && target(sel, s)) return; if (pre) { pre = null; sel = -1; return draw(); } sel = own(s) && sel !== s ? s : -1; draw(); }
let drag = null, rc = null;
const cellFrom = e => { const r = board.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); return x < 0 || y < 0 || x > 7 || y > 7 ? -1 : sqAt(y * 8 + x); };
board.addEventListener('contextmenu', e => e.preventDefault());
board.addEventListener('pointerdown', e => {
  const s = cellFrom(e); if (s < 0) return; if (e.button === 2) { rc = s; if (pre) { pre = null; draw(); } return; } if (e.button) return; focus = idx(s); if (prev) return endPrev(); if ((mode === 'play' && !setup || mode === 'online' && O && O.s) && !live()) return go(ply());
  if (mine.length || reds.length) { mine = []; reds = []; draw(); }
  const o = own(s) && !(sel >= 0 && sel !== s && canMove() && pos.legal().some(m => mFrom(m) === sel && mTo(m) === s)); drag = { s, x: e.clientX, y: e.clientY, o, was: sel === s, el: null }; try { board.setPointerCapture(e.pointerId); } catch (x) {} if (o && sel !== s) { sel = s; pre = null; draw(); }
});
board.addEventListener('pointermove', e => {
  if (!drag || !drag.o) return; if (!drag.el) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; const g = document.createElement('div'), w = board.clientWidth / 8 * 1.080; g.id = 'ghost'; g.innerHTML = pic(pos.b[drag.s]); g.firstChild.style.cssText = `width:${w}px;height:${w}px`; document.body.append(g); drag.el = g; cells[idx(drag.s)].classList.add('drag'); }
  drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
});
const drop = e => {
  if (e.button === 2 && rc !== null) { const s = cellFrom(e), a = sqName(rc); if (s >= 0) { if (s === rc) reds = reds.includes(a) ? reds.filter(x => x !== a) : [...reds, a]; else { const b = sqName(s), n = mine.filter(x => x[0] !== a || x[1] !== b); mine = n.length < mine.length ? n : [...mine, [a, b, '#e8930c']]; } draw(); } rc = null; return; }
  if (!drag) return; const d = drag; drag = null; if (d.el) d.el.remove(); if (e.type === 'pointercancel') { sel = -1; return draw(); } const s = cellFrom(e);
  if (d.el) { if (s < 0 || s === d.s || !target(d.s, s, true)) draw(); return; } if (d.o) { if (d.was) { sel = -1; draw(); } } else tap(d.s);
};
board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
board.addEventListener('keydown', e => {
  const d = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const n = focus + d; if (n >= 0 && n < 64 && !(Math.abs(d) === 1 && n >> 3 !== focus >> 3)) { focus = n; draw(); cells[n].focus(); } }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(sqAt(focus)); cells[focus].focus(); } if (e.key === 'Escape') { sel = -1; pre = null; draw(); }
});
addEventListener('keydown', e => { if (e.target.closest && e.target.closest('dialog,input,textarea,select')) return; if (e.key === 'ArrowLeft') go(view - 1); if (e.key === 'ArrowRight') go(view + 1); if (e.key === 'f' && !e.ctrlKey && !e.metaKey) turn(); });

// ---------- Optionen ----------
const TH = { gruen: 'Grün', petrol: 'Petrol', holz: 'Holz', blau: 'Blau' };
const opt = () => { $('themes').innerHTML = Object.entries(TH).map(([k, t]) => `<button type="button" data-t="${k}"${k === cfg().board ? ' class="on"' : ''}>${t}</button>`).join(''); for (const k of ['pause', 'bar', 'sound', 'anim']) $('o-' + k).checked = cfg()[k]; };
$('set').onclick = () => { opt(); $('opts').showModal(); };
$('themes').onclick = e => { const b = e.target.closest('button'); if (b) { cfg().board = b.dataset.t; opt(); draw(); save(); } };
for (const k of ['pause', 'bar', 'sound', 'anim']) $('o-' + k).onchange = e => { cfg()[k] = e.target.checked; draw(); save(); };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

// ---------- Plattform ----------
if (hosted) { $('home').hidden = false; if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); }

// ---------- Start ----------
function boot(d) {
  let s = d && d.D; try { if (!s) s = JSON.parse(localStorage.getItem(KEY)); if (!s) { const o = JSON.parse(localStorage.getItem(OLD)); if (o && o.moves) s = { cfg: { pause: o.pause, bar: o.bar }, G: rec({ fen: o.fen, moves: o.moves, rev: o.rev, ev: o.ev, me: o.me, bot: [0, 2, 4, 7, 8][o.lv] ?? 1, over: o.over ? { kind: o.over.kind, res: ['mate', 'resign'].includes(o.over.kind) ? (o.over.won ? 1 : -1) : 0 } : null }) }; } } catch (e) {}
  if (s && s.v !== 2) { const M = [0, 1, 2, 4, 6, 8, 9, 10, 11], fix = o => { if (o) o.bot = M[o.bot] ?? 1; }; fix(s.G); fix(s.A); fix(s.set); (s.hist || []).forEach(fix); s.v = 2; }
  if (s) { try { if (s.G) replay(s.G.fen, s.G.moves); if (s.A) replay(s.A.fen, s.A.moves); D = { ...D, ...s, cfg: { ...D.cfg, ...s.cfg }, pz: { ...D.pz, ...s.pz }, set: { ...D.set, ...s.set } }; } catch (e) { console.error(e); } }
  opt(); setup = !(D.G && (D.G.moves.length || D.G.fen !== START)); mode = ''; const m = (d && d.mode) || 'play'; swap(netBoot() ? 'online' : m);
}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ D, mode }));
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
}
