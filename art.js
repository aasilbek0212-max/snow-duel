/* ---------- drawing: faces, hats, snowmen, arena ---------- */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const TEAM = ['#ff3d55', '#2fc4ff'];
const TEAM_D = ['#b3142c', '#0f86c2'];
const FACES = 6, HATS = 12, SCARVES = 6, SKINS = 5, TRAILS = 5;
const GIFTS = ['giant', 'freeze', 'shield', 'triple', 'tea', 'qozon'];
const GIFT_COL = { giant: '#ff8a1f', freeze: '#5fd4ff', shield: '#ffcf3f', triple: '#c46bff', tea: '#29e0a6', qozon: '#e0a040', rocket: '#ff5ad1' };

function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* A cartoon face drawn inside a head of radius r. expr: 0 normal, 1 hit, 2 duck/worried, 3 happy, 4 frozen */
function drawFace(g, x, y, r, face, dir, expr, blink) {
  const ex = r * 0.34, ey = -r * 0.12, look = dir * r * 0.1;
  g.save(); g.translate(x + look, y);
  const ink = '#151a33';
  // eyes
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = r * 0.09;
  const eye = (sx) => {
    const cx = sx * ex, cy = ey;
    if (expr === 1) { g.beginPath(); g.moveTo(cx - r * .11, cy - r * .11); g.lineTo(cx + r * .11, cy + r * .11); g.moveTo(cx + r * .11, cy - r * .11); g.lineTo(cx - r * .11, cy + r * .11); g.stroke(); return; }
    if (expr === 3) { g.beginPath(); g.arc(cx, cy + r * .05, r * .12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
    if (blink || face === 5) { g.beginPath(); g.moveTo(cx - r * .12, cy); g.quadraticCurveTo(cx, cy + r * .07, cx + r * .12, cy); g.stroke(); return; }
    circ(g, cx, cy, r * (expr === 2 ? .13 : .1)); g.fill();
    g.fillStyle = '#fff'; circ(g, cx + r * .03, cy - r * .04, r * .035); g.fill(); g.fillStyle = ink;
  };
  if (face === 1 && expr !== 1) {
    // sunglasses
    g.fillStyle = '#10132a'; rrect(g, -ex - r * .22, ey - r * .14, r * .44, r * .26, r * .1); g.fill(); rrect(g, ex - r * .22, ey - r * .14, r * .44, r * .26, r * .1); g.fill();
    g.fillRect(-ex + r * .2, ey - r * .08, ex * 2 - r * .4, r * .06);
    g.fillStyle = 'rgba(120,200,255,.55)'; g.fillRect(-ex - r * .14, ey - r * .1, r * .12, r * .05); g.fillRect(ex - r * .14, ey - r * .1, r * .12, r * .05);
  } else { eye(-1); eye(1); }
  // brows when worried / angry for face 4
  if (expr === 2 || face === 4) {
    g.lineWidth = r * .07; g.beginPath();
    const k = expr === 2 ? -1 : 1;
    g.moveTo(-ex - r * .14, ey - r * .26 + k * r * .04); g.lineTo(-ex + r * .12, ey - r * .26 - k * r * .04);
    g.moveTo(ex + r * .14, ey - r * .26 + k * r * .04); g.lineTo(ex - r * .12, ey - r * .26 - k * r * .04); g.stroke();
  }
  // cheeks
  if (face === 2 || expr === 3) { g.fillStyle = 'rgba(255,95,120,.45)'; circ(g, -ex - r * .1, r * .14, r * .13); g.fill(); circ(g, ex + r * .1, r * .14, r * .13); g.fill(); }
  // carrot nose
  g.fillStyle = '#ff8a1f';
  g.beginPath(); g.moveTo(-r * .02 * dir, r * .02); g.lineTo(dir * r * .62, r * .1); g.lineTo(-r * .02 * dir, r * .17); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(160,70,0,.5)'; g.lineWidth = r * .03; g.beginPath(); g.moveTo(dir * r * .2, r * .06); g.lineTo(dir * r * .24, r * .13); g.moveTo(dir * r * .36, r * .08); g.lineTo(dir * r * .39, r * .13); g.stroke();
  // mouth
  g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = r * .07;
  if (expr === 1) { circ(g, 0, r * .45, r * .12); g.fill(); }
  else if (expr === 2) { g.beginPath(); g.moveTo(-r * .2, r * .46); g.quadraticCurveTo(0, r * .36, r * .2, r * .46); g.stroke(); }
  else if (face === 3) {
    // moustache
    g.fillStyle = '#3a2416'; g.beginPath(); g.moveTo(0, r * .26); g.bezierCurveTo(-r * .2, r * .18, -r * .42, r * .3, -r * .5, r * .2); g.bezierCurveTo(-r * .42, r * .44, -r * .14, r * .42, 0, r * .32);
    g.bezierCurveTo(r * .14, r * .42, r * .42, r * .44, r * .5, r * .2); g.bezierCurveTo(r * .42, r * .3, r * .2, r * .18, 0, r * .26); g.fill();
  } else {
    for (let i = 0; i < 5; i++) { const a = Math.PI * (.22 + i * .14); circ(g, Math.cos(a) * r * .38, Math.sin(a) * r * .38 + r * .08, r * .055); g.fill(); }
    if (face === 4) { g.fillStyle = '#ff6f8b'; rrect(g, dir * r * .02 - r * .09, r * .44, r * .18, r * .18, r * .09); g.fill(); }
  }
  g.restore();
}

/* Hats: 0 none, 1 santa, 2 doppi, 3 bucket, 4 earmuffs, 5 crown */
function drawHat(g, x, y, r, hat, team, t) {
  if (!hat) return;
  g.save(); g.translate(x, y);
  if (hat === 1) {
    g.fillStyle = '#e8203a'; g.beginPath(); g.moveTo(-r * .9, -r * .55); g.quadraticCurveTo(-r * .1, -r * 1.9, r * .95, -r * 1.25 + Math.sin(t * 2) * r * .05); g.quadraticCurveTo(r * .4, -r * 1.05, r * .85, -r * .55); g.closePath(); g.fill();
    g.fillStyle = '#fff'; rrect(g, -r * 1.0, -r * .72, r * 2, r * .32, r * .16); g.fill(); circ(g, r * .98, -r * 1.25 + Math.sin(t * 2) * r * .05, r * .2); g.fill();
  } else if (hat === 2) {
    g.fillStyle = '#16151c'; g.beginPath(); g.moveTo(-r * .86, -r * .5); g.lineTo(-r * .72, -r * 1.02); g.quadraticCurveTo(0, -r * 1.22, r * .72, -r * 1.02); g.lineTo(r * .86, -r * .5); g.quadraticCurveTo(0, -r * .66, -r * .86, -r * .5); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = r * .06; g.lineCap = 'round';
    for (const sx of [-.45, 0, .45]) { g.beginPath(); g.moveTo(sx * r, -r * .62); g.quadraticCurveTo(sx * r + r * .12, -r * .8, sx * r, -r * .98); g.quadraticCurveTo(sx * r - r * .12, -r * .8, sx * r, -r * .62); g.stroke(); }
  } else if (hat === 3) {
    g.fillStyle = '#8b96b8'; g.beginPath(); g.moveTo(-r * .7, -r * .62); g.lineTo(-r * .55, -r * 1.45); g.lineTo(r * .55, -r * 1.45); g.lineTo(r * .7, -r * .62); g.closePath(); g.fill();
    g.fillStyle = '#b6c0dc'; g.fillRect(-r * .45, -r * 1.4, r * .18, r * .74); g.fillStyle = '#6d7799'; rrect(g, -r * .78, -r * .72, r * 1.56, r * .16, r * .08); g.fill();
  } else if (hat === 4) {
    g.strokeStyle = team; g.lineWidth = r * .14; g.beginPath(); g.arc(0, -r * .1, r * .98, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.fillStyle = team; circ(g, -r * .95, -r * .05, r * .3); g.fill(); circ(g, r * .95, -r * .05, r * .3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; circ(g, -r * 1.02, -r * .13, r * .1); g.fill(); circ(g, r * .88, -r * .13, r * .1); g.fill();
  } else if (hat === 5) {
    g.fillStyle = '#ffcf3f'; g.beginPath(); g.moveTo(-r * .7, -r * .62); g.lineTo(-r * .78, -r * 1.3); g.lineTo(-r * .4, -r * .98); g.lineTo(0, -r * 1.45); g.lineTo(r * .4, -r * .98); g.lineTo(r * .78, -r * 1.3); g.lineTo(r * .7, -r * .62); g.closePath(); g.fill();
    g.fillStyle = '#ff3d55'; circ(g, 0, -r * .8, r * .1); g.fill(); g.fillStyle = '#2fc4ff'; circ(g, -r * .45, -r * .76, r * .07); g.fill(); circ(g, r * .45, -r * .76, r * .07); g.fill();
  } else if (hat === 6) { // ushanka: fur hat with ear flaps
    g.fillStyle = '#6b4a35'; rrect(g, -r * .85, -r * 1.25, r * 1.7, r * .75, r * .35); g.fill();
    g.fillStyle = '#c9b49a'; rrect(g, -r * 1.02, -r * .78, r * 2.04, r * .32, r * .16); g.fill();
    g.beginPath(); g.ellipse(-r * .92, -r * .2, r * .2, r * .45, .15, 0, TAU); g.fill(); g.beginPath(); g.ellipse(r * .92, -r * .2, r * .2, r * .45, -.15, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 7; i++) { circ(g, -r * .8 + i * r * .27, -r * .66, r * .06); g.fill(); }
    g.fillStyle = '#ffcf3f'; star(g, 0, -r * 1.0, r * .16);
  } else if (hat === 7) { // telpak: tall curly sheepskin hat
    g.fillStyle = '#1d1a22'; g.beginPath(); g.moveTo(-r * .9, -r * .5); g.quadraticCurveTo(-r * 1.05, -r * 1.55, 0, -r * 1.75); g.quadraticCurveTo(r * 1.05, -r * 1.55, r * .9, -r * .5); g.closePath(); g.fill();
    g.fillStyle = '#3a3542';
    for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 5; xx++) { const cx = -r * .72 + xx * r * .36 + (yy % 2) * r * .18, cy = -r * .62 - yy * r * .23; if (Math.abs(cx) > r * (.95 - yy * .12)) continue; circ(g, cx, cy, r * .11); g.fill(); }
  } else if (hat === 8) { // pom-pom beanie in the team colour
    g.fillStyle = team; g.beginPath(); g.arc(0, -r * .55, r * .9, Math.PI, TAU); g.fill();
    g.fillStyle = '#fff'; rrect(g, -r * .95, -r * .66, r * 1.9, r * .26, r * .12); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) g.fillRect(-r * .8, -r * 1.05 + i * r * .16, r * 1.6, r * .06);
    g.fillStyle = '#fff'; circ(g, Math.sin(t * 3) * r * .05, -r * 1.5, r * .24); g.fill();
  } else if (hat === 9) { // ice crown
    g.fillStyle = 'rgba(160,225,255,.85)'; g.strokeStyle = '#eafaff'; g.lineWidth = r * .05;
    g.beginPath(); g.moveTo(-r * .8, -r * .62); for (let i = 0; i <= 6; i++) { const x = -r * .8 + i * r * 1.6 / 6; g.lineTo(x, -r * .62 - (i % 2 ? r * .35 : r * .95)); } g.lineTo(r * .8, -r * .62); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; g.globalAlpha = .5 + .5 * Math.sin(a); star(g, -r * .5 + i * r * .5, -r * 1.2 - (i % 2) * r * .2, r * .1); } g.globalAlpha = 1;
  } else if (hat === 10) { // zar doppi: velvet with gold embroidery
    g.fillStyle = '#2b0f3a'; g.beginPath(); g.moveTo(-r * .86, -r * .5); g.lineTo(-r * .72, -r * 1.02); g.quadraticCurveTo(0, -r * 1.22, r * .72, -r * 1.02); g.lineTo(r * .86, -r * .5); g.quadraticCurveTo(0, -r * .66, -r * .86, -r * .5); g.fill();
    g.strokeStyle = '#ffcf3f'; g.lineWidth = r * .05; g.beginPath(); g.moveTo(-r * .8, -r * .6); g.quadraticCurveTo(0, -r * .74, r * .8, -r * .6); g.stroke();
    g.fillStyle = '#ffcf3f'; for (let i = 0; i < 5; i++) { const x = -r * .56 + i * r * .28; g.beginPath(); g.ellipse(x, -r * .86, r * .07, r * .13, 0, 0, TAU); g.fill(); circ(g, x, -r * .98, r * .04); g.fill(); }
  } else if (hat === 11) { // party cone
    g.fillStyle = '#c46bff'; g.beginPath(); g.moveTo(-r * .6, -r * .62); g.lineTo(r * .1, -r * 1.85); g.lineTo(r * .6, -r * .62); g.closePath(); g.fill();
    g.save(); g.clip(); g.fillStyle = '#ffcf3f'; for (let i = 0; i < 4; i++) { g.save(); g.translate(0, -r * .8 - i * r * .3); g.rotate(-.35); g.fillRect(-r, -r * .05, r * 2, r * .1); g.restore(); } g.restore();
    g.fillStyle = '#29e0a6'; circ(g, r * .1, -r * 1.9, r * .16); g.fill();
  }
  g.restore();
}

/* Icon of a fighter's face (for menus and HUD) */
function drawPortrait(cv, f, team) {
  const g = cv.getContext('2d'), s = cv.width; g.clearRect(0, 0, s, s);
  g.fillStyle = team === 1 ? '#cfeeff' : '#ffe0e5'; circ(g, s / 2, s / 2, s / 2); g.fill();
  const r = s * .34, x = s / 2, y = s * .6;
  headBall(g, x, y, r, f, 1, 0, 0, team);
  drawHat(g, x, y, r, f.hat, TEAM[team], 0);
}
function headBall(g, x, y, r, f, dir, expr, blink, team, splats) {
  const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.7, '#eef4ff'); gr.addColorStop(1, '#bccbea');
  g.fillStyle = gr; circ(g, x, y, r); g.fill();
  if (f.img) {
    g.save(); circ(g, x, y, r * .93); g.clip();
    g.drawImage(f.img, x - r * .93, y - r * .93, r * 1.86, r * 1.86);
    if (expr === 1) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - r, y - r, r * 2, r * 2); }
    if (expr === 4) { g.fillStyle = 'rgba(120,210,255,.45)'; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = r * .1; circ(g, x, y, r * .94); g.stroke();
    // little carrot nose poking out of the photo
    g.fillStyle = '#ff8a1f'; g.beginPath(); g.moveTo(x + dir * r * .86, y + r * .02); g.lineTo(x + dir * r * 1.32, y + r * .1); g.lineTo(x + dir * r * .86, y + r * .2); g.closePath(); g.fill();
  } else drawFace(g, x, y, r, f.face, dir, expr, blink);
  if (splats) for (const s of splats) {
    const sx = x + Math.cos(s.a) * s.d * r, sy = y + Math.sin(s.a) * s.d * r;
    g.fillStyle = 'rgba(255,255,255,.96)'; circ(g, sx, sy, r * s.s); g.fill();
    for (let i = 0; i < 5; i++) { const a = s.a + i * 1.3; circ(g, sx + Math.cos(a) * r * s.s * .95, sy + Math.sin(a) * r * s.s * .95, r * s.s * .42); g.fill(); }
    g.fillStyle = 'rgba(190,215,255,.7)'; circ(g, sx + r * s.s * .2, sy + r * s.s * .25, r * s.s * .45); g.fill();
  }
}
function ball(g, x, y, r, tint) {
  const gr = g.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r * 1.05);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.65, tint || '#eaf1ff'); gr.addColorStop(1, '#a9bbe2');
  g.fillStyle = gr; circ(g, x, y, r); g.fill();
}

