/* ---------- sound: everything synthesized, nothing downloaded ---------- */
const AU = {
  ctx: null, out: null, mus: null, on: true, music: true, musT: 0, step: 0, playing: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = this.on ? .8 : 0; this.out.connect(this.ctx.destination);
      this.mus = this.ctx.createGain(); this.mus.gain.value = .22; this.mus.connect(this.out);
      const n = this.ctx.sampleRate; this.noise = this.ctx.createBuffer(1, n, n); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
  },
  set(on) { this.on = on; if (this.out) this.out.gain.setTargetAtTime(on ? .8 : 0, this.ctx.currentTime, .02); },
  tone(f, d, type, vol, slide, when, dest) {
    if (!this.ctx) return; const c = this.ctx, t = (when || c.currentTime);
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g); g.connect(dest || this.out); o.start(t); o.stop(t + d + .05);
  },
  hiss(d, f0, f1, vol, q, when, type) {
    if (!this.ctx) return; const c = this.ctx, t = when || c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noise; const bp = c.createBiquadFilter(); bp.type = type || 'bandpass'; bp.Q.value = q || 1.2;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    s.connect(bp); bp.connect(g); g.connect(this.out); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  },
  sfx(k, x) {
    if (!this.ctx || !this.on) return;
    switch (k) {
      case 'throw': this.hiss(.22, 700, 2600, .32, 1.6); break;
      case 'big': this.hiss(.35, 300, 1400, .45, 1); this.tone(90, .3, 'sine', .3, 50); break;
      case 'hit': this.hiss(.18, 1800, 300, .5, .8, 0, 'lowpass'); this.tone(150, .16, 'sine', .45, 60); break;
      case 'head': this.tone(520, .22, 'square', .12, 160); this.tone(760, .14, 'triangle', .14, 1400); this.hiss(.15, 2000, 400, .4, .8, 0, 'lowpass'); break;
      case 'wall': this.hiss(.24, 900, 200, .4, .7, 0, 'lowpass'); break;
      case 'ground': this.hiss(.12, 600, 200, .18, .7, 0, 'lowpass'); break;
      case 'pop': this.tone(900, .08, 'square', .1, 300); this.hiss(.08, 3000, 800, .3, 1); break;
      case 'gift': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, .3, 'triangle', .14, 0, this.ctx.currentTime + i * .06)); break;
      case 'freeze': for (let i = 0; i < 6; i++) this.tone(1800 + Math.random() * 1400, .25, 'sine', .07, 0, this.ctx.currentTime + i * .04); this.hiss(.5, 5000, 2000, .2, 3); break;
      case 'shield': this.tone(660, .4, 'sine', .2, 990); break;
      case 'block': this.tone(1200, .25, 'triangle', .2, 600); this.tone(1800, .2, 'sine', .1); break;
      case 'tea': this.tone(440, .15, 'sine', .15, 660); this.tone(660, .25, 'sine', .15, 880, this.ctx.currentTime + .12); break;
      case 'duck': this.tone(300, .08, 'sine', .12, 200); break;
      case 'tick': this.tone(880, .08, 'square', .08); break;
      case 'go': this.tone(1320, .35, 'square', .1); this.tone(660, .35, 'triangle', .14); break;
      case 'ko': this.tone(200, .7, 'sawtooth', .16, 50); this.hiss(.6, 1200, 100, .4, .6, 0, 'lowpass'); break;
      case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .35, 'triangle', .16, 0, this.ctx.currentTime + i * .13)); break;
      case 'click': this.tone(700, .05, 'triangle', .1); break;
      case 'whoosh': this.hiss(.7, 500, 2600, .16, 1.4, 0, 'bandpass'); break;
      case 'emo': this.tone(880, .08, 'sine', .12, 1320); this.tone(1320, .1, 'sine', .08, 1760, this.ctx.currentTime + .07); break;
      case 'coin': this.tone(1568, .09, 'square', .06); this.tone(2093, .18, 'square', .06, 0, this.ctx.currentTime + .08); break;
      case 'boom': this.hiss(.5, 400, 60, .35, .5, 0, 'lowpass'); for (let i = 0; i < 5; i++) this.hiss(.08, 4000, 2000, .08, 2, this.ctx.currentTime + .15 + i * .05); break;
    }
  },
  /* a short original jingle loop, 4 bars, scheduled ahead */
  tick() {
    if (!this.ctx || !this.playing || !this.music || !this.on) return;
    const c = this.ctx, spb = 60 / 132 / 2; // eighth notes
    if (this.musT < c.currentTime) this.musT = c.currentTime + .05;
    const mel = [76, 0, 79, 76, 74, 0, 72, 74, 76, 0, 76, 79, 81, 79, 76, 0, 77, 0, 81, 77, 76, 0, 74, 76, 74, 72, 71, 72, 74, 0, 0, 0];
    const bas = [48, 55, 52, 55, 45, 52, 48, 52, 41, 48, 45, 48, 43, 50, 47, 50];
    while (this.musT < c.currentTime + .25) {
      const s = this.step % 32, t = this.musT, hz = m => 440 * Math.pow(2, (m - 69) / 12);
      if (mel[s]) { this.tone(hz(mel[s]), .32, 'triangle', .22, 0, t, this.mus); this.tone(hz(mel[s] + 12), .2, 'sine', .07, 0, t, this.mus); }
      if (s % 2 === 0) this.tone(hz(bas[(s / 2) | 0]), .3, 'sine', .28, 0, t, this.mus);
      if (s % 2 === 1) { const sb = c.createBufferSource(); sb.buffer = this.noise; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000; const g = c.createGain(); g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); sb.connect(hp); hp.connect(g); g.connect(this.mus); sb.start(t, Math.random()); sb.stop(t + .06); }
      if (s % 8 === 0) { this.tone(2093, .5, 'sine', .05, 0, t, this.mus); this.tone(2637, .5, 'sine', .03, 0, t + .02, this.mus); }
      this.musT += spb; this.step++;
    }
  }
};
const buzz = ms => { try { if (typeof tgHaptic === 'function' && tgHaptic(ms)) return; if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

/* ---------- the duel ---------- */
const H = 720, GND = 600, GRAV = 1500;
const LV = [
  { err: .12, react: .12, think: [1.5, 2.6], giftP: .12, lob: .15, head: .25 },
  { err: .06, react: .45, think: [1.0, 1.75], giftP: .35, lob: .35, head: .45 },
  { err: .028, react: .72, think: [.62, 1.12], giftP: .55, lob: .5, head: .6 }
];
let GM = null;
let VIEW = { s: 1, ox: 0, oy: 0, cw: 0, ch: 0, dpr: 1, W: 1280 };
const cv = document.getElementById('stage'), ctx = cv.getContext('2d');
const bgCv = document.createElement('canvas');
let bgKey = '';

function newPlayer(i, cfg) {
  return {
    i, team: i, dir: i ? -1 : 1, x: 0, name: cfg.name, f: cfg.f, ctrl: cfg.ctrl, lvl: cfg.lvl || 0, bot: !!cfg.bot,
    hp: 100, hpShow: 100, duck: 0, duckT: 0, duckCD: 0, cd: 0, power: '', shieldT: 0, freezeT: 0, hitT: 0, happyT: 0, splats: [],
    armA: .6, armT: 0, aiming: false, aimA: .7, aimP: 0, lean: 0, holding: true, giant: false, blink: 0, blinkT: 2 + Math.random() * 3,
    dead: false, deadT: 0, keyCh: false, keyT: 0, brain: { next: 1.2, seen: new Set() }, windV: 0, qozonT: 0, emo: null
  };
}
/* cfg: {mode, players:[{name,f,ctrl,lvl,bot}], seed, onEnd, chal, online} */
function startMatch(cfg) {
  const seed = cfg.seed || (Math.random() * 2 ** 31) | 0;
  GM = {
    mode: cfg.mode, cfg, seed, rnd: mulberry(seed), brnd: mulberry(seed ^ 0x5bd1e995), t: 0, real: 0, ts: 1, slowT: 0,
    round: 0, wins: [0, 0], phase: 'count', phaseT: 0, roundT: 60, wind: 0, balls: [], parts: [], pops: [], gifts: [], giftN: 0, nextGift: 6,
    players: cfg.players.map((p, i) => newPlayer(i, p)), walls: [{ x: 0, hp: 100, last: 0 }, { x: 0, hp: 100, last: 0 }],
    stats: [0, 1].map(() => ({ throws: 0, hits: 0, head: 0, gifts: 0, dmg: 0, ducks: 0, maxCombo: 0, taken: 0, clean: 0 })), combo: [0, 0], mods: cfg.mods || {}, ny: !!cfg.ny, rec: [], rec0: 0, koAt: -1,
    shake: 0, zoom: 1, zx: 0, zy: 0, sudden: false, over: false, fireworks: [], demo: cfg.mode === 'demo', ballId: 1, events: [], startedAt: Date.now()
  };
  layout();
  nextRound();
}
function placeFighters() {
  const W = VIEW.W;
  GM.players[0].x = W * .13; GM.players[1].x = W * .87;
  GM.walls[0].x = W * .245; GM.walls[1].x = W * .755;
}
function nextRound() {
  const g = GM; g.round++;
  g.balls = []; g.gifts = []; g.parts = g.parts.filter(p => p.kind === 'conf');
  const wr = mulberry(g.seed + g.round * 7919);
  g.wind = g.round === 1 ? (wr() * 2 - 1) * .5 : (wr() * 2 - 1);
  if (Math.abs(g.wind) < .12) g.wind = 0;
  if (g.mods.wind) g.wind = (g.wind < 0 ? -1 : 1) * clamp(Math.abs(g.wind) * 1.6 + .45, .55, 1.25);
  g.giftRnd = mulberry(g.seed + g.round * 104729); g.giftN = 0;
  g.nextGift = 5 + g.giftRnd() * 3;
  g.roundT = g.mods.fast ? 40 : 60; g.sudden = false; g.combo = [0, 0]; g.roundHit = [0, 0]; g.ts = 1; g.slowT = 0; g.zoom = 1;
  for (const p of g.players) Object.assign(p, { hp: 100, hpShow: 100, duck: 0, duckT: 0, duckCD: 0, cd: .4, power: '', shieldT: 0, freezeT: 0, hitT: 0, happyT: 0, splats: [], dead: false, deadT: 0, aiming: false, keyCh: false, holding: true, giant: false, qozonT: 0, emo: null });
  for (const w of g.walls) { w.hp = g.mods.nowall ? 0 : 100; w.last = 0; }
  for (const p of g.players) p.brain = { next: 1.4 + g.brnd(), seen: new Set() };
  placeFighters();
  g.phase = 'count'; g.phaseT = g.demo ? .2 : 2.6;
  if (typeof onRoundStart === 'function') onRoundStart();
}

/* where a fighter's hand is */
function handPos(p) { const parts = smParts(p, GND); return { x: parts[1].x + p.dir * 30, y: parts[1].y - 30 }; }
function speedRange() { return [380, Math.sqrt(.96 * VIEW.W * GRAV) * 1.1]; }
function throwBall(p, ang, pow, remote, rKind) {
  const g = GM; if (!g || g.phase !== 'play' || p.dead) return false;
  if (!remote && (p.cd > 0 || p.freezeT > 0)) return false;
  ang = clamp(ang, -.2, 1.42); pow = clamp(pow, 0, 1);
  const [v0, v1] = speedRange(), v = lerp(v0, v1, Math.pow(pow, .9));
  p.duckT = 0; p.duck = Math.min(p.duck, .3);
  const h = handPos(p);
  const kind = remote ? (rKind || '') : p.power === 'giant' || p.power === 'triple' || p.power === 'rocket' ? p.power : '';
  if (kind && !remote) p.power = '';
  const angs = kind === 'triple' ? [ang - .1, ang, ang + .1] : [ang];
  for (const a of angs) {
    const big = g.mods.giant && kind !== 'giant' && kind !== 'rocket';
    g.balls.push({ id: g.ballId++, x: h.x, y: h.y, vx: Math.cos(a) * v * p.dir, vy: -Math.sin(a) * v, r: kind === 'giant' ? 25 : kind === 'rocket' ? 13 : big ? 16 : 11, own: p.i, giant: kind === 'giant', rocket: kind === 'rocket', tr: (p.f && p.f.tr) | 0, dmgK: kind === 'giant' ? 1.9 : kind === 'rocket' ? 1.6 : kind === 'triple' ? .75 : big ? 1.3 : 1, alive: true, trail: [], age: 0, remote: !!remote, spin: Math.random() * TAU });
  }
  p.cd = g.mods.fast ? .33 : .55; p.armT = .35; p.holding = false; p.aiming = false; p.lean = -1;
  if (!g.demo) { AU.sfx(kind === 'giant' ? 'big' : kind === 'rocket' ? 'boom' : 'throw'); g.stats[p.i].throws += angs.length; }
  if (!remote && !g.demo && p.ctrl !== 'bot') buzz(kind ? 30 : 8);
  if (!remote && g.mode === 'online' && typeof onLocalThrow === 'function') onLocalThrow(p, ang, pow, kind);
  return true;
}
function duck(p, remote) {
  if (!GM || GM.phase !== 'play' || p.dead) return;
  if (!remote && (p.duckCD > 0 || p.freezeT > 0)) return;
  p.duckT = .9; p.duckCD = 1.3; p.aiming = false;
  if (!remote) GM.stats[p.i].ducks++;
  if (!GM.demo) AU.sfx('duck');
}

/* trajectory step shared by real balls, previews and the bot */
function stepBall(b, dt, wind) { b.vx += wind * 260 * dt; b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
function simulateTo(x0, y0, vx, vy, tx, dir, wind) {
  const b = { x: x0, y: y0, vx, vy }; const dt = 1 / 120;
  for (let i = 0; i < 600; i++) { stepBall(b, dt, wind); if ((b.x - tx) * dir >= 0) return b.y; if (b.y > GND + 40) return 9999; }
  return 9999;
}
function solveThrow(p, tx, ty, ang) {
  const h = handPos(p), [v0, v1] = speedRange(); let lo = v0, hi = v1 * 1.05;
  for (let i = 0; i < 22; i++) {
    const v = (lo + hi) / 2, y = simulateTo(h.x, h.y, Math.cos(ang) * v * p.dir, -Math.sin(ang) * v, tx, p.dir, GM.wind);
    if (y > ty) lo = v; else hi = v;
  }
  const v = (lo + hi) / 2; return clamp((v - v0) / (v1 - v0), 0, 1) ** (1 / .9);
}

/* the bot */
function botThink(p, dt) {
  const g = GM, L = LV[p.lvl], o = g.players[1 - p.i], b = p.brain, R = g.brnd;
  // dodge
  if (p.duckCD <= 0 && p.freezeT <= 0) {
    for (const ball of g.balls) {
      if (!ball.alive || ball.own === p.i || b.seen.has(ball.id)) continue;
      const dist = Math.abs(ball.x - p.x); if (dist > 520) continue;
      b.seen.add(ball.id);
      if (R() < L.react && willHit(ball, p, .6)) { duck(p); break; }
    }
  }
  if (b.fire) { b.fire.t -= dt; if (b.fire.t <= 0) { const f = b.fire; b.fire = null; if (p.freezeT <= 0) throwBall(p, f.a, f.p); else p.aiming = false; } return; }
  b.next -= dt;
  if (b.next > 0 || p.cd > 0 || p.freezeT > 0) return;
  b.next = lerp(L.think[0], L.think[1], R());
  let tx, ty, ang;
  const gift = g.gifts.find(q => q.alive && q.y > 80);
  if (gift && R() < L.giftP) { tx = gift.x + gift.vx * .6; ty = gift.y; ang = .5 + R() * .4; }
  else {
    const parts = smParts(o, GND), hidden = o.duck > .5 || g.walls[o.i].hp > 70;
    if (R() < L.lob || (hidden && R() < .6)) { ang = 1.1 + R() * .2; tx = o.x + o.dir * 6; ty = parts[1].y; }
    else { const head = R() < L.head; ang = .35 + R() * .35; tx = o.x; ty = head ? parts[2].y : parts[1].y + 8; }
  }
  let pow = solveThrow(p, tx, ty, ang);
  const n = () => (R() + R() + R() - 1.5) / 1.5;
  pow = clamp(pow * (1 + n() * L.err), 0, 1); ang += n() * L.err * .5;
  p.aiming = true; p.aimA = ang; p.aimP = pow;
  b.fire = { t: .14, a: ang, p: pow };
}
function willHit(ball, p, horizon) {
  const b = { x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy }, parts = smParts(p, GND), dt = 1 / 60;
  for (let i = 0; i < horizon * 60; i++) {
    stepBall(b, dt, GM.wind);
    for (const q of parts) if ((b.x - q.x) ** 2 + (b.y - q.y) ** 2 < (q.r + ball.r) ** 2) return true;
    const w = GM.walls[p.i]; if (Math.abs(b.x - w.x) < WALL.w / 2 && b.y > GND - wallTop(w.hp)) return false;
    if (b.y > GND) return false;
  }
  return false;
}

/* effects */
function puff(x, y, n, sp, col, big) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (.3 + Math.random()); GM.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * .3, life: .5 + Math.random() * .5, max: 1, r: (big ? 5 : 2.5) + Math.random() * (big ? 7 : 4), c: col || '#fff', kind: 'snow' }); }
}
function popText(x, y, txt, c, size) { GM.pops.push({ x, y, txt, c: c || '#fff', life: 1.1, size: size || 38, vy: -60 }); }
function confetti(x, y, n) {
  const cols = ['#ff3d55', '#ffcf3f', '#2fc4ff', '#29e0a6', '#ff8bd8', '#fff'];
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = 150 + Math.random() * 380; GM.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: 1.6 + Math.random(), max: 2.6, r: 3 + Math.random() * 3, c: cols[i % cols.length], kind: 'conf', rot: Math.random() * TAU, vr: (Math.random() - .5) * 12 }); }
}
const POPC = ['#ffffff', '#ffcf3f', '#ff8bd8', '#2fc4ff', '#29e0a6'];

