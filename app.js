/* ---------- app state ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('sd.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sd.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const navLang = (navigator.language || '').slice(0, 2);
const S = {
  lang: store.get('lang', TG.lang() || (navLang === 'ru' ? 'ru' : navLang === 'en' ? 'en' : 'uz')),
  mute: store.get('mute', false), music: store.get('music', true),
  fx: Object.assign({ me: { name: '', face: 0, hat: 2 }, p2: { name: '', face: 4, hat: 1 }, bot: { face: -1, hat: -1 }, rival: { face: -1, hat: -1 } }, store.get('fx', {})),
  lvl: store.get('lvl', 1), photo: store.get('photo', {}), res: store.get('res', []),
  db: null, uid: null, canWrite: true, shared: null, dl: null, view: 'home', chal: null, boardTab: 'dev'
};
if (!Array.isArray(S.res)) S.res = [];
if (!S.fx.me.name && TG.firstName()) S.fx.me.name = safeNameEarly(TG.firstName());
if (typeof S.photo !== 'object' || !S.photo) S.photo = {};
function safeNameEarly(s) { return String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14); }
const IMG = {};
function loadImg(slot) { const u = S.photo[slot]; if (!u) { delete IMG[slot]; return; } const im = new Image(); im.onload = () => { IMG[slot] = im; refreshFaces(); }; im.src = u; }
['me', 'p2', 'bot', 'rival'].forEach(loadImg);
function t(k, ...a) { const v = (TX[S.lang] || TX.en)[k]; return typeof v === 'function' ? v(...a) : (v == null ? (TX.en[k] == null ? k : (typeof TX.en[k] === 'function' ? TX.en[k](...a) : TX.en[k])) : v); }
const saveFx = () => store.set('fx', S.fx);

/* ---------- safety for nicknames ---------- */
const BAD = ['fuck', 'shit', 'bitch', 'cunt', 'pussy', 'nigg', 'faggot', 'whore', 'slut', 'porn', 'nazi', 'hitler', 'dickhead', 'motherf', 'asshole', 'bastard', 'retard',
  'хуй', 'хуе', 'хуё', 'хуи', 'пизд', 'ебат', 'ебан', 'ёбан', 'еблан', 'сука', 'суки', 'мудак', 'мудил', 'пидор', 'пидар', 'шлюх', 'гандон', 'залуп', 'дебил', 'чмо',
  'jalab', 'qotaq', 'qotak', 'sikay', 'sikish', 'sikib', 'siktir', 'onangni', 'dalbayob', 'xuy', 'huy', 'pidr', 'suka', 'blyat', 'haromi'];
const BADW = /\b(rape|kys|dick|cock|fag|sex|kill|die)\b|(^|[^а-яё])бля/i;
const LINKY = /(https?:|www\.|\.(com|net|org|ru|uz|io|me|ly|gg|kz|info|xyz|app)\b|t\.me|@|#\w|(\d[\s().\-]?){7,}|telegram|whatsapp|instagram|tiktok|discord)/i;
const norm = s => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/[^a-zа-яёўқғҳ]/g, '');
const clean = (s, max) => String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
function checkNick(s) { const v = clean(s, 40); if (!v || v.length > 14) return 'errLen'; if (LINKY.test(v)) return 'errLinks'; const n = norm(v); if (BAD.some(w => n.includes(w)) || BADW.test(v)) return 'errWords'; return ''; }
const safeName = s => { const v = clean(s, 14); return v && !checkNick(v) ? v : ''; };

/* ---------- fighters ---------- */
const BOTLOOK = [{ face: 2, hat: 4, sc: 0, sk: 0 }, { face: 3, hat: 1, sc: 2, sk: 0 }, { face: 1, hat: 5, sc: 3, sk: 2 }];
function fighter(slot, lvl, theirs) {
  const c = S.fx[slot] || {};
  let face = c.face, hat = c.hat;
  if (slot === 'bot') { if (face == null || face === -1) face = BOTLOOK[lvl].face; if (hat == null || hat === -1) hat = BOTLOOK[lvl].hat; }
  if (slot === 'rival') { if (face == null || face === -1) face = theirs ? theirs.face : 0; if (hat == null || hat === -1) hat = theirs ? theirs.hat : 0; }
  const img = face === 'photo' ? IMG[slot] || null : null;
  const src = slot === 'bot' ? BOTLOOK[lvl] || {} : slot === 'rival' ? theirs || {} : c;
  return { face: typeof face === 'number' ? clamp(face, 0, FACES - 1) : 0, hat: clamp(+hat || 0, 0, HATS - 1), img, sc: clamp(src.sc | 0, 0, SCARVES - 1), sk: clamp(src.sk | 0, 0, SKINS - 1), tr: clamp(src.tr | 0, 0, TRAILS - 1) };
}
function portrait(f, team, size) { const c = document.createElement('canvas'); c.width = c.height = size || 96; drawPortrait(c, f, team); return c; }
function refreshFaces() { document.querySelectorAll('canvas[data-face]').forEach(c => { const [slot, team, lvl] = c.dataset.face.split(','); drawPortrait(c, fighter(slot, +lvl || 0), +team); }); if (GM && !GM.demo) { for (const p of GM.players) if (p.slot) { const nf = fighter(p.slot, p.lvl, p.theirs); p.f.img = nf.img; } } }

/* ---------- toast, banner, sheets ---------- */
let toastT = 0;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2200); }
let banT = 0;
function showBanner(big, small, ms) {
  const el = $('#banner'); el.innerHTML = esc(big) + (small ? `<small>${esc(small)}</small>` : ''); el.hidden = false;
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  clearTimeout(banT); banT = setTimeout(() => el.hidden = true, ms || 820);
}
const XI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
let sheetClose = null;
function sheet(html, after, opts) {
  const bg = $('#sheet'); bg.hidden = false;
  bg.innerHTML = `<div class="sheet ${opts && opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${opts && opts.noX ? '' : `<button class="x" data-close aria-label="${esc(t('close'))}">${XI}</button>`}${html}</div>`;
  sheetClose = opts && opts.onClose || null;
  bg.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { click(); closeSheet(); });
  if (after) after(bg.firstElementChild);
  const f = bg.querySelector('h2'); if (f) { f.tabIndex = -1; try { f.focus({ preventScroll: true }); } catch (e) {} }
}
function closeSheet() { const bg = $('#sheet'); bg.hidden = true; bg.innerHTML = ''; const c = sheetClose; sheetClose = null; if (c) c(); }
$('#sheet').addEventListener('pointerdown', e => { if (e.target.id === 'sheet' && sheetClose !== 'lock') closeSheet(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden && sheetClose !== 'lock') closeSheet(); else if (e.key === 'Escape' && GM && !GM.demo && GM.phase !== 'paused' && S.view === 'game') pauseGame(); });
function click() { AU.init(); AU.sfx('click'); TG.haptic('sel'); }