/* Snowman. p: {x, dir, duck, team, f (face object), hat, arm (0..1 throw swing), hitT, freezeT, shieldT, splats, hp, wob, blink, aim} */
const SM = { r0: 46, r1: 34, r2: 29, y0: 556, y1: 490, y2: 436 };
function smParts(p, G) {
  const k = 1 - .44 * p.duck, gy = G;
  return [
    { x: p.x, y: gy - (600 - SM.y0) * k, r: SM.r0 },
    { x: p.x + p.dir * p.lean * 4, y: gy - (600 - SM.y1) * k, r: SM.r1 },
    { x: p.x + p.dir * p.lean * 9 + (p.hitT > 0 ? Math.sin(p.hitT * 60) * 4 * p.hitT * 3 : 0), y: gy - (600 - SM.y2) * k, r: SM.r2 }
  ];
}
function drawSnowman(g, p, G, t) {
  const [b0, b1, b2] = smParts(p, G);
  const d = p.dir;
  if (p.dead) return drawWreck(g, p, G, t);
  // shadow
  g.fillStyle = 'rgba(20,40,110,.28)'; g.beginPath(); g.ellipse(p.x, G + 4, 58, 11, 0, 0, TAU); g.fill();
  // back arm
  g.strokeStyle = '#5b3a22'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(b1.x - d * 26, b1.y - 4); g.lineTo(b1.x - d * 58, b1.y - 30 + Math.sin(t * 3) * 3); g.lineTo(b1.x - d * 66, b1.y - 44); g.moveTo(b1.x - d * 58, b1.y - 30); g.lineTo(b1.x - d * 72, b1.y - 30); g.stroke();
  bodyBall(g, b0.x, b0.y, b0.r, p.f.sk, t, 0);
  bodyBall(g, b1.x, b1.y, b1.r, p.f.sk, t, 1);
  // buttons
  g.fillStyle = '#1b2036';
  for (const [yy, rr] of [[b1.y - 8, 4.5], [b1.y + 10, 4.5], [b0.y - 14, 5], [b0.y + 6, 5]]) { circ(g, b1.x + d * 3, yy, rr); g.fill(); }
  // scarf
  const sc = TEAM[p.team];
  const tail = -d, fl = Math.sin(t * 7 + p.team) * 5 + (p.windV || 0) * 10;
  g.save(); g.beginPath(); rrect(g, b2.x - 30, b1.y - b1.r - 4, 60, 15, 7);
  g.moveTo(b2.x + tail * 16, b1.y - b1.r + 6); g.lineTo(b2.x + tail * 38 + fl, b1.y - b1.r + 30); g.lineTo(b2.x + tail * 24 + fl * .6, b1.y - b1.r + 36); g.lineTo(b2.x + tail * 6, b1.y - b1.r + 9); g.closePath();
  g.clip(); scarfFill(g, p.f.sc || 0, p.team, b2.x - 40, b1.y - b1.r - 6, 80, 46, t); g.restore();
  // head
  const expr = p.freezeT > 0 ? 4 : p.hitT > 0 ? 1 : p.happyT > 0 ? 3 : p.duck > .5 ? 2 : 0;
  headBall(g, b2.x, b2.y, b2.r, p.f, d, expr, p.blink, p.team, p.splats);
  drawHat(g, b2.x, b2.y, b2.r, p.f.hat, sc, t);
  // throwing arm (front)
  const ang = p.armA; // facing-relative: 0 forward, +down
  const ax = b1.x + d * 22, ay = b1.y - 10;
  const ex = ax + d * Math.cos(ang) * 44, ey = ay + Math.sin(ang) * 44;
  g.strokeStyle = '#5b3a22'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
  if (p.holding) ball(g, ex, ey, p.giant ? 16 : 9);
  // gift held indicator
  if (p.power) { drawGiftIcon(g, p.power, b2.x, b2.y - b2.r - (p.f.hat ? 62 : 34) + Math.sin(t * 4) * 3, 15, t); }
  // shield bubble
  if (p.shieldT > 0) {
    const a = .35 + Math.sin(t * 6) * .08;
    g.save(); g.globalAlpha = Math.min(1, p.shieldT * 2);
    g.fillStyle = `rgba(255,207,63,${a * .5})`; g.strokeStyle = 'rgba(255,207,63,.9)'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(p.x + d * 8, (b0.y + b2.y) / 2 - 12, 74, 112 - p.duck * 40, 0, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,61,85,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(p.x + d * 8, b2.y - b2.r - 40 + p.duck * 30); g.lineTo(p.x + d * 8, b0.y + b0.r); g.stroke();
    g.restore();
  }
  if (p.freezeT > 0) {
    g.save(); g.globalAlpha = Math.min(1, p.freezeT * 3) * .85;
    const top = b2.y - b2.r - 26;
    g.fillStyle = 'rgba(150,225,255,.42)'; g.strokeStyle = 'rgba(230,250,255,.95)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(p.x - 62, G + 2); g.lineTo(p.x - 70, top + 30); g.lineTo(p.x - 40, top); g.lineTo(p.x + 30, top - 8); g.lineTo(p.x + 68, top + 22); g.lineTo(p.x + 64, G + 2); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(p.x - 48, top + 20); g.lineTo(p.x - 52, top + 90); g.moveTo(p.x - 34, top + 16); g.lineTo(p.x - 37, top + 50); g.stroke();
    g.restore();
  }
}
function drawWreck(g, p, G, t) {
  // fallen snowman: bottom ball stays, rest tumbles
  const k = Math.min(1, p.deadT * 1.6);
  g.fillStyle = 'rgba(20,40,110,.28)'; g.beginPath(); g.ellipse(p.x, G + 4, 80, 12, 0, 0, TAU); g.fill();
  ball(g, p.x, SM.y0 + (G - 600) + 10, SM.r0 + 4);
  ball(g, p.x - p.dir * 50 * k, lerp(SM.y1, G - SM.r1, k), SM.r1);
  const hx = p.x - p.dir * (60 + 70 * k), hy = lerp(SM.y2, G - SM.r2, Math.min(1, k * 1.3)) - Math.abs(Math.sin(k * Math.PI * 2)) * 30 * (1 - k);
  g.save(); g.translate(hx, hy); g.rotate(-p.dir * k * 2.2); headBall(g, 0, 0, SM.r2, p.f, p.dir, 1, 0, p.team, p.splats); g.restore();
  if (p.f.hat) drawHat(g, p.x + p.dir * 40 * k, lerp(SM.y2, G - 14, k), SM.r2, p.f.hat, TEAM[p.team], t);
  // stars circling
  g.fillStyle = '#ffcf3f';
  for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3; star(g, hx + Math.cos(a) * 34, hy - 30 + Math.sin(a) * 9, 6); }
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

/* Snow wall: hp 0..100, x centre */
const WALL = { w: 74, h: 118 };
function wallTop(hp) { return WALL.h * Math.pow(clamp(hp, 0, 100) / 100, .75); }
function drawWall(g, x, G, hp, seed) {
  const h = wallTop(hp), w = WALL.w;
  // rubble
  g.fillStyle = '#dfe9fb'; g.beginPath(); g.ellipse(x, G + 2, w * .72, 12, 0, 0, TAU); g.fill();
  if (h < 3) return;
  const rnd = mulberry(seed);
  g.save();
  const top = G - h;
  g.beginPath(); g.moveTo(x - w / 2 - 4, G + 2);
  g.lineTo(x - w / 2, top + 10);
  const n = 6; for (let i = 0; i <= n; i++) { const xx = x - w / 2 + w * i / n; g.lineTo(xx, top + (i % 2 ? -4 : 3) + rnd() * 8 * (1 - hp / 100) * 3); }
  g.lineTo(x + w / 2 + 4, G + 2); g.closePath();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#cfdcf6'); gr.addColorStop(.45, '#f6f9ff'); gr.addColorStop(1, '#b8c9ee');
  g.fillStyle = gr; g.fill(); g.clip();
  g.strokeStyle = 'rgba(120,145,205,.35)'; g.lineWidth = 2;
  for (let r = 0; r < 5; r++) { const yy = G - 24 - r * 24; if (yy < top) break; g.beginPath(); g.moveTo(x - w / 2, yy); g.lineTo(x + w / 2, yy); g.stroke(); const o = r % 2 ? 0 : w / 4; for (let c = 0; c < 3; c++) { const xx = x - w / 2 + o + c * w / 2; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 24); g.stroke(); } }
  g.restore();
  g.fillStyle = '#fff'; rrect(g, x - w / 2 - 6, top - 6, w + 12, 13, 7); g.fill();
}

