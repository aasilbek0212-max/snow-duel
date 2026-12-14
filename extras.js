/* ---------- snowflakes, wardrobe, achievements, daily challenge, emotes, New Year ---------- */
const SHOP = {
  h: [0, 0, 0, 0, 0, 0, 120, 160, 90, 'flawless', 250, 60],
  s: [0, 150, 80, 200, 300, 150],
  k: [0, 220, 140, 180, 'champ'],
  t: [0, 70, 110, 130, 'daily3']
};
const SHOPK = { h: 'hat', s: 'sc', k: 'sk', t: 'tr' };
const ACH = { first: 50, head25: 80, combo5: 80, flawless: 100, daily3: 150, chef: 60, rocket: 100, midnight: 200, friend: 80, champ: 200 };
const PROF0 = () => ({ v: 1, u: 0, f: 60, own: { h: [], s: [], k: [], t: [] }, ach: {}, wins: 0, games: 0, heads: 0, chef: 0, dly: { last: '', streak: 0, done: '' } });
let PROF = PROF0();
function initProf() { PROF = Object.assign(PROF0(), store.get('prof', {})); PROF.own = Object.assign({ h: [], s: [], k: [], t: [] }, PROF.own); PROF.dly = Object.assign({ last: '', streak: 0, done: '' }, PROF.dly); PROF.ach = PROF.ach || {}; }
let profT = 0;
function saveProf() {
  PROF.u = Date.now(); store.set('prof', PROF);
  clearTimeout(profT); profT = setTimeout(() => { TG.cloudSet('prof', PROF); TG.cloudSet('look', lookOf(S.fx.me)); }, 600);
}
const lookOf = c => ({ name: c.name || '', face: typeof c.face === 'number' ? c.face : 0, hat: c.hat | 0, sc: c.sc | 0, sk: c.sk | 0, tr: c.tr | 0 });
/* the copy in Telegram's cloud follows you to your other phones */
async function loadCloud() {
  if (!TG.on) return;
  const [p, l] = await Promise.all([TG.cloudGet('prof'), TG.cloudGet('look')]);
  try { const cp = p && JSON.parse(p); if (cp && (+cp.u || 0) > (+PROF.u || 0)) { PROF = Object.assign(PROF0(), cp); PROF.own = Object.assign({ h: [], s: [], k: [], t: [] }, cp.own); store.set('prof', PROF); } } catch (e) {}
  try {
    const cl = l && JSON.parse(l);
    if (cl && !store.get('fx', null)) { const me = S.fx.me; me.name = safeName(cl.name) || me.name; if (me.face !== 'photo') me.face = clamp(cl.face | 0, 0, FACES - 1); me.hat = cl.hat | 0; me.sc = cl.sc | 0; me.sk = cl.sk | 0; me.tr = cl.tr | 0; saveFx(); }
  } catch (e) {}
  fixLook(); if (S.view === 'home') renderHome();
}
const owns = (k, i) => SHOP[k][i] === 0 || (typeof SHOP[k][i] === 'string' && PROF.ach[SHOP[k][i]]) || PROF.own[k].includes(i);
function fixLook() { for (const slot of ['me', 'p2']) { const c = S.fx[slot]; if (!c) continue; for (const k of ['h', 's', 'k', 't']) { const f = SHOPK[k], v = c[f] | 0; if (!owns(k, v)) c[f] = 0; } } }