function applyHit(ball, p, part) {
  const g = GM, isRemoteVictim = g.mode === 'online' && p.ctrl === 'remote';
  ball.alive = false;
  const head = part === 2;
  puff(ball.x, ball.y, ball.giant ? 30 : 16, ball.giant ? 340 : 230, '#fff', ball.giant);
  if (p.shieldT > 0) {
    p.shieldT = 0; popText(p.x, 380, t('blocked'), '#ffcf3f', 36); AU.sfx('block'); confetti(ball.x, ball.y, 14);
    if (!isRemoteVictim && g.mode === 'online') onLocalState();
    return;
  }
  const cb = ++g.combo[ball.own]; g.roundHit[p.i]++;
  const dmg = Math.round((head ? 22 : 13) * ball.dmgK * (head && g.mods.heads ? 2 : 1) * (1 + .1 * Math.max(0, Math.min(cb, 7) - 2)));
  const sh = g.stats[ball.own]; sh.hits++; if (head) sh.head++; sh.dmg += dmg; sh.maxCombo = Math.max(sh.maxCombo, cb); g.stats[p.i].taken += dmg;
  if (cb >= 3 && !g.demo) { setTimeout(() => { if (GM === g) popText(g.players[ball.own].x, 300, t('combo', cb), cb >= 5 ? '#ff8bd8' : '#ffcf3f', 34 + Math.min(cb, 6) * 3); }, 180); if (cb === 3 || cb === 5) AU.sfx('gift'); }
  if (ball.rocket) { confetti(ball.x, ball.y, 50); if (!g.demo) AU.sfx('boom'); }
  if (typeof onHitFx === 'function') onHitFx(ball, p, head, cb);
  if (!g.demo) { AU.sfx(head ? 'head' : 'hit'); buzz(head ? 40 : 20); }
  const words = t('pops');
  popText(ball.x, ball.y - 30, head ? t('head') : words[(Math.random() * words.length) | 0], head ? '#ffcf3f' : POPC[(Math.random() * POPC.length) | 0], head ? 46 : 38);
  g.shake = Math.max(g.shake, ball.giant ? 22 : head ? 14 : 8);
  p.hitT = .45; p.happyT = 0; g.players[ball.own].happyT = .9;
  if (head && p.splats.length < 7) p.splats.push({ a: Math.random() * TAU, d: Math.random() * .7, s: .18 + Math.random() * .12 });
  if (isRemoteVictim) return; // their own device decides the damage
  p.hp = Math.max(0, p.hp - dmg);
  if (g.sudden) p.hp = 0;
  if (p.hp <= 0) { g.koAt = g.rec0 + g.rec.length; knockOut(p); }
  if (g.mode === 'online') onLocalState();
}
/* when only one person plays on this phone, their own win reads "You win!" */
function winName(g, p) { const own = g.players.filter(x => x.ctrl !== 'remote' && x.ctrl !== 'bot'); return own.length === 1 && own[0] === p ? t('you') : p.name; }
function knockOut(p) {
  const g = GM; if (p.dead) return;
  p.dead = true; p.deadT = 0; p.hp = 0;
  g.phase = 'ko'; g.phaseT = 2.6; g.slowT = Math.max(g.slowT, 1.1); g.ts = .22; g.zoom = 1.32; g.zx = p.x; g.zy = 470;
  if (!g.demo) { AU.sfx('ko'); buzz([60, 40, 80]); }
  puff(p.x, 470, 40, 360, '#fff', true);
  if (g.koAt < 0 || g.koAt < g.rec0 + g.rec.length - 5) g.koAt = g.rec0 + g.rec.length;
  if (g.mode === 'online' && p.ctrl !== 'remote') onLocalState(true);
}
function roundOver(winner) {
  const g = GM;
  if (winner >= 0) { g.wins[winner]++; if (!g.roundHit[winner]) g.stats[winner].clean++; }
  g.phase = 'roundEnd'; g.phaseT = g.demo ? 2 : 2.4;
  const done = g.wins[0] === 2 || g.wins[1] === 2;
  if (!g.demo) {
    if (winner >= 0) showBanner(done ? t('winner', winName(g, g.players[winner])) : t('roundWin', winName(g, g.players[winner])), done ? '' : t('score', g.wins[0], g.wins[1]));
    else showBanner(t('draw'));
    if (winner >= 0) { AU.sfx(done ? 'win' : 'gift'); confetti(g.players[winner].x, 380, 60); }
  }
  if (done) { g.over = true; g.phase = 'over'; g.phaseT = g.demo ? 3 : 2.6; g.winner = winner; for (let i = 0; i < 6; i++) g.fireworks.push({ t: i * .35 }); }
}
function hitTest(b) {
  const g = GM;
  for (const p of g.players) {
    if (p.i === b.own || p.dead) continue;
    const parts = smParts(p, GND);
    for (let k = 2; k >= 0; k--) { const q = parts[k]; if ((b.x - q.x) ** 2 + (b.y - q.y) ** 2 < (q.r + b.r * .85) ** 2) { applyHit(b, p, k); return; } }
    if (p.shieldT > 0 && Math.abs(b.x - p.x) < 70 && b.y > parts[2].y - 50) { applyHit(b, p, 1); return; }
  }
  const v = g.players[1 - b.own];
  if (v.qozonT > 0 && Math.abs(b.x - qozonX(v)) < 40 + b.r && b.y > GND - 360 && !b.rocket) {
    b.alive = false; g.combo[b.own] = 0; puff(b.x, b.y, 14, 160, '#ffffff', true);
    if (!g.demo) { popText(b.x, b.y - 20, t('melted'), '#ffe3a3', 30); AU.sfx('tea'); }
    return;
  }
  for (let i = 0; i < 2; i++) {
    if (i === b.own) continue;
    const w = g.walls[i], top = GND - wallTop(w.hp);
    if (w.hp > 0 && Math.abs(b.x - w.x) < WALL.w / 2 + b.r * .6 && b.y > top - b.r * .4) {
      b.alive = false; g.combo[b.own] = 0; puff(b.x, b.y, b.giant ? 26 : 12, 220, '#f2f7ff', b.giant);
      if (!(g.mode === 'online' && g.players[i].ctrl === 'remote')) { w.hp = Math.max(0, w.hp - (b.giant ? 45 : 10)); w.last = 0; }
      if (!g.demo) AU.sfx('wall'); g.shake = Math.max(g.shake, b.giant ? 12 : 4);
      return;
    }
  }
  for (const q of g.gifts) {
    if (!q.alive) continue;
    if ((b.x - q.x) ** 2 + (b.y - q.y) ** 2 < (30 + b.r) ** 2 || (b.x - q.x) ** 2 + (b.y - (q.y - 56)) ** 2 < (24 + b.r) ** 2) { claimGift(q, g.players[b.own], false); b.alive = false; return; }
  }
  if (b.y > GND + 4) { b.alive = false; g.combo[b.own] = 0; puff(b.x, GND, 8, 150); if (!g.demo) AU.sfx('ground'); }
  if (b.x < -200 || b.x > VIEW.W + 200 || b.y > H + 50) b.alive = false;
}
function claimGift(q, p, remote) {
  const g = GM; if (!q.alive) return; q.alive = false;
  const o = g.players[1 - p.i];
  confetti(q.x, q.y, 36); puff(q.x, q.y - 56, 10, 160, '#ff8bd8');
  if (!g.demo) { AU.sfx('pop'); setTimeout(() => AU.sfx('gift'), 90); }
  g.stats[p.i].gifts++; g.stats[p.i]['g_' + q.type] = (g.stats[p.i]['g_' + q.type] || 0) + 1;
  const nm = t('g')[q.type][0];
  popText(q.x, q.y + 20, nm, GIFT_COL[q.type], 32);
  const localP = !(g.mode === 'online' && p.ctrl === 'remote'), localO = !(g.mode === 'online' && o.ctrl === 'remote');
  if (q.type === 'giant' || q.type === 'triple') { if (localP) p.power = q.type; }
  else if (q.type === 'shield') { if (localP) p.shieldT = 9; if (!g.demo) AU.sfx('shield'); }
  else if (q.type === 'qozon') { if (localP) p.qozonT = 6; if (!g.demo) AU.sfx('tea'); p.happyT = 1; }
  else if (q.type === 'rocket') { if (localP) p.power = 'rocket'; if (!g.demo) AU.sfx('boom'); }
  else if (q.type === 'tea') { if (localP) p.hp = Math.min(100, p.hp + 25); if (!g.demo) AU.sfx('tea'); p.happyT = 1; }
  else if (q.type === 'freeze') { if (localO) { o.freezeT = 2.2; o.aiming = false; o.keyCh = false; o.duckT = 0; } popText(o.x, 360, t('frozen'), '#5fd4ff', 40); if (!g.demo) AU.sfx('freeze'); }
  if (g.mode === 'online' && !remote) onLocalGift(q);
  if (g.mode === 'online') onLocalState();
}
function spawnGift() {
  const g = GM, r = g.giftRnd, W = VIEW.W;
  const pool = g.mods.tea ? ['tea', 'qozon', 'tea', 'qozon', 'shield'] : g.ny ? GIFTS.concat(['rocket', 'rocket']) : GIFTS;
  const id = ++g.giftN, type = pool[Math.floor(r() * pool.length)];
  const x = W * (.36 + r() * .28);
  g.gifts.push({ id, type, x, y: -80, ty: 170 + r() * 150, vx: (r() < .5 ? -1 : 1) * (26 + r() * 30), life: 13, alive: true, ph: r() * TAU });
}