/* gift icon used for balloons, HUD and help */
function drawGiftIcon(g, type, x, y, s, t) {
  g.save(); g.translate(x, y);
  const c = GIFT_COL[type] || '#fff';
  if (type === 'qozon') {
    g.fillStyle = '#3a3a44'; g.beginPath(); g.moveTo(-s, -s * .2); g.quadraticCurveTo(-s * .95, s * .9, 0, s * .9); g.quadraticCurveTo(s * .95, s * .9, s, -s * .2); g.closePath(); g.fill();
    g.fillStyle = '#5a5a66'; rrect(g, -s * 1.12, -s * .35, s * 2.24, s * .28, s * .14); g.fill();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, -s * .3, s * .85, s * .16, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = s * .12; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * .45 + i * s * .45, -s * .55); g.quadraticCurveTo(-s * .25 + i * s * .45, -s * .85 + Math.sin((t || 0) * 5 + i) * s * .1, -s * .45 + i * s * .45, -s * 1.15); g.stroke(); }
  } else if (type === 'rocket') {
    g.rotate(-.6); g.fillStyle = c; rrect(g, -s * .35, -s * .9, s * .7, s * 1.5, s * .3); g.fill();
    g.fillStyle = '#ffcf3f'; g.beginPath(); g.moveTo(-s * .35, -s * .75); g.lineTo(0, -s * 1.25); g.lineTo(s * .35, -s * .75); g.fill();
    g.fillStyle = '#2fc4ff'; g.beginPath(); g.moveTo(-s * .35, s * .3); g.lineTo(-s * .75, s * .75); g.lineTo(-s * .35, s * .6); g.moveTo(s * .35, s * .3); g.lineTo(s * .75, s * .75); g.lineTo(s * .35, s * .6); g.fill();
    g.fillStyle = '#ff8a1f'; g.beginPath(); g.moveTo(-s * .2, s * .6); g.lineTo(0, s * (1.05 + Math.abs(Math.sin((t || 0) * 20)) * .3)); g.lineTo(s * .2, s * .6); g.fill();
  } else if (type === 'tea') {
    g.fillStyle = '#fff'; rrect(g, -s * .8, -s * .4, s * 1.4, s * 1.15, s * .3); g.fill();
    g.fillStyle = c; rrect(g, -s * .8, -s * .05, s * 1.4, s * .25, s * .1); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = s * .18; g.beginPath(); g.arc(s * .65, s * .15, s * .28, -1.3, 1.3); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = s * .1; g.lineCap = 'round';
    for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-s * .35 + i * s * .45, -s * .55); g.quadraticCurveTo(-s * .2 + i * s * .45, -s * .85 + Math.sin((t || 0) * 5 + i) * s * .08, -s * .35 + i * s * .45, -s * 1.1); g.stroke(); }
  } else {
    g.fillStyle = c; rrect(g, -s, -s * .7, s * 2, s * 1.7, s * .25); g.fill();
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(-s, -s * .7, s * 2, s * .4);
    g.fillStyle = '#fff'; g.fillRect(-s * .17, -s * .7, s * .34, s * 1.7); g.fillRect(-s, -s * .1, s * 2, s * .3);
    g.beginPath(); g.ellipse(-s * .38, -s * .85, s * .4, s * .22, -.5, 0, TAU); g.ellipse(s * .38, -s * .85, s * .4, s * .22, .5, 0, TAU); g.fill();
    // symbol
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = s * .14; g.lineCap = 'round';
    if (type === 'giant') { circ(g, s * .55, s * .5, s * .32); g.fill(); }
    if (type === 'freeze') { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(s * .55 + Math.cos(a) * s * .3, s * .5 + Math.sin(a) * s * .3); g.lineTo(s * .55 - Math.cos(a) * s * .3, s * .5 - Math.sin(a) * s * .3); g.stroke(); } }
    if (type === 'triple') { for (let i = 0; i < 3; i++) { circ(g, s * .3 + i * s * .26, s * .55, s * .11); g.fill(); } }
    if (type === 'shield') { g.beginPath(); g.moveTo(s * .55, s * .18); g.lineTo(s * .85, s * .3); g.lineTo(s * .8, s * .62); g.lineTo(s * .55, s * .82); g.lineTo(s * .3, s * .62); g.lineTo(s * .25, s * .3); g.closePath(); g.fill(); }
  }
  g.restore();
}