/* ---------- the wardrobe ---------- */
function lookFighter(slot) { return Object.assign({}, fighter(slot, 0)); }
function previewSnowman(c, f, team, tt) {
  const g = c.getContext('2d'), s = c.width / 300; g.clearRect(0, 0, c.width, c.height);
  g.save(); g.scale(s, s);
  const bgG = g.createRadialGradient(150, 230, 10, 150, 230, 190); bgG.addColorStop(0, team ? '#d8f2ff' : '#fff0d0'); bgG.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = bgG; g.fillRect(0, 0, 300, 360);
  g.fillStyle = 'rgba(13,22,64,.08)'; g.beginPath(); g.ellipse(150, 345, 80, 10, 0, 0, TAU); g.fill();
  g.save(); g.translate(150, 0); g.scale(.95, .95); g.translate(0, -255);
  drawSnowman(g, { x: 0, dir: 1, duck: 0, team, f, lean: 0, hitT: 0, happyT: 1, freezeT: 0, shieldT: 0, splats: [], armA: -.2 + Math.sin(tt * 2) * .25, power: '', blink: 0, windV: Math.sin(tt) * .4 }, 600, tt);
  g.restore();
  // a snowball with the chosen trail
  const tr = f.tr | 0, pts = []; for (let i = 0; i < 9; i++) { const k = i / 8; pts.push(40 + k * 90, 110 - Math.sin(k * 2.6) * 50); }
  g.lineCap = 'round';
  if (tr === 2 || tr === 3) { for (let i = 0; i < pts.length; i += 2) { g.fillStyle = tr === 3 ? (i % 4 ? '#c4102e' : '#ff5a6e') : trailStyle(g, 2, tt, i / 2); circ(g, pts[i], pts[i + 1], 3 + i * .3); g.fill(); } }
  else { g.strokeStyle = tr ? trailStyle(g, tr, tt, 0) : 'rgba(120,140,200,.35)'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[i], pts[i + 1]); g.stroke(); if (tr === 1) { g.fillStyle = '#ffcf3f'; for (let i = 0; i < pts.length; i += 4) star(g, pts[i], pts[i + 1] - 8, 5); } }
  ball(g, 136, 56, 11);
  g.restore();
}
function itemIcon(c, k, i, team) {
  const g = c.getContext('2d'), s = c.width; g.clearRect(0, 0, s, s);
  if (k === 'h') { drawPortrait(c, { face: 0, hat: i }, team); return; }
  g.save(); g.fillStyle = '#eef2ff'; circ(g, s / 2, s / 2, s / 2); g.fill(); circ(g, s / 2, s / 2, s / 2); g.clip();
  if (k === 's') { scarfFill(g, i, team, 0, s * .32, s, s * .36, 1); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, s * .64, s, 3); }
  else if (k === 'k') { bodyBall(g, s / 2, s * .58, s * .36, i, 1, 1); }
  else { const tr = i; g.lineCap = 'round'; if (tr === 2 || tr === 3) { for (let j = 0; j < 6; j++) { g.fillStyle = tr === 3 ? (j % 2 ? '#c4102e' : '#ff5a6e') : trailStyle(g, 2, 1, j); circ(g, s * .15 + j * s * .1, s * .65 - j * s * .06, s * .05); g.fill(); } } else { g.strokeStyle = tr ? trailStyle(g, tr, 1, 0) : 'rgba(120,140,200,.45)'; g.lineWidth = s * .12; g.beginPath(); g.moveTo(s * .12, s * .72); g.quadraticCurveTo(s * .4, s * .3, s * .72, s * .38); g.stroke(); } ball(g, s * .76, s * .36, s * .12); }
  g.restore();
}
function openWardrobe(back) {
  let tab = S.wtab || 'h', raf = 0;
  const names = { h: t('hats'), s: t('scarves'), k: t('skins'), t: t('trails') };
  const render = () => {
    const me = S.fx.me, cur = me[SHOPK[tab]] | 0;
    const items = SHOP[tab].map((p, i) => {
      const own = owns(tab, i), worn = cur === i, ach = typeof p === 'string' ? p : '';
      const tag = worn ? `<span class="pr on">${esc(t('worn'))}</span>` : own ? `<span class="pr">${esc(t('wear'))}</span>` : ach ? `<span class="pr lock">🏅</span>` : `<span class="pr">${p} ❄</span>`;
      return `<button class="item ${worn ? 'worn' : ''} ${own ? '' : 'locked'}" data-i="${i}"><canvas width="96" height="96"></canvas><b>${esc(names[tab][i])}</b>${tag}</button>`;
    }).join('');
    sheet(`<h2>${esc(t('wardrobe'))}</h2><div class="flk"><span>❄</span><b>${PROF.f}</b> ${esc(t('flakes'))}</div>
      <div class="ward"><canvas id="wPrev" width="300" height="360"></canvas><div>
      <div class="tabs">${['h', 's', 'k', 't'].map(k => `<button class="chip" aria-pressed="${tab === k}" data-t="${k}">${esc(t({ h: 'tHat', s: 'tScarf', k: 'tSkin', t: 'tTrail' }[k]))}</button>`).join('')}</div>
      <div class="items">${items}</div></div></div>
      <div class="acts"><button class="btn hot tgmain" data-close>${esc(back ? t('back') : t('close'))}</button></div>`, root => {
      root.querySelectorAll('.item canvas').forEach(c => itemIcon(c, tab, +c.parentElement.dataset.i, 0));
      root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { click(); tab = S.wtab = b.dataset.t; render(); });
      root.querySelectorAll('.item').forEach(b => b.onclick = () => {
        const i = +b.dataset.i, p = SHOP[tab][i];
        if (owns(tab, i)) { click(); me[SHOPK[tab]] = i; saveFx(); saveProf(); render(); return; }
        if (typeof p === 'string') { TG.haptic('warn'); toast(t('achLock', t('A')[p][0])); return; }
        if (PROF.f < p) { TG.haptic('err'); toast(t('noFlakes', p - PROF.f)); return; }
        PROF.f -= p; PROF.own[tab].push(i); me[SHOPK[tab]] = i; saveFx(); saveProf();
        AU.init(); AU.sfx('coin'); TG.haptic('ok'); toast(t('bought')); render();
      });
      const pc = $('#wPrev'), f = Object.assign({}, fighter('me', 0));
      const loop = ts => { if (!document.body.contains(pc)) return; previewSnowman(pc, f, 0, ts / 1000); raf = requestAnimationFrame(loop); };
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }, { wide: true, onClose: back || null });
  };
  render();
}

