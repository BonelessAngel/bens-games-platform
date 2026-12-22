// Online-Partien über die Räume-Schnittstelle von bens-games.de (docs/raeume-api.md der Plattform).
// Der Server ist nur ein Briefkasten: Beide Geräte wenden dieselben Aktionen in derselben Reihenfolge an
// und kommen so zum selben Spielstand. Ungültiges ignorieren beide gleich.
function ChessNet(root) {
  const { Pos, replay } = root.Chess, TCS = [[0, 0], [3, 2], [5, 0], [10, 0], [15, 10]];
  const SAY = ['Viel Glück!', 'Guter Zug!', 'Ups!', 'Puh, knapp!', 'Danke fürs Spiel!'];
  const LAG = 4000, GONE = 90000;

  // ---------- Spielstand aus Aktionen ----------
  function newGame(s, n, white, at) { return { n, white, moves: [], pos: new Pos(), clk: TCS[s.tc][0] ? [TCS[s.tc][0] * 6e4, TCS[s.tc][0] * 6e4] : null, last: at, over: null, offer: null, offered: [-99, -99], again: [] }; }
  /** room.settings.color: 0 = Raum-Ersteller hat Weiß, 1 = Schwarz, sonst entscheidet der Startwert des Servers. */
  function create(room, seats) {
    const st = room.settings || {}, tc = +(/^schach-(\d)$/.exec(room.mode) || [])[1], s = { tc: TCS[tc] ? tc : 0, seats, talk: null };
    const w = st.color === 0 ? 0 : st.color === 1 ? 1 : room.seed & 1; s.g = newGame(s, 0, seats[w], 0); return s;
  }
  const colorOf = (s, seat) => seat === s.g.white ? 0 : 1, seatOf = (s, c) => c === 0 ? s.g.white : s.seats.find(x => x !== s.g.white), foeOf = (s, seat) => s.seats.find(x => x !== seat);
  function apply(s, a) {
    const d = a.data || {}, g = s.g, at = Date.parse(a.at) || 0, seat = a.seat; if (!s.seats.includes(seat)) return false;
    if (d.t === 'e') { if (!SAY[d.i]) return false; s.talk = { seat, i: d.i, seq: a.seq }; return true; }
    if (d.g !== g.n) return false; const side = g.pos.side, turn = seatOf(s, side), foe = foeOf(s, seat), diff = Math.max(0, at - g.last), end = (kind, win) => { g.over = { kind, win }; g.offer = null; return true; };
    // Wer auf Zeit gewinnt, braucht noch genug Figuren zum Mattsetzen
    const flag = () => { g.clk[side] = 0; return g.pos.insufficient() ? end('material', null) : end('time', foeOf(s, turn)); };
    if (d.t === 'r') { if (!g.over || g.again.includes(seat)) return false; g.again.push(seat); if (g.again.length === 2) s.g = newGame(s, g.n + 1, foeOf(s, g.white), at); return true; }
    if (g.over) return false;
    if (d.t === 'm') {
      if (d.n !== g.moves.length || seat !== turn || typeof d.u !== 'string') return false; const m = g.pos.find(d.u); if (!m) return false;
      if (g.clk && d.n) {
        // Das Gerät meldet die Bedenkzeit; der Server-Zeitstempel begrenzt sie, damit Verzögerungen niemandem schaden
        const ms = Number.isFinite(d.ms) ? Math.min(diff + 1000, Math.max(d.ms, diff - LAG, 0)) : diff; if (ms >= g.clk[side]) return flag(); g.clk[side] += TCS[s.tc][1] * 1000 - ms;
      }
      g.pos.make(m); g.moves.push(d.u); g.last = at; if (g.offer === foe) g.offer = null;
      const r = g.pos.result(); if (r) end(r, r === 'mate' ? seat : null); return true;
    }
    if (d.t === 's') return end('resign', foe);
    if (d.t === 'd') { if (g.offer === foe) return end('agreed', null); if (g.moves.length < 2 || g.offer === seat || g.moves.length - g.offered[seat === g.white ? 0 : 1] < 6) return false; g.offer = seat; g.offered[seat === g.white ? 0 : 1] = g.moves.length; return true; }
    if (d.t === 'x') { if (g.offer !== foe) return false; g.offer = null; return true; }
    if (d.t === 'f') return g.clk && g.moves.length && (seat === turn ? diff + 1000 : diff - LAG) >= g.clk[side] ? flag() : false;
    if (d.t === 'g') return seat !== turn && diff >= GONE ? end('gone', seat) : false;
    return false;
  }

  // ---------- Verbindung ----------
  const KEY = 'schach:raum';
  function client({ fetchImpl = (...a) => fetch(...a), store = root.sessionStorage, base = '/api/games/schach/rooms/' } = {}) {
    let ses = null, csrf; try { ses = JSON.parse(store.getItem(KEY)); } catch (e) {}
    const keep = () => { try { ses ? store.setItem(KEY, JSON.stringify(ses)) : store.removeItem(KEY); } catch (e) {} };
    async function raw(url, o = {}) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
      try { const r = await fetchImpl(url, { credentials: 'same-origin', cache: 'no-store', ...o, signal: c.signal }); return { status: r.status, date: Date.parse(r.headers.get('date')) || 0, body: await r.json().catch(() => null) }; }
      catch (e) { return { status: 0, date: 0, body: null }; } finally { clearTimeout(t); }
    }
    async function call(path, body, again) {
      const h = {}; if (ses) h['X-Room-Token'] = ses.token;
      if (body) { h['Content-Type'] = 'application/json'; if (csrf === undefined) { const me = await raw('/api/account/me'); if (me.status) csrf = (me.body && me.body.csrf) || null; } if (csrf) h['X-CSRF-Token'] = csrf; }
      const r = await raw(base + path, body ? { method: 'POST', headers: h, body: JSON.stringify(body) } : { headers: h });
      if (r.status === 403 && r.body && r.body.error === 'csrf' && !again) { csrf = undefined; return call(path, body, true); }
      if (r.status !== 200 || !r.body) { const e = new Error('Netz'); e.status = r.status; e.code = (r.body && r.body.error) || (r.status === 200 || r.status === 404 ? 'no_server' : 'offline'); throw e; }
      return { ...r.body, date: r.date };
    }
    const enter = async (p, b) => { ses = null; const r = await call(p, b); ses = { code: r.room.code, seat: r.you.seat, token: r.you.token }; keep(); return r; };
    return {
      session: () => ses, forget() { ses = null; keep(); },
      create: (tc, color) => enter('create', { max_players: 2, visibility: 'private', mode: 'schach-' + tc, settings: { color } }),
      quick: tc => enter('quick', { max_players: 2, mode: 'schach-' + tc }), join: code => enter('join', { code }),
      poll: after => call(`poll?code=${ses.code}&after=${after}`), start: () => call('start', {}), act: data => call('action', { data }),
      async leave() { try { await call('leave', {}); } catch (e) {} ses = null; keep(); }
    };
  }
  root.Net = { create, apply, client, colorOf, seatOf, foeOf, SAY, TCS, GONE, LAG };
}
if (typeof module !== 'undefined') module.exports = ChessNet;