/* ---------- arena background (static layer, drawn once per size) ---------- */
function paintArena(cv, W, H, G, seed) {
  const g = cv.getContext('2d');
  const rnd = mulberry(seed || 7);
  const sky = g.createLinearGradient(0, 0, 0, G);
  sky.addColorStop(0, '#060b2c'); sky.addColorStop(.55, '#16226a'); sky.addColorStop(1, '#3a3f9a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // aurora ribbon
  g.save(); g.globalAlpha = .22;
  for (let k = 0; k < 2; k++) {
    const gr = g.createLinearGradient(0, 80, 0, 260); gr.addColorStop(0, 'rgba(41,224,166,0)'); gr.addColorStop(.5, k ? 'rgba(196,107,255,.9)' : 'rgba(41,224,166,.9)'); gr.addColorStop(1, 'rgba(41,224,166,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 150 + k * 40);
    for (let x = 0; x <= W; x += 40) g.lineTo(x, 120 + k * 50 + Math.sin(x / 170 + k * 2) * 40);
    for (let x = W; x >= 0; x -= 40) g.lineTo(x, 210 + k * 50 + Math.sin(x / 150 + k) * 30);
    g.fill();
  }
  g.restore();
  // moon
  const mx = W * .82, my = 110;
  const mg = g.createRadialGradient(mx, my, 10, mx, my, 120); mg.addColorStop(0, 'rgba(255,250,220,.35)'); mg.addColorStop(1, 'rgba(255,250,220,0)');
  g.fillStyle = mg; circ(g, mx, my, 120); g.fill();
  g.fillStyle = '#fff7da'; circ(g, mx, my, 38); g.fill();
  g.fillStyle = 'rgba(220,210,170,.5)'; circ(g, mx - 10, my - 8, 7); g.fill(); circ(g, mx + 12, my + 10, 5); g.fill(); circ(g, mx + 6, my - 14, 4); g.fill();
  // far hills
  g.fillStyle = '#2b3483';
  g.beginPath(); g.moveTo(0, G - 90); for (let x = 0; x <= W; x += 30) g.lineTo(x, G - 110 + Math.sin(x / 210) * 26 + Math.sin(x / 77) * 8); g.lineTo(W, G); g.lineTo(0, G); g.fill();
  // city skyline with lit windows
  let x = -10;
  while (x < W) {
    const bw = 40 + rnd() * 70, bh = 60 + rnd() * 140;
    if (Math.abs(x + bw / 2 - W / 2) < 170) { x += bw + 6; continue; }
    g.fillStyle = '#1b2266'; g.fillRect(x, G - 40 - bh, bw, bh + 40);
    if (rnd() < .3) { g.fillRect(x + bw / 2 - 3, G - 40 - bh - 26, 6, 26); }
    for (let wy = G - 40 - bh + 12; wy < G - 50; wy += 16) for (let wx = x + 7; wx < x + bw - 9; wx += 13) {
      if (rnd() < .42) { g.fillStyle = rnd() < .8 ? 'rgba(255,214,120,.85)' : 'rgba(140,220,255,.8)'; g.fillRect(wx, wy, 6, 8); }
    }
    x += bw + 4 + rnd() * 10;
  }
  // TV tower silhouette on the right
  const tx = W * .9;
  g.fillStyle = '#1b2266'; g.beginPath(); g.moveTo(tx - 22, G - 40); g.lineTo(tx - 4, G - 300); g.lineTo(tx + 4, G - 300); g.lineTo(tx + 22, G - 40); g.fill();
  g.fillRect(tx - 14, G - 250, 28, 14); g.fillRect(tx - 2, G - 360, 4, 64);
  // ground
  const gg = g.createLinearGradient(0, G - 30, 0, H); gg.addColorStop(0, '#dfe9ff'); gg.addColorStop(.4, '#c4d4f6'); gg.addColorStop(1, '#8ea4dd');
  g.fillStyle = gg; g.beginPath(); g.moveTo(0, G - 18);
  for (let xx = 0; xx <= W; xx += 20) g.lineTo(xx, G - 14 + Math.sin(xx / 90) * 6 + Math.sin(xx / 31) * 2);
  g.lineTo(W, H); g.lineTo(0, H); g.fill();
  // sparkles in the snow
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${.4 + rnd() * .6})`; g.fillRect(rnd() * W, G + rnd() * (H - G), 2, 2); }
  // snowball piles beside fighters
  for (const px of [W * .1, W * .9]) for (let i = 0; i < 6; i++) { const r = 10; const row = i < 3 ? 0 : i < 5 ? 1 : 2; const col = i < 3 ? i : i < 5 ? i - 3 : 0; ball(g, px - 22 + col * 21 + row * 10.5, G + 2 - r - row * 17, r); }
}
/* the lit New Year tree (archa) in the middle, drawn each frame for twinkle */
const TREE = [];
function treeLights(W, G) {
  TREE.length = 0; const rnd = mulberry(99); const cx = W / 2, top = G - 330;
  for (let i = 0; i < 70; i++) { const ty = rnd(), y = top + 40 + ty * 270, half = 20 + ty * 120; TREE.push({ x: cx + (rnd() * 2 - 1) * half * .85, y, c: ['#ff3d55', '#ffcf3f', '#2fc4ff', '#29e0a6', '#ff8bd8'][i % 5], p: rnd() * TAU }); }
}
function drawTree(g, W, G, t) {
  const cx = W / 2, top = G - 330;
  g.fillStyle = '#5b3a22'; g.fillRect(cx - 12, G - 60, 24, 50);
  const tiers = [[top + 10, 60, 95], [top + 70, 95, 175], [top + 140, 130, 255], [top + 205, 160, 320]];
  for (const [y, half, bottom] of tiers) {
    const gr = g.createLinearGradient(cx - half, 0, cx + half, 0); gr.addColorStop(0, '#0d4a3a'); gr.addColorStop(.5, '#167a56'); gr.addColorStop(1, '#0a3a2f');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx, y - 40); g.lineTo(cx + half, top + bottom - 10); g.quadraticCurveTo(cx, top + bottom + 8, cx - half, top + bottom - 10); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(cx + half, top + bottom - 10); g.quadraticCurveTo(cx, top + bottom + 8, cx - half, top + bottom - 10); g.quadraticCurveTo(cx, top + bottom - 2, cx + half, top + bottom - 10); g.fill();
  }
  // garland swoops
  g.strokeStyle = 'rgba(255,207,63,.75)'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const y = top + 40 + i * 62, w = 40 + i * 34; g.beginPath(); g.moveTo(cx - w, y); g.quadraticCurveTo(cx, y + 34, cx + w, y + 8); g.stroke(); }
  for (const l of TREE) {
    const on = .5 + .5 * Math.sin(t * 3 + l.p);
    g.fillStyle = l.c; g.globalAlpha = .35 + on * .65; circ(g, l.x, l.y, 3.6); g.fill();
    g.globalAlpha = on * .35; circ(g, l.x, l.y, 9); g.fill(); g.globalAlpha = 1;
  }
  // star
  const sg = g.createRadialGradient(cx, top - 38, 2, cx, top - 38, 60); sg.addColorStop(0, 'rgba(255,220,90,.75)'); sg.addColorStop(1, 'rgba(255,220,90,0)');
  g.fillStyle = sg; circ(g, cx, top - 38, 60); g.fill();
  g.fillStyle = '#ffd84a'; star(g, cx, top - 40, 20 + Math.sin(t * 2) * 1.5);
}
/* garland of bulbs strung across the top */
function drawGarland(g, W, t) {
  const sag = 60, y0 = 22;
  g.strokeStyle = '#0c1233'; g.lineWidth = 3;
  const pts = [];
  const spans = Math.max(2, Math.round(W / 520));
  for (let s = 0; s < spans; s++) {
    const xa = W * s / spans, xb = W * (s + 1) / spans;
    g.beginPath(); g.moveTo(xa, y0); g.quadraticCurveTo((xa + xb) / 2, y0 + sag * 2, xb, y0); g.stroke();
    for (let i = 1; i < 12; i++) { const k = i / 12, x = lerp(xa, xb, k), y = y0 + sag * 4 * k * (1 - k); pts.push([x, y]); }
  }
  const cols = ['#ff3d55', '#ffcf3f', '#2fc4ff', '#29e0a6', '#ff8bd8'];
  pts.forEach(([x, y], i) => {
    const phase = Math.floor(t * 2.5) % 3, on = (i % 3) === phase ? 1 : .35;
    const c = cols[i % 5];
    g.fillStyle = '#0c1233'; g.fillRect(x - 2.5, y, 5, 5);
    g.globalAlpha = on * .4; g.fillStyle = c; circ(g, x, y + 12, 13); g.fill();
    g.globalAlpha = .45 + on * .55; g.beginPath(); g.ellipse(x, y + 12, 5, 8, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  });
}

/* ---------- wardrobe: scarves, coats, snowball trails ---------- */
function scarfFill(g, sc, team, x, y, w, h, t) {
  const base = TEAM[team], dark = TEAM_D[team];
  if (sc === 1) { // atlas (Margilan ikat silk)
    const cols = ['#e0177a', '#ffcf3f', '#19b36b', '#2a6fe8', '#ffffff', '#7b2bd1'];
    for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); const xx = x + i * w / 10; g.moveTo(xx, y); g.lineTo(xx + w / 20, y + h * .5); g.lineTo(xx, y + h); g.lineTo(xx + w / 10, y + h); g.lineTo(xx + w / 10 + w / 20, y + h * .5); g.lineTo(xx + w / 10, y); g.fill(); }
  } else if (sc === 2) { // candy cane
    g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.fillStyle = '#e8203a';
    for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(x + i * 12, y + h); g.lineTo(x + i * 12 + 6, y + h); g.lineTo(x + i * 12 + 6 + h, y); g.lineTo(x + i * 12 + h, y); g.fill(); }
  } else if (sc === 3) { // aurora
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#29e0a6'); gr.addColorStop(.5, '#2fc4ff'); gr.addColorStop(1, '#c46bff'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.5)'; circ(g, x + (t * 30 % w), y + h * .3, 2); g.fill();
  } else if (sc === 4) { // gold
    const gr = g.createLinearGradient(x, y, x + w, y); gr.addColorStop(0, '#b8860b'); gr.addColorStop(.5 + Math.sin(t * 2) * .2, '#fff3b0'); gr.addColorStop(1, '#c99a1a'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  } else if (sc === 5) { // adras: purple with gold dots
    g.fillStyle = '#5b1f86'; g.fillRect(x, y, w, h); g.fillStyle = '#ffcf3f';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + 4 + i * 9 + (j % 2) * 4, y + 4 + j * 11, 2, 3.5, 0, 0, TAU); g.fill(); }
  } else {
    g.fillStyle = base; g.fillRect(x, y, w, h); g.fillStyle = dark; for (let i = 0; i < 5; i++) g.fillRect(x + 10 + i * 18, y, 6, h);
  }
}
function bodyBall(g, x, y, r, sk, t, upper) {
  if (sk === 2) { ball(g, x, y, r, '#bfe9ff'); g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 3; i++) { g.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 2 + i * 2 + x)); star(g, x - r * .4 + i * r * .4, y - r * .3 + (i % 2) * r * .5, 3); } g.globalAlpha = 1; return; }
  if (sk === 3) { // gingerbread
    const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); gr.addColorStop(0, '#e2a36a'); gr.addColorStop(1, '#9a5a2a'); g.fillStyle = gr; circ(g, x, y, r); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 8; i++) { const xx = x - r * .7 + i * r * .175; const yy = y + r * (upper ? .55 : .62) + (i % 2 ? 5 : -5); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); return;
  }
  if (sk === 4) { // golden
    const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.5, '#ffd84a'); gr.addColorStop(1, '#b8860b'); g.fillStyle = gr; circ(g, x, y, r); g.fill();
    g.globalAlpha = .5 + .5 * Math.sin(t * 3 + x); g.fillStyle = '#fff'; star(g, x + r * .4, y - r * .4, 4); g.globalAlpha = 1; return;
  }
  ball(g, x, y, r);
  if (sk === 1) { // chapan: striped robe with a belt
    g.save(); circ(g, x, y, r * .97); g.clip();
    const cols = ['#1f7a4d', '#7b2bd1', '#ffcf3f', '#c4102e', '#1f7a4d', '#2a6fe8'];
    for (let i = 0; i < 10; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(x - r + i * r * .2, y - r, r * .12, r * 2); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x - r, y - r, r * 2, r * 2);
    if (upper) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - r * .1, y - r); g.lineTo(x + r * .1, y - r); g.lineTo(x, y + r * .2); g.fill(); }
    else { g.fillStyle = '#ffcf3f'; g.fillRect(x - r, y - r * .82, r * 2, r * .16); }
    g.restore();
    g.strokeStyle = 'rgba(30,40,80,.25)'; g.lineWidth = 2; circ(g, x, y, r); g.stroke();
  }
}
const TRAIL_COL = ['rgba(255,255,255,.35)', 'rgba(255,214,90,.55)', '', 'rgba(220,30,60,.5)', ''];
function trailStyle(g, bs, t, i) {
  if (bs === 2) return ['#ff3d55', '#ffcf3f', '#2fc4ff', '#29e0a6', '#ff8bd8'][i % 5];
  if (bs === 4) return `hsla(${(150 + Math.sin(t * 2 + i * .4) * 60) | 0},90%,65%,.55)`;
  return TRAIL_COL[bs] || TRAIL_COL[0];
}
/* the plov pot (qozon) with steam, a power-up nod to Uzbek kitchens */
function drawQozon(g, x, G, t, k) {
  g.save(); g.globalAlpha = Math.min(1, k * 3);
  // fire
  for (let i = 0; i < 5; i++) { const fx = x - 30 + i * 15, fh = 14 + Math.abs(Math.sin(t * 9 + i * 1.7)) * 12; g.fillStyle = i % 2 ? '#ff8a1f' : '#ffcf3f'; g.beginPath(); g.moveTo(fx - 7, G); g.quadraticCurveTo(fx, G - fh * 2, fx + 7, G); g.fill(); }
  // pot
  const gr = g.createLinearGradient(x - 46, 0, x + 46, 0); gr.addColorStop(0, '#2b2b33'); gr.addColorStop(.45, '#6d6d7a'); gr.addColorStop(1, '#1d1d24');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - 50, G - 62); g.quadraticCurveTo(x - 48, G - 8, x, G - 8); g.quadraticCurveTo(x + 48, G - 8, x + 50, G - 62); g.closePath(); g.fill();
  g.fillStyle = '#3a3a44'; rrect(g, x - 56, G - 68, 112, 10, 5); g.fill();
  g.fillStyle = '#e0a040'; g.beginPath(); g.ellipse(x, G - 66, 46, 7, 0, 0, TAU); g.fill();
  g.fillStyle = '#f6d27a'; for (let i = 0; i < 9; i++) { circ(g, x - 34 + i * 8.5, G - 67 + Math.sin(i) * 2, 2.2); g.fill(); }
  g.fillStyle = '#ff8a1f'; for (let i = 0; i < 5; i++) { g.fillRect(x - 28 + i * 13, G - 69, 5, 2); }
  // steam wall
  for (let i = 0; i < 9; i++) {
    const ph = (t * .7 + i / 9) % 1, yy = G - 70 - ph * 300, xx = x + Math.sin(t * 2 + i * 1.3) * 14 + (i % 3 - 1) * 12;
    g.globalAlpha = Math.min(1, k * 3) * (1 - ph) * .55; g.fillStyle = '#fff'; circ(g, xx, yy, 18 + ph * 26); g.fill();
  }
  g.restore();
}
function drawRocket(g, b, t) {
  const a = Math.atan2(b.vy, b.vx);
  g.save(); g.translate(b.x, b.y); g.rotate(a);
  g.fillStyle = '#ff5ad1'; rrect(g, -18, -7, 30, 14, 6); g.fill();
  g.fillStyle = '#ffcf3f'; g.beginPath(); g.moveTo(12, -7); g.lineTo(24, 0); g.lineTo(12, 7); g.fill();
  g.fillStyle = '#2fc4ff'; g.beginPath(); g.moveTo(-18, -7); g.lineTo(-26, -13); g.lineTo(-14, -7); g.moveTo(-18, 7); g.lineTo(-26, 13); g.lineTo(-14, 7); g.fill();
  g.fillStyle = Math.sin(t * 40) > 0 ? '#ffcf3f' : '#ff8a1f'; g.beginPath(); g.moveTo(-18, -5); g.lineTo(-34 - Math.random() * 10, 0); g.lineTo(-18, 5); g.fill();
  g.restore();
}

/* kind emotes: a speech bubble above the snowman */
const EMO = { hi: '👋', nice: '👏', oops: '😅', tea: '🍵', snow: '❄️', ny: '🎄', gg: '🤝', heart: '❤️' };
const EMO_KEYS = Object.keys(EMO);
function drawEmote(g, p, G, t) {
  const e = p.emo, k = Math.min(1, (2.4 - e.t) * 6, e.t * 3);
  const parts = smParts(p, G), hx = parts[2].x, hy = parts[2].y - parts[2].r - 70;
  g.save(); g.translate(hx + p.dir * 26, hy + Math.sin(t * 4) * 3); g.scale(k, k);
  g.fillStyle = '#fff'; rrect(g, -38, -34, 76, 62, 22); g.fill();
  g.beginPath(); g.moveTo(-p.dir * 10, 26); g.lineTo(-p.dir * 26, 44); g.lineTo(-p.dir * 26 + p.dir * 4, 26); g.fill();
  g.font = '38px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(EMO[e.k] || '❄️', 0, -2);
  g.restore();
}