/* ---------- home ---------- */
const MI = {
  daily: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3v26M5 9.5l22 13M27 9.5l-22 13"/><path d="M12 5l4 3 4-3M12 27l4-3 4 3M4 14l4.5 2L5 19.5M28 14l-4.5 2 3.5 3.5"/></svg>',
  bot: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="10" width="18" height="15" rx="5"/><path d="M16 10V5M12 17h.01M20 17h.01M12 21h8M4 16v3M28 16v3"/><circle cx="16" cy="4" r="1.5" fill="currentColor"/></svg>',
  local: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="26" height="16" rx="4"/><path d="M16 8v16"/><circle cx="9.5" cy="16" r="2.5"/><circle cx="22.5" cy="16" r="2.5"/></svg>',
  online: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="12"/><path d="M4 16h24M16 4c4 4 4 20 0 24M16 4c-4 4-4 20 0 24"/></svg>'
};
function renderHome() {
  S.view = 'home';
  $('#home').hidden = false; $('#hud').hidden = true; $('#hint').hidden = true; $('#rot').hidden = true; $('#banner').hidden = true;
  $('#kick').textContent = t('kick'); $('#sub').textContent = t('sub'); $('#lead').textContent = t('lead'); $('#homeNote').textContent = t('homeNote');
  const dd = dailyToday(), dtx = DAILY.text(dd, S.lang), dDone = PROF.dly.done === dd.key;
  $('#modes').innerHTML = [['online', 'mOnline', 'mOnlineD', 'hot'], ['bot', 'mBot', 'mBotD', ''], ['daily', 'mDaily', '', 'daily'], ['local', 'mLocal', 'mLocalD', '']].map(([k, a, b, c]) =>
    `<button class="mode ${c}" data-m="${k}"><i style="${c ? '' : `background:${k === 'local' ? '#ffe7ec' : '#dff4ff'};color:${k === 'local' ? '#c4102e' : '#0f86c2'}`}">${MI[k]}</i><div><b>${esc(t(a))}${k === 'daily' && dDone ? ' ✓' : ''}</b><span>${esc(k === 'daily' ? dtx.mod + ' · ' + dtx.goal : t(b))}</span></div>${k === 'daily' && !dDone ? '<em class="badge">+100 ❄</em>' : ''}</button>`).join('');
  $('#minis').innerHTML = `<button class="btn ghost sm" id="hWard">🧣 ${esc(t('wardrobe'))}</button><button class="btn ghost sm" id="hAch">🏅 ${esc(t('ach'))}</button><button class="btn ghost sm" id="hBoard">🏆 ${esc(t('board'))}</button><button class="btn ghost sm" id="hHow">${esc(t('how'))}</button><button class="btn ghost sm" id="hChal">${esc(t('chalJoin'))}</button>`;
  $('#flkB').textContent = '❄ ' + PROF.f;
  $('#modes').querySelectorAll('.mode').forEach(b => b.onclick = () => { click(); const m = b.dataset.m; if (m === 'online') openOnline(); else if (m === 'daily') openDaily(); else setup(m); });
  $('#hWard').onclick = () => { click(); openWardrobe(() => setTimeout(renderHome, 0)); };
  $('#hAch').onclick = () => { click(); openAch(); };
  $('#hBoard').onclick = () => { click(); openBoard(); };
  $('#hHow').onclick = () => { click(); openHow(); };
  $('#hChal').onclick = () => { click(); openChalJoin(); };
  if (!GM || !GM.demo) startDemo();
  AU.playing = false;
}
function startDemo() {
  startMatch({ mode: 'demo', players: [{ name: 'A', f: { face: 0, hat: 2 }, ctrl: 'bot', lvl: 1, bot: 1 }, { name: 'B', f: { face: 3, hat: 1 }, ctrl: 'bot', lvl: 1, bot: 1 }] });
}

/* ---------- fighter setup ---------- */
function fighterCard(slot, team, title, lvl, opts) {
  const c = S.fx[slot]; const isBot = slot === 'bot';
  const cur = fighter(slot, lvl || 0);
  const faceSel = c.face === 'photo' && IMG[slot] ? 'photo' : (c.face == null || c.face === -1 ? cur.face : c.face);
  const hatSel = (c.hat == null || c.hat === -1) ? cur.hat : c.hat;
  return `<div class="fighter p${team}" data-slot="${slot}">
    <div class="top"><canvas width="168" height="168" data-face="${slot},${team},${lvl || 0}"></canvas><div style="flex:1"><div class="who">${esc(title)}</div>
    ${isBot ? `<b style="font:800 20px/1.1 var(--disp)">${esc(t('bots')[lvl])}</b>` : opts && opts.noName ? '' : `<label class="lbl" for="nk-${slot}" style="margin-top:0">${esc(t('nick'))}</label><input class="fld" id="nk-${slot}" maxlength="14" autocomplete="off" placeholder="${esc(t('nickPh'))}" value="${esc(c.name || '')}">`}
    </div></div>
    ${isBot ? `<p class="note" style="margin:0 0 4px">${esc(t('botFace'))}</p>` : ''}
    <span class="lbl">${esc(t('face'))}</span>
    <div class="chips" data-k="face">${Array.from({ length: FACES }, (_, i) => `<button class="chip" aria-pressed="${faceSel === i}" data-v="${i}" aria-label="${esc(t('faceN', i + 1))}"><canvas width="60" height="60" data-mini="${i},${hatSel},${team}"></canvas></button>`).join('')}
      ${IMG[slot] ? `<button class="chip" aria-pressed="${faceSel === 'photo'}" data-v="photo" aria-label="${esc(t('photo'))}"><canvas width="60" height="60" data-face="${slot}-photo,${team}"></canvas></button>` : ''}
      <button class="chip" data-photo="${slot}">📷 ${esc(t('addPhoto'))}</button></div>
    <span class="lbl">${esc(t('hat'))}</span>
    <div class="chips" data-k="hat">${t('hats').map((h, i) => (slot === 'me' || slot === 'p2' ? owns('h', i) : i < 6) ? `<button class="chip" aria-pressed="${hatSel === i}" data-v="${i}">${esc(h)}</button>` : '').join('')}${slot === 'me' ? `<button class="chip ward" data-ward="1">🧣 ${esc(t('wardrobe'))}</button>` : ''}</div>
    <p class="err" id="er-${slot}"></p>
  </div>`;
}
function wireCards(root, rerender) {
  root.querySelectorAll('canvas[data-mini]').forEach(c => { const [f, h, tm] = c.dataset.mini.split(',').map(Number); drawPortrait(c, { face: f, hat: h }, tm); });
  root.querySelectorAll('canvas[data-face]').forEach(c => {
    const [slotX, tm, lv] = c.dataset.face.split(','); const ph = slotX.endsWith('-photo'); const slot = slotX.replace('-photo', '');
    if (ph) { c.removeAttribute('data-face'); const f = fighter(slot, 0); drawPortrait(c, { face: 0, hat: f.hat, img: IMG[slot] }, +tm); }
    else drawPortrait(c, fighter(slot, +lv || 0), +tm);
  });
  root.querySelectorAll('.fighter').forEach(card => {
    const slot = card.dataset.slot;
    card.querySelectorAll('.chips[data-k] .chip[data-v]').forEach(b => b.onclick = () => {
      click(); const k = b.parentElement.dataset.k; const v = b.dataset.v === 'photo' ? 'photo' : +b.dataset.v;
      const nk = card.querySelector('input'); if (nk) S.fx[slot].name = nk.value;
      S.fx[slot][k] = v; saveFx(); rerender();
    });
    const wb = card.querySelector('[data-ward]'); if (wb) wb.onclick = () => { click(); const nk = card.querySelector('input'); if (nk) { S.fx[slot].name = nk.value; saveFx(); } openWardrobe(() => setTimeout(rerender, 0)); };
    const pb = card.querySelector('[data-photo]'); if (pb) pb.onclick = () => { click(); const nk = card.querySelector('input'); if (nk) { S.fx[slot].name = nk.value; saveFx(); } pickPhoto(slot, rerender); };
    const nk = card.querySelector('input'); if (nk) nk.oninput = () => { S.fx[slot].name = nk.value; saveFx(); };
  });
}
function setup(mode, chal) {
  S.chal = chal || null;
  const lvl = chal ? chal.l : S.lvl;
  const render = () => {
    const html = mode === 'bot'
      ? `<h2>${esc(chal ? t('chalT') : t('setupBot'))}</h2>${chal ? `<p><b>${esc(t('chalVs', chal.n, chal.p))}</b></p>` : ''}
        <div class="fgrid">${fighterCard('me', 0, t('you'))}${fighterCard('bot', 1, t('rival'), lvl)}</div>
        ${chal ? '' : `<span class="lbl">${esc(t('level'))}</span><div class="diff">${t('lv').map((n, i) => `<button aria-pressed="${S.lvl === i}" data-lv="${i}"><b>${esc(t('bots')[i])}</b><span>${esc(n)} · ${esc(t('lvD')[i])}</span></button>`).join('')}</div>`}
        <p class="note">${esc(t('photoNote'))}</p>
        <div class="acts"><button class="btn hot tgmain" id="go">${esc(t('fight'))}</button><button class="btn line" data-close>${esc(t('back'))}</button></div>`
      : `<h2>${esc(t('setupLocal'))}</h2>
        <div class="fgrid">${fighterCard('me', 0, t('p1'))}${fighterCard('p2', 1, t('p2'))}</div>
        <p class="note">${esc(t('photoNote'))}</p>
        <div class="acts"><button class="btn hot tgmain" id="go">${esc(t('fight'))}</button><button class="btn line" data-close>${esc(t('back'))}</button></div>`;
    const keep = document.activeElement && document.activeElement.id;
    sheet(html, root => {
      wireCards(root, render);
      root.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { click(); S.lvl = +b.dataset.lv; store.set('lvl', S.lvl); render(); });
      $('#go').onclick = () => {
        const n0 = clean($('#nk-me').value, 20), e0 = checkNick(n0);
        $('#er-me').textContent = e0 ? t(e0) : '';
        let n1 = '';
        if (mode === 'local') { n1 = clean($('#nk-p2').value, 20); const e1 = checkNick(n1) || (!e0 && n1.toLowerCase() === n0.toLowerCase() ? 'errSame' : ''); $('#er-p2').textContent = e1 ? t(e1) : ''; if (e1) return; }
        if (e0) return;
        S.fx.me.name = n0; if (mode === 'local') S.fx.p2.name = n1; saveFx();
        click(); closeSheet();
        const lv = chal ? chal.l : S.lvl;
        if (mode === 'bot') play({ mode: chal ? 'chal' : 'bot', seed: chal ? chal.s : 0, chal, players: [{ name: n0, slot: 'me', ctrl: 'touch' }, { name: t('bots')[lv], slot: 'bot', ctrl: 'bot', lvl: lv, bot: 1 }] });
        else play({ mode: 'local', players: [{ name: n0, slot: 'me', ctrl: 'touch' }, { name: n1, slot: 'p2', ctrl: 'touch' }] });
      };
      if (keep) { const el = document.getElementById(keep); if (el && el.tagName === 'INPUT') { el.focus(); const v = el.value; el.setSelectionRange(v.length, v.length); } }
    }, { wide: true });
  };
  render();
}