/* ---------- achievements ---------- */
function openAch() {
  const A = t('A');
  sheet(`<h2>🏅 ${esc(t('ach'))}</h2><div class="achs">${Object.keys(ACH).map(k => `<div class="${PROF.ach[k] ? 'got' : ''}"><i>${PROF.ach[k] ? '🏅' : '🔒'}</i><div><b>${esc(A[k][0])}</b><span>${esc(A[k][1])}</span></div><em>+${ACH[k]} ❄</em></div>`).join('')}</div>
    <div class="acts"><button class="btn hot tgmain" data-close>${esc(t('close'))}</button></div>`, null, { wide: true });
}
function unlock(k, list) { if (PROF.ach[k]) return; PROF.ach[k] = Date.now(); PROF.f += ACH[k]; list.push(k); }

/* ---------- the daily snow challenge ---------- */
function dailyToday() { return DAILY.pick(); }
function openDaily() {
  const d = dailyToday(), tx = DAILY.text(d, S.lang), done = PROF.dly.done === d.key;
  sheet(`<h2>❄ ${esc(tx.title)}</h2><p class="note" style="margin-top:0">${esc(new Date().toLocaleDateString(S.lang === 'uz' ? 'uz-UZ' : S.lang === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long' }))}</p>
    <div class="dly"><div><span>${esc(t('rule'))}</span><b>${esc(tx.mod)}</b><em>${esc(tx.modD)}</em></div><div><span>${esc(t('goal'))}</span><b>${esc(tx.goal)}</b><em>${esc(t('bots')[d.lvl])} · ${esc(t('lv')[d.lvl])}</em></div></div>
    <p>${esc(done ? t('dailyAgain') : t('dailyReward'))}${PROF.dly.streak > 1 ? ' · 🔥 ' + esc(t('dailyStreak', PROF.dly.streak)) : ''}</p>
    <div class="acts"><button class="btn hot tgmain" id="dGo">${esc(t('dailyGo'))}</button><button class="btn line" data-close>${esc(t('back'))}</button></div>`, () => {
    $('#dGo').onclick = () => { click(); closeSheet(); startDaily(d); };
  });
}
function startDaily(d) {
  const me = safeName(S.fx.me.name) || TG.firstName() && safeName(TG.firstName()) || t('you');
  play({ mode: 'daily', seed: d.seed, daily: d, mods: { [d.mod]: 1 }, players: [{ name: me, slot: 'me', ctrl: 'touch' }, { name: t('bots')[d.lvl], slot: 'bot', ctrl: 'bot', lvl: d.lvl, bot: 1 }] });
}
function dailyGoalMet(g, d) {
  const st = g.stats[0], won = g.winner === 0, secs = (Date.now() - g.startedAt) / 1000;
  switch (d.goal) {
    case 'win': return won;
    case 'head3': return won && st.head >= 3;
    case 'noduck': return won && st.ducks === 0;
    case 'quick': return won && secs < 100;
    case 'flawless': return st.clean > 0;
    case 'combo4': return st.maxCombo >= 4;
  }
  return false;
}

