/* Schachregeln, Bewertung und Suche. Ohne fremden Code.
   Alles steckt in EINER Funktion, damit die Seite sie per toString() auch in Web Worker laden kann. */
function ChessEngine(root) {
  'use strict';
  const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;
  const VAL = [0, 100, 320, 335, 500, 950, 0];
  const MATE = 30000, MATE_T = 29000, INF = 32000;
  const F_CAP = 1, F_DBL = 2, F_EP = 4, F_CASTLE = 8;
  const N_D = [33, 31, 18, 14, -33, -31, -18, -14];
  const B_D = [17, 15, -17, -15], R_D = [16, 1, -16, -1], K_D = [17, 15, -17, -15, 16, 1, -16, -1];
  const DIRS = [null, null, N_D, B_D, R_D, K_D, K_D];
  const LETTERS = ' PNBRQK';
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  // Zug: von | nach<<7 | Umwandlung<<14 | Flags<<17
  const mFrom = m => m & 127, mTo = m => (m >> 7) & 127, mPromo = m => (m >> 14) & 7, mFlags = m => m >> 17;
  const sqName = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
  const sqOf = n => (n.charCodeAt(1) - 49) * 16 + n.charCodeAt(0) - 97;
  const uci = m => sqName(mFrom(m)) + sqName(mTo(m)) + (mPromo(m) ? ' pnbrqk'[mPromo(m)] : '');

  // Zobrist-Schlüssel (fester Startwert, damit alles reproduzierbar ist)
  let seed = 0x9E3779B9 | 0;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const ZL = new Int32Array(16 * 128), ZH = new Int32Array(16 * 128);
  for (let i = 0; i < ZL.length; i++) { ZL[i] = rnd(); ZH[i] = rnd(); }
  const ZSL = rnd(), ZSH = rnd(), ZCL = new Int32Array(16), ZCH = new Int32Array(16), ZEL = new Int32Array(8), ZEH = new Int32Array(8);
  for (let i = 0; i < 16; i++) { ZCL[i] = rnd(); ZCH[i] = rnd(); }
  for (let i = 0; i < 8; i++) { ZEL[i] = rnd(); ZEH[i] = rnd(); }

  const CR = new Uint8Array(128).fill(15);
  CR[0] = 13; CR[7] = 14; CR[4] = 12; CR[112] = 7; CR[119] = 11; CR[116] = 3;

  // Feldtabellen, aus Sicht von Weiß, oberste Zeile = 8. Reihe
  const T = {
    pm: [0,0,0,0,0,0,0,0, 60,60,60,60,60,60,60,60, 18,22,28,34,34,28,22,18, 4,6,12,26,26,10,4,2, -2,0,10,24,24,4,-4,-4, 0,2,2,8,8,-6,2,2, 0,4,2,-18,-18,10,6,0, 0,0,0,0,0,0,0,0],
    pe: [0,0,0,0,0,0,0,0, 80,80,80,80,80,80,80,80, 48,48,44,40,40,44,48,48, 24,22,18,14,14,18,22,24, 10,8,4,2,2,4,8,10, 2,2,0,2,2,0,2,2, 4,4,4,4,4,4,4,4, 0,0,0,0,0,0,0,0],
    n: [-60,-36,-26,-24,-24,-26,-36,-60, -34,-16,4,6,6,4,-16,-34, -22,8,18,24,24,18,8,-22, -18,6,20,26,26,20,6,-18, -20,2,16,22,22,16,2,-20, -24,2,14,14,14,14,2,-24, -36,-18,0,4,4,0,-18,-36, -60,-30,-26,-22,-22,-26,-30,-60],
    b: [-18,-10,-10,-10,-10,-10,-10,-18, -10,4,2,2,2,2,4,-10, -6,6,10,10,10,10,6,-6, -4,10,10,16,16,10,10,-4, -4,6,14,16,16,14,6,-4, 0,12,10,8,8,10,12,0, -4,14,4,6,6,4,14,-4, -18,-8,-16,-10,-10,-16,-8,-18],
    r: [6,8,10,12,12,10,8,6, 14,18,20,20,20,20,18,14, 0,2,4,6,6,4,2,0, -4,0,2,4,4,2,0,-4, -6,-2,0,4,4,0,-2,-6, -8,-2,2,4,4,2,-2,-8, -10,-4,2,4,4,2,-4,-10, -4,-2,6,12,12,8,-2,-4],
    q: [-10,-4,0,2,2,0,-4,-10, -8,-10,0,2,2,4,4,0, -6,0,4,6,8,10,8,4, -6,-2,2,6,6,6,2,0, -4,0,2,6,6,2,2,-2, -4,2,4,2,2,4,2,-4, -8,0,4,4,4,2,-4,-8, -8,-8,-4,4,-2,-10,-12,-16],
    km: [-60,-50,-50,-60,-60,-50,-50,-60, -50,-50,-50,-60,-60,-50,-50,-50, -40,-40,-50,-60,-60,-50,-40,-40, -30,-40,-45,-55,-55,-45,-40,-30, -26,-30,-36,-46,-46,-36,-30,-26, -10,-16,-26,-30,-30,-26,-16,-10, 14,14,-6,-18,-18,-8,14,14, 18,30,14,-8,-2,-4,34,20],
    ke: [-50,-34,-24,-18,-18,-24,-34,-50, -26,-8,4,8,8,4,-8,-26, -16,8,20,26,26,20,8,-16, -16,8,24,32,32,24,8,-16, -20,2,20,30,30,20,2,-20, -22,-2,10,18,18,10,-2,-22, -30,-12,0,4,4,0,-12,-30, -52,-34,-24,-22,-22,-24,-34,-52]
  };
  const PM = [], PE = [];
  for (let p = 0; p < 16; p++) { PM.push(new Int16Array(128)); PE.push(new Int16Array(128)); }
  [[1, T.pm, T.pe], [2, T.n, T.n], [3, T.b, T.b], [4, T.r, T.r], [5, T.q, T.q], [6, T.km, T.ke]].forEach(([t, a, b]) => {
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const s = r * 16 + f, w = (7 - r) * 8 + f, bl = r * 8 + f;
      PM[t][s] = a[w]; PE[t][s] = b[w]; PM[t | 8][s] = a[bl]; PE[t | 8][s] = b[bl];
    }
  });

  // Bewertungsbausteine; die Reihenfolge nutzt auch der Trainer
  const TERMS = ['material', 'placement', 'mobility', 'pawns', 'king', 'passed', 'files', 'pair'];
  const NT = TERMS.length;
  const PASS_M = [0, 2, 6, 14, 30, 56, 90, 0], PASS_E = [0, 10, 18, 34, 62, 104, 160, 0];
  const PHASE = [0, 0, 1, 1, 2, 4, 0];
  const KW = [0, 0, 2, 2, 3, 5, 0];

  const TTN = 1 << 19, TTM = TTN - 1;

  class Pos {
    constructor(fen) {
      this.b = new Uint8Array(128);
      this.kings = [0, 0];
      this.st = []; // Rücknahme-Stapel
      this.pc = [new Int8Array(8), new Int8Array(8)];
      this.pmin = [new Int8Array(8), new Int8Array(8)];
      this.pmax = [new Int8Array(8), new Int8Array(8)];
      this.tm = new Int32Array(NT * 2); this.te = new Int32Array(NT * 2);
      this.load(fen || START);
    }
    load(fen) {
      const a = String(fen).trim().split(/\s+/), rows = a[0].split('/');
      if (rows.length !== 8) throw new Error('FEN: 8 Reihen erwartet');
      this.b.fill(0); this.st.length = 0; let wk = 0, bk = 0;
      rows.forEach((row, i) => {
        let f = 0;
        for (const ch of row) {
          if (ch >= '1' && ch <= '8') { f += +ch; continue; }
          const t = LETTERS.indexOf(ch.toUpperCase());
          if (t < 1 || f > 7) throw new Error('FEN: ungültige Figur');
          const c = ch === ch.toUpperCase() ? 0 : 1, s = (7 - i) * 16 + f++;
          if (t === PAWN && (i === 0 || i === 7)) throw new Error('FEN: Bauer auf Grundreihe');
          this.b[s] = t | c << 3;
          if (t === KING) { this.kings[c] = s; c ? bk++ : wk++; }
        }
        if (f !== 8) throw new Error('FEN: Reihe unvollständig');
      });
      if (wk !== 1 || bk !== 1) throw new Error('FEN: genau ein König je Seite');
      this.n = this.b.reduce((c, x) => c + (x ? 1 : 0), 0);
      this.side = a[1] === 'b' ? 1 : 0;
      this.cr = 0;
      const h = (s, p) => this.b[s] === p;
      for (const ch of a[2] || '-') {
        if (ch === 'K' && h(4, 6) && h(7, 4)) this.cr |= 1;
        if (ch === 'Q' && h(4, 6) && h(0, 4)) this.cr |= 2;
        if (ch === 'k' && h(116, 14) && h(119, 12)) this.cr |= 4;
        if (ch === 'q' && h(116, 14) && h(112, 12)) this.cr |= 8;
      }
      this.ep = -1;
      if (/^[a-h][36]$/.test(a[3] || '')) this.setEp(sqOf(a[3]));
      this.half = parseInt(a[4]) || 0; this.full = parseInt(a[5]) || 1;
      if (this.attacked(this.kings[this.side ^ 1], this.side)) throw new Error('FEN: Seite am Zug könnte König schlagen');
      this.rehash();
    }
    // en passant nur merken, wenn ein Bauer dort wirklich schlagen kann
    setEp(s) {
      const me = this.side, d = me ? 16 : -16, p = PAWN | me << 3;
      const l = s + d - 1, r = s + d + 1;
      this.ep = (!(l & 0x88) && this.b[l] === p) || (!(r & 0x88) && this.b[r] === p) ? s : -1;
    }
    rehash() {
      let l = 0, h = 0;
      for (let s = 0; s < 128; s++) if (!(s & 0x88) && this.b[s]) { const i = this.b[s] << 7 | s; l ^= ZL[i]; h ^= ZH[i]; }
      if (this.side) { l ^= ZSL; h ^= ZSH; }
      l ^= ZCL[this.cr]; h ^= ZCH[this.cr];
      if (this.ep >= 0) { l ^= ZEL[this.ep & 7]; h ^= ZEH[this.ep & 7]; }
      this.hl = l; this.hh = h;
    }
    fen() {
      let o = '';
      for (let r = 7; r >= 0; r--) {
        let e = 0;
        for (let f = 0; f < 8; f++) {
          const p = this.b[r * 16 + f];
          if (!p) { e++; continue; }
          if (e) { o += e; e = 0; }
          const ch = LETTERS[p & 7]; o += p & 8 ? ch.toLowerCase() : ch;
        }
        if (e) o += e; if (r) o += '/';
      }
      const c = (this.cr & 1 ? 'K' : '') + (this.cr & 2 ? 'Q' : '') + (this.cr & 4 ? 'k' : '') + (this.cr & 8 ? 'q' : '');
      return `${o} ${this.side ? 'b' : 'w'} ${c || '-'} ${this.ep >= 0 ? sqName(this.ep) : '-'} ${this.half} ${this.full}`;
    }
    key() { return this.fen().split(' ').slice(0, 4).join(' '); }

    attacked(s, by) {
      const b = this.b, c = by << 3, d = by ? 16 : -16;
      let t = s + d - 1; if (!(t & 0x88) && b[t] === (PAWN | c)) return true;
      t = s + d + 1; if (!(t & 0x88) && b[t] === (PAWN | c)) return true;
      for (let i = 0; i < 8; i++) { t = s + N_D[i]; if (!(t & 0x88) && b[t] === (KNIGHT | c)) return true; }
      for (let i = 0; i < 8; i++) {
        const dd = K_D[i]; t = s + dd;
        if (t & 0x88) continue;
        if (b[t] === (KING | c)) return true;
        while (!(t & 0x88)) {
          const p = b[t];
          if (p) { if (p === (QUEEN | c) || p === ((i < 4 ? BISHOP : ROOK) | c)) return true; break; }
          t += dd;
        }
      }
      return false;
    }
    inCheck(c = this.side) { return this.attacked(this.kings[c], c ^ 1); }
    // Felder, von denen Farbe `by` das Feld s angreift
    attackers(s, by) {
      const o = [], b = this.b;
      for (let a = 0; a < 128; a++) if (!(a & 0x88) && b[a] && b[a] >> 3 === by && a !== s && this.hits(a, s)) o.push(a);
      return o;
    }
    hits(a, s) {
      const p = this.b[a], t = p & 7, d = s - a;
      if (t === PAWN) return p & 8 ? d === -15 || d === -17 : d === 15 || d === 17;
      if (t === KNIGHT || t === KING) return DIRS[t].includes(d);
      for (const dd of DIRS[t]) for (let q = a + dd; !(q & 0x88); q += dd) { if (q === s) return true; if (this.b[q]) break; }
      return false;
    }
    // Abtausch auf Feld s: was gewinnt Farbe `by` mindestens, wenn sie dort schlägt?
    see(s, by) {
      const at = this.attackers(s, by); if (!at.length || !this.b[s]) return 0;
      at.sort((x, y) => (VAL[this.b[x] & 7] || 9999) - (VAL[this.b[y] & 7] || 9999));
      const a = at[0], v = VAL[this.b[s] & 7], pa = this.b[a], ps = this.b[s];
      if ((pa & 7) === KING && this.attackers(s, by ^ 1).length) return 0;
      this.b[a] = 0; this.b[s] = pa;
      const g = v - this.see(s, by ^ 1);
      this.b[a] = pa; this.b[s] = ps;
      return Math.max(0, g);
    }

    gen(out, capsOnly) {
      const b = this.b, me = this.side, c = me << 3, opp = me ^ 1;
      let n = 0;
      const up = me ? -16 : 16, home = me ? 6 : 1, last = me ? 0 : 7;
      for (let s = 0; s < 120; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = b[s]; if (!p || p >> 3 !== me) continue;
        const t = p & 7;
        if (t === PAWN) {
          let q = s + up;
          if (!b[q]) {
            if (q >> 4 === last) { for (let x = QUEEN; x >= KNIGHT; x--) if (!capsOnly || x === QUEEN) out[n++] = s | q << 7 | x << 14; }
            else if (!capsOnly) { out[n++] = s | q << 7; if (s >> 4 === home && !b[q + up]) out[n++] = s | (q + up) << 7 | F_DBL << 17; }
          }
          for (let k = -1; k < 2; k += 2) {
            q = s + up + k; if (q & 0x88) continue;
            if (b[q] && b[q] >> 3 === opp) {
              if (q >> 4 === last) for (let x = QUEEN; x >= KNIGHT; x--) out[n++] = s | q << 7 | x << 14 | F_CAP << 17;
              else out[n++] = s | q << 7 | F_CAP << 17;
            } else if (q === this.ep) out[n++] = s | q << 7 | (F_CAP | F_EP) << 17;
          }
          continue;
        }
        const D = DIRS[t], slide = t >= BISHOP && t <= QUEEN;
        for (let i = 0; i < D.length; i++) {
          let q = s + D[i];
          while (!(q & 0x88)) {
            const x = b[q];
            if (x) { if (x >> 3 !== me) out[n++] = s | q << 7 | F_CAP << 17; break; }
            if (!capsOnly) out[n++] = s | q << 7;
            if (!slide) break;
            q += D[i];
          }
        }
        if (t === KING && !capsOnly) {
          const r = me ? 112 : 0, ks = me ? 4 : 1, qs = me ? 8 : 2;
          if (s === r + 4 && this.cr & (ks | qs) && !this.attacked(s, opp)) {
            if (this.cr & ks && !b[r + 5] && !b[r + 6] && !this.attacked(r + 5, opp) && !this.attacked(r + 6, opp)) out[n++] = s | (r + 6) << 7 | F_CASTLE << 17;
            if (this.cr & qs && !b[r + 3] && !b[r + 2] && !b[r + 1] && !this.attacked(r + 3, opp) && !this.attacked(r + 2, opp)) out[n++] = s | (r + 2) << 7 | F_CASTLE << 17;
          }
        }
      }
      out.length = n;
      return out;
    }

    // führt den Zug aus; false = eigener König stünde im Schach (dann ist er schon zurückgenommen)
    make(m) {
      const b = this.b, f = m & 127, t = (m >> 7) & 127, pr = (m >> 14) & 7, fl = m >> 17, me = this.side;
      const p = b[f]; let cap = b[t], cs = t;
      if (fl & F_EP) { cs = t + (me ? 16 : -16); cap = b[cs]; }
      this.st.push({ m, cap, cs, cr: this.cr, ep: this.ep, half: this.half, hl: this.hl, hh: this.hh });
      let l = this.hl, h = this.hh, i;
      if (cap) { i = cap << 7 | cs; l ^= ZL[i]; h ^= ZH[i]; b[cs] = 0; this.n--; }
      const np = pr ? pr | me << 3 : p;
      i = p << 7 | f; l ^= ZL[i]; h ^= ZH[i]; b[f] = 0;
      i = np << 7 | t; l ^= ZL[i]; h ^= ZH[i]; b[t] = np;
      if ((p & 7) === KING) this.kings[me] = t;
      if (fl & F_CASTLE) {
        const rf = t > f ? t + 1 : t - 2, rt = t > f ? t - 1 : t + 1, r = b[rf];
        b[rf] = 0; b[rt] = r; i = r << 7 | rf; l ^= ZL[i]; h ^= ZH[i]; i = r << 7 | rt; l ^= ZL[i]; h ^= ZH[i];
      }
      if (this.ep >= 0) { l ^= ZEL[this.ep & 7]; h ^= ZEH[this.ep & 7]; }
      const nc = this.cr & CR[f] & CR[t];
      if (nc !== this.cr) { l ^= ZCL[this.cr] ^ ZCL[nc]; h ^= ZCH[this.cr] ^ ZCH[nc]; this.cr = nc; }
      this.half = cap || (p & 7) === PAWN ? 0 : this.half + 1;
      if (me) this.full++;
      this.side ^= 1; l ^= ZSL; h ^= ZSH;
      this.ep = -1;
      if (fl & F_DBL) { this.setEp((f + t) >> 1); if (this.ep >= 0) { l ^= ZEL[this.ep & 7]; h ^= ZEH[this.ep & 7]; } }
      this.hl = l; this.hh = h;
      if (this.attacked(this.kings[me], me ^ 1)) { this.unmake(); return false; }
      return true;
    }
    unmake() {
      const u = this.st.pop(), b = this.b, m = u.m;
      this.side ^= 1; const me = this.side;
      this.cr = u.cr; this.ep = u.ep; this.half = u.half; this.hl = u.hl; this.hh = u.hh;
      if (me) this.full--;
      if (m === 0) return;
      const f = m & 127, t = (m >> 7) & 127, fl = m >> 17;
      const p = mPromo(m) ? PAWN | me << 3 : b[t];
      b[t] = 0; b[f] = p;
      if (u.cap) { b[u.cs] = u.cap; this.n++; }
      if ((p & 7) === KING) this.kings[me] = f;
      if (fl & F_CASTLE) { const rf = t > f ? t + 1 : t - 2, rt = t > f ? t - 1 : t + 1; b[rf] = b[rt]; b[rt] = 0; }
    }
    // aussetzen
    makeNull() {
      this.st.push({ m: 0, cap: 0, cs: 0, cr: this.cr, ep: this.ep, half: this.half, hl: this.hl, hh: this.hh });
      if (this.ep >= 0) { this.hl ^= ZEL[this.ep & 7]; this.hh ^= ZEH[this.ep & 7]; this.ep = -1; }
      if (this.side) this.full++;
      this.side ^= 1; this.hl ^= ZSL; this.hh ^= ZSH; this.half++;
    }
    legal() { const o = []; for (const m of this.gen([], false)) if (this.make(m)) { this.unmake(); o.push(m); } return o; }
    find(u) { return this.legal().find(m => uci(m) === u) || 0; }
    reps() {
      let n = 1; const st = this.st;
      for (let i = st.length - 2, k = 2; i >= 0 && k <= this.half; i -= 2, k += 2) if (st[i].hl === this.hl && st[i].hh === this.hh) n++;
      return n;
    }
    insufficient() {
      if (this.st.length && this.count() > 3) return false;
      let minor = 0;
      for (let s = 0; s < 120; s++) {
        if (s & 0x88) { s += 7; continue; }
        const t = this.b[s] & 7;
        if (t === PAWN || t === ROOK || t === QUEEN) return false;
        if (t === KNIGHT || t === BISHOP) minor++;
      }
      return minor < 2;
    }
    // Zahl der Figuren; make/unmake führen sie mit
    count() { return this.n; }
    result() {
      if (!this.legal().length) return this.inCheck() ? 'mate' : 'stalemate';
      if (this.insufficient()) return 'material';
      if (this.half >= 100) return 'fifty';
      if (this.reps() >= 3) return 'repetition';
      return '';
    }
    san(m, de) {
      const L = de ? '  SLTDK' : '  NBRQK', p = this.b[mFrom(m)] & 7, f = mFrom(m), t = mTo(m), fl = mFlags(m);
      let o = '';
      if (fl & F_CASTLE) o = t > f ? 'O-O' : 'O-O-O';
      else {
        if (p === PAWN) { if (fl & F_CAP) o = 'abcdefgh'[f & 7]; }
        else {
          o = L[p];
          const same = this.legal().filter(x => x !== m && mTo(x) === t && mFrom(x) !== f && (this.b[mFrom(x)] & 7) === p).map(mFrom);
          if (same.length) {
            if (!same.some(s => (s & 7) === (f & 7))) o += 'abcdefgh'[f & 7];
            else if (!same.some(s => s >> 4 === f >> 4)) o += (f >> 4) + 1;
            else o += sqName(f);
          }
        }
        if (fl & F_CAP) o += 'x';
        o += sqName(t);
        if (mPromo(m)) o += (de ? '' : '=') + L[mPromo(m)];
      }
      if (this.make(m)) { if (this.inCheck()) o += this.legal().length ? '+' : '#'; this.unmake(); }
      return o;
    }
    // Materialbilanz aus Sicht von Farbe c
    balance(c) { let v = 0; for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } const p = this.b[s]; if (p) v += (p >> 3 === c ? 1 : -1) * VAL[p & 7]; } return v; }

    // Bewertung aus Sicht der Seite am Zug; die Einzelteile landen in tm/te
    evaluate() {
      const b = this.b, tm = this.tm, te = this.te, pc = this.pc, pmin = this.pmin, pmax = this.pmax;
      tm.fill(0); te.fill(0);
      let phase = 0, bw = 0, bb = 0, big0 = 0, big1 = 0, kz0 = 0, kz1 = 0, kn0 = 0, kn1 = 0;
      for (let c = 0; c < 2; c++) { pc[c].fill(0); pmin[c].fill(9); pmax[c].fill(-1); }
      for (let s = 0; s < 120; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = b[s]; if ((p & 7) !== PAWN) continue;
        const c = p >> 3, f = s & 7, r = s >> 4;
        pc[c][f]++; if (r < pmin[c][f]) pmin[c][f] = r; if (r > pmax[c][f]) pmax[c][f] = r;
      }
      for (let s = 0; s < 120; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = b[s]; if (!p) continue;
        const t = p & 7, c = p >> 3, f = s & 7, r = s >> 4, o = c ^ 1;
        phase += PHASE[t];
        tm[c] += VAL[t]; te[c] += t === PAWN ? 115 : t === ROOK ? 530 : VAL[t];
        tm[2 + c] += PM[p][s]; te[2 + c] += PE[p][s];
        if (t === PAWN) {
          const l = f > 0, g = f < 7;
          if (!(l && pc[c][f - 1]) && !(g && pc[c][f + 1])) { tm[6 + c] -= 11; te[6 + c] -= 14; }
          if (c ? pmin[1][f] < r : pmax[0][f] > r) { tm[6 + c] -= 9; te[6 + c] -= 20; } // Doppelbauer (der hintere)
          else {
            let pass = true;
            for (let x = f - 1; x <= f + 1; x++) if (x >= 0 && x < 8 && (c ? pmin[0][x] < r : pmax[1][x] > r)) { pass = false; break; }
            if (pass) {
              const k = c ? 7 - r : r, st = s + (c ? -16 : 16), ok = this.kings[c], ek = this.kings[o];
              tm[10 + c] += PASS_M[k];
              let v = PASS_E[k]; if (b[st]) v = v * .6 | 0;
              if (k > 2) v += 5 * (Math.max(Math.abs((ek & 7) - f), Math.abs((ek >> 4) - (st >> 4))) - Math.max(Math.abs((ok & 7) - f), Math.abs((ok >> 4) - (st >> 4))));
              te[10 + c] += v;
            }
          }
          continue;
        }
        if (t === KING) continue;
        if (c) big1 += VAL[t]; else big0 += VAL[t];
        if (t === BISHOP) c ? bb++ : bw++;
        const D = DIRS[t], ek = this.kings[o], ef = ek & 7, er = ek >> 4;
        let mob = 0, near = 0;
        for (let i = 0; i < D.length; i++) {
          const dd = D[i]; let q = s + dd;
          while (!(q & 0x88)) {
            const x = b[q], df = (q & 7) - ef, dr = (q >> 4) - er;
            if (df < 2 && df > -2 && dr < 2 && dr > -2) near++;
            if (x) { if (x >> 3 !== c) mob++; break; }
            // von gegnerischen Bauern bewachte Felder zählen nicht
            const pd = c ? -16 : 16, pq = PAWN | o << 3, a1 = q + pd - 1, a2 = q + pd + 1;
            if (!((!(a1 & 0x88) && b[a1] === pq) || (!(a2 & 0x88) && b[a2] === pq))) mob++;
            if (t === KNIGHT) break;
            q += dd;
          }
        }
        if (near) { if (c) { kz1 += KW[t] * (near > 2 ? 2 : 1); kn1++; } else { kz0 += KW[t] * (near > 2 ? 2 : 1); kn0++; } }
        if (t === KNIGHT) { tm[4 + c] += 4 * (mob - 4); te[4 + c] += 4 * (mob - 4); }
        else if (t === BISHOP) { tm[4 + c] += 5 * (mob - 6); te[4 + c] += 5 * (mob - 6); }
        else if (t === ROOK) {
          tm[4 + c] += 2 * (mob - 6); te[4 + c] += 4 * (mob - 6);
          if (!pc[c][f]) { const v = pc[o][f] ? 9 : 20; tm[12 + c] += v; te[12 + c] += v >> 1; }
        } else { tm[4 + c] += mob - 10; te[4 + c] += 2 * (mob - 10); }
      }
      // Königssicherheit: Bauernschild, offene Linien, Angreifer in der Nähe
      for (let c = 0; c < 2; c++) {
        const k = this.kings[c], f = k & 7, own = pc[c], hr = c ? 7 - (k >> 4) : k >> 4; let v = 0;
        for (let x = Math.max(0, f - 1); x <= Math.min(7, f + 1); x++) {
          if (!own[x]) v -= x === f ? 22 : 15;
          else { const d = c ? (k >> 4) - pmax[c][x] : pmin[c][x] - (k >> 4); if (d > 2 || d < 1) v -= 10; else if (d === 2) v -= 4; }
          if (!pc[c ^ 1][x]) v -= 6;
        }
        if (hr > 1) v -= 14;
        const u = c ? kz0 : kz1, n = c ? kn0 : kn1, big = c ? big0 : big1;
        if (n > 1) v -= Math.min(260, u * u * 1.5 | 0);
        tm[8 + c] += v * Math.min(big, 3000) / 3000 | 0;
      }
      if (bw > 1) { tm[14] += 24; te[14] += 40; }
      if (bb > 1) { tm[15] += 24; te[15] += 40; }
      let mg = 0, eg = 0;
      for (let i = 0; i < NT; i++) { mg += tm[2 * i] - tm[2 * i + 1]; eg += te[2 * i] - te[2 * i + 1]; }
      if (phase > 24) phase = 24;
      // blanker König: an den Rand drängen
      const w = this.kings[0], k = this.kings[1];
      if ((big0 >= 500) !== (big1 >= 500) && Math.min(big0, big1) === 0) {
        const lose = big0 ? k : w, cd = Math.max(Math.abs((lose & 7) * 2 - 7), Math.abs((lose >> 4) * 2 - 7));
        const kd = Math.abs((w & 7) - (k & 7)) + Math.abs((w >> 4) - (k >> 4));
        const x = cd * 8 + (14 - kd) * 6; eg += big0 ? x : -x;
      }
      this.phase = phase;
      let sc = (mg * phase + eg * (24 - phase)) / 24;
      if (Math.abs(sc) > 0 && pc[0].every(x => !x) && sc > 0 && big0 - big1 < 400) sc /= 4;
      else if (sc < 0 && pc[1].every(x => !x) && big1 - big0 < 400) sc /= 4;
      sc = Math.round(sc);
      return (this.side ? -sc : sc) + 10;
    }
    // Bausteine als Objekt aus Sicht von Farbe c, in Hundertstelbauern
    terms(c) {
      this.evaluate(); const o = {}, s = c ? -1 : 1, ph = this.phase;
      TERMS.forEach((n, i) => {
        const w = (this.tm[2 * i] * ph + this.te[2 * i] * (24 - ph)) / 24, bl = (this.tm[2 * i + 1] * ph + this.te[2 * i + 1] * (24 - ph)) / 24;
        o[n] = Math.round(s * (w - bl)); o[n + 'Own'] = Math.round(c ? bl : w); o[n + 'Opp'] = Math.round(c ? w : bl);
      });
      return o;
    }
  }

  const STOP = { stop: true };
  class Search {
    constructor() {
      this.tl = new Int32Array(TTN); this.th = new Int32Array(TTN); this.tmv = new Int32Array(TTN);
      this.ts = new Int16Array(TTN); this.td = new Int8Array(TTN); this.tf = new Uint8Array(TTN);
      this.el = new Int32Array(1 << 17); this.eh = new Int32Array(1 << 17); this.es = new Int16Array(1 << 17);
      this.hist = new Int32Array(16 * 128); this.k1 = new Int32Array(128); this.k2 = new Int32Array(128);
      this.pv = []; this.pl = new Int32Array(130); this.ml = []; this.sc = [];
      for (let i = 0; i < 130; i++) { this.pv.push(new Int32Array(130)); this.ml.push([]); this.sc.push([]); }
      this.lmr = []; for (let d = 0; d < 64; d++) { this.lmr.push([]); for (let n = 0; n < 220; n++) this.lmr[d].push(d < 3 || n < 3 ? 0 : (0.6 + Math.log(d) * Math.log(n) / 2.3) | 0); }
    }
    // Bewertung mit Zwischenspeicher
    ev(p) { const i = p.hl & 131071; if (this.el[i] === p.hl && this.eh[i] === p.hh) return this.es[i]; const v = p.evaluate(); this.el[i] = p.hl; this.eh[i] = p.hh; this.es[i] = v; return v; }
    clear() { this.tf.fill(0); this.hist.fill(0); }
    order(ply, ttm) {
      const p = this.p, ms = this.ml[ply], sc = this.sc[ply], b = p.b;
      for (let i = 0; i < ms.length; i++) {
        const m = ms[i]; let v;
        if (m === ttm) v = 1e9;
        else if (m >> 17 & F_CAP) { const a = b[m & 127] & 7, x = b[(m >> 7) & 127] & 7 || 1; v = 1e7 + VAL[x] * 16 - (a === KING ? 60 : VAL[a]) + (mPromo(m) === QUEEN ? 5000 : 0); if (a !== KING && VAL[a] > VAL[x] + 50 && p.see(mTo(m), p.side) === 0) v = -1e6 + v / 1e3; }
        else if (mPromo(m)) v = mPromo(m) === QUEEN ? 9e6 : -5e6;
        else if (m === this.k1[ply]) v = 8e6; else if (m === this.k2[ply]) v = 7e6;
        else v = this.hist[b[m & 127] << 7 | mTo(m)];
        sc[i] = v;
      }
    }
    pick(ply, i) {
      const ms = this.ml[ply], sc = this.sc[ply]; let k = i;
      for (let j = i + 1; j < ms.length; j++) if (sc[j] > sc[k]) k = j;
      if (k !== i) { const m = ms[i], s = sc[i]; ms[i] = ms[k]; sc[i] = sc[k]; ms[k] = m; sc[k] = s; }
      return ms[i];
    }
    upPv(ply, m) {
      const a = this.pv[ply], c = this.pv[ply + 1]; a[ply] = m;
      const n = this.pl[ply + 1]; for (let i = ply + 1; i < n; i++) a[i] = c[i];
      this.pl[ply] = n;
    }
    tick() { if ((++this.nodes & 1023) === 0 && Date.now() > this.end) throw STOP; }
    q(alpha, beta, ply) {
      this.tick(); this.pl[ply] = ply;
      const p = this.p, chk = p.inCheck();
      if (ply > 100) return this.ev(p);
      let best = -INF;
      if (!chk) { best = this.ev(p); if (best >= beta) return best; if (best > alpha) alpha = best; }
      const stand = best;
      p.gen(this.ml[ply], !chk); this.order(ply, 0);
      let n = 0;
      for (let i = 0; i < this.ml[ply].length; i++) {
        const m = this.pick(ply, i);
        if (!chk) {
          if (this.sc[ply][i] < 0) break; // verlustbringende Schlagzüge
          if (!mPromo(m) && stand + VAL[p.b[mTo(m)] & 7 || 1] + 180 < alpha) continue;
        }
        if (!p.make(m)) continue;
        n++;
        const s = -this.q(-beta, -alpha, ply + 1); p.unmake();
        if (s > best) { best = s; if (s > alpha) { alpha = s; this.upPv(ply, m); if (s >= beta) return s; } }
      }
      if (chk && !n) return -MATE + ply;
      return best;
    }
    s(depth, alpha, beta, ply, nul) {
      const p = this.p; this.pl[ply] = ply;
      if (ply) {
        if (p.half >= 100 || p.reps() > 1 || p.insufficient()) return 0;
        alpha = Math.max(alpha, -MATE + ply); beta = Math.min(beta, MATE - ply - 1); if (alpha >= beta) return alpha;
      }
      const chk = p.inCheck();
      if (chk && ply < 60) depth++;
      if (depth <= 0) return this.q(alpha, beta, ply);
      if (ply > 100) return p.evaluate();
      this.tick();
      const pvn = beta - alpha > 1, h = p.hl & TTM; let ttm = 0;
      if (this.tf[h] && this.tl[h] === p.hl && this.th[h] === p.hh) {
        ttm = this.tmv[h];
        if (!pvn && this.td[h] >= depth) {
          let v = this.ts[h]; if (v > MATE_T) v -= ply; else if (v < -MATE_T) v += ply;
          const f = this.tf[h]; if (f === 1 || (f === 2 && v >= beta) || (f === 3 && v <= alpha)) return v;
        }
      }
      let ev = 0;
      if (!chk && !pvn && Math.abs(beta) < MATE_T) {
        ev = this.ev(p);
        if (depth < 4 && ev - 90 * depth >= beta) return ev;
        if (nul && depth > 2 && ev >= beta && this.pieces()) {
          p.makeNull(); let v;
          try { v = -this.s(depth - 3 - (depth > 6 ? 1 : 0), -beta, -beta + 1, ply + 1, false); } finally { if (!this.dead) p.unmake(); }
          if (v >= beta) return Math.abs(v) > MATE_T ? beta : v;
        }
      }
      if (!ttm && depth > 4 && !chk) depth--;
      p.gen(this.ml[ply], false); this.order(ply, ttm);
      let best = -INF, bm = 0, n = 0; const a0 = alpha;
      for (let i = 0; i < this.ml[ply].length; i++) {
        const m = this.pick(ply, i), sc = this.sc[ply][i], quiet = !(mFlags(m) & F_CAP) && !mPromo(m), pc = p.b[m & 127];
        if (!p.make(m)) continue;
        n++;
        const gives = p.inCheck();
        if (!pvn && !chk && !gives && best > -MATE_T && depth < 5 && ((quiet && sc < 7e6 && n > 4 + depth * depth * 2) || (!quiet && sc < 0 && depth < 4 && n > 1))) { p.unmake(); continue; }
        if (quiet && !pvn && !chk && !gives && depth < 4 && n > 3 && ev + 110 * depth < alpha && best > -MATE_T) { p.unmake(); continue; }
        let v;
        if (n === 1) v = -this.s(depth - 1, -beta, -alpha, ply + 1, true);
        else {
          let r = quiet && !chk && !gives && sc < 7e6 ? this.lmr[Math.min(depth, 63)][Math.min(n, 219)] : 0;
          if (r && pvn) r--;
          v = -this.s(depth - 1 - r, -alpha - 1, -alpha, ply + 1, true);
          if (r && v > alpha) v = -this.s(depth - 1, -alpha - 1, -alpha, ply + 1, true);
          if (v > alpha && v < beta) v = -this.s(depth - 1, -beta, -alpha, ply + 1, true);
        }
        p.unmake();
        if (v > best) {
          best = v; bm = m;
          if (v > alpha) {
            alpha = v; this.upPv(ply, m);
            if (v >= beta) {
              if (quiet) {
                if (this.k1[ply] !== m) { this.k2[ply] = this.k1[ply]; this.k1[ply] = m; }
                const x = pc << 7 | mTo(m); this.hist[x] += depth * depth; if (this.hist[x] > 5e6) for (let j = 0; j < this.hist.length; j++) this.hist[j] >>= 1;
              }
              break;
            }
          }
        }
      }
      if (!n) return chk ? -MATE + ply : 0;
      let v = best; if (v > MATE_T) v += ply; else if (v < -MATE_T) v -= ply;
      this.tl[h] = p.hl; this.th[h] = p.hh; this.tmv[h] = bm; this.ts[h] = v; this.td[h] = Math.min(depth, 100); this.tf[h] = best >= beta ? 2 : best > a0 ? 1 : 3;
      return best;
    }
    pieces() { const p = this.p, c = p.side; for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } const x = p.b[s]; if (x && x >> 3 === c && (x & 7) > 1 && (x & 7) < 6) return true; } return false; }

    /* Liefert { depth, nodes, lines:[{move, score, pv}] }, Wertung aus Sicht der Seite am Zug.
       opt: time (ms), depth, multi (Anzahl Varianten), only (nur diese Züge), margin (alle Züge, genau nur nahe am besten) */
    analyze(pos, opt) {
      this.p = pos; this.nodes = 0; this.end = Infinity; this.dead = false;
      this.k1.fill(0); this.k2.fill(0); for (let i = 0; i < this.hist.length; i++) this.hist[i] >>= 3;
      let rm = opt.only || pos.legal(); const multi = Math.min(opt.multi || 1, rm.length);
      const out = { depth: 0, nodes: 0, lines: [] }; if (!rm.length) return out;
      const base = pos.st.length, start = Date.now(), maxD = opt.depth || 40;
      let list = rm.map(m => ({ move: m, score: -INF, pv: [m] }));
      try {
        for (let d = 1; d <= maxD; d++) {
          if (d === 2) this.end = start + (opt.time || 1e9);
          const done = [];
          if (opt.margin) { // jeden Zug einmal bewerten; was mehr als margin zurückliegt, nur als Schranke
            let top = -INF;
            for (const e of list) {
              pos.make(e.move); const lo = top === -INF ? -INF : top - opt.margin;
              const v = -this.s(d - 1, -INF, -lo, 1, true); pos.unmake();
              done.push({ move: e.move, score: Math.max(v, lo), pv: [e.move, ...this.pv[1].slice(1, this.pl[1])] }); if (v > top) top = v;
            }
          } else for (let k = 0; k < multi; k++) {
            let alpha = -INF, best = null; const pre = out.lines[k];
            for (const e of list) {
              if (done.some(x => x.move === e.move)) continue;
              pos.make(e.move);
              let v;
              if (!best) {
                if (d > 4 && pre && pre.move === e.move && Math.abs(pre.score) < 2000) { const lo = pre.score - 35, hi = pre.score + 35; v = -this.s(d - 1, -hi, -lo, 1, true); if (v <= lo || v >= hi) v = -this.s(d - 1, -INF, INF, 1, true); }
                else v = -this.s(d - 1, -INF, INF, 1, true);
              }
              else { v = -this.s(d - 1, -alpha - 1, -alpha, 1, true); if (v > alpha) v = -this.s(d - 1, -INF, -alpha, 1, true); }
              pos.unmake();
              if (!best || v > alpha) { alpha = v; best = { move: e.move, score: v, pv: [e.move, ...this.pv[1].slice(1, this.pl[1])] }; }
            }
            done.push(best);
          }
          done.sort((a, b) => b.score - a.score);
          out.lines = done; out.depth = d;
          list = [...done, ...list.filter(e => !done.some(x => x.move === e.move))];
          if (Math.abs(done[0].score) > MATE_T && MATE - Math.abs(done[0].score) <= d) break;
          if (Date.now() - start > (opt.time || 1e9) * .65) break;
        }
      } catch (e) {
        if (e !== STOP) throw e;
        while (pos.st.length > base) pos.unmake();
      }
      out.nodes = this.nodes; out.ms = Date.now() - start;
      return out;
    }
  }
  // Startstellung plus Zugliste (UCI) → Stellung mit vollständiger Vorgeschichte
  function replay(fen, moves) { const p = new Pos(fen); for (const u of moves) { const m = p.find(u); if (!m) throw new Error('Ungültiger Zug ' + u); p.make(m); } return p; }

  root.Chess = { Pos, Search, replay, START, VAL, MATE, MATE_T, INF, TERMS, mFrom, mTo, mPromo, mFlags, uci, sqName, sqOf, F_CAP, F_DBL, F_EP, F_CASTLE, DIRS };
}
if (typeof module !== 'undefined') module.exports = ChessEngine;
