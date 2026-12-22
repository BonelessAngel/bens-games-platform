/* Eröffnungsbuch, Gegner und Trainer. Baut auf root.Chess auf.
   Der Trainer spricht als Gegner: "ich" = KI, "du" = Mensch. Jede Aussage wird aus der Stellung
   und der berechneten Variante abgeleitet, nicht geraten. */
function ChessCoach(root) {
  'use strict';
  const C = root.Chess, { Pos, VAL, MATE, MATE_T, mFrom, mTo, mPromo, mFlags, uci, sqName, F_CAP, F_EP, F_CASTLE, DIRS } = C;

  // ---------- Eröffnungsbuch ----------
  const BOOK = `Italienische Partie|e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1
Zweispringerspiel im Nachzuge|e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8e7 e1g1 e8g8
Spanische Partie|e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8
Spanisch, Berliner Verteidigung|e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4
Spanisch, Abtauschvariante|e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6 e1g1
Schottische Partie|e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 b1c3 f8b4
Vierspringerspiel|e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 f8b4
Russische Verteidigung|e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d2d4 d6d5
Philidor-Verteidigung|e2e4 e7e5 g1f3 d7d6 d2d4 g8f6 b1c3 b8d7
Wiener Partie|e2e4 e7e5 b1c3 g8f6 f1c4 b8c6 d2d3
Läuferspiel|e2e4 e7e5 f1c4 g8f6 d2d3 c7c6
Königsgambit|e2e4 e7e5 f2f4 e5f4 g1f3 g7g5
Sizilianisch, Najdorf|e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3 e7e5
Sizilianisch, Drachenvariante|e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6 c1e3 f8g7
Sizilianisch, offene Variante|e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 d7d6
Sizilianisch mit e6|e2e4 c7c5 g1f3 e7e6 d2d4 c5d4 f3d4 a7a6
Sizilianisch, Alapin|e2e4 c7c5 c2c3 d7d5 e4d5 d8d5 d2d4 g8f6 g1f3
Sizilianisch, Morra-Gambit|e2e4 c7c5 d2d4 c5d4 c2c3 d4c3 b1c3 b8c6 g1f3
Schottisches Gambit|e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f1c4 g8f6
Evans-Gambit|e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4 c5b4 c2c3 b4a5
Budapester Gambit|d2d4 g8f6 c2c4 e7e5 d4e5 f6g4
Benoni|d2d4 g8f6 c2c4 c7c5 d4d5 e7e6 b1c3 e6d5 c4d5 d7d6
Sizilianisch, geschlossen|e2e4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7
Französisch, Vorstoßvariante|e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6
Französische Verteidigung|e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7
Französisch, Tarrasch|e2e4 e7e6 d2d4 d7d5 b1d2 c7c5 g1f3
Französisch, Abtauschvariante|e2e4 e7e6 d2d4 d7d5 e4d5 e6d5 g1f3 g8f6
Caro-Kann, klassisch|e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6
Caro-Kann, Vorstoßvariante|e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6
Skandinavische Verteidigung|e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3
Pirc-Verteidigung|e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 g1f3 f8g7
Aljechin-Verteidigung|e2e4 g8f6 e4e5 f6d5 d2d4 d7d6 g1f3
Damengambit, abgelehnt|d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3
Damengambit, angenommen|d2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4 c7c5
Slawische Verteidigung|d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5
Halbslawisch|d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 e7e6 e2e3 b8d7
Londoner System|d2d4 d7d5 g1f3 g8f6 c1f4 e7e6 e2e3 f8d6 f4g3 e8g8
Londoner System|d2d4 g8f6 c1f4 e7e6 e2e3 d7d5 g1f3 c7c5 c2c3 b8c6
Nimzo-Indisch|d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8 f1d3 d7d5
Damenindisch|d2d4 g8f6 c2c4 e7e6 g1f3 b7b6 g2g3 c8b7 f1g2 f8e7
Königsindisch|d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5
Grünfeld-Indisch|d2d4 g8f6 c2c4 g7g6 b1c3 d7d5 c4d5 f6d5 e2e4 d5c3 b2c3 f8g7
Katalanische Eröffnung|d2d4 g8f6 c2c4 e7e6 g2g3 d7d5 f1g2 f8e7 g1f3 e8g8
Holländische Verteidigung|d2d4 f7f5 g2g3 g8f6 f1g2 e7e6
Englische Eröffnung|c2c4 e7e5 b1c3 g8f6 g1f3 b8c6 g2g3
Englisch, symmetrisch|c2c4 c7c5 g1f3 g8f6 b1c3 b8c6
Réti-Eröffnung|g1f3 d7d5 c2c4 e7e6 g2g3 g8f6 f1g2
Réti-Eröffnung|g1f3 g8f6 g2g3 d7d5 f1g2 e7e6 e1g1 f8e7`.split('\n').map(l => { const [n, m] = l.split('|'); return { n, m: m.split(' ') }; });
  const book = new Map();
  const bookErr = [];
  for (const { n, m } of BOOK) {
    const p = new Pos();
    for (let i = 0; i < m.length; i++) {
      const k = p.key(); if (!book.has(k)) book.set(k, { moves: new Map(), names: new Set() });
      const e = book.get(k); e.moves.set(m[i], (e.moves.get(m[i]) || 0) + 1);
      const x = p.find(m[i]); if (!x) { bookErr.push(n + ' ' + m[i]); break; }
      p.make(x);
      const k2 = p.key(); if (!book.has(k2)) book.set(k2, { moves: new Map(), names: new Set() });
      book.get(k2).names.add(n);
    }
  }
  const GENERIC = { 'e2e4 e7e5': 'Offene Partie', 'e2e4 e7e5 g1f3 b8c6': 'Königsspringerspiel', 'e2e4 e7e5 g1f3 b8c6 f1b5': 'Spanische Partie', 'e2e4 c7c5': 'Sizilianische Verteidigung', 'e2e4 e7e6': 'Französische Verteidigung', 'e2e4 c7c6': 'Caro-Kann-Verteidigung', 'd2d4 d7d5 c2c4': 'Damengambit' };
  // Name der Eröffnung, sobald er eindeutig ist
  function opening(moves) {
    const p = new Pos(); let name = '', h = '';
    for (const u of moves.slice(0, 20)) {
      const m = p.find(u); if (!m) break; p.make(m); h += (h ? ' ' : '') + u;
      const e = book.get(p.key()); if (!e) break;
      if (GENERIC[h]) name = GENERIC[h];
      if (e.names.size === 1) name = [...e.names][0];
    }
    return name;
  }
  const bookMoves = p => { const e = book.get(p.key()); return e ? e.moves : new Map(); };

  // ---------- Sprache ----------
  const NAME = ['', 'Bauer', 'Springer', 'Läufer', 'Turm', 'Dame', 'König'];
  // np('dein', DAME, 'a') → "deine Dame"; Fälle n, a, d
  function np(det, t, k) {
    const fem = t === 5, w = NAME[t] + (t === 1 && k !== 'n' ? 'n' : '');
    if (det === 'der') return (fem ? { n: 'die', a: 'die', d: 'der' } : { n: 'der', a: 'den', d: 'dem' })[k] + ' ' + w;
    return det + (fem ? { n: 'e', a: 'e', d: 'er' } : { n: '', a: 'en', d: 'em' })[k] + ' ' + w;
  }
  const up = s => s[0].toUpperCase() + s.slice(1);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
  const ZAHL = ['', 'einen', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];
  const PL = ['', 'Bauern', 'Springer', 'Läufer', 'Türme', 'Damen'];

  // Material als Text, gleiche Werte heben sich auf
  function net(lost, won) {
    lost = lost.slice(); won = won.slice();
    const cancel = f => { for (let i = lost.length - 1; i >= 0; i--) { const j = won.findIndex(w => f(lost[i], w)); if (j >= 0) { lost.splice(i, 1); won.splice(j, 1); } } };
    cancel((a, b) => a === b); cancel((a, b) => (a === 2 || a === 3) && (b === 2 || b === 3));
    const say = a => { const o = []; for (let t = 5; t; t--) { const n = a.filter(x => x === t).length; if (n === 1) o.push(np('ein', t, 'a')); else if (n) o.push(ZAHL[n] + ' ' + PL[t]); } return list(o); };
    const v = a => a.reduce((s, t) => s + VAL[t], 0);
    if (lost.length === 1 && lost[0] === 4 && won.length === 1 && (won[0] === 2 || won[0] === 3)) return { text: 'die Qualität (Turm gegen ' + NAME[won[0]] + ')', v: v(lost) - v(won) };
    if (!lost.length) return { text: '', v: -v(won) };
    return { text: say(lost) + (won.length ? ' für ' + say(won) : ''), v: v(lost) - v(won) };
  }

  // spielt eine Variante durch: Materialbilanz nach jedem Halbzug, Verluste beider Seiten
  function track(p, seq, u) {
    const base = p.balance(u), bal = [], caps = []; let n = 0;
    for (const m of seq) {
      const s = p.side, cap = mFlags(m) & F_EP ? 1 : p.b[mTo(m)] & 7;
      if (!p.make(m)) break; n++;
      caps.push([s, cap, mPromo(m)]);
      bal.push(p.balance(u) - base);
    }
    while (n--) p.unmake();
    // nur bis zu dem Punkt zählen, ab dem die Bilanz stabil ist; spätere gleichwertige Tausche lenken ab
    const end = bal.length ? bal[bal.length - 1] : 0; let cut = bal.length;
    while (cut && Math.abs((cut > 1 ? bal[cut - 2] : 0) - end) < 50) cut--;
    const won = [], lost = []; let promo = 0;
    for (const [s, c, pr] of caps.slice(0, cut)) { if (c) (s === u ? won : lost).push(c); if (pr) promo = s === u ? 1 : -1; }
    return { bal, end, won, lost, promo };
  }

  // Gibt es keine Antwort, nach der die Figur auf s sicher ist? (p: Verteidiger am Zug, c greift an)
  function trapped(p, s, c) {
    for (const x of p.legal()) {
      const cap = mFlags(x) & F_CAP, to = mFrom(x) === s ? mTo(x) : s;
      p.make(x); const lost = p.see(to, c) >= 80; p.unmake();
      if (!lost || cap) return false;
    }
    return true;
  }
  // Gewinnt die Variante wirklich etwas, oder steht dem Material Gegenspiel gegenüber?
  const gains = (p, L, end) => end >= 80 && (L.score > MATE_T || L.score - p.evaluate() >= 60);

  const isSlider = t => t > 2 && t < 6;
  // Strahl von a: erste und zweite Figur in Richtung d
  function ray(p, a, d) { const o = []; for (let q = a + d; !(q & 0x88); q += d) if (p.b[q]) { o.push(q); if (o.length === 2) break; } return o; }

  /* Taktisches Motiv hinter Zug m (Seite c am Zug). `pv` ist die Variante ab m.
     det(farbe) liefert "mein"/"dein". */
  function motif(p, m, pv, det) {
    const c = p.side, o = c ^ 1, A = det(c), V = det(o), f = mFrom(m), t = mTo(m), cap = mFlags(m) & F_EP ? 1 : p.b[t] & 7;
    const cont = pv.slice(1), at = (s, k) => np(V, p.b[s] & 7, k) + ' auf ' + sqName(s);
    const before = new Set(); for (let s = 0; s < 120; s++) { if (s & 0x88) continue; if (p.b[s] && p.b[s] >> 3 === o && p.attackers(s, c).length) before.add(s); }
    if (!p.make(m)) return null;
    let res = null;
    try {
      const t2 = p.b[t] & 7, chk = p.inCheck();
      if (chk && !p.legal().length) {
        const k = p.kings[o], hr = o ? 7 - (k >> 4) : k >> 4, fw = o ? -16 : 16;
        const own = [fw - 1, fw, fw + 1].map(d => k + d).filter(s => !(s & 0x88));
        const back = hr === 0 && (t2 === 4 || t2 === 5) && t >> 4 === k >> 4 && own.every(s => p.b[s] && p.b[s] >> 3 === o);
        return { kind: back ? 'grundreihe' : 'matt', text: back ? `Das ist ein Grundreihenmatt: ${up(np(V, 6, 'n'))} steht auf der letzten Reihe, und die eigenen Figuren versperren jeden Fluchtweg.` : `${up(np(V, 6, 'n'))} steht im Schach und hat kein Feld mehr.`, sq: [k] };
      }
      // welche der gegnerischen Figuren schlägt die Variante danach?
      const later = new Set(); { let n = 0; const orig = new Map(); for (let s = 0; s < 120; s++) if (!(s & 0x88) && p.b[s] && p.b[s] >> 3 === o) orig.set(s, s);
        for (const x of cont.slice(0, 5)) { const mv = p.side; const a = mFrom(x), b = mTo(x); if (!p.make(x)) break; n++; if (mv === o) { const q = orig.get(a); orig.delete(a); if (q !== undefined) orig.set(b, q); } else if (orig.has(b)) { later.add(orig.get(b)); orig.delete(b); } }
        while (n--) p.unmake(); }
      const worth = s => (p.b[s] & 7) === 6 || VAL[p.b[s] & 7] > VAL[t2] + 50 || ((p.b[s] & 7) > 1 && p.see(s, c) > 0);
      const canTake = p.see(t, o) > 0; // die angreifende Figur wird einfach geschlagen
      const targets = []; for (let s = 0; s < 120; s++) { if (s & 0x88) continue; if (p.b[s] && p.b[s] >> 3 === o && p.hits(t, s) && worth(s)) targets.push(s); }
      targets.sort((x, y) => (VAL[p.b[y] & 7] || 2000) - (VAL[p.b[x] & 7] || 2000));
      const who = np(A, t2, 'n') + ' auf ' + sqName(t);
      if (targets.length > 1 && !canTake && targets.some(s => later.has(s)))
        res = { kind: 'gabel', text: `Das ist eine Gabel: ${up(who)} greift gleichzeitig ${list(targets.slice(0, 3).map(s => (p.b[s] & 7) === 6 ? np(V, 6, 'a') : at(s, 'a')))} an, und nicht alles lässt sich auf einmal retten.`, sq: targets };
      // Spieß und Fesselung
      if (!res && isSlider(t2) && !canTake) for (const d of DIRS[t2]) {
        const [x, y] = ray(p, t, d); if (y === undefined || p.b[x] >> 3 !== o || p.b[y] >> 3 !== o) continue;
        const X = p.b[x] & 7, Y = p.b[y] & 7, vx = X === 6 ? 2000 : VAL[X], vy = Y === 6 ? 2000 : VAL[Y];
        if (Y === 1 && X !== 6) continue;
        if (vx > vy && worth(x) && later.has(y)) { res = { kind: 'spiess', text: `Das ist ein Spieß: ${up(who)} greift ${X === 6 ? np(V, 6, 'a') : at(x, 'a')} an. Weicht ${X === 5 ? 'sie' : 'er'} aus, fällt ${at(y, 'n')} dahinter.`, sq: [x, y] }; break; }
        if (vy > vx && X > 1 && later.has(x) && (Y === 6 || VAL[Y] > VAL[t2])) { res = { kind: 'fesselung', text: `${up(at(x, 'n'))} ist dann gefesselt: Dahinter steht ${np(V, Y, 'n')}, ${X === 5 ? 'sie' : 'er'} kann also nicht ${Y === 6 ? '' : 'gefahrlos '}wegziehen.`, sq: [x, y] }; break; }
      }
      // Abzug: eine andere Figur greift plötzlich an
      if (!res) for (let s = 0; s < 120; s++) {
        if (s & 0x88 || !p.b[s] || p.b[s] >> 3 !== o || before.has(s) || !((p.b[s] & 7) === 6 || later.has(s))) continue;
        const a = p.attackers(s, c).filter(x => x !== t && isSlider(p.b[x] & 7)); if (!a.length || !later.size) continue;
        res = { kind: 'abzug', text: `Das ist ein Abzugsangriff: Mit dem Wegziehen öffnet sich die Linie für ${np(A, p.b[a[0]] & 7, 'a')} auf ${sqName(a[0])}, und ${(p.b[s] & 7) === 6 ? np(V, 6, 'n') : at(s, 'n')} wird angegriffen.`, sq: [s, a[0]] }; break;
      }
      if (!res && !cap && targets.length && (p.b[targets[0]] & 7) !== 6 && later.has(targets[0]))
        res = { kind: 'angriff', text: `${up(who)} greift ${at(targets[0], 'a')} an${trapped(p, targets[0], c) ? `, und ${(p.b[targets[0]] & 7) === 5 ? 'die' : 'der'} lässt sich nicht mehr ohne Verlust retten` : ''}.`, sq: [targets[0]] };
      if (!res && mPromo(m)) res = { kind: 'umwandlung', text: 'Der Bauer erreicht die letzte Reihe und wird umgewandelt.', sq: [t] };
    } finally { p.unmake(); }
    return res;
  }

  // Varianten lesbar machen: "Sxe5 Dg5 Sxf7"
  function line(p, seq, max) {
    const o = []; let n = 0;
    for (const m of seq.slice(0, max || 6)) {
      const no = p.side ? (n ? '' : p.full + '… ') : p.full + '. ', s = p.san(m, true);
      if (!p.make(m)) break; n++;
      o.push({ s: no + s, u: uci(m) });
    }
    while (n--) p.unmake();
    return o;
  }

  // Wozu ist der Zug gut? Nur überprüfbare Aussagen, die wichtigste zuerst. Subjekt fällt weg: "schlägt ..."
  function purpose(p, m, pv, det) {
    const c = p.side, o = c ^ 1, A = det(c), V = det(o), f = mFrom(m), t = mTo(m), T = p.b[f] & 7, fl = mFlags(m), out = [];
    const cap = fl & F_EP ? 1 : p.b[t] & 7, wasChk = p.inCheck(), seeB = cap ? p.see(t, c) : 0;
    const hung = T !== 6 && p.see(f, o) > 0 ? f : -1;
    const loose = []; for (let s = 0; s < 120; s++) if (!(s & 0x88) && s !== f && p.b[s] && p.b[s] >> 3 === c && (p.b[s] & 7) !== 6 && p.see(s, o) > 0) loose.push(s);
    const home = c ? 7 : 0;
    const kg = p.kings[c], fw = c ? -16 : 16, boxed = kg >> 4 === home && T === 1 && [fw - 1, fw, fw + 1].every(d => (kg + d) & 0x88 || (p.b[kg + d] && p.b[kg + d] >> 3 === c)) && [fw - 1, fw, fw + 1].some(d => kg + d === f);
    if (!p.make(m)) return [];
    const chk = p.inCheck(), mate = chk && !p.legal().length, safe = p.see(t, o) === 0;
    if (mate) out.push('setzt matt');
    else {
      if (fl & F_CASTLE) out.push('bringt den König in Sicherheit');
      if (cap) out.push((seeB >= 80 ? 'gewinnt ' : 'schlägt ') + np(V, cap, 'a') + ' auf ' + sqName(t));
      if (mPromo(m)) out.push('verwandelt den Bauern in ' + np('ein', mPromo(m), 'a'));
      if (wasChk && T !== 6 && !cap) out.push('wehrt das Schach ab');
      if (chk) out.push('gibt Schach');
      if (hung >= 0 && safe && !cap) out.push('bringt ' + np('der', T, 'a') + ' in Sicherheit');
      const saved = loose.filter(s => p.b[s] && p.see(s, o) === 0); if (saved.length && !chk) out.push('schützt ' + np(A, p.b[saved[0]] & 7, 'a') + ' auf ' + sqName(saved[0]));
      if (safe) {
        const thr = []; for (let s = 0; s < 120; s++) if (!(s & 0x88) && p.b[s] && p.b[s] >> 3 === o && (p.b[s] & 7) !== 6 && p.hits(t, s) && p.see(s, c) >= 80) thr.push(s);
        thr.sort((a, b) => VAL[p.b[b] & 7] - VAL[p.b[a] & 7]);
        if (thr.length) out.push('greift ' + np(V, p.b[thr[0]] & 7, 'a') + ' auf ' + sqName(thr[0]) + ' an');
      }
      if (!out.length && boxed && !(p.cr & (c ? 12 : 3))) out.push('gibt deinem König ein Fluchtfeld gegen Grundreihenmatts'.replace('deinem', A + 'em'));
      if (!out.length) {
        const r = c ? 7 - (t >> 4) : t >> 4, file = t & 7, early = p.full <= 14;
        if ((T === 2 || T === 3) && f >> 4 === home * 1 && early) out.push('entwickelt ' + np('der', T, 'a') + (file > 1 && file < 6 && r > 1 ? ' Richtung Zentrum' : ''));
        else if (T === 1 && (file === 3 || file === 4) && r >= 3 && early) out.push('besetzt das Zentrum');
        else if (T === 4 && ![...Array(8).keys()].some(i => p.b[i * 16 + file] === (1 | c << 3))) out.push('stellt den Turm auf eine offene Linie');
        else if (T === 1) { let pass = true; for (let q = t + (c ? -16 : 16); !(q & 0x88); q += c ? -16 : 16) for (const d of [-1, 0, 1]) if (!((q + d) & 0x88) && p.b[q + d] === (1 | o << 3)) pass = false; if (pass && r > 3) out.push('treibt den Freibauern voran'); }
      }
      if (!out.length && T === 6 && p.phase < 8) out.push('aktiviert den König');
    }
    p.unmake();
    return out;
  }

  const win = s => Math.abs(s) > MATE_T ? (s > 0 ? 1 : 0) : 1 / (1 + Math.exp(-s / 230));
  const mateIn = s => Math.ceil((MATE - Math.abs(s)) / 2);

  /* Beurteilt Zug `mv` in Stellung p. `best` = Analyse der Stellung (vor dem Zug), `played` = {score,pv} für mv.
     Rückgabe: cls, title, text[], best, line, marks */
  function judge(p, mv, best, played, inBook) {
    const u = p.side, det = c => c === u ? 'dein' : 'mein', B = best.lines[0];
    let sB = Math.max(B.score, played.score), sP = played.score;
    const same = B.move === mv; if (same) sB = sP = B.score;
    const loss = win(sB) - win(sP), cp = sB - sP;
    const legalN = p.legal().length;
    const mateLost = sB > MATE_T && sP <= MATE_T, mateAllowed = sP < -MATE_T && sB >= -MATE_T;
    let cls = same || cp <= 12 ? 'best' : loss < .06 ? 'gut' : loss < .1 ? 'ungenau' : loss < .19 ? 'fehler' : 'patzer';
    if (cls === 'gut' && cp >= 150 && sB < MATE_T) cls = 'ungenau'; // auch in entschiedener Stellung nichts schönreden
    if (mateLost) cls = 'fehler';
    if (mateAllowed) cls = win(sB) < .06 ? 'ungenau' : 'patzer';
    if (inBook && loss < .12) cls = 'buch';
    // Besondere Züge: "stark" = einziger guter Zug, "brillant" = dazu ein echtes Figurenopfer
    let sac = 0;
    if (cls === 'best' && legalN > 1 && best.lines[1]) {
      const to = mTo(mv), gap = win(sB) - win(best.lines[1].score), got = mFlags(mv) & F_CAP ? VAL[p.b[to] & 7] || 100 : 0, lm = p.st.length ? p.st[p.st.length - 1] : null;
      const easy = got && (p.see(to, u) >= 80 || (lm && lm.cap && mTo(lm.m) === to));
      p.make(mv); const v = p.see(to, u ^ 1) - got, T = p.b[to] & 7; p.unmake();
      if (v >= 200 && T > 1 && sP > -60 && win(best.lines[1].score) < .93) { cls = 'brillant'; sac = T; }
      else if (gap >= .18 && !easy) cls = 'stark';
    }
    const san = p.san(mv, true), bs = p.san(B.move, true);
    const R = { cls, san, uci: uci(mv), loss, cp, before: sB, after: sP, text: [], best: null, refute: null, motif: '', marks: [], depth: best.depth };
    const TITLE = { brillant: 'Brillant!', stark: 'Großartiger Zug', verpasst: 'Chance verpasst', best: 'Der beste Zug', gut: 'Guter Zug', ungenau: 'Etwas ungenau', fehler: 'Das war ein Fehler', patzer: 'Das war ein grober Fehler', buch: 'Bekannter Eröffnungszug' };
    R.title = mateLost ? 'Matt verpasst' : mateAllowed && cls === 'ungenau' ? 'Das beschleunigt das Ende' : cls === 'gut' && cp > 60 ? 'Brauchbarer Zug' : TITLE[cls]; if (legalN === 1) { R.title = 'Der einzige mögliche Zug'; R.cls = cls = 'gut'; }

    if (['brillant', 'stark', 'best', 'gut', 'buch'].includes(cls)) {
      if (sac) R.text.push(`Du opferst ${np('dein', sac, 'a')}, und die Rechnung geht auf.`);
      if (cls === 'stark') R.text.push('Das war der einzige Zug, der hier wirklich funktioniert.');
      const w = purpose(p, mv, played.pv, det);
      const mo = !w.includes('setzt matt') && cls !== 'buch' && track(p, played.pv, u).end >= 80 ? motif(p, mv, played.pv, det) : null;
      if (sP > MATE_T && !w.includes('setzt matt')) R.text.push(`Damit hast du ein erzwungenes Matt in ${mateIn(sP)}.`);
      if (mo && !['matt', 'grundreihe'].includes(mo.kind)) { R.text.push(mo.text); R.motif = mo.kind; }
      else if (w.length) R.text.push(`${san} ${list(w.slice(0, 2))}.`);
      else if (R.text.length === 0) R.text.push(same ? `Ich habe nichts Besseres als ${san} gefunden.` : `${san} hält die Stellung stabil.`);
      if (cls === 'gut' && !same && cp > 25 && legalN > 1) R.text.push(`${cp > 60 ? 'Genauer' : 'Minimal genauer'} war ${bs}.`);
      return R;
    }

    // --- der Zug war schlechter: warum? ---
    const seqP = [mv, ...played.pv.slice(1)], tP = track(p, seqP, u), tB = track(p, B.pv, u);
    const r = played.pv[1] || 0;
    const reply = () => { p.make(mv); const s = p.san(r, true); p.unmake(); return s; };
    let done = false;
    const grabs = () => { p.make(mv); const g = mFlags(r) & F_CAP && p.see(mTo(r), u ^ 1) >= 80; p.unmake(); return g; };

    if (sP < -MATE_T && !(sB < -MATE_T)) {
      const n = mateIn(sP); done = true; R.motif = 'matt';
      p.make(mv); const mo = motif(p, r, played.pv.slice(1), det); p.unmake();
      R.text.push(n === 1 ? `Jetzt kann ich mit ${reply()} sofort mattsetzen.` : `Das erlaubt mir ein erzwungenes Matt in ${n} Zügen, beginnend mit ${reply()}.`);
      if (n === 1 && mo) { R.text.push(mo.text); R.motif = mo.kind; }
    } else if (mateLost) {
      const n = mateIn(sB); done = true; R.motif = 'matt verpasst';
      R.text.push(n === 1 ? `Du hattest Matt in einem Zug: ${bs}.` : `Du hattest ein erzwungenes Matt in ${n} Zügen, beginnend mit ${bs}.`);
    } else if (r && tP.end <= -80 && (tB.end - tP.end >= 80 || grabs())) {
      done = true; punish(p, mv, r, played, tP, R, reply(), det);
    } else if (tB.end - tP.end >= 80 && tB.end >= 80) {
      done = true;
      const g = net(tB.won, tB.lost), mo = motif(p, B.move, B.pv, det);
      R.motif = mo ? mo.kind : 'chance';
      R.text.push(g.text && g.v > 0 ? `Du hast eine Chance ausgelassen: Mit ${bs} hättest du ${g.text} gewonnen.` : `Du hast eine Chance ausgelassen: ${bs} war deutlich stärker.`);
      if (mo && mo.kind !== 'umwandlung') R.text.push(mo.text);
      else { const w = purpose(p, B.move, B.pv, det).filter(x => !(g.text && /^(gewinnt|schlägt)/.test(x))); if (w.length) R.text.push(`Der Zug ${list(w.slice(0, 2))}.`); }
    }
    if (!done) positional(p, mv, B, played, R, det);

    R.best = { uci: uci(B.move), san: bs, why: '' };
    if (!mateLost && !/Mit |hattest/.test(R.text[0] || '')) {
      const w = purpose(p, B.move, B.pv, det); R.best.why = w.length ? `Der Zug ${list(w.slice(0, 2))}.` : '';
    }
    if (r) { R.refute = uci(r); p.make(mv); R.line = line(p, played.pv.slice(1), 6); p.unmake(); }
    R.bestLine = line(p, B.pv, 6);
    R.hold = mateLost || mateAllowed || loss >= .1;
    if ((mateLost || R.text[0].startsWith('Du hast eine Chance')) && sP > -120) { R.cls = 'verpasst'; if (!mateLost) R.title = TITLE.verpasst; }
    return R;
  }

  // Materialverlust erklären
  function punish(p, mv, r, played, tP, R, rs, det) {
    const u = p.side, o = u ^ 1, to = mTo(mv), T = p.b[mFrom(mv)] & 7, took = mFlags(mv) & F_EP ? 1 : p.b[to] & 7;
    const g = net(tP.lost, tP.won), lostTxt = g.text && g.v > 0 && !tP.promo ? g.text : '';
    const rs1 = mTo(r), hangBefore = p.b[rs1] && p.b[rs1] >> 3 === u && rs1 !== to ? (() => { p.makeNull(); const v = p.see(rs1, o); p.unmake(); return v; })() : 0;
    const guardBefore = p.b[rs1] && rs1 !== to ? p.attackers(rs1, u) : [], attBefore = rs1 !== to ? p.attackers(rs1, o) : [];
    p.make(mv);
    const V = mFlags(r) & F_CAP ? (mFlags(r) & F_EP ? 1 : p.b[rs1] & 7) : 0;
    const cost = tP.lost.length ? tP.lost.reduce((s, t) => s + VAL[t], 0) - tP.won.reduce((s, t) => s + VAL[t], 0) : 0;
    const mo = motif(p, r, played.pv.slice(1), det);
    const direct = V && p.see(rs1, o) >= 80 && cost <= VAL[V] + 60;
    if (direct || (V && !mo)) {
      const A = p.b[mFrom(r)] & 7, name = np('dein', V, 'n'), pro = V === 5 ? 'sie' : 'er', guards = p.attackers(rs1, u);
      R.motif = 'haengt'; R.marks.push(sqName(rs1));
      if (rs1 === to) {
        R.text.push(took ? `Du schlägst zwar ${np('mein', took, 'a')}, aber ich schlage mit ${rs} zurück.` : `Auf ${sqName(to)} kann ich ${np('dein', V, 'a')} mit ${rs} schlagen.`);
        R.text.push(guards.length ? `${up(name)} ist dort zwar gedeckt, aber der Tausch lohnt sich für mich: ${VAL[A] < VAL[V] - 50 ? `Ich setze nur ${np('mein', A, 'a')} dafür ein.` : `Ich greife das Feld öfter an, als du es deckst.`}` : `Dort ist ${pro} ungedeckt.`);
      } else {
        const lostGuard = guardBefore.includes(mFrom(mv)) && !p.hits(to, rs1), opened = attBefore.indexOf(mFrom(r)) < 0;
        R.text.push(`Ich kann jetzt mit ${rs} ${np('dein', V, 'a')} auf ${sqName(rs1)} schlagen.`);
        if (hangBefore >= 80) R.text.push(`${up(name)} war schon vorher angegriffen. Dein Zug hat sich um diese Drohung nicht gekümmert.`);
        else if (lostGuard) R.text.push(`${up(np('dein', T, 'n'))} hat ${V === 5 ? 'sie' : 'ihn'} bisher gedeckt. Durch den Zug nach ${sqName(to)} fehlt dieser Schutz.`);
        else if (opened) R.text.push(`Dein Zug hat ${np('mein', A, 'd')} auf ${sqName(mFrom(r))} erst den Weg dorthin geöffnet.`);
        else if (guards.length && VAL[A] < VAL[V] - 50) R.text.push(`${up(name)} ist zwar gedeckt, aber ich setze nur ${np('mein', A, 'a')} dafür ein.`);
        else if (!guards.length) R.text.push(`${up(pro)} ist ungedeckt.`);
      }
    } else if (mo) {
      R.motif = mo.kind; R.marks.push(...mo.sq.map(sqName));
      R.text.push(`Ich antworte ${rs}.`, mo.text);
    } else {
      R.motif = 'variante';
      R.text.push(`Der Haken liegt ein paar Züge tiefer: Nach ${rs} komme ich in Vorteil.`);
    }
    p.unmake();
    if (tP.promo < 0) R.text.push('Am Ende wird bei mir ein Bauer umgewandelt.');
    else if (lostTxt) R.text.push(`Unterm Strich verlierst du ${lostTxt}.`);
  }

  // kein Materialverlust: was hat sich in der Stellung verschlechtert?
  function positional(p, mv, B, played, R, det) {
    const u = p.side, o = u ^ 1, f = mFrom(mv), t = mTo(mv), T = p.b[f] & 7, home = u ? 7 : 0, open = p.full <= 12;
    R.motif = 'stellung';
    const cr = u ? 12 : 3, had = p.cr & cr, minorsHome = [1, 2, 5, 6].filter(x => { const q = p.b[home * 16 + x]; return q && q >> 3 === u && ((q & 7) === 2 || (q & 7) === 3); }).length;
    const leaf = seq => { let n = 0; for (const m of seq) { if (!p.make(m)) break; n++; } const x = p.terms(u); while (n--) p.unmake(); return x; };
    const a = leaf(played.pv), b = leaf(B.pv);
    p.make(mv); const lostCastle = had && !(p.cr & cr) && !(mFlags(mv) & F_CASTLE), lostRook = (p.cr & cr) !== had; p.unmake();
    const facts = [];
    // Zahlen statt Floskeln: wie viele Felder erreicht eine Figur?
    const reach = s => { let n = 0; const c = p.b[s] >> 3; for (let q = 0; q < 120; q++) if (!(q & 0x88) && q !== s && !(p.b[q] && p.b[q] >> 3 === c) && p.hits(s, q)) n++; return n; };
    const sum = c => { let n = 0; for (let q = 0; q < 120; q++) if (!(q & 0x88) && p.b[q] && p.b[q] >> 3 === c && (p.b[q] & 7) > 1 && (p.b[q] & 7) < 6) n += reach(q); return n; };
    const bm = B.move, bf = mFrom(bm), BT = p.b[bf] & 7, bs = p.san(bm, true); let ownTxt = '', oppTxt = '', mobTxt = '', oppMob = '';
    p.make(bm); const bestR = BT > 1 && BT < 6 ? reach(mTo(bm)) : 0, bestSum = sum(u), bestOpp = sum(o); p.unmake();
    p.make(mv); const nowR = BT > 1 && BT < 6 ? reach(bf === f ? t : bf) : 0, nowSum = sum(u), nowOpp = sum(o), r = played.pv[1];
    if (bestR > nowR + 1) ownTxt = `${up(np('dein', BT, 'n'))} hätte mit ${bs} ${bestR} Felder im Blick, so ${nowR === 1 ? 'ist es nur eins' : `sind es nur ${nowR}`}.`;
    if (bestSum > nowSum + 2) mobTxt = `Deine Figuren erreichen jetzt zusammen ${nowSum} Felder. Mit ${bs} wären es ${bestSum}.`;
    if (nowOpp > bestOpp + 2) oppMob = `Meine Figuren erreichen jetzt zusammen ${nowOpp} Felder. Nach ${bs} wären es nur ${bestOpp}.`;
    if (r) { const rf = mFrom(r), RT = p.b[rf] & 7, rs = p.san(r, true); if (RT > 1 && RT < 6) { const x = reach(rf); p.make(r); const y = reach(mTo(r)); p.unmake(); if (y > x + 1) oppTxt = `Ich antworte ${rs}, und ${np('mein', RT, 'n')} kontrolliert plötzlich ${y} Felder statt ${x}.`; } }
    p.unmake();
    if (played.pv[1] && Math.abs(played.score) < 60 && B.score > 150) facts.push('Du hattest klaren Vorteil. Nach meiner Antwort ist die Stellung wieder ungefähr ausgeglichen.');
    if (lostCastle && T === 6) facts.push('Mit dem Königszug verlierst du das Recht zu rochieren. Dein König bleibt dadurch länger in der Mitte, wo er leichter angegriffen wird.');
    if (T === 4 && had && (p.cr & cr) && p.b[p.kings[u]] && lostRook) facts.push('Mit dem Turmzug verlierst du auf dieser Seite das Recht zu rochieren.');
    if (open && T === 5 && minorsHome >= 3) facts.push('Die Dame kommt früh heraus, während die meisten deiner Leichtfiguren noch auf den Ausgangsfeldern stehen. Ich kann sie angreifen und dabei Zeit für meine Entwicklung gewinnen.');
    if (open && (T === 2 || T === 3) && f >> 4 !== home && !(mFlags(mv) & F_CAP) && minorsHome >= 2 && !facts.length) { p.makeNull(); const thr = p.see(f, o) > 0; p.unmake(); if (!thr) facts.push(`Du ziehst ${np('der', T, 'a')} noch einmal, obwohl andere Figuren noch gar nicht entwickelt sind.`); }
    if (T === 1 && !facts.length) {
      const k = p.kings[u], kf = k & 7; if (k >> 4 === home && (kf > 5 || kf < 3) && Math.abs((f & 7) - kf) < 2 && a.kingOwn < b.kingOwn - 8) facts.push(`Mit ${R.san} löst du den Bauernschutz vor deinem eigenen König auf.`);
    }
    if (T === 1 && open && ((f & 7) === 0 || (f & 7) === 7) && minorsHome >= 2 && !facts.length) facts.push('Ein Randbauernzug hilft hier wenig: Er entwickelt keine Figur und kämpft nicht um das Zentrum.');
    const D = [
      ['king', a.kingOwn - b.kingOwn, 'Dein König steht danach unsicherer: weniger eigene Bauern davor oder mehr gegnerische Figuren in der Nähe.'],
      ['king', b.kingOpp - a.kingOpp, 'Du nimmst Druck von meinem König, der sonst deutlich unsicherer stünde.'],
      ['mobility', a.mobilityOwn - b.mobilityOwn, mobTxt || ownTxt],
      ['mobility', b.mobilityOpp - a.mobilityOpp, oppMob || oppTxt],
      ['pawns', a.pawnsOwn - b.pawnsOwn, 'Deine Bauernstellung wird schwächer. Vereinzelte oder verdoppelte Bauern lassen sich später schlecht verteidigen.'],
      ['passed', b.passedOpp - a.passedOpp, 'Ich bekomme einen gefährlicheren Freibauern, den kein Bauer von dir mehr aufhalten kann.'],
      ['passed', a.passedOwn - b.passedOwn, 'Dein eigener Freibauer kommt weniger weit, als er könnte.'],
      ['placement', a.placementOwn - b.placementOwn, ownTxt || mobTxt],
      ['placement', b.placementOpp - a.placementOpp, oppTxt || oppMob],
      ['pair', a.pairOwn - b.pairOwn, 'Du gibst dein Läuferpaar her. Zwei Läufer zusammen decken beide Feldfarben ab und sind in offenen Stellungen stark.']
    ].filter(x => x[2] && x[1] <= -14).sort((x, y) => x[1] - y[1]);
    for (const d of D) if (facts.length < 2 && !facts.includes(d[2])) facts.push(d[2]);
    if (!facts.length) facts.push(ownTxt || mobTxt || oppTxt || `Du verlierst kein Material, aber ${bs} hätte mehr erreicht.`);
    R.text.push(...facts.slice(0, 2));
  }

  // Was droht die KI, wenn der Mensch aussetzt?
  function threat(S, p, ms) {
    const u = p.side, det = c => c === u ? 'dein' : 'mein';
    if (p.inCheck()) return { text: ['Du stehst im Schach. Du musst es abwehren: mit dem König ausweichen, etwas dazwischenstellen oder die angreifende Figur schlagen.'], move: null };
    p.makeNull();
    try {
      const r = S.analyze(p, { time: ms, depth: 8 }), L = r.lines[0]; if (!L) return { text: ['Ich sehe keine direkte Drohung.'], move: null };
      const s = p.san(L.move, true), tr = track(p, L.pv, u ^ 1), g = net(tr.won, tr.lost), mo = motif(p, L.move, L.pv, det);
      if (L.score > MATE_T) return { text: [mateIn(L.score) === 1 ? `Vorsicht: Ich drohe, mit ${s} sofort mattzusetzen.` : `Vorsicht: Ich drohe ein Matt in ${mateIn(L.score)} Zügen, beginnend mit ${s}.`], move: uci(L.move) };
      if (gains(p, L, tr.end) && g.text && g.v > 0) return { text: [`Ich drohe ${s} und würde damit ${g.text} gewinnen.`, ...(mo ? [mo.text] : [])], move: uci(L.move) };
      const w = purpose(p, L.move, L.pv, det);
      return { text: ['Es gibt keine direkte Drohung.', `Wenn ich noch einmal ziehen dürfte, käme ${s}.` + (w.length ? ` Das ${list(w.slice(0, 1))}.` : '')], move: uci(L.move) };
    } finally { p.unmake(); }
  }

  // Tipp in zwei Stufen
  function hint(p, best) {
    const u = p.side, det = c => c === u ? 'dein' : 'mein', L = best.lines[0], m = L.move, T = p.b[mFrom(m)] & 7, w = purpose(p, m, L.pv, det), tr = track(p, L.pv, u), mo = motif(p, m, L.pv, det), won = gains(p, L, tr.end);
    let a; const NAMES = { gabel: 'eine Gabel', spiess: 'einen Spieß', fesselung: 'eine Fesselung', abzug: 'einen Abzugsangriff', grundreihe: 'ein Grundreihenmatt' };
    if (L.score > MATE_T) a = `Es gibt ein Matt in ${mateIn(L.score)}.`;
    else if (mo && NAMES[mo.kind] && won) a = `Such nach etwas Taktischem: Es gibt ${NAMES[mo.kind]}.`;
    else if (won) a = 'Hier lässt sich Material gewinnen.';
    else if (w.some(x => /Sicherheit|schützt/.test(x))) a = 'Eine deiner Figuren ist in Gefahr.';
    else a = 'Hier gibt es keine schnelle Taktik. Verbessere deine Stellung.';
    return { idea: a + ` Schau dir ${np('dein', T, 'a')} auf ${sqName(mFrom(m))} an.`, from: sqName(mFrom(m)), move: uci(m), san: p.san(m, true), why: mo && won ? mo.text : w.length ? `${p.san(m, true)} ${list(w.slice(0, 2))}.` : 'Er verbessert deine Stellung am meisten.' };
  }

  // ---------- Gegner ----------
  /* Bots. So entstehen ihre Fehler:
     blind = Chance, eine Antwort des Gegners zu übersehen (rechnet dann nur einen Zug weit),
     noise = Unschärfe der Einschätzung, cap = so viel gibt der Bot bewusst höchstens her.
     style = Vorlieben in Hundertstelbauern, open = Eröffnungen (Weiß, gegen e4, gegen d4 und anderes). */
  const BOTS = [
    { id: 'mia', name: 'Mia', about: 'Lernt gerade die Regeln und zieht, was ihr gefällt', hi: 'Hallo! Ich übe noch. Sei nett zu mir.', depth: 1, noise: 150, blind: 0.62, cap: 800, style: { pawn: 15 } },
    { id: 'ben', name: 'Ben', about: 'Zieht schnell und schlägt alles, was er sieht', hi: 'Los geht es, ich denke nie lange nach.', depth: 2, noise: 130, blind: 0.6, cap: 600, style: { take: 60, queen: 30 }, open: ['e2e4 e7e5 d1h5', 'e7e5', ''] },
    { id: 'lotte', name: 'Lotte', about: 'Rochiert früh und spielt gemütlich', hi: 'Erst mal Tee, dann rochieren.', depth: 2, noise: 95, blind: 0.44, cap: 400, style: { castle: 90, calm: 25 }, open: ['d2d4 d7d5 g1f3|d2d4 g8f6 c1f4', 'e7e6', 'd7d5'] },
    { id: 'oskar', name: 'Oskar', about: 'Lässt die Bauern stürmen', hi: 'Meine Bauern kennen nur eine Richtung.', depth: 3, noise: 80, blind: 0.34, cap: 300, style: { pawn: 32, calm: -5 }, open: ['e2e4 e7e5 f2f4', 'd7d6', 'f7f5'] },
    { id: 'emil', name: 'Emil', about: 'Liebt Schachgebote und Schlagabtausch', hi: 'Ich greife an. Immer.', depth: 3, noise: 62, blind: 0.24, cap: 260, style: { check: 45, attack: 14, take: 15 }, open: ['e2e4 e7e5 f2f4|e2e4 e7e5 f1c4', 'c7c5', 'g8f6'] },
    { id: 'frieda', name: 'Frieda', about: 'Vertraut ihren Springern mehr als allen anderen', hi: 'Rechne lieber zweimal nach, wohin meine Springer hüpfen.', depth: 3, noise: 48, blind: 0.16, cap: 220, style: { knight: 26, bishopTrade: 35 }, open: ['e2e4 e7e5 g1f3 b8c6 b1c3|c2c4', 'g8f6', 'g8f6'] },
    { id: 'nora', name: 'Nora', about: 'Kennt ihre Eröffnungen sehr genau', hi: 'Mal sehen, wie weit deine Theorie reicht.', depth: 4, noise: 36, blind: 0.1, cap: 180, style: { castle: 20 } },
    { id: 'karl', name: 'Karl', about: 'Tauscht gern ab und gewinnt im Endspiel', hi: 'Weniger Figuren, weniger Sorgen.', depth: 4, noise: 26, blind: 0.055, cap: 140, style: { trade: 30, queenTrade: 45 }, endgame: 3, open: ['d2d4 d7d5 c2c4|e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6', 'c7c6', 'd7d5'] },
    { id: 'viktor', name: 'Viktor', about: 'Bestraft jede offene Königsstellung', hi: 'Pass gut auf deinen König auf.', depth: 5, noise: 15, blind: .015, cap: 120, style: { check: 16, attack: 12 }, open: ['e2e4 c7c5 g1f3|e2e4', 'c7c5', 'g8f6 c2c4 g7g6'] },
    { id: 'ida', name: 'Ida', about: 'Übersieht fast nie eine Taktik', hi: 'Ich habe Zeit. Du auch?', depth: 6, noise: 9, blind: .004, cap: 60 },
    { id: 'theo', name: 'Theo', about: 'Rechnet tief und gibt nichts her', hi: 'Zeig mir etwas, das ich nicht erwarte.', time: 200 },
    { id: 'orakel', name: 'Orakel', about: 'Volle Rechenkraft', hi: 'Ich habe deinen Zug schon gesehen.', time: 3000 }
  ];
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2831853 * Math.random());
  const pickOne = a => a[Math.random() * a.length | 0];

  // eigene Lieblingseröffnung, danach das gemeinsame Buch
  function openingMove(p, L, level) {
    if (p.full > 12) return 0; const all = bookMoves(p), hist = p.st.map(x => uci(x.m)).join(' ');
    if (L.open) {
      const w = p.side === 0, lines = w ? L.open[0] : hist.startsWith('e2e4') ? L.open[1] : L.open[2], pre = hist + (hist ? ' ' : '');
      const c = lines.split('|').filter(Boolean).map(l => w ? (l + ' ').startsWith(pre) ? l.slice(pre.length).split(' ')[0] : '' : p.st.length === 1 ? l.split(' ')[0] : '').filter(u => u && p.find(u));
      if (c.length && hist.length < 60) return p.find(pickOne(c));
    }
    // schwächere Bots kennen weniger Theorie
    if (!all.size || p.full > 1 + level * 1.5 || !level) return 0;
    const bk = [...all].filter(([u]) => p.find(u)); let r = Math.random() * bk.reduce((s, x) => s + x[1], 0);
    for (const [u, n] of bk) if ((r -= n) <= 0) return p.find(u);
    return 0;
  }
  // Vorlieben: verschieben nur die Auswahl zwischen vertretbaren Zügen
  function taste(p, m, st) {
    let v = 0; const me = p.side, f = mFrom(m), t = mTo(m), T = p.b[f] & 7, cap = mFlags(m) & F_CAP ? p.b[t] & 7 || 1 : 0, k = p.kings[me ^ 1], dist = s => Math.max(Math.abs((s & 7) - (k & 7)), Math.abs((s >> 4) - (k >> 4)));
    if (cap) { v += st.take || 0; if (VAL[cap] >= VAL[T] - 30 && T > 1) v += st.trade || 0; if (cap === 5 && T === 5) v += st.queenTrade || 0; if (T === 3 && cap === 2) v += st.bishopTrade || 0; }
    else if (T > 1) v += st.calm || 0;
    if (mFlags(m) & F_CASTLE) v += st.castle || 0;
    if (T === 1 && !cap) v += (st.pawn || 0) * (Math.abs(f - t) > 16 ? 1.4 : 1);
    if (T === 5) v += st.queen || 0; if (T === 2) v += st.knight || 0;
    if (st.attack && T > 1 && T < 6) v += st.attack * Math.max(-2, Math.min(3, dist(f) - dist(t)));
    if (st.check) { p.make(m); if (p.inCheck()) v += st.check; p.unmake(); }
    return v;
  }
  function choose(S, p, level, cap) {
    const L = BOTS[level], bm = openingMove(p, L, level); if (bm) return { move: bm, book: true };
    if (L.time) { const a = S.analyze(p, { time: Math.min(L.time, cap || 1e9) }); return { move: a.lines[0].move, score: a.lines[0].score, depth: a.depth }; }
    p.evaluate(); const deep = L.depth + (L.endgame && p.phase <= 9 ? L.endgame : 0), rm = p.legal(); if (rm.length === 1) return { move: rm[0] };
    const last = p.st.length ? p.st[p.st.length - 1] : null, a = S.analyze(p, { depth: deep, margin: Math.max(L.cap, 150) + 60, time: Math.min(1500, cap || 1e9) });
    const top = a.lines[0], M = Math.max(-1500, Math.min(1500, top.score)); let best = top, bv = -1e9;
    // Übersehen: der Bot prüft nur, was sein eigener Zug sofort einbringt
    const miss = Math.random() < L.blind && !p.inCheck(), endg = L.endgame && p.phase <= 9 ? .4 : 1;
    for (const x of a.lines) {
      const real = Math.max(-1500, Math.min(1500, x.score)), again = last && last.cap && mTo(x.move) === mTo(last.m);
      let v = real;
      if (miss && !again) { p.make(x.move); const naive = -p.evaluate(); p.unmake(); v = x.score > MATE - 3 ? real : naive * .8 + real * .2; }
      else if (M - real > L.cap) continue;
      v += gauss() * L.noise * endg + taste(p, x.move, L.style || {}) * (M - real > 150 && !miss ? .4 : 1);
      if (x.score > MATE - 3 && level && !miss) v = 1e6;
      if (v > bv) { bv = v; best = x; }
    }
    return { move: best.move, score: best.score, depth: a.depth };
  }

  // Kommentare der Bots zum Geschehen: [guter Zug, dein Fehler, Bot schlägt etwas Wertvolles, Bot verliert etwas, Schach gegeben, Bot gewinnt, Bot verliert, Remis]
  const TALK = {
    mia: ['Oh, das sah klug aus!', 'Hups, darf ich das nehmen?', 'Juhu, eine Figur!', 'He, die mochte ich!', 'Schach! Das kenne ich!', 'Ich habe gewonnen? Wirklich?', 'Du bist gut! Zeigst du mir das?', 'Ist das jetzt gut oder schlecht?'],
    ben: ['Okay, nicht übel.', 'Zu schnell gezogen, was?', 'Weg damit!', 'Mist, übersehen.', 'Schach, weiter!', 'Schnell gewonnen ist gut gewonnen.', 'Na gut, gleich noch eine.', 'Unentschieden? Langweilig.'],
    lotte: ['Ein hübscher Zug.', 'Nimm dir ruhig mehr Zeit.', 'Das nehme ich gern mit.', 'Ach je, mein armes Figürchen.', 'Ein kleines Schach zwischendurch.', 'Das war eine nette Runde.', 'Schön gespielt! Noch einen Tee?', 'Remis ist doch gemütlich.'],
    oskar: ['Das bremst mich kurz.', 'Freie Bahn für meine Bauern!', 'Platz da!', 'Egal, ich habe noch Bauern.', 'Schach! Vorwärts!', 'Der kleine Mann gewinnt.', 'Meine Bauern waren zu langsam.', 'Festgefahren.'],
    emil: ['Du kannst ja kontern!', 'Jetzt wird es heiß!', 'Zack!', 'Das war es wert.', 'Schach! Und gleich noch eins!', 'Angriff ist alles.', 'Verloren, aber mit Stil.', 'Remis? Ich wollte Feuer!'],
    frieda: ['Fein gesehen.', 'Meine Springer freuen sich.', 'Hopp, und weg.', 'Nicht mein Pferd!', 'Schach aus dem Sprung.', 'Zwei Hufe zu viel für dich.', 'Gut gezäumt, Glückwunsch.', 'Beide Pferde müde.'],
    nora: ['Das steht so im Lehrbuch.', 'Diese Variante gilt als schwach.', 'Wie vorbereitet.', 'Das stand nicht in meinen Notizen.', 'Schach, nach Plan.', 'Gute Vorbereitung zahlt sich aus.', 'Das muss ich nachschlagen.', 'Ein theoretisches Remis.'],
    karl: ['Solide, das respektiere ich.', 'Das merke ich mir fürs Endspiel.', 'Eine Sorge weniger.', 'Das wird ein langes Endspiel.', 'Schach, der Ordnung halber.', 'Am Ende zählt das Endspiel.', 'Sauber verwertet.', 'Ein gerechtes Remis.'],
    viktor: ['Dein König atmet noch.', 'Ich rieche eine offene Linie.', 'Ein Verteidiger weniger.', 'Ein Opfer für den Angriff.', 'Schach. Lauf ruhig.', 'Ich hatte dich gewarnt.', 'Du hast deinen König gut geschützt.', 'Diesmal entkommen.'],
    ida: ['Präzise.', 'Da war eine Taktik.', 'Das hatte ich berechnet.', 'Interessant, das prüfe ich.', 'Schach.', 'Geduld gewinnt.', 'Hervorragend gerechnet.', 'Ausgeglichen bis zuletzt.'],
    theo: ['Das habe ich erwartet. Trotzdem stark.', 'Der Plan hatte eine Lücke.', 'Eins nach dem anderen.', 'Bemerkenswert.', 'Schach.', 'Lehrreich, nicht wahr?', 'Das hat mich wirklich überrascht.', 'Ein ehrliches Remis.'],
    orakel: ['Vorhergesehen.', 'Abweichung erkannt.', 'Berechnet.', 'Unerwartet.', 'Schach.', 'Das Ergebnis stand fest.', 'Neuberechnung nötig.', 'Gleichgewicht.']
  };

  // Urteil über einen Zug der KI, aus ihrer Sicht formuliert
  function gradeBot(S, p, mv, best, ms) {
    const r = review(S, p, mv, best, ms), det = c => c === p.side ? 'mein' : 'dein', w = purpose(p, mv, [mv], det);
    const T = { brillant: 'Mein brillanter Zug', stark: 'Mein großartiger Zug', best: 'Mein bester Zug', gut: 'Mein guter Zug', buch: 'Mein Eröffnungszug', ungenau: 'Hier war ich ungenau', fehler: 'Hier habe ich einen Fehler gemacht', patzer: 'Hier habe ich gepatzt', verpasst: 'Hier habe ich eine Chance verpasst' };
    r.title = T[r.cls]; r.text = [];
    if (r.best) { r.text.push(`Besser wäre ${r.best.san} gewesen.`); if (r.line && r.line.length && r.cls !== 'verpasst') r.text.push(`Deine stärkste Antwort darauf: ${r.line[0].s.replace(/^\S+[.…] /, '')}.`); }
    else r.text.push(w.length ? `${r.san} ${list(w.slice(0, 2))}.` : `Mit ${r.san} wollte ich meine Stellung verbessern.`);
    if (r.best) r.best.why = '';
    r.bot = true; return r;
  }

  // Analyse + Urteil für einen gespielten Zug; `best` darf aus der Vorausberechnung kommen
  function review(S, p, mv, best, ms) {
    best = best || S.analyze(p, { time: ms });
    let played = best.lines.find(l => l.move === mv);
    if (!played) played = S.analyze(p, { only: [mv], depth: Math.max(2, best.depth), time: ms * 3 }).lines[0];
    return judge(p, mv, best, played, bookMoves(p).has(uci(mv)));
  }

  // ---------- Worker-Schnittstelle ----------
  function serve(scope) {
    const S = new C.Search(); let cache = null;
    scope.onmessage = ({ data: q }) => {
      let r;
      try {
        const p = C.replay(q.fen, q.moves), key = q.fen + '|' + q.moves.join(' ');
        const think = () => { if (!cache || cache.key !== key) cache = { key, a: S.analyze(p, { time: q.ms || 900, multi: 2 }) }; return cache.a; };
        const white = s => p.side ? -s : s;
        if (q.type === 'think') { const a = think(); r = { score: a.lines.length ? white(a.lines[0].score) : 0, depth: a.depth }; }
        else if (q.type === 'review') { const s = p.side; r = review(S, p, p.find(q.move), think(), q.ms || 900); r.after = s ? -r.after : r.after; r.before = s ? -r.before : r.before; }
        else if (q.type === 'grade') { const s = p.side, m = p.find(q.move); r = (s === q.me ? review : gradeBot)(S, p, m, think(), q.ms || 300); r.after = s ? -r.after : r.after; r.before = s ? -r.before : r.before; }
        else if (q.type === 'lines') { const a = S.analyze(p, { time: q.ms, multi: 3 }); r = { depth: a.depth, lines: a.lines.map(l => ({ score: white(l.score), line: line(p, l.pv, 8) })) }; }
        else if (q.type === 'hint') r = hint(p, think());
        else if (q.type === 'threat') r = threat(S, p, 600);
        else if (q.type === 'move') { const x = choose(S, p, q.level, q.cap); r = { move: uci(x.move), book: !!x.book }; }
      } catch (e) { r = { error: String(e && e.message || e) }; }
      scope.postMessage({ id: q.id, r });
    };
  }
  root.Coach = { judge, review, gradeBot, BOTS, TALK, win, line, threat, hint, choose, opening, bookMoves, bookErr, serve, np, net, motif, purpose, track };
}
if (typeof module !== 'undefined') module.exports = ChessCoach;