/* ---------- rewards after a fight ---------- */
function awardMatch(g) {
  const out = { f: 0, ach: [], daily: null };
  if (g.demo) return out;
  const mi = g.mode === 'online' ? meIdx() : 0, st = g.stats[mi], won = g.winner === mi, vsSomeone = g.mode !== 'local';
  let f = vsSomeone ? (won ? 30 : 10) : 5;
  f += Math.min(40, st.hits + st.head * 2);
  if (g.ny) f += 10;
  PROF.games++;
  if (vsSomeone && won) PROF.wins++;
  PROF.heads += st.head; PROF.chef += st.g_qozon || 0;
  if (g.mode === 'daily' && g.cfg.daily) {
    const d = g.cfg.daily, ok = dailyGoalMet(g, d), first = ok && PROF.dly.done !== d.key;
    if (first) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      PROF.dly.streak = PROF.dly.last === DAILY.dayKey(y) ? PROF.dly.streak + 1 : 1;
      PROF.dly.last = d.key; PROF.dly.done = d.key; f += 100;
    }
    out.daily = { ok, first };
  }
  PROF.f += f; out.f = f;
  if (vsSomeone && won) unlock('first', out.ach);
  if (PROF.heads >= 25) unlock('head25', out.ach);
  if (st.maxCombo >= 5) unlock('combo5', out.ach);
  if (vsSomeone && st.clean > 0) unlock('flawless', out.ach);
  if (PROF.dly.streak >= 3) unlock('daily3', out.ach);
  if (PROF.chef >= 5) unlock('chef', out.ach);
  if (st.rk) unlock('rocket', out.ach);
  if (g.midnight) unlock('midnight', out.ach);
  if (g.mode === 'online' && won) unlock('friend', out.ach);
  if (PROF.wins >= 25) unlock('champ', out.ach);
  saveProf();
  if (won && vsSomeone) TG.haptic('ok');
  return out;
}
function rewardHtml(rw) {
  if (!rw || (!rw.f && !rw.ach.length && !rw.daily)) return '';
  const A = t('A');
  return `<div class="reward"><b class="fl">${esc(t('earned', rw.f))}</b>${rw.daily ? `<span class="${rw.daily.ok ? 'ok' : ''}">${esc(rw.daily.ok ? t('dailyDone') : t('dailyFail'))}${rw.daily.ok && PROF.dly.streak > 1 ? ' · 🔥 ' + esc(t('dailyStreak', PROF.dly.streak)) : ''}</span>` : ''}
    ${rw.ach.map(k => `<span class="ach">🏅 ${esc(t('achNew'))} <b>${esc(A[k][0])}</b> +${ACH[k]} ❄</span>`).join('')}</div>`;
}

/* ---------- emotes (kind ones only) ---------- */
const BOT_ANSWER = { hi: 'hi', nice: 'heart', oops: 'tea', tea: 'tea', snow: 'snow', ny: 'ny', gg: 'gg', heart: 'heart' };
let emoT = 0;
function emote(p, k, remote) {
  if (!GM || !p || !EMO[k]) return;
  p.emo = { k, t: 2.4 };
  if (!GM.demo) AU.sfx('emo');
  if (remote) return;
  if (GM.mode === 'online') NET.emote(k);
  const o = GM.players[1 - p.i];
  if (o && o.bot && Math.random() < .6) setTimeout(() => { if (GM && GM.players[o.i] === o && !GM.ended) emote(o, BOT_ANSWER[k], true); }, 700 + Math.random() * 600);
}
function botMood(p, k, chance) { if (GM && !GM.demo && p.bot && !p.emo && Math.random() < chance) emote(p, k, true); }
/* called by the game on every hit */
function onHitFx(ball, victim, head, combo) {
  const g = GM; if (!g || g.demo) return;
  const thrower = g.players[ball.own];
  if (ball.rocket) g.stats[ball.own].rk = (g.stats[ball.own].rk || 0) + 1;
  if (victim.bot && head) botMood(victim, 'oops', .3);
  if (victim.bot && combo >= 4) botMood(victim, 'nice', .5);
  if (thrower.ctrl !== 'remote' && !thrower.bot) { if (head) TG.haptic('medium'); else TG.haptic('light'); }
  if (victim.ctrl !== 'remote' && !victim.bot && thrower.bot) TG.haptic('rigid');
}
function buildEmoBar() {
  const show = GM && !GM.demo && GM.mode !== 'local';
  const b = $('#emoB'), bar = $('#emoBar');
  b.hidden = !show; bar.hidden = true;
  if (!show) return;
  b.setAttribute('aria-label', t('emote'));
  bar.innerHTML = EMO_KEYS.map(k => `<button data-e="${k}" aria-label="${k}">${EMO[k]}</button>`).join('');
  b.onclick = e => { e.stopPropagation(); AU.init(); TG.haptic('sel'); bar.hidden = !bar.hidden; };
  bar.querySelectorAll('button').forEach(x => x.onpointerdown = e => {
    e.preventDefault(); e.stopPropagation(); bar.hidden = true;
    const now = Date.now(); if (now - emoT < 1600) return; emoT = now;
    const me = GM.players[GM.mode === 'online' ? meIdx() : 0]; emote(me, x.dataset.e);
  });
}