/* ---------- photo picker + crop (stays on this device) ---------- */
function pickPhoto(slot, back) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => {
    const file = inp.files && inp.files[0]; if (!file) return;
    const url = URL.createObjectURL(file); const im = new Image();
    im.onload = () => cropSheet(slot, im, back, url);
    im.onerror = () => { URL.revokeObjectURL(url); toast(t('photoErr')); };
    im.src = url;
  };
  inp.click();
}
function cropSheet(slot, im, back, url) {
  const st = { z: 1, x: 0, y: 0 };
  const base = Math.max(280 / im.width, 280 / im.height);
  sheet(`<h2>${esc(t('cropT'))}</h2><p>${esc(t('cropHint'))}</p><div class="crop"><canvas id="cc" width="560" height="560"></canvas>
    <label class="lbl" for="cz" style="margin:0">${esc(t('zoom'))}</label><input type="range" id="cz" min="1" max="4" step="0.01" value="1"></div>
    <p class="note">${esc(t('photoNote'))}</p>
    <div class="acts"><button class="btn hot" id="cu">${esc(t('use'))}</button>${S.photo[slot] ? `<button class="btn line" id="cr">${esc(t('remove'))}</button>` : ''}<button class="btn line" id="cb">${esc(t('back'))}</button></div>`, root => {
    const c = $('#cc'), g = c.getContext('2d');
    const draw = (out, size) => {
      const G = out || g, S2 = size || 560, k = S2 / 280, sc = base * st.z * k;
      G.fillStyle = '#1b2550'; G.fillRect(0, 0, S2, S2);
      G.drawImage(im, S2 / 2 - im.width * sc / 2 + st.x * k, S2 / 2 - im.height * sc / 2 + st.y * k, im.width * sc, im.height * sc);
      if (!out) { G.fillStyle = 'rgba(10,15,45,.6)'; G.beginPath(); G.rect(0, 0, S2, S2); G.arc(S2 / 2, S2 / 2, S2 * .4, 0, TAU, true); G.fill('evenodd'); G.strokeStyle = '#fff'; G.lineWidth = 4; circ(G, S2 / 2, S2 / 2, S2 * .4); G.stroke(); }
    };
    draw();
    let drag = null;
    c.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y }; try { c.setPointerCapture(e.pointerId); } catch (er) {} };
    c.onpointermove = e => { if (!drag) return; const r = c.getBoundingClientRect(), k = 280 / r.width; st.x = drag.sx + (e.clientX - drag.x) * k; st.y = drag.sy + (e.clientY - drag.y) * k; draw(); };
    c.onpointerup = c.onpointercancel = () => drag = null;
    c.onwheel = e => { e.preventDefault(); st.z = clamp(st.z * (e.deltaY < 0 ? 1.08 : .93), 1, 4); $('#cz').value = st.z; draw(); };
    $('#cz').oninput = e => { st.z = +e.target.value; draw(); };
    $('#cu').onclick = () => {
      click(); const o = document.createElement('canvas'); o.width = o.height = 220; const og = o.getContext('2d');
      // keep only the circle (0.8 of the frame) so the face fills the snowman's head
      og.save(); og.translate(-27.5, -27.5); og.scale(275 / 220, 275 / 220); draw(og, 220); og.restore();
      let u = ''; try { u = o.toDataURL('image/jpeg', .85); } catch (er) {}
      if (u) { S.photo[slot] = u; if (!store.set('photo', S.photo)) { /* storage full or blocked: keep for this visit */ } const ni = new Image(); ni.onload = () => { IMG[slot] = ni; refreshFaces(); }; ni.src = u; IMG[slot] = o; S.fx[slot].face = 'photo'; saveFx(); }
      URL.revokeObjectURL(url); back();
    };
    const cr = $('#cr'); if (cr) cr.onclick = () => { click(); delete S.photo[slot]; delete IMG[slot]; store.set('photo', S.photo); if (S.fx[slot].face === 'photo') S.fx[slot].face = slot === 'bot' || slot === 'rival' ? -1 : 0; saveFx(); URL.revokeObjectURL(url); back(); };
    $('#cb').onclick = () => { click(); URL.revokeObjectURL(url); back(); };
  });
}