/* main update */
function update(dtReal) {
  const g = GM; if (!g) return;
  g.real += dtReal;
  if (g.slowT > 0) { g.slowT -= dtReal; if (g.slowT <= 0) { g.ts = 1; } }
  g.ts = g.slowT > 0 ? .22 : lerp(g.ts, 1, Math.min(1, dtReal * 6));
  if (g.slowT <= 0) g.zoom = lerp(g.zoom, 1, Math.min(1, dtReal * 3));
  const dt = Math.min(dtReal, 1 / 20) * g.ts;
  g.t += dt; g.shake = Math.max(0, g.shake - dtReal * 40);
  if (g.phase === 'paused') return;
  if (g.phase === 'replay') { stepReplay(dtReal); return; }
  g.phaseT -= dtReal;
  if (g.phase === 'count') {
    const n = Math.ceil(g.phaseT / .85);
    if (!g.demo && n !== g.lastCount && n >= 1 && n <= 3) { g.lastCount = n; showBanner(String(n), n === 3 ? (g.round === 3 ? t('final') : t('round', g.round)) : ''); AU.sfx('tick'); }
    if (g.phaseT <= 0) { g.phase = 'play'; g.lastCount = 0; if (!g.demo) { showBanner(t('go'), '', 600); AU.sfx('go'); } }
  } else if (g.phase === 'play') {
    g.roundT -= dt;
    if (g.roundT <= 0 && !g.sudden) {
      const [a, b] = g.players;
      if (Math.abs(a.hp - b.hp) < .5) { g.sudden = true; g.roundT = 0; if (!g.demo) showBanner(t('sudden'), '', 1400); }
      else { const w = a.hp > b.hp ? 0 : 1; if (!g.demo) showBanner(t('time'), '', 900); g.players[1 - w].dead = true; g.players[1 - w].deadT = 0; g.phase = 'ko'; g.phaseT = 1.8; if (!g.demo) AU.sfx('ko'); if (g.mode === 'online') onLocalState(true); }
    }
    g.nextGift -= dt;
    if (g.nextGift <= 0 && g.gifts.filter(q => q.alive).length < (g.mods.gifts ? 2 : 1)) { spawnGift(); g.nextGift = (8 + g.giftRnd() * 5) * (g.mods.gifts ? .45 : 1); }
  } else if (g.phase === 'ko') {
    if (g.phaseT <= 0) {
      const d0 = g.players[0].dead, d1 = g.players[1].dead;
      roundOver(d0 && d1 ? -1 : d0 ? 1 : 0);
    }
  } else if (g.phase === 'roundEnd') {
    if (g.phaseT <= 0) nextRound();
  } else if (g.phase === 'over') {
    if (g.phaseT <= 0 && !g.ended && !g.replayed && !g.demo && g.winner >= 0 && g.koAt >= 0 && startReplay()) return;
    if (g.phaseT <= 0 && !g.ended) { g.ended = true; if (g.demo) { setTimeout(() => { if (GM === g) startMatch(g.cfg); }, 400); } else if (g.cfg.onEnd) g.cfg.onEnd(g); }
  }
  // fireworks
  for (const f of g.fireworks) { f.t -= dtReal; if (f.t <= 0 && !f.done) { f.done = true; confetti(VIEW.W * (.2 + Math.random() * .6), 120 + Math.random() * 160, 70); if (!g.demo) AU.sfx('boom'); } }
  // players
  for (const p of g.players) {
    p.cd = Math.max(0, p.cd - dt); p.duckCD = Math.max(0, p.duckCD - dt); p.hitT = Math.max(0, p.hitT - dt); p.happyT = Math.max(0, p.happyT - dt);
    if (p.ctrl !== 'remote') { p.freezeT = Math.max(0, p.freezeT - dt); p.shieldT = Math.max(0, p.shieldT - dt); p.duckT = Math.max(0, p.duckT - dt); p.qozonT = Math.max(0, p.qozonT - dt); }
    if (p.emo) { p.emo.t -= dtReal; if (p.emo.t <= 0) p.emo = null; }
    const want = p.duckT > 0 || (p.ctrl === 'remote' && p.rDuck) ? 1 : 0;
    p.duck = lerp(p.duck, p.freezeT > 0 ? p.duck : want, Math.min(1, dt * 14));
    p.hpShow = lerp(p.hpShow, p.hp, Math.min(1, dt * 2.5));
    p.lean = lerp(p.lean, 0, Math.min(1, dt * 5));
    if (p.cd <= 0 && !p.holding) p.holding = true;
    p.giant = p.power === 'giant';
    p.windV = g.wind;
    p.blinkT -= dt; if (p.blinkT <= 0) { p.blink = .12; p.blinkT = 2 + Math.random() * 4; } p.blink = Math.max(0, p.blink - dt);
    if (p.dead) p.deadT += dt;
    // arm
    if (p.armT > 0) { p.armT -= dt; p.armA = lerp(-1.1, .6, 1 - p.armT / .35); }
    else if (p.aiming) { p.armA = Math.atan2(Math.sin(p.aimA), -Math.cos(p.aimA)) ; }
    else p.armA = lerp(p.armA, .6 + Math.sin(g.t * 2 + p.i) * .06, Math.min(1, dt * 8));
    // key charging
    if (p.ctrl === 'keys' || p.keyCh) {
      if (p.keyCh) { p.keyT += dt; p.aimP = .5 - .5 * Math.cos(p.keyT * 3.2); p.aiming = true; }
      p.aimA = .62 + Math.sin(g.t * 1.9 + p.i) * .5;
    }
    if (p.ctrl === 'bot' && g.phase === 'play' && !p.dead) botThink(p, dt);
  }
  // walls regrow
  for (let i = 0; i < 2; i++) { const w = g.walls[i]; w.last += dt; if (w.last > 2.5 && w.hp < 100 && !g.mods.nowall && !(g.mode === 'online' && g.players[i].ctrl === 'remote')) w.hp = Math.min(100, w.hp + 6 * dt); }
  // balls: predict lethal hits for slow motion
  if (g.phase === 'play' && g.slowT <= 0 && !g.demo) {
    for (const b of g.balls) {
      if (!b.alive || b.checked) continue; const v = g.players[1 - b.own];
      if (v.shieldT > 0 || v.ctrl === 'remote') continue;
      const dmg = 13 * b.dmgK;
      if (v.hp <= dmg + .1 && Math.abs(b.x - v.x) < 240 && willHit(b, v, .28)) { b.checked = true; g.slowT = .9; g.zoom = 1.28; g.zx = v.x; g.zy = 450; }
    }
  }
  const sub = 3;
  for (const b of g.balls) {
    if (!b.alive) continue; b.age += dt; b.spin += dt * 10;
    for (let s = 0; s < sub && b.alive; s++) { stepBall(b, dt / sub, g.wind); if (g.phase === 'play' || g.phase === 'ko') hitTest(b); else if (b.y > GND) b.alive = false; }
    b.trail.push(b.x, b.y); if (b.trail.length > 16) b.trail.splice(0, 2);
  }
  g.balls = g.balls.filter(b => b.alive);
  // gifts
  for (const q of g.gifts) {
    if (!q.alive) continue; q.life -= dt; q.ph += dt;
    if (q.y < q.ty && q.life > 2) q.y += (q.ty - q.y) * Math.min(1, dt * 1.6) + 4 * dt;
    if (q.life < 2) q.y -= 140 * dt;
    q.x += q.vx * dt + Math.sin(q.ph * 1.3) * 8 * dt; if (q.x < VIEW.W * .3 || q.x > VIEW.W * .7) q.vx = Math.abs(q.vx) * (q.x < VIEW.W / 2 ? 1 : -1);
    if (q.life <= 0) q.alive = false;
  }
  g.gifts = g.gifts.filter(q => q.alive);
  // particles
  for (const p of g.parts) { p.life -= dt; p.vy += (p.kind === 'conf' ? 260 : 900) * dt; p.vx *= p.kind === 'conf' ? .985 : 1; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'conf') p.rot += p.vr * dt; if (p.kind === 'snow' && p.y > GND + 6) { p.y = GND + 6; p.vy *= -.2; p.vx *= .6; } }
  g.parts = g.parts.filter(p => p.life > 0);
  if (g.parts.length > 700) g.parts.splice(0, g.parts.length - 700);
  for (const p of g.pops) { p.life -= dtReal; p.y += p.vy * dtReal; p.vy *= .94; }
  g.pops = g.pops.filter(p => p.life > 0);
  if (!g.demo && (g.phase === 'play' || g.phase === 'ko')) recordFrame();
  if (typeof onTick === 'function') onTick(dtReal);
}