/* ---------- New Year: countdown sign, midnight fireworks ---------- */
function nyInfo(now) {
  now = now || new Date();
  const m = now.getMonth(), d = now.getDate(), y = now.getFullYear();
  if (m === 0 && d <= 7) return { kind: 'after', year: y };
  if (m !== 11) return null;
  const target = new Date(y + 1, 0, 1), ms = target - now;
  return d === 31 ? { kind: 'eve', ms, year: y + 1 } : { kind: 'days', days: Math.ceil(ms / 864e5), year: y + 1 };
}
const nyMode = () => { const n = new Date(); return (n.getMonth() === 11 && n.getDate() === 31) || (n.getMonth() === 0 && n.getDate() === 1); };
function drawExtrasBack(g, W, tt, gm) {
  const ny = nyInfo(); if (!ny) return;
  const x = W / 2, G = GND;
  g.save(); g.translate(x, G - 8);
  g.fillStyle = '#7a4a26'; g.fillRect(-4, -40, 8, 40);
  g.rotate(Math.sin(tt * .8) * .015);
  const w = 132, h = 58, y = -40 - h;
  g.fillStyle = '#a86b38'; rrect(g, -w / 2, y, w, h, 10); g.fill();
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 1; i < 3; i++) g.fillRect(-w / 2 + 4, y + i * h / 3, w - 8, 2);
  g.fillStyle = '#fff'; rrect(g, -w / 2 - 3, y - 5, w + 6, 10, 5); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff8e8';
  let small = '', big = '';
  if (ny.kind === 'days') { small = t('nyLeft'); big = t('days', ny.days); }
  else if (ny.kind === 'eve') {
    if (ny.ms > 0) { const s = Math.floor(ny.ms / 1000), p = n => String(n).padStart(2, '0'); small = t('nyLeft'); big = p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); }
    else { small = t('nyNow'); big = String(ny.year); }
  } else { small = t('nyNow'); big = String(ny.year); }
  g.font = '800 12px Nunito, sans-serif'; g.fillText(small, 0, y + 16);
  g.font = '900 22px Rubik, "Arial Black", sans-serif'; g.fillStyle = ny.kind === 'eve' || ny.kind === 'after' ? '#ffcf3f' : '#fff';
  g.fillText(big, 0, y + 38);
  // little lights around the sign
  for (let i = 0; i < 8; i++) { g.globalAlpha = .4 + .6 * Math.abs(Math.sin(tt * 3 + i)); g.fillStyle = ['#ff3d55', '#ffcf3f', '#2fc4ff', '#29e0a6'][i % 4]; circ(g, -w / 2 + 8 + i * (w - 16) / 7, y - 1, 3); g.fill(); }
  g.globalAlpha = 1; g.restore();
}
let nyPrev = new Date(), fwT = 0;
function extrasTick(dt) {
  const now = new Date();
  // the moment the year changes
  if (nyPrev.getFullYear() !== now.getFullYear()) {
    showBanner(t('nyNow'), String(now.getFullYear()), 3200); AU.sfx('boom'); setTimeout(() => AU.sfx('boom'), 300); TG.haptic('heavy');
    if (GM) { for (let i = 0; i < 8; i++) GM.fireworks.push({ t: i * .25 }); if (!GM.demo) GM.midnight = true; }
  }
  nyPrev = now;
  // the first minutes of the year: fireworks over the arena
  if (GM && now.getMonth() === 0 && now.getDate() === 1 && now.getHours() === 0 && now.getMinutes() < 20) {
    fwT -= dt; if (fwT <= 0) { fwT = 1.4 + Math.random() * 1.4; confetti(VIEW.W * (.15 + Math.random() * .7), 90 + Math.random() * 160, 50); if (!GM.demo && Math.random() < .5) AU.sfx('boom'); }
    if (!GM.demo) GM.midnight = true;
  }
}

