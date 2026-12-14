/* ---------- live duels over a WebSocket to our own server (the same one that runs the bot) ---------- */
const NET = {
  ws: null, state: 'idle', peer: '', room: null, peers: new Map(), slow: false, err: '', tries: 0, timer: 0, pingT: 0, lag: 0,
  bot: '', app: '', queue: [], handlers: {},
  base() { return String(window.SD_SERVER || location.origin).replace(/\/+$/, ''); },
  on(ev, fn) { this.handlers[ev] = fn; },
  emit(ev, ...a) { const f = this.handlers[ev]; if (f) { try { f(...a); } catch (e) { console.error(e); } } },
  connect() {
    if (this.ws && (this.state === 'wait' || this.state === 'on')) return;
    if (!/^https?:/.test(this.base())) { this.state = 'off'; this.emit('state'); return; }
    this.state = 'wait'; this.slow = false; this.err = ''; this.emit('state');
    let ws;
    try { ws = new WebSocket(this.base().replace(/^http/, 'ws') + '/ws'); } catch (e) { this.state = 'off'; this.emit('state'); return; }
    this.ws = ws;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (this.ws === ws && this.state === 'wait') { this.slow = true; this.emit('state'); } }, 6000);
    ws.onopen = () => { this.sendNow({ t: 'hello', initData: TG.initData || '', nick: safeName(S.fx.me.name) || '' }); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } this.got(m); };
    ws.onclose = ev => {
      if (this.ws !== ws) return;
      this.ws = null; clearInterval(this.pingT);
      const hadRoom = !!this.room;
      this.room = null; this.peers.clear();
      if (ev.code === 4001) this.err = 'auth';
      this.state = 'off'; this.emit('state');
      if (hadRoom) this.emit('peers');
      // try again by itself a few times (a free server may have been asleep)
      if (this.err !== 'auth' && this.tries < 4 && S.view === 'online') { this.tries++; setTimeout(() => { if (S.view === 'online' && this.state === 'off') this.connect(); }, 1500 * this.tries); }
    };
    ws.onerror = () => {};
  },
  sendNow(m) { try { if (this.ws && this.ws.readyState === 1) { this.ws.send(JSON.stringify(m)); return true; } } catch (e) {} return false; },
  send(m) { if (this.state === 'on') return this.sendNow(m); this.queue.push(m); if (this.queue.length > 20) this.queue.shift(); this.connect(); return false; },
  got(m) {
    switch (m.t) {
      case 'hi':
        this.state = 'on'; this.tries = 0; this.slow = false; this.peer = m.peer; this.bot = m.bot || ''; this.app = m.app || '';
        clearTimeout(this.timer); clearInterval(this.pingT);
        this.pingT = setInterval(() => this.sendNow({ t: 'ping', at: Date.now() }), 15000);
        { const q = this.queue.splice(0); for (const x of q) this.sendNow(x); }
        this.emit('state'); break;
      case 'pong': this.lag = Math.max(0, Date.now() - (+m.at || 0)); break;
      case 'room':
        this.room = { code: m.code, host: !!m.host, watch: !!m.watch, link: m.link || '', group: !!m.group };
        this.peers.clear(); for (const p of m.peers || []) this.peers.set(p.peer, { peer: p.peer, host: !!p.host, pres: p.pres || {}, nm: p.nm || '', tg: !!p.tg });
        this.emit('room'); this.emit('peers'); break;
      case 'peer+': if (!this.room) break; if (!m.watch) this.peers.set(m.peer, { peer: m.peer, host: !!m.host, pres: m.pres || {}, nm: m.nm || '', tg: !!m.tg }); this.emit('peers'); break;
      case 'peer-': this.peers.delete(m.peer); this.emit('peers'); break;
      case 'host': if (this.room) { this.room.host = true; const me = this.peers.get(this.peer); if (me) me.host = true; for (const p of this.peers.values()) p.host = p.peer === this.peer; } this.emit('peers'); break;
      case 'p': { const p = this.peers.get(m.peer); if (!p || !m.d) break; for (const [k, v] of Object.entries(m.d)) { if (v === null) delete p.pres[k]; else p.pres[k] = v; } this.emit('pres', p); break; }
      case 'emo': this.emit('emo', m.peer, m.k); break;
      case 'left': this.room = null; this.peers.clear(); this.emit('peers'); break;
      case 'err': this.err = m.e; this.emit('err', m.e); break;
    }
  },
  /* presence: a small object the other phone sees; null removes a key */
  pres(patch) {
    if (!this.room) return;
    const me = this.peers.get(this.peer);
    if (me) for (const [k, v] of Object.entries(patch)) { if (v === null) delete me.pres[k]; else me.pres[k] = v; }
    this.sendNow({ t: 'p', d: patch });
  },
  others() { return [...this.peers.values()].filter(p => p.peer !== this.peer); },
  create() { this.send({ t: 'create' }); },
  join(code, create, sp) { this.send({ t: 'join', code, create: !!create, sp: sp || '' }); },
  leave() { if (this.room) this.sendNow({ t: 'leave' }); this.room = null; this.peers.clear(); },
  nick(n) { this.sendNow({ t: 'nick', nick: n }); },
  emote(k) { this.sendNow({ t: 'emo', k }); },
  result(mid, w, s) { this.sendNow({ t: 'res', mid, w, s }); },
  async post(path, body) {
    const r = await fetch(this.base() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ initData: TG.initData || '' }, body)) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'http ' + r.status);
    return j;
  },
  async config() { if (this.cfg) return this.cfg; try { const r = await fetch(this.base() + '/api/config'); this.cfg = await r.json(); if (this.cfg.bot) this.bot = this.cfg.bot; if (this.cfg.app) this.app = this.cfg.app; } catch (e) { this.cfg = {}; } return this.cfg; },
  /* a t.me link that opens this game straight into something */
  appLink(param) {
    const u = this.bot; if (!u) return '';
    const q = param ? '?startapp=' + encodeURIComponent(param) : '';
    return this.app ? `https://t.me/${u}/${this.app}${q}` : `https://t.me/${u}${q || '?startapp'}`;
  }
};
