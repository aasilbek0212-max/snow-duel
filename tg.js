/* ---------- Telegram Mini App bridge (does nothing in an ordinary browser) ---------- */
const TG = (() => {
  const wa = window.Telegram && window.Telegram.WebApp;
  const on = !!(wa && wa.initData);
  const ver = v => { try { return !!(wa && wa.isVersionAtLeast && wa.isVersionAtLeast(v)); } catch (e) { return false; } };
  const unsafe = (on && wa.initDataUnsafe) || {};
  const user = unsafe.user || null;
  const qs = new URLSearchParams(location.search);
  const startParam = String(unsafe.start_param || qs.get('tgWebAppStartParam') || qs.get('p') || '').slice(0, 512);
  const mobile = on && /^(ios|android|android_x)$/.test(wa.platform || '');
  let mainFn = null, backFn = null, setFn = null;
  const api = {
    on, wa, ver, user, startParam, mobile,
    initData: on ? wa.initData : '',
    lang() { const c = (user && user.language_code || '').toLowerCase(); return /^(ru|be|kk|ky|tg)/.test(c) ? 'ru' : /^uz/.test(c) ? 'uz' : c ? (c.startsWith('en') ? 'en' : 'uz') : ''; },
    firstName() { return user ? String(user.first_name || '').trim() : ''; },
    init() {
      if (!on) return;
      document.documentElement.classList.add('tg');
      try { wa.ready(); } catch (e) {}
      try { wa.expand(); } catch (e) {}
      if (mobile && ver('8.0')) { try { wa.requestFullscreen(); } catch (e) {} }
      if (ver('7.7')) { try { wa.disableVerticalSwipes(); } catch (e) {} }
      const night = '#060b2c';
      try { if (ver('6.1')) { wa.setHeaderColor(night); wa.setBackgroundColor(night); } } catch (e) {}
      try { if (ver('7.10')) wa.setBottomBarColor(night); } catch (e) {}
      if (wa.colorScheme === 'light') document.documentElement.dataset.sheet = 'light';
      else document.documentElement.dataset.sheet = 'dark';
      try { wa.onEvent('themeChanged', () => { document.documentElement.dataset.sheet = wa.colorScheme === 'light' ? 'light' : 'dark'; }); } catch (e) {}
      if (ver('6.1')) { try { wa.BackButton.onClick(() => backFn && backFn()); } catch (e) {} }
      try { wa.MainButton.onClick(() => mainFn && mainFn()); } catch (e) {}
      if (ver('7.0')) { try { wa.SettingsButton.onClick(() => setFn && setFn()); wa.SettingsButton.show(); } catch (e) {} }
    },
    back(fn) { backFn = fn; },
    backShow(v) { if (!on || !ver('6.1')) return; try { v ? wa.BackButton.show() : wa.BackButton.hide(); } catch (e) {} },
    settings(fn) { setFn = fn; },
    /* the big bottom button: text + handler, or null to hide it */
    main(text, fn, disabled) {
      if (!on) return;
      const mb = wa.MainButton; mainFn = fn || null;
      try {
        if (!fn) { mb.hide(); return; }
        mb.setParams({ text: String(text).slice(0, 64), color: '#ff3d55', text_color: '#ffffff', is_active: !disabled, is_visible: true });
        if (ver('7.10')) mb.setParams({ has_shine_effect: !disabled });
      } catch (e) {}
    },
    closing(onOff) { if (!on || !ver('6.2')) return; try { onOff ? wa.enableClosingConfirmation() : wa.disableClosingConfirmation(); } catch (e) {} },
    haptic(kind) {
      if (!on || !ver('6.1')) return false;
      const h = wa.HapticFeedback;
      try {
        if (kind === 'sel') h.selectionChanged();
        else if (kind === 'ok' || kind === 'err' || kind === 'warn') h.notificationOccurred(kind === 'ok' ? 'success' : kind === 'err' ? 'error' : 'warning');
        else h.impactOccurred(kind || 'light');
        return true;
      } catch (e) { return false; }
    },
    confirm(text, cb) { if (on && ver('6.2')) { try { wa.showConfirm(text, ok => cb(!!ok)); return; } catch (e) {} } cb(window.confirm(text)); },
    /* Telegram cloud storage: up to 1024 keys, 4096 characters each */
    cloudGet(key) {
      return new Promise(res => {
        if (!on || !ver('6.9')) return res(null);
        try { wa.CloudStorage.getItem(key, (err, v) => res(err || !v ? null : v)); } catch (e) { res(null); }
      });
    },
    cloudSet(key, val) {
      if (!on || !ver('6.9')) return;
      const s = typeof val === 'string' ? val : JSON.stringify(val);
      if (s.length > 4096) return;
      try { wa.CloudStorage.setItem(key, s, () => {}); } catch (e) {}
    },
    link(url) { if (on && ver('6.1')) { try { wa.openTelegramLink(url); return true; } catch (e) {} } try { window.open(url, '_blank'); } catch (e) {} return false; },
    canStory() { return on && ver('7.8') && typeof wa.shareToStory === 'function'; },
    story(url, text) { try { wa.shareToStory(url, { text: String(text || '').slice(0, 200) }); return true; } catch (e) { return false; } },
    canShareMsg() { return on && ver('8.0') && typeof wa.shareMessage === 'function'; },
    shareMsg(id, cb) { try { wa.shareMessage(id, ok => cb && cb(!!ok)); return true; } catch (e) { return false; } },
    inline(q) { if (!on || !ver('6.7')) return false; try { wa.switchInlineQuery(q, ['users', 'groups']); return true; } catch (e) { return false; } },
    canHome() { return on && ver('8.0') && typeof wa.addToHomeScreen === 'function'; },
    home() { try { wa.addToHomeScreen(); } catch (e) {} }
  };
  return api;
})();
/* haptics for the game's buzz(): light taps for hits, heavy for knock-outs */
function tgHaptic(ms) {
  if (!TG.on) return false;
  if (Array.isArray(ms)) return TG.haptic('heavy');
  return TG.haptic(ms >= 40 ? 'medium' : ms >= 15 ? 'light' : 'soft');
}
TG.init();