/* ---------- playing ---------- */
const coarse = () => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } };
function play(cfg) {
  AU.init(); AU.playing = true;
  S.view = 'game'; S.last = cfg;
  $('#home').hidden = true; $('#hud').hidden = false; closeSheet();
  const players = cfg.players.map((p, i) => {
    const f = p.f || fighter(p.slot, p.lvl || 0, p.theirs);
    const ctrl = p.ctrl === 'touch' && !coarse() && cfg.mode === 'local' ? 'keys' : p.ctrl;
    return { name: p.name, f, ctrl, lvl: p.lvl || 0, bot: p.bot, slot: p.slot, theirs: p.theirs };
  });
  startMatch({ mode: cfg.mode, seed: cfg.seed, players, chal: cfg.chal, online: cfg.online, mods: cfg.mods, daily: cfg.daily, ny: cfg.mode === 'online' ? !!cfg.ny : nyMode(), onEnd: endMatch });
  GM.players.forEach((p, i) => { p.slot = players[i].slot; p.theirs = players[i].theirs; if (players[i].ctrl === 'keys') p.ctrl = 'keys'; });
  buildHud(); buildEmoBar(); TG.closing(true);
  if (GM.players[1].bot) setTimeout(() => { if (GM && !GM.demo) botMood(GM.players[1], GM.ny ? 'ny' : 'hi', .7); }, 2900);
  const hint = $('#hint');
  const tch = coarse();
  hint.innerHTML = cfg.mode === 'local'
    ? (tch ? esc(t('hintSplit', GM.players[0].name, GM.players[1].name)) + '<br>' + esc(t('hintDrag')) : esc(t('hintKeys')))
    : esc(tch ? t('hintDrag') : t('hintKeys1')) + '<br>' + esc(tch ? t('hintTap') : '');
  hint.hidden = false; setTimeout(() => hint.hidden = true, 5200);
  if (cfg.chal) setTimeout(() => toast(t('chalVs', cfg.chal.n, cfg.chal.p)), 400);
  if (cfg.daily) { const dx = DAILY.text(cfg.daily, S.lang); setTimeout(() => toast(dx.mod + ': ' + dx.goal), 400); }
  rotCheck();
}
function rotCheck() { const r = $('#rot'); const need = S.view === 'game' && GM && GM.mode === 'local' && coarse() && innerHeight > innerWidth; r.hidden = !need; if (need) r.firstElementChild.textContent = t('rotate'); }
window.addEventListener('resize', rotCheck);
const DUCKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6 11l6 6 6-6M4 20h16"/></svg>';
function buildHud() {
  GM.players.forEach((p, i) => {
    const el = $('#pl' + i);
    el.innerHTML = `<canvas width="80" height="80"></canvas><div class="inf"><div class="nm"><span>${esc(p.name)}</span><span class="pips"><s></s><s></s></span></div><div class="hp"><u></u><i style="background:${TEAM[i]}"></i></div></div>`;
    drawPortrait(el.querySelector('canvas'), p.f, i);
    const d = $('#duck' + i);
    d.innerHTML = DUCKI + esc(t('duck'));
    d.hidden = !(coarse() && (p.ctrl === 'touch'));
    d.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); AU.init(); duck(p); };
  });
  $('#pauseB').hidden = GM.mode === 'online';
  hudPaint(true);
}
let hudAcc = 0;
function hudPaint(force) {
  const g = GM; if (!g || g.demo) return;
  g.players.forEach((p, i) => {
    const el = $('#pl' + i); if (!el) return;
    const ib = el.querySelector('.hp i'), ub = el.querySelector('.hp u');
    if (ib) ib.style.width = Math.max(0, p.hp) + '%';
    if (ub) ub.style.width = Math.max(0, p.hpShow) + '%';
    el.querySelectorAll('.pips s').forEach((s, k) => s.classList.toggle('on', g.wins[i] > k));
    const d = $('#duck' + i); if (d) d.classList.toggle('cool', p.duckCD > 0 || p.freezeT > 0);
  });
  const c = $('#clock'); c.textContent = g.sudden ? '!' : String(Math.max(0, Math.ceil(g.roundT)));
  c.style.color = g.roundT < 10 || g.sudden ? '#ffcf3f' : '';
  const w = g.wind, n = Math.abs(w) < .05 ? 0 : Math.abs(w) < .4 ? 1 : Math.abs(w) < .75 ? 2 : 3;
  const key = n + (w < 0 ? 'l' : 'r') + S.lang;
  const we = $('#wind');
  if (force || we.dataset.k !== key) {
    we.dataset.k = key;
    const arrow = `<svg viewBox="0 0 18 12" style="transform:scaleX(${w < 0 ? -1 : 1})"><path d="M1 6h13M10 2l4 4-4 4" fill="none" stroke="#2fc4ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    we.innerHTML = n ? `${esc(t('wind'))} ${arrow.repeat(n)}` : esc(t('calm'));
  }
}
function onTick(dt) {
  extrasTick(dt);
  if (GM && !GM.demo) { hudAcc += dt; if (hudAcc > .08) { hudAcc = 0; hudPaint(); } }
  if (GM && GM.mode === 'online') onlineTick(dt);
}
function onRoundStart() { if (GM && !GM.demo && $('#hud') && !$('#hud').hidden) hudPaint(true); }
function pauseGame() {
  if (!GM || GM.demo || GM.mode === 'online' || GM.phase === 'paused' || GM.over) return;
  GM.prevPhase = GM.phase; GM.phase = 'paused'; AU.playing = false;
  PTR.clear(); GM.players.forEach(p => { p.aiming = false; p.keyCh = false; });
  sheet(`<h2>${esc(t('paused'))}</h2><div class="acts" style="flex-direction:column;align-items:stretch">
    <button class="btn hot" id="pr">${esc(t('resume'))}</button><button class="btn line" id="pm">${esc(t('music'))}: ${esc(S.music ? t('on') : t('off'))}</button>
    <button class="btn line" id="prs">${esc(t('restart'))}</button><button class="btn line" id="pq">${esc(t('quit'))}</button></div>`, () => {
    $('#pr').onclick = () => { click(); closeSheet(); };
    $('#pm').onclick = () => { S.music = !S.music; store.set('music', S.music); AU.music = S.music; click(); $('#pm').textContent = t('music') + ': ' + (S.music ? t('on') : t('off')); };
    $('#prs').onclick = () => { click(); sheetClose = null; closeSheet(); play(S.last); };
    $('#pq').onclick = () => { click(); sheetClose = null; closeSheet(); renderHome(); };
  }, { onClose: () => { if (GM && GM.phase === 'paused') { GM.phase = GM.prevPhase || 'play'; AU.playing = true; } } });
}
$('#pauseB').onclick = () => { click(); pauseGame(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && S.view === 'game') pauseGame(); });

/* ---------- results ---------- */
function matchScore(g) {
  const st = g.stats[0], acc = st.throws ? st.hits / st.throws : 0, won = g.winner === 0;
  const secs = (Date.now() - g.startedAt) / 1000;
  return Math.max(0, Math.round((won ? 1000 : 0) + g.wins[0] * 250 + st.hits * 30 + st.head * 25 + acc * 400 + (g.players[0].lvl || g.players[1].lvl || 0) * 300 - secs * 2));
}
function endMatch(g) {
  AU.playing = false; TG.closing(false); $('#emoBar').hidden = true;
  const w = g.winner;
  const kind = g.mode === 'chal' || g.mode === 'daily' ? 'bot' : g.mode;
  if (g.mode === 'online' && w >= 0) NET.result(ON.mid, w, [g.wins[0], g.wins[1]]);
  if (w >= 0 && g.players[1 - w].bot) setTimeout(() => botMood(g.players[1 - w], 'gg', 1), 200);
  g.rw = awardMatch(g);
  const pe = p => ({ n: p.bot ? '' : p.name, bot: p.bot ? p.lvl : -1 });
  const rec = { id: (g.cfg.online && g.cfg.online.mid) || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)), t: Date.now(), k: kind, a: pe(g.players[0]), b: pe(g.players[1]), w: w < 0 ? -1 : w, s: [g.wins[0], g.wins[1]] };
  if (w >= 0) { S.res.push(rec); if (S.res.length > 300) S.res.splice(0, S.res.length - 300); store.set('res', S.res); pushShared(); }
  showResult(g, rec);
}
function showResult(g, rec) {
  const rw = g.rw;
  const w = g.winner, W = g.players[w] || g.players[0], L = g.players[1 - w] || g.players[1];
  const score = (g.mode === 'bot' || g.mode === 'chal') ? matchScore(g) : 0;
  const st = g.stats;
  const acc = s => s.throws ? Math.round(100 * s.hits / s.throws) + '%' : '—';
  const row = (lbl, a, b, hi) => `<span>${esc(lbl)}</span><span class="v ${hi === 0 ? 'w' : ''}">${esc(a)}</span><span class="v ${hi === 1 ? 'w' : ''}">${esc(b)}</span>`;
  const best = (a, b) => a > b ? 0 : b > a ? 1 : -1;
  let chalHtml = '';
  if (score) {
    const code = encodeChal({ s: g.seed, l: g.players[1].lvl, n: g.players[0].name, p: score });
    const vs = g.cfg.chal ? `<p style="margin:0 0 6px"><b>${esc(score >= g.cfg.chal.p ? t('chalWin', g.cfg.chal.n) : t('chalLose', g.cfg.chal.n))}</b> (${esc(g.cfg.chal.p)} ${esc(t('points'))})</p>` : '';
    chalHtml = `<div class="chal">${vs}<b>${esc(t('chal'))}: ${score} ${esc(t('points'))}</b><p style="margin:4px 0 0">${esc(t('chalText', score))}</p><div class="code" id="chCode">${esc(code)}</div><div class="acts" style="margin-top:4px">${TG.on && NET.bot ? `<button class="btn gold sm" id="chSend">✈ ${esc(t('chalSend'))}</button>` : ''}<button class="btn ${TG.on && NET.bot ? 'line' : 'gold'} sm" id="chCopy">${esc(t('copy'))}</button></div></div>`;
  }
  const online = g.mode === 'online';
  sheet(`<div class="res"><canvas class="hero2" width="520" height="520"></canvas><h2>${esc(t('winner', winName(g, W)))}</h2>
    <p class="rsc" style="font:900 34px/1 var(--disp);margin:4px 0">${esc(t('score', g.wins[0], g.wins[1]))}</p>
    <div class="stats"><span></span><span class="v hd" style="color:${TEAM[0]}">${esc(g.players[0].name)}</span><span class="v hd" style="color:${TEAM[1]}">${esc(g.players[1].name)}</span>
    ${row(t('sHits'), st[0].hits, st[1].hits, best(st[0].hits, st[1].hits))}
    ${row(t('sAcc'), acc(st[0]), acc(st[1]), best(st[0].throws ? st[0].hits / st[0].throws : 0, st[1].throws ? st[1].hits / st[1].throws : 0))}
    ${row(t('sHead'), st[0].head, st[1].head, best(st[0].head, st[1].head))}
    ${row(t('sGifts'), st[0].gifts, st[1].gifts, best(st[0].gifts, st[1].gifts))}</div>
    ${rewardHtml(rw)}${chalHtml}
    <div class="acts">${online ? (ON.host ? `<button class="btn hot tgmain" id="rRe">${esc(t('rematch'))}</button>` : `<span class="note" style="color:#5b6a99">${esc(t('onWaitHost', ON.hostName || ''))}</span>`) : `<button class="btn hot tgmain" id="rRe">${esc(t('rematch'))}</button>`}
    <button class="btn gold" id="rCard">${esc(t('story'))}</button><button class="btn line" id="rBoard">${esc(t('board'))}</button><button class="btn line" id="rMenu">${esc(t('menu'))}</button></div></div>`, root => {
    const c = root.querySelector('canvas.hero2'); drawHero(c, W, L);
    const re = $('#rRe'); if (re) re.onclick = () => { click(); sheetClose = null; closeSheet(); if (online) hostRematch(); else if (g.mode === 'daily') startDaily(dailyToday()); else play(S.last); };
    $('#rCard').onclick = () => { click(); storyCard(g, rec); };
    $('#rBoard').onclick = () => { click(); openBoard(() => showResult(g, rec)); };
    $('#rMenu').onclick = () => { click(); sheetClose = null; closeSheet(); if (online) leaveRoom(); renderHome(); };
    const cc = $('#chCopy'); if (cc) cc.onclick = () => copyText(t('chalMsg', g.players[0].name, score, $('#chCode').textContent), cc);
    const cs = $('#chSend'); if (cs) cs.onclick = () => { click(); const link = NET.appLink('c_' + $('#chCode').textContent); TG.link('https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(t('chalMsg', g.players[0].name, score, ''))); };
  }, { onClose: () => { if (S.view === 'game' && GM && GM.ended) { if (online) leaveRoom(); renderHome(); } } });
}
function drawHero(c, W, L) {
  const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  const s = c.width / 520;
  g.save(); g.scale(s, s);
  const bgG = g.createRadialGradient(260, 280, 20, 260, 280, 260); bgG.addColorStop(0, '#fff6c9'); bgG.addColorStop(1, 'rgba(255,246,201,0)');
  g.fillStyle = bgG; g.fillRect(0, 0, 520, 520);
  g.save(); g.translate(260, 0); g.scale(1.25, 1.25); g.translate(-260, -150);
  const p = { x: 260, dir: 1, duck: 0, team: W.team, f: W.f, lean: 0, hitT: 0, happyT: 1, freezeT: 0, shieldT: 0, splats: W.splats || [], armA: -1.2, power: '', blink: 0 };
  drawSnowman(g, p, 600, 0);
  g.restore();
  const cols = ['#ff3d55', '#ffcf3f', '#2fc4ff', '#29e0a6', '#ff8bd8'];
  const r = mulberry(5); for (let i = 0; i < 40; i++) { g.fillStyle = cols[i % 5]; g.save(); g.translate(r() * 520, r() * 300); g.rotate(r() * 6); g.fillRect(-5, -2.5, 10, 5); g.restore(); }
  g.restore();
}
async function copyText(txt, btn) {
  let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {}
  if (!ok) { try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) {} }
  if (ok) { toast(t('copied')); if (btn) btn.textContent = t('copied'); }
}

/* ---------- challenge codes ---------- */
function b64u(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
function encodeChal(o) { return 'SD1-' + b64u(JSON.stringify([o.s, o.l, o.n, o.p])); }
function decodeChal(code) {
  try {
    const m = String(code).match(/SD1-([A-Za-z0-9_-]{8,200})/); if (!m) return null;
    const a = JSON.parse(unb64u(m[1])); if (!Array.isArray(a)) return null;
    const s = (+a[0]) | 0, l = clamp((+a[1]) | 0, 0, 2), n = safeName(a[2]), p = clamp((+a[3]) | 0, 0, 99999);
    if (!n) return null; return { s, l, n, p };
  } catch (e) { return null; }
}
function openChalJoin(pre) {
  sheet(`<h2>${esc(t('chalT'))}</h2><p>${esc(t('chalP'))}</p><input class="fld" id="chIn" autocomplete="off" spellcheck="false" placeholder="SD1-…" value="${esc(pre || '')}"><p class="err" id="chErr"></p>
    <div class="acts"><button class="btn hot" id="chGo">${esc(t('play'))}</button><button class="btn line" data-close>${esc(t('back'))}</button></div>`, () => {
    const go = () => { const c = decodeChal($('#chIn').value); if (!c) { $('#chErr').textContent = t('chalBad'); return; } click(); setup('bot', c); };
    $('#chGo').onclick = go; $('#chIn').onkeydown = e => { if (e.key === 'Enter') go(); };
  });
}

/* ---------- leaderboard ---------- */
function nameOf(e) { return e.bot >= 0 ? t('bots')[e.bot] || '?' : e.n || '?'; }
function keyOf(e) { return e.bot >= 0 ? 'bot:' + e.bot : 'p:' + String(e.n || '').toLowerCase(); }
function standings(list) {
  const by = {}, pairs = {};
  for (const m of list) {
    if (!m || !m.a || !m.b || (m.w !== 0 && m.w !== 1)) continue;
    const ents = [m.a, m.b];
    ents.forEach((e, i) => { const k = keyOf(e); const r = by[k] = by[k] || { name: nameOf(e), bot: e.bot >= 0, w: 0, l: 0 }; if (m.w === i) r.w++; else r.l++; });
    const ka = keyOf(m.a), kb = keyOf(m.b); const pk = ka < kb ? ka + '|' + kb : kb + '|' + ka;
    const pr = pairs[pk] = pairs[pk] || { a: ka < kb ? nameOf(m.a) : nameOf(m.b), b: ka < kb ? nameOf(m.b) : nameOf(m.a), wa: 0, wb: 0, ka: ka < kb ? ka : kb };
    if (keyOf(ents[m.w]) === pr.ka) pr.wa++; else pr.wb++;
  }
  const rows = Object.values(by).sort((x, y) => (y.w - x.w) || ((y.w / (y.w + y.l)) - (x.w / (x.w + x.l))) || x.l - y.l);
  const riv = Object.values(pairs).sort((x, y) => (y.wa + y.wb) - (x.wa + x.wb)).slice(0, 12);
  return { rows, riv };
}
function boardHtml(list) {
  const year = new Date().getFullYear();
  const L = list.filter(m => m && new Date(m.t).getFullYear() === year);
  if (!L.length) return `<div class="empty">${esc(t('noGames'))}</div>`;
  const { rows, riv } = standings(L);
  return `<table><thead><tr><th>#</th><th>${esc(t('player'))}</th><th class="n">${esc(t('w'))}</th><th class="n">${esc(t('l'))}</th><th class="n">${esc(t('pct'))}</th></tr></thead><tbody>
    ${rows.slice(0, 30).map((r, i) => `<tr class="${i === 0 ? 'top1' : ''}"><td><span class="rk">${i + 1}</span></td><td>${esc(r.name)}${r.bot ? `<span class="bot">${esc(t('botTag'))}</span>` : ''}</td><td class="n"><b>${r.w}</b></td><td class="n">${r.l}</td><td class="n">${Math.round(100 * r.w / Math.max(1, r.w + r.l))}</td></tr>`).join('')}</tbody></table>
    <h3>${esc(t('rivals'))}</h3><div class="riv">${riv.map(r => `<div><span>${esc(r.a)}</span><b>${r.wa} : ${r.wb}</b><span>${esc(r.b)}</span></div>`).join('')}</div>`;
}
function openBoard(back) {
  const render = () => {
    const body = boardHtml(S.res) + (S.res.length ? `<div class="acts"><button class="btn line sm" id="bClr">${esc(t('clear'))}</button></div>` : '');
    sheet(`<h2>🏆 ${esc(t('boardT'))} ${new Date().getFullYear()}</h2>${body}<p class="note">${esc(t('sharedOff'))}</p>
      ${back ? `<div class="acts"><button class="btn line" id="bBack">${esc(t('back'))}</button></div>` : ''}`, () => {
      const bc = $('#bClr'); if (bc) bc.onclick = () => { click(); sheet(`<h2>${esc(t('clear'))}</h2><p>${esc(t('clearQ'))}</p><div class="acts"><button class="btn hot" id="cy">${esc(t('yesClear'))}</button><button class="btn line" id="cn">${esc(t('cancel'))}</button></div>`, () => { $('#cy').onclick = () => { S.res = []; store.set('res', S.res); render(); }; $('#cn').onclick = render; }); };
      const bb = $('#bBack'); if (bb) bb.onclick = () => { click(); back(); };
    }, { wide: true, onClose: back && S.view === 'game' ? () => { if (GM && GM.ended) renderHome(); } : null });
    S.boardRender = render;
  };
  render();
}
function pushShared() {}

/* ---------- how to play ---------- */
function openHow() {
  sheet(`<h2>${esc(t('howT'))}</h2><div class="how">${[1, 2, 3, 4].map(i => `<div><b>${esc(t('h' + i + 't'))}</b><span>${esc(t('h' + i))}</span></div>`).join('')}</div>
    <h3>${esc(t('h5t'))}</h3><p>${esc(t('h5'))}</p><div class="gifts">${GIFTS.map(k => `<div><canvas width="76" height="76" data-gift="${k}"></canvas><div><b>${esc(t('g')[k][0])}</b><span>${esc(t('g')[k][1])}</span></div></div>`).join('')}</div>
    <h3>${esc(t('h6t'))}</h3><p>${esc(t('h6'))}</p><div class="acts"><button class="btn hot" data-close>${esc(t('close'))}</button></div>`, root => {
    root.querySelectorAll('canvas[data-gift]').forEach(c => { const g = c.getContext('2d'); drawGiftIcon(g, c.dataset.gift, 38, 44, 22, 0); });
  }, { wide: true });
}

/* ---------- story card (1080 x 1920) ---------- */
function wrapText(g, s, w) { const words = String(s).split(' '); const lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (g.measureText(tt).width > w && cur) { lines.push(cur); cur = wd; } else cur = tt; } if (cur) lines.push(cur); return lines; }
function makeStory(g0, plain) {
  if (plain) g0 = Object.assign({}, g0, { players: g0.players.map(noPhoto) });
  const Wd = 1080, Ht = 1920, c = document.createElement('canvas'); c.width = Wd; c.height = Ht; const g = c.getContext('2d');
  const w = g0.winner, Wn = g0.players[w], Ls = g0.players[1 - w];
  const sky = g.createLinearGradient(0, 0, 0, Ht); sky.addColorStop(0, '#060b2c'); sky.addColorStop(.5, '#1b2a86'); sky.addColorStop(1, '#3a3f9a'); g.fillStyle = sky; g.fillRect(0, 0, Wd, Ht);
  const r = mulberry(11); for (let i = 0; i < 140; i++) { g.globalAlpha = .3 + r() * .7; g.fillStyle = '#fff'; g.fillRect(r() * Wd, r() * Ht * .7, 2 + r() * 2, 2 + r() * 2); } g.globalAlpha = 1;
  g.save(); g.scale(Wd / 1100, Wd / 1100); drawGarland(g, 1100, 1.3); g.restore();
  // ground
  g.fillStyle = '#dfe9ff'; g.beginPath(); g.moveTo(0, 1500); for (let x = 0; x <= Wd; x += 30) g.lineTo(x, 1490 + Math.sin(x / 120) * 14); g.lineTo(Wd, Ht); g.lineTo(0, Ht); g.fill();
  g.fillStyle = '#b5c6ef'; g.fillRect(0, 1640, Wd, Ht - 1640);
  // tree behind
  g.save(); g.translate(Wd * .17 - 640 * .62, 1500 - 600 * .62); g.scale(.62, .62); treeLights(1280, 600); drawTree(g, 1280, 600, 1); g.restore(); treeLights(VIEW.W, GND);
  // loser wrecked, winner big
  g.save(); g.translate(Wd * .8, 1500 - 600 * 1.3); g.scale(1.3, 1.3);
  drawSnowman(g, { x: 0, dir: -1, duck: 0, team: Ls.team, f: Ls.f, lean: 0, hitT: 0, happyT: 0, freezeT: 0, shieldT: 0, splats: Ls.splats || [], armA: .6, power: '', dead: true, deadT: 5 }, 600, 2); g.restore();
  g.save(); g.translate(Wd * .5, 1530 - 600 * 2.4); g.scale(2.4, 2.4);
  drawSnowman(g, { x: 0, dir: 1, duck: 0, team: Wn.team, f: Wn.f, lean: 0, hitT: 0, happyT: 1, freezeT: 0, shieldT: 0, splats: [], armA: -1.25, power: '', blink: 0 }, 600, 0); g.restore();
  const cols = ['#ff3d55', '#ffcf3f', '#2fc4ff', '#29e0a6', '#ff8bd8']; for (let i = 0; i < 90; i++) { g.fillStyle = cols[i % 5]; g.save(); g.translate(r() * Wd, 300 + r() * 900); g.rotate(r() * 6); g.fillRect(-9, -4, 18, 8); g.restore(); }
  // text
  g.textAlign = 'center';
  g.fillStyle = '#ffcf3f'; rrect(g, Wd / 2 - 210, 150, 420, 72, 36); g.fill(); g.fillStyle = '#0d1640'; g.font = '800 38px Rubik, "Arial Black", sans-serif'; g.fillText('SNOW DUEL', Wd / 2, 200);
  let fs = 92; g.font = `900 ${fs}px Rubik, "Arial Black", sans-serif`; let lines = wrapText(g, t('cardBeat', Wn.name, Ls.name), Wd - 140);
  while (lines.length > 3 && fs > 60) { fs -= 6; g.font = `900 ${fs}px Rubik, "Arial Black", sans-serif`; lines = wrapText(g, t('cardBeat', Wn.name, Ls.name), Wd - 140); }
  lines.forEach((l, i) => { g.lineWidth = 14; g.strokeStyle = '#1b2b86'; g.lineJoin = 'round'; g.strokeText(l, Wd / 2, 340 + i * fs * 1.08); g.fillStyle = '#fff'; g.fillText(l, Wd / 2, 340 + i * fs * 1.08); });
  const sy = 340 + lines.length * fs * 1.08 + 110;
  const sc = t('score', g0.wins[w], g0.wins[1 - w]); g.font = '900 150px Rubik, "Arial Black", sans-serif'; g.lineWidth = 16; g.strokeText(sc, Wd / 2, sy); g.fillStyle = '#ffcf3f'; g.fillText(sc, Wd / 2, sy);
  const st = g0.stats[w];
  const cells = [[t('sHits'), st.hits], [t('sHead'), st.head], [t('sAcc'), st.throws ? Math.round(100 * st.hits / st.throws) + '%' : '—']];
  g.fillStyle = 'rgba(255,255,255,.95)'; rrect(g, 90, 1700, Wd - 180, 120, 40); g.fill();
  cells.forEach(([a, b], i) => { const cx = 90 + (Wd - 180) * (i + .5) / 3; g.fillStyle = '#5b6a99'; g.font = '700 30px Nunito, sans-serif'; g.fillText(a, cx, 1748); g.fillStyle = '#0d1640'; g.font = '900 44px Rubik, sans-serif'; g.fillText(String(b), cx, 1796); });
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 32px Nunito, sans-serif'; g.fillText(t('cardFoot'), Wd / 2, 1880);
  return c;
}
function storyCard(g0, rec) {
  const c = makeStory(g0, false), w = g0.winner, Wn = g0.players[w], Ls = g0.players[1 - w];
  let url = ''; try { url = c.toDataURL('image/png'); } catch (e) {}
  sheet(`<div class="story"><h2>${esc(t('storyT'))}</h2><img alt="${esc(t('cardBeat', Wn.name, Ls.name))}" src="${url}"><p class="note">${esc(t('hold'))}</p><div class="acts">${TG.canStory() && NET.bot ? `<button class="btn hot tgmain" id="sStory">${esc(t('shareStory'))}</button>` : ''}<button class="btn line" id="sBack">${esc(t('back'))}</button></div></div>`, () => {
    const ss = $('#sStory'); if (ss) ss.onclick = () => { click(); shareStory(g0, plain => makeStory(g0, plain), ss); };
    $('#sBack').onclick = () => { click(); showResult(g0, rec); };
  }, { onClose: () => { if (S.view === 'game' && GM && GM.ended) { if (GM.mode === 'online') leaveRoom(); renderHome(); } } });
}

/* ---------- online duel (live, through our own server) ---------- */
const ON = { code: '', host: false, msg: '', peer: null, seenThrows: new Set(), seenGifts: new Set(), pendGifts: [], myThrows: [], myGifts: [], n: 0, pubT: 0, lastGo: 0, mid: '', hostName: '', want: null, ny: false };
const otherIn = () => NET.others().find(p => p.pres && p.pres.nk) || NET.others()[0] || null;
function isHost() { return ON.host; }
function openOnline(want) {
  S.view = 'online'; ON.want = want || null; ON.msg = ''; NET.tries = 0; NET.err = '';
  renderOnline(); NET.connect(); NET.config();
  if (NET.state === 'on') doWant();
}
function doWant() {
  const w = ON.want; if (!w || NET.state !== 'on') return;
  ON.want = null;
  if (w.code) { NET.nick(safeName(S.fx.me.name) || ''); ON.joining = true; NET.join(w.code, w.mk, w.sp); renderOnline(); }
}
function myLook() { const f = fighter('me', 0); return { fc: f.face, ht: f.hat, sc: f.sc, sk: f.sk, tr: f.tr }; }
function myNick() { return safeName(S.fx.me.name) || safeName(TG.firstName()) || t('you'); }
function enterRoom(code) {
  const n = clean(($('#onNick') || {}).value || S.fx.me.name || TG.firstName(), 20), e = checkNick(n);
  if (e) { ON.msg = t(e); renderOnline(); return; }
  S.fx.me.name = n; saveFx(); ON.msg = '';
  NET.nick(n); ON.joining = true;
  if (code) NET.join(code, false); else NET.create();
  renderOnline();
}
function leaveRoom() { ON.code = ''; ON.host = false; ON.joining = false; NET.leave(); }
NET.on('state', () => { if (NET.state === 'on') doWant(); if (S.view === 'online') renderOnline(); });
NET.on('room', () => {
  ON.joining = false;
  ON.code = NET.room.code; ON.host = NET.room.host; ON.msg = '';
  NET.pres(Object.assign({ nk: myNick(), st: 'lobby', go: 0 }, myLook()));
  TG.haptic('ok');
  if (S.view === 'online') renderOnline();
});
NET.on('peers', () => { if (NET.room) ON.host = !!NET.room.host; onPeersChange(); });
NET.on('pres', () => onPeersChange());
NET.on('emo', (peer, k) => { if (GM && GM.mode === 'online' && !GM.ended && peer === ON.peer) { const rem = GM.players[1 - meIdx()]; emote(rem, k, true); } });
NET.on('err', e => {
  ON.joining = false;
  if (e === 'elsewhere') { ON.code = ''; if (GM && GM.mode === 'online' && !GM.ended) { GM.ended = true; GM.phase = 'over'; AU.playing = false; } toast(t('onElse')); renderHome(); return; }
  ON.msg = e === 'none' ? t('onNone') : e === 'bad' ? t('onBad') : e === 'auth' ? t('onAuth') : '';
  if (S.view === 'online') renderOnline();
});
function inviteFriend(btn) {
  const code = ON.code, link = (NET.room && NET.room.link) || NET.appLink('r_' + code);
  const txt = t('onInv', code);
  if (TG.on && NET.bot) {
    if (TG.canShareMsg()) {
      btn.disabled = true;
      NET.post('/api/share', { kind: 'duel', code, name: myNick() }).then(r => { btn.disabled = false; if (!TG.shareMsg(r.id)) throw 0; })
        .catch(() => { btn.disabled = false; if (!TG.inline(code)) TG.link('https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(txt)); });
      return;
    }
    if (TG.inline(code)) return;
    if (link) { TG.link('https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(txt)); return; }
  }
  copyText(link ? txt + '\n' + link : txt, btn);
}
function renderOnline() {
  if (S.view !== 'online') return;
  let body = '';
  const st = NET.state;
  if (st === 'idle' || st === 'wait' || ON.joining) body = `<div class="empty"><span class="spin"></span> ${esc(t(NET.slow ? 'onWake' : 'onConn'))}</div>`;
  else if (st === 'off') body = `<div class="empty">${esc(t(NET.err === 'auth' ? 'onAuth' : 'onOff'))}</div><div class="acts"><button class="btn hot" id="onRetry">${esc(t('onRetry'))}</button></div>`;
  else if (!NET.room) {
    body = `<label class="lbl" for="onNick">${esc(t('nick'))}</label><input class="fld" id="onNick" maxlength="14" autocomplete="off" placeholder="${esc(t('nickPh'))}" value="${esc(S.fx.me.name || TG.firstName() || '')}">
      <div class="acts" style="margin-top:12px"><button class="btn hot tgmain" id="onCreate">${esc(t('onCreate'))}</button></div>
      <label class="lbl" for="onCodeIn" style="margin-top:16px">${esc(t('onCode'))}</label><div style="display:flex;gap:8px"><input class="fld" id="onCodeIn" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" style="text-transform:uppercase;letter-spacing:.12em;font-weight:800"><button class="btn" style="background:var(--ink);color:#fff" id="onJoin">${esc(t('onJoin'))}</button></div>`;
  } else if (NET.room.watch) {
    body = `<div class="bigcode">${esc(ON.code)}</div><div class="empty">${esc(t('onWatch'))}</div><div class="acts"><button class="btn line" id="onLeave">${esc(t('onLeave'))}</button></div>`;
  } else {
    const other = otherIn(), ps = [...NET.peers.values()];
    body = `<div class="lbl">${esc(t('onRoom'))}</div><div class="bigcode">${esc(ON.code)}</div>
      ${other ? '' : `<div class="acts" style="margin-top:6px"><button class="btn gold" id="onInvite">✈ ${esc(t('onInvite'))}</button></div><p class="note">${esc(t('onCodeJoin'))}</p>`}
      <ul class="plist">${ps.map(p => { const me = p.peer === NET.peer; return `<li class="${me ? 'me' : ''}"><span>${esc(safeName(p.pres.nk) || safeName(p.nm) || '…')}</span>${p.host ? `<span class="tag">${esc(t('host'))}</span>` : ''}${me ? `<span class="tag" style="background:var(--red)">${esc(t('youTag'))}</span>` : ''}</li>`; }).join('')}</ul>
      ${other && other.pres.nk ? `<div class="fighter p1 rivcard"><div class="top"><canvas width="168" height="168" id="rivPv"></canvas><div style="flex:1"><div class="who">${esc(t('rival'))}</div><b style="font:800 20px/1.1 var(--disp)">${esc(safeName(other.pres.nk) || '?')}</b></div></div></div>` : `<p>${esc(t('onWait'))}</p>`}
      <div class="acts">${ON.host ? `<button class="btn hot tgmain" id="onStart" ${other && other.pres.nk ? '' : 'disabled'}>${esc(t('onStart'))}</button>` : other ? `<span class="note" style="color:#5b6a99">${esc(t('onWaitHost', safeName(other.pres.nk) || '?'))}</span>` : ''}<button class="btn line" id="onLeave">${esc(t('onLeave'))}</button></div>`;
  }
  sheet(`<h2>${esc(t('onT'))}</h2><p>${esc(t('onLead'))}</p>${body}<p class="err">${esc(ON.msg)}</p>${NET.room ? '' : `<p class="note">${esc(t('onNeed'))}</p>`}`, root => {
    const rt = $('#onRetry'); if (rt) rt.onclick = () => { click(); NET.tries = 0; NET.err = ''; NET.connect(); };
    const cr = $('#onCreate'); if (cr) cr.onclick = () => { click(); enterRoom(''); };
    const ci = $('#onCodeIn'); if (ci) { ci.oninput = () => { ci.value = ci.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); }; const j = () => { const c = ci.value.toUpperCase(); if (!/^[A-HJ-NP-Z2-9]{5}$/.test(c)) { ON.msg = t('onBad'); renderOnline(); return; } click(); enterRoom(c); }; $('#onJoin').onclick = j; ci.onkeydown = e => { if (e.key === 'Enter') j(); }; }
    const iv = $('#onInvite'); if (iv) iv.onclick = () => { click(); inviteFriend(iv); };
    const lv = $('#onLeave'); if (lv) lv.onclick = () => { click(); leaveRoom(); renderOnline(); };
    const stt = $('#onStart'); if (stt) stt.onclick = () => { click(); hostStart(); };
    const rp = $('#rivPv'), oth = otherIn(); if (rp && oth) drawPortrait(rp, Object.assign({ img: null }, theirLook(oth.pres)), 1);
  }, { onClose: () => { if (S.view === 'online') { leaveRoom(); S.view = 'home'; renderHome(); } } });
}
let peerT = 0;
function onPeersChange() {
  if (!ON.code) { if (S.view === 'online') renderOnline(); return; }
  const other = otherIn();
  if (GM && GM.mode === 'online' && S.view === 'game' && !GM.ended) {
    if (!other || other.peer !== ON.peer) gone();
    return;
  }
  if (S.view === 'game' && GM && GM.mode === 'online' && GM.ended && !other) { toast(t('onGone')); }
  // guest: the host started (or restarted) a match
  if (!ON.host && other && other.host && +other.pres.go && +other.pres.go !== ON.lastGo && other.pres.st === 'play') { ON.lastGo = +other.pres.go; startOnline(other); return; }
  if (S.view === 'online') { clearTimeout(peerT); peerT = setTimeout(() => { if (!(document.activeElement && document.activeElement.tagName === 'INPUT')) renderOnline(); }, 120); }
}
function gone() {
  toast(t('onGone')); GM.ended = true; GM.phase = 'over'; AU.playing = false; TG.closing(false); $('#emoBar').hidden = true;
  setTimeout(() => { closeSheet(); $('#hud').hidden = true; S.view = 'online'; renderOnline(); }, 1200);
}
function theirLook(pr) { return { face: clamp(+pr.fc || 0, 0, FACES - 1), hat: clamp(+pr.ht || 0, 0, HATS - 1), sc: clamp(+pr.sc || 0, 0, SCARVES - 1), sk: clamp(+pr.sk || 0, 0, SKINS - 1), tr: clamp(+pr.tr || 0, 0, TRAILS - 1) }; }
function hostStart() {
  const other = otherIn(); if (!ON.host || !other || !other.pres.nk) return;
  const go = Date.now(), seed = (Math.random() * 2 ** 31) | 0, mid = go.toString(36) + Math.random().toString(36).slice(2, 6), ny = nyMode();
  ON.lastGo = go;
  NET.pres(Object.assign({ st: 'play', go, seed, mid, ny: ny ? 1 : 0, rn: 0, ko: 0, th: [], gg: [] }, myLook()));
  startOnline(other, { go, seed, mid, ny });
}
function hostRematch() { const other = otherIn(); if (!other) { toast(t('onGone')); S.view = 'online'; renderOnline(); return; } hostStart(); }
function startOnline(other, mine) {
  const pr = other.pres, hostP = mine || { seed: +pr.seed | 0, mid: String(pr.mid || '').slice(0, 24), ny: !!pr.ny };
  ON.peer = other.peer; ON.seenThrows = new Set(); ON.seenGifts = new Set(); ON.pendGifts = []; ON.myThrows = []; ON.myGifts = []; ON.n = 0; ON.mid = hostP.mid; ON.ny = !!hostP.ny; ON.hostName = safeName(ON.host ? myNick() : pr.nk) || '';
  if (!ON.host) NET.pres(Object.assign({ st: 'play', go: ON.lastGo, rn: 0, ko: 0, th: [], gg: [] }, myLook()));
  const them = safeName(pr.nk) || t('rival');
  const meP = { name: myNick(), slot: 'me', ctrl: 'touch' }, themP = { name: them, slot: 'rival', ctrl: 'remote', theirs: theirLook(pr) };
  // the host stands on the left on both screens
  const players = ON.host ? [meP, themP] : [themP, meP];
  sheetClose = null; closeSheet();
  play({ mode: 'online', seed: hostP.seed, online: { mid: hostP.mid }, ny: ON.ny, players });
}
const meIdx = () => GM.players.findIndex(p => p.ctrl !== 'remote');
const POW = ['giant', 'triple', 'rocket'];
function onLocalThrow(p, ang, pow, kind) { ON.myThrows.push([++ON.n, +ang.toFixed(3), +pow.toFixed(3), kind || '']); if (ON.myThrows.length > 6) ON.myThrows.shift(); onLocalState(); }
function onLocalGift(q) { ON.myGifts.push(GM.round + ':' + q.id); if (ON.myGifts.length > 12) ON.myGifts.shift(); }
function onLocalState(now) { ON.pubT = now ? 0 : Math.min(ON.pubT, .03); }
function onlineTick(dt) {
  const g = GM; if (!g || g.ended || g.phase === 'replay') return;
  const me = g.players[meIdx()], rem = g.players[1 - me.i];
  const other = NET.peers.get(ON.peer);
  if (other && other.pres && other.pres.st === 'play') {
    const pr = other.pres; const rn = +pr.rn || 0;
    if (rn === g.round) {
      if (typeof pr.hp === 'number') rem.hp = clamp(pr.hp, 0, 100);
      if (typeof pr.wh === 'number') g.walls[rem.i].hp = clamp(pr.wh, 0, 100);
      rem.rDuck = !!pr.dk; rem.freezeT = pr.fz ? .6 : 0; rem.shieldT = pr.sh ? 1 : 0; rem.power = POW.includes(pr.pw) ? pr.pw : '';
      rem.qozonT = pr.qz ? Math.max(rem.qozonT || 0, .5) : 0;
      if (Array.isArray(pr.th)) for (const th of pr.th.slice(-6)) {
        if (!Array.isArray(th)) continue; const id = +th[0]; if (!id || ON.seenThrows.has(g.round + ':' + id)) continue;
        ON.seenThrows.add(g.round + ':' + id);
        if (g.phase === 'play') throwBall(rem, +th[1] || 0, +th[2] || 0, true, POW.includes(th[3]) ? th[3] : '');
      }
      if (Array.isArray(pr.gg)) for (const k of pr.gg.slice(-12)) { if (typeof k !== 'string' || ON.seenGifts.has(k)) continue; ON.seenGifts.add(k); ON.pendGifts.push(k); }
      if (+pr.ko === g.round && !rem.dead && (g.phase === 'play' || g.phase === 'ko')) knockOut(rem);
    }
    for (let i = ON.pendGifts.length - 1; i >= 0; i--) { const [r, id] = ON.pendGifts[i].split(':').map(Number); if (r !== g.round) { if (r < g.round) ON.pendGifts.splice(i, 1); continue; } const q = g.gifts.find(x => x.id === id && x.alive); if (q) { claimGift(q, rem, true); ON.pendGifts.splice(i, 1); } else if (id <= g.giftN) ON.pendGifts.splice(i, 1); }
  }
  ON.pubT -= dt;
  if (ON.pubT <= 0) {
    ON.pubT = .1;
    NET.pres({ rn: g.round, hp: Math.round(me.hp * 10) / 10, wh: Math.round(g.walls[me.i].hp), dk: me.duckT > 0 ? 1 : 0, fz: me.freezeT > 0 ? 1 : 0, sh: me.shieldT > 0 ? 1 : 0, qz: me.qozonT > 0 ? 1 : 0, pw: me.power || '', ko: me.dead ? g.round : 0, th: ON.myThrows.slice(-6), gg: ON.myGifts.slice(-12) });
  }
}