/* ---------- the arena's mood follows your clock ---------- */
function arenaMood() { const h = new Date().getHours(); return h >= 5 && h < 10 ? 'dawn' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 20 ? 'dusk' : 'night'; }
function tintArena(g, W, H, G) {
  const m = arenaMood(); if (m === 'night') return;
  const gr = g.createLinearGradient(0, 0, 0, G);
  if (m === 'dawn') { gr.addColorStop(0, 'rgba(120,90,200,.55)'); gr.addColorStop(.6, 'rgba(255,140,120,.55)'); gr.addColorStop(1, 'rgba(255,210,140,.6)'); }
  else if (m === 'day') { gr.addColorStop(0, 'rgba(90,150,255,.6)'); gr.addColorStop(1, 'rgba(190,225,255,.55)'); }
  else { gr.addColorStop(0, 'rgba(90,40,170,.5)'); gr.addColorStop(.7, 'rgba(255,110,90,.5)'); gr.addColorStop(1, 'rgba(255,170,90,.55)'); }
  g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = gr; g.fillRect(0, 0, W, G - 40); g.restore();
}

/* ---------- settings (Telegram's ⋮ menu → Settings, or the gear) ---------- */
function openSettings() {
  const row = (id, lbl, val) => `<button class="btn line" id="${id}" style="justify-content:space-between;width:100%"><span>${esc(lbl)}</span><b>${esc(val)}</b></button>`;
  sheet(`<h2>${esc(t('settings'))}</h2><span class="lbl">${esc(t('lang'))}</span>
    <div class="tabs">${['uz', 'en', 'ru'].map(l => `<button class="chip" aria-pressed="${S.lang === l}" data-sl="${l}">${{ uz: 'O‘zbekcha', en: 'English', ru: 'Русский' }[l]}</button>`).join('')}</div>
    <div style="display:grid;gap:8px;margin-top:10px">${row('stSnd', t('sound'), S.mute ? t('off') : t('on'))}${row('stMus', t('music'), S.music ? t('on') : t('off'))}
    <button class="btn line" id="stWard" style="width:100%">🧣 ${esc(t('wardrobe'))}</button><button class="btn line" id="stAch" style="width:100%">🏅 ${esc(t('ach'))}</button><button class="btn line" id="stHow" style="width:100%">${esc(t('how'))}</button>
    ${TG.canHome() ? `<button class="btn line" id="stHome" style="width:100%">📲 ${esc(t('homeScreen'))}</button>` : ''}</div>
    <p class="note">${esc(t('homeNote'))}</p>`, () => {
    document.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => { click(); setLang(b.dataset.sl); openSettings(); });
    $('#stSnd').onclick = () => { $('#muteB').click(); openSettings(); };
    $('#stMus').onclick = () => { S.music = !S.music; store.set('music', S.music); AU.music = S.music; click(); openSettings(); };
    $('#stWard').onclick = () => { click(); openWardrobe(() => setTimeout(openSettings, 0)); };
    $('#stAch').onclick = () => { click(); openAch(); };
    $('#stHow').onclick = () => { click(); openHow(); };
    const hm = $('#stHome'); if (hm) hm.onclick = () => { click(); TG.home(); };
  });
}

/* ---------- story picture: never carries a photo face ---------- */
function noPhoto(p) { return Object.assign({}, p, { f: Object.assign({}, p.f, { img: null }) }); }
async function shareStory(g0, canvasMaker, btn) {
  if (!TG.canStory()) return false;
  const old = btn.textContent; btn.disabled = true; btn.textContent = t('storyBusy');
  try {
    const c = canvasMaker(true);
    const img = c.toDataURL('image/jpeg', .86);
    const r = await NET.post('/api/story', { img });
    if (!r.url || !/^https:/.test(r.url)) throw new Error('url');
    TG.story(r.url, t('storyText'));
  } catch (e) { toast(t('storyErr')); }
  btn.disabled = false; btn.textContent = old;
  return true;
}