/* ---------- drawing a frame ---------- */
const FLAKES = Array.from({ length: 140 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: i % 3, s: Math.random() * TAU }));
const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * .45, r: Math.random() * 1.6 + .4, p: Math.random() * TAU }));
function layout() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = cv.clientWidth || window.innerWidth, ch = cv.clientHeight || window.innerHeight;
  if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  const W = clamp(Math.round(H * cw / ch), cw < ch ? 720 : 960, 1500);
  let s = cw / W; if (H * s > ch) s = ch / H;
  const ox = (cw - W * s) / 2, oy = H * s < ch ? (ch - H * s) * .58 : 0;
  const oldW = VIEW.W;
  VIEW = { s, ox, oy, cw, ch, dpr, W };
  if (GM && oldW !== W) { placeFighters(); treeLights(W, GND); }
  const key = W + 'x' + Math.round(s * dpr * 100) + (typeof arenaMood === 'function' ? arenaMood() : '');
  if (key !== bgKey) {
    bgKey = key; const k = s * dpr;
    bgCv.width = Math.ceil(W * k); bgCv.height = Math.ceil(H * k);
    const g = bgCv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); paintArena(bgCv, W, H, GND, 7);
    if (typeof tintArena === 'function') tintArena(g, W, H, GND);
    treeLights(W, GND);
  }
}
function render() {
  const g = GM, V = VIEW, W = V.W;
  ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  ctx.fillStyle = '#060b2c'; ctx.fillRect(0, 0, V.cw, V.oy + 2);
  ctx.fillStyle = '#8ea4dd'; ctx.fillRect(0, V.oy + H * V.s - 2, V.cw, V.ch);
  if (V.ox > 0) { ctx.fillStyle = '#0b1238'; ctx.fillRect(0, 0, V.cw, V.ch); }
  let s = V.s, ox = V.ox, oy = V.oy;
  if (g && g.zoom > 1.001) { const z = g.zoom; ox = ox + (g.zx * s) * (1 - z) + (V.cw / 2 - (ox + g.zx * s)) * (z - 1) * .5; oy = oy + (g.zy * s) * (1 - z) * .9; s *= z; }
  if (g && g.shake > 0) { ox += (Math.random() - .5) * g.shake * 1.4; oy += (Math.random() - .5) * g.shake; }
  ctx.save();
  ctx.beginPath(); ctx.rect(V.ox, 0, W * V.s, V.ch); ctx.clip();
  ctx.drawImage(bgCv, ox, oy, W * s, H * s);
  ctx.setTransform(V.dpr * s, 0, 0, V.dpr * s, V.dpr * ox, V.dpr * oy);
  const tt = g ? g.real : performance.now() / 1000;
  for (const st of STARS) { ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(tt * 1.3 + st.p)); ctx.fillStyle = '#fff'; ctx.fillRect(st.x * W, st.y * GND, st.r * 1.4, st.r * 1.4); }
  ctx.globalAlpha = 1;
  drawTree(ctx, W, GND, tt);
  drawGarland(ctx, W, tt);
  if (typeof drawExtrasBack === 'function') drawExtrasBack(ctx, W, tt, g);
  if (!g) { ctx.restore(); return; }
  // walls and fighters
  g.walls.forEach((w, i) => drawWall(ctx, w.x, GND, w.hp, 31 + i));
  // aim preview
  for (const p of g.players) if (p.aiming && !p.dead && p.ctrl !== 'bot' && p.ctrl !== 'remote' && !g.demo) drawAim(ctx, p);
  for (const p of g.players) if (p.qozonT > 0) drawQozon(ctx, qozonX(p), GND, g.t, Math.min(1, p.qozonT));
  for (const p of g.players) drawSnowman(ctx, p, GND, g.t);
  for (const p of g.players) if (p.emo) drawEmote(ctx, p, GND, g.real);
  // gifts on balloons
  for (const q of g.gifts) {
    const bx = q.x + Math.sin(q.ph * 2) * 4, by = q.y - 58;
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q.x, q.y - 22); ctx.quadraticCurveTo(q.x + 6, q.y - 36, bx, by + 24); ctx.stroke();
    const bg2 = ctx.createRadialGradient(bx - 7, by - 9, 2, bx, by, 26); bg2.addColorStop(0, '#ffd0e4'); bg2.addColorStop(1, '#ff3d8b');
    ctx.fillStyle = bg2; ctx.beginPath(); ctx.ellipse(bx, by, 21, 25, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx - 4, by + 26); ctx.lineTo(bx + 4, by + 26); ctx.lineTo(bx, by + 21); ctx.fill();
    const glow = ctx.createRadialGradient(q.x, q.y, 4, q.x, q.y, 46); glow.addColorStop(0, 'rgba(255,230,120,.45)'); glow.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = glow; circ(ctx, q.x, q.y, 46); ctx.fill();
    drawGiftIcon(ctx, q.type, q.x, q.y, 20, g.t);
  }
  // balls with trails
  for (const b of g.balls) {
    if (b.tr === 2 || b.tr === 3) { for (let i = 0; i < b.trail.length; i += 2) { const k = i / b.trail.length; ctx.globalAlpha = k; ctx.fillStyle = b.tr === 3 ? (i % 4 ? '#c4102e' : '#ff5a6e') : trailStyle(ctx, 2, g.t, i / 2); circ(ctx, b.trail[i] + Math.sin(i * 7) * 3, b.trail[i + 1] + Math.cos(i * 5) * 3, b.r * (.25 + k * .3)); ctx.fill(); } ctx.globalAlpha = 1; }
    else {
      ctx.strokeStyle = b.rocket ? 'rgba(255,170,80,.6)' : trailStyle(ctx, b.tr, g.t, 0); ctx.lineWidth = b.r * 1.1; ctx.lineCap = 'round';
      ctx.beginPath(); for (let i = 0; i < b.trail.length; i += 2) { if (!i) ctx.moveTo(b.trail[i], b.trail[i + 1]); else ctx.lineTo(b.trail[i], b.trail[i + 1]); } ctx.stroke();
      if (b.tr === 1) { ctx.fillStyle = '#fff6b0'; for (let i = 0; i < b.trail.length; i += 4) { ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(g.t * 9 + i)); star(ctx, b.trail[i], b.trail[i + 1], 4); } ctx.globalAlpha = 1; }
    }
    if (b.rocket) { drawRocket(ctx, b, g.t); continue; }
    ball(ctx, b.x, b.y, b.r, b.giant ? '#ffe6c8' : '');
    ctx.fillStyle = 'rgba(150,175,230,.5)'; circ(ctx, b.x + Math.cos(b.spin) * b.r * .45, b.y + Math.sin(b.spin) * b.r * .45, b.r * .22); ctx.fill();
  }
  // particles
  for (const p of g.parts) {
    ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillStyle = p.c;
    if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); ctx.restore(); }
    else { circ(ctx, p.x, p.y, p.r); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  // falling snow, blown by the wind
  for (const f of FLAKES) {
    const sp = 30 + f.z * 22;
    f.y += (sp / H) * (1 / 60); f.x += (g.wind * (20 + f.z * 18) / W) * (1 / 60) + Math.sin(tt + f.s) * .0002;
    if (f.y > 1) { f.y = -.02; f.x = Math.random(); } if (f.x > 1.02) f.x = -.02; if (f.x < -.02) f.x = 1.02;
    ctx.globalAlpha = .45 + f.z * .2; ctx.fillStyle = '#fff'; circ(ctx, f.x * W, f.y * H, 1.4 + f.z * 1.1); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // pop words
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const p of g.pops) {
    const k = Math.min(1, (1.1 - p.life) * 8), sc = k < 1 ? .4 + k * .8 : 1.2 - Math.min(.2, (1.1 - p.life) * .2);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sc, sc); ctx.rotate(-.06);
    ctx.globalAlpha = Math.min(1, p.life * 2.2);
    ctx.font = `900 ${p.size}px Rubik, "Arial Black", sans-serif`;
    ctx.lineWidth = 8; ctx.strokeStyle = '#1b2b86'; ctx.lineJoin = 'round'; ctx.strokeText(p.txt, 0, 0);
    ctx.fillStyle = p.c; ctx.fillText(p.txt, 0, 0); ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // slow-motion vignette
  if (g.slowT > 0 || g.phase === 'replay') {
    ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    const vg = ctx.createRadialGradient(V.cw / 2, V.ch / 2, Math.min(V.cw, V.ch) * .3, V.cw / 2, V.ch / 2, Math.max(V.cw, V.ch) * .75);
    vg.addColorStop(0, 'rgba(10,20,80,0)'); vg.addColorStop(1, 'rgba(10,20,80,.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, V.cw, V.ch);
  }
}
function drawAim(g, p) {
  const h = handPos(p), [v0, v1] = speedRange(), v = lerp(v0, v1, Math.pow(p.aimP, .9));
  const b = { x: h.x, y: h.y, vx: Math.cos(p.aimA) * v * p.dir, vy: -Math.sin(p.aimA) * v };
  g.fillStyle = '#fff';
  for (let i = 1; i <= 16; i++) { for (let k = 0; k < 4; k++) stepBall(b, 1 / 120, GM.wind); g.globalAlpha = (1 - i / 17) * .9; circ(g, b.x, b.y, 5 - i * .2); g.fill(); }
  g.globalAlpha = 1;
  // power arc
  g.lineWidth = 7; g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(p.x, 470, 84, Math.PI * .8, Math.PI * 2.2); g.stroke();
  g.strokeStyle = p.aimP > .85 ? '#ff3d55' : p.aimP > .5 ? '#ffcf3f' : '#29e0a6';
  g.beginPath(); g.arc(p.x, 470, 84, Math.PI * .8, Math.PI * (.8 + 1.4 * p.aimP)); g.stroke();
}

/* ---------- input ---------- */
const PTR = new Map();
function localPlayers() { return GM ? GM.players.filter(p => p.ctrl === 'touch' || p.ctrl === 'keys') : []; }
function ptrPlayer(cx) {
  const L = localPlayers(); if (!L.length) return null;
  if (L.length === 1) return L[0];
  return cx < VIEW.cw / 2 ? GM.players[0] : GM.players[1];
}
function canAct(p) { return GM && GM.phase === 'play' && p && !p.dead && p.freezeT <= 0; }
cv.addEventListener('pointerdown', e => {
  AU.init();
  if (GM && GM.phase === 'replay') { GM.rp.i = GM.rp.end; return; }
  if (!GM || GM.demo || GM.phase === 'paused') return;
  const p = ptrPlayer(e.clientX); if (!p) return;
  try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  PTR.set(e.pointerId, { p, x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: false });
  e.preventDefault();
});
cv.addEventListener('pointermove', e => {
  const q = PTR.get(e.pointerId); if (!q) return;
  const dx = q.x0 - e.clientX, dy = q.y0 - e.clientY, len = Math.hypot(dx, dy);
  if (len > 12) q.moved = true;
  const p = q.p; if (!q.moved || !canAct(p)) { if (p) p.aiming = false; return; }
  p.aiming = true;
  p.aimA = clamp(Math.atan2(-dy, dx * p.dir), -.2, 1.42);
  p.aimP = clamp(len / (Math.min(VIEW.cw, VIEW.ch) * .3), 0, 1);
});
function ptrEnd(e, cancel) {
  const q = PTR.get(e.pointerId); if (!q) return; PTR.delete(e.pointerId);
  const p = q.p;
  if (cancel) { p.aiming = false; return; }
  if (q.moved && p.aiming && p.aimP > .08) throwBall(p, p.aimA, p.aimP);
  else if (!q.moved && performance.now() - q.t0 < 320) duck(p);
  p.aiming = false;
}
cv.addEventListener('pointerup', e => ptrEnd(e));
cv.addEventListener('pointercancel', e => ptrEnd(e, true));
const KEYMAP = { KeyW: [0, 'c'], KeyS: [0, 'd'], ArrowUp: [1, 'c'], ArrowDown: [1, 'd'], Space: [0, 'c'] };
function keyTarget(code) {
  const m = KEYMAP[code]; if (!m || !GM) return null;
  const L = localPlayers(); if (!L.length) return null;
  if (L.length === 1) return [L[0], m[1]];
  return [GM.players[m[0]], m[1]];
}
window.addEventListener('keydown', e => {
  if (!GM || GM.demo || e.repeat) return;
  if (document.activeElement && /INPUT|TEXTAREA|BUTTON|SELECT/.test(document.activeElement.tagName) && e.code === 'Space') return;
  const k = keyTarget(e.code); if (!k || GM.phase === 'paused') return;
  AU.init(); e.preventDefault();
  const [p, a] = k;
  if (a === 'd') duck(p);
  else if (canAct(p) && p.cd <= 0) { p.keyCh = true; p.keyT = 0; }
});
window.addEventListener('keyup', e => {
  const k = keyTarget(e.code); if (!k) return;
  const [p, a] = k;
  if (a === 'c' && p.keyCh) { p.keyCh = false; p.aiming = false; if (p.aimP > .05) throwBall(p, p.aimA, p.aimP); }
});

/* ---------- loop ---------- */
let lastT = 0;
function frame(ts) {
  const dt = lastT ? Math.min(.05, (ts - lastT) / 1000) : 1 / 60; lastT = ts;
  try { update(dt); render(); AU.tick(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
window.addEventListener('resize', () => { layout(); });

/* ---------- plov pot position, replay of the winning hit ---------- */
function qozonX(p) { return GM.walls[p.i].x + p.dir * 84; }
const REC_MAX = 300;
function recordFrame() {
  const g = GM;
  g.rec.push({
    b: g.balls.map(b => [b.x, b.y, b.r, b.giant ? 1 : 0, b.rocket ? 1 : 0, b.tr | 0, b.vx, b.vy]),
    p: g.players.map(p => [p.duck, p.hitT, p.dead ? 1 : 0, p.deadT, p.armA, p.lean, p.happyT, p.freezeT, p.shieldT, p.qozonT, p.hp, p.splats.length]),
    q: g.parts.slice(-110).map(q => [q.x, q.y, q.r, q.c, q.kind, q.rot || 0, q.life]),
    w: [g.walls[0].hp, g.walls[1].hp], gf: g.gifts.map(q => [q.x, q.y, q.type, q.ph]), t: g.t
  });
  if (g.rec.length > REC_MAX) { g.rec.shift(); g.rec0++; }
}
function startReplay() {
  const g = GM, ko = g.koAt - g.rec0;
  if (ko < 20 || ko >= g.rec.length) return false;
  const victim = g.players[1 - g.winner];
  g.rp = { i: Math.max(0, ko - 80), end: Math.min(g.rec.length - 1, ko + 40), acc: 0, v: victim, keep: { parts: g.parts, pops: g.pops } };
  g.replayed = true; g.phase = 'replay'; g.pops = [];
  showBanner(t('replay'), t('replayTap'), 1300);
  if (!g.demo) AU.sfx('whoosh');
  return true;
}
function stepReplay(dtReal) {
  const g = GM, r = g.rp;
  r.acc += dtReal * 60 * .5;
  while (r.acc >= 1 && r.i < r.end) { r.acc -= 1; r.i++; }
  const f = g.rec[r.i];
  if (f) {
    g.balls = f.b.map(a => ({ x: a[0], y: a[1], r: a[2], giant: !!a[3], rocket: !!a[4], tr: a[5], vx: a[6], vy: a[7], trail: [], alive: true, spin: f.t * 10 }));
    for (let k = Math.max(0, r.i - 7); k < r.i; k++) { const pf = g.rec[k]; if (!pf) continue; g.balls.forEach((b, bi) => { const a = pf.b[bi]; if (a) b.trail.push(a[0], a[1]); }); }
    f.p.forEach((a, i) => { const p = g.players[i]; Object.assign(p, { duck: a[0], hitT: a[1], dead: !!a[2], deadT: a[3], armA: a[4], lean: a[5], happyT: a[6], freezeT: a[7], shieldT: a[8], qozonT: a[9], hpShow: a[10] }); });
    g.parts = f.q.map(a => ({ x: a[0], y: a[1], r: a[2], c: a[3], kind: a[4], rot: a[5], life: a[6] }));
    g.walls[0].hp = f.w[0]; g.walls[1].hp = f.w[1];
    g.gifts = f.gf.map(a => ({ x: a[0], y: a[1], type: a[2], ph: a[3], alive: true }));
    g.t = f.t;
  }
  g.real += dtReal;
  g.zoom = lerp(g.zoom, 1.3, Math.min(1, dtReal * 3)); g.zx = r.v.x; g.zy = 450;
  if (r.i >= r.end) {
    const last = g.rec[g.rec.length - 1];
    if (last) last.p.forEach((a, i) => { g.players[i].dead = !!a[2]; g.players[i].deadT = a[3]; });
    g.parts = r.keep.parts.filter(q => q.kind === 'conf'); g.balls = []; g.gifts = [];
    confetti(g.players[g.winner].x, 380, 50);
    g.phase = 'over'; g.phaseT = .9; g.zoom = 1;
  }
}