/* ---------- Telegram: Back / Main / Settings buttons, deep links ---------- */
function tgWire() {
  if (!TG.on) return;
  TG.back(() => {
    if (!$('#sheet').hidden) {
      if (S.view === 'online' && NET.room) { leaveRoom(); renderOnline(); return; }
      if (sheetClose === 'lock') return;
      closeSheet(); if (S.view !== 'game' && S.view !== 'home' && S.view !== 'online') renderHome(); return;
    }
    if (S.view === 'game' && GM && !GM.demo) {
      if (GM.mode === 'online' && !GM.ended) { TG.confirm(t('leaveQ'), ok => { if (ok) { GM.ended = true; GM.phase = 'over'; AU.playing = false; TG.closing(false); $('#hud').hidden = true; leaveRoom(); renderHome(); } }); return; }
      if (!GM.ended) { pauseGame(); return; }
    }
    renderHome();
  });
  TG.settings(() => { AU.init(); openSettings(); });
  let syncT = 0, lastB = null, lastM = null, mainEl = null;
  const sync = () => {
    cancelAnimationFrame(syncT);
    syncT = requestAnimationFrame(() => {
      const sh = $('#sheet'), open = !sh.hidden;
      const inGame = S.view === 'game' && GM && !GM.demo;
      const bk = !!(open || inGame || S.view === 'online');
      if (bk !== lastB) { lastB = bk; TG.backShow(bk); }
      const b = open ? sh.querySelector('.tgmain') : null;
      mainEl = b;
      const key = b ? b.textContent.trim() + '|' + b.disabled : '';
      if (key !== lastM) { lastM = key; if (b) TG.main(b.textContent.trim(), () => { if (mainEl && !mainEl.disabled) { TG.haptic('light'); mainEl.click(); } }, b.disabled); else TG.main(''); }
    });
  };
  new MutationObserver(sync).observe($('#sheet'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
  setInterval(sync, 500);
  sync();
}
function fromStart() {
  const p = TG.startParam || '';
  if (!p) return false;
  if (p === 'daily') { openDaily(); return true; }
  if (p === 'ward') { openWardrobe(() => setTimeout(renderHome, 0)); return true; }
  const r = /^r_([A-HJ-NP-Z2-9]{5})/.exec(p);
  if (r) { openOnline({ code: r[1], mk: true, sp: p }); return true; }
  if (/^c_SD1-/.test(p)) { const c = decodeChal(p.slice(2)); if (c) { setup('bot', c); return true; } }
  return false;
}

/* ---------- chrome ---------- */
function setLang(l) {
  S.lang = TX[l] ? l : 'uz'; store.set('lang', S.lang); document.documentElement.lang = S.lang;
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.lang));
  paintMute();
  if (S.view === 'home') renderHome();
}
document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { click(); setLang(b.dataset.l); });
function paintMute() {
  const m = $('#muteB'); m.setAttribute('aria-label', S.mute ? t('unmute') : t('mute'));
  m.innerHTML = S.mute ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
}
$('#muteB').onclick = () => { S.mute = !S.mute; store.set('mute', S.mute); AU.init(); AU.set(!S.mute); paintMute(); if (!S.mute) AU.sfx('click'); };
$('#logoB').onclick = () => { click(); closeSheet(); renderHome(); };
$('#gearB').onclick = () => { click(); openSettings(); };
$('#flkB').onclick = () => { click(); openWardrobe(() => setTimeout(renderHome, 0)); };
AU.on = !S.mute; AU.music = S.music;
document.addEventListener('pointerdown', () => AU.init(), { once: true });
function fromHash() { const h = decodeURIComponent(location.hash.slice(1)); if (/^SD1-/.test(h)) { const c = decodeChal(h); if (c) { setup('bot', c); return true; } } return false; }
window.addEventListener('hashchange', fromHash);
initProf(); fixLook();
layout();
setLang(S.lang);
tgWire();
requestAnimationFrame(frame);
NET.config().then(() => { if (S.view === 'home') renderHome(); });
loadCloud().then(() => { fixLook(); if (S.view === 'home') renderHome(); });
if (!fromStart()) fromHash();
/* automated tests only (open the page with ?sdtest=1) */
if (/[?&]sdtest=1/.test(location.search)) window.__sd = { gm: () => GM, on: ON, net: NET, prof: () => PROF, S };
