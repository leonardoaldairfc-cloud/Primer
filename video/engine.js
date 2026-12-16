// ============================================================ utils
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeIO = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const back = k => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const ap = (l, t0, d = .45) => clamp((l - t0) / d);          // appear progress
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const FONT = '"Inter", "DejaVu Sans", sans-serif';
const OL = '#ffe7c4';                // character outline (warm glow)

// ============================================================ backgrounds
function sky(c, stops, starA = 1, t = 0, seed = 3) {
  const g = c.createLinearGradient(0, 0, 0, H);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const R = rnd(seed);
  for (let i = 0; i < 140; i++) {
    const x = R() * W, y = R() * H * .55, r = R() * 2.6 + .6, ph = R() * 6;
    c.globalAlpha = starA * (.35 + .65 * Math.abs(Math.sin(t * 1.3 + ph))) * (1 - y / (H * .6));
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
const DUSK = [[0, '#120f33'], [.35, '#2d1f57'], [.55, '#6b3473'], [.68, '#c4607a'], [.76, '#f0a065'], [1, '#f6c27a']];
const NIGHT = [[0, '#0a0c24'], [.5, '#1a1d4a'], [.75, '#2e2860'], [1, '#3b2f62']];
const STORM = [[0, '#070b1c'], [.45, '#121c3f'], [.8, '#1f2d5a'], [1, '#26386b']];
function glow(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.globalAlpha = 1;
}
function hills(c, y, amp, col, ph = 0, f = 1) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) c.lineTo(x, y - amp * (Math.sin(x / 260 * f + ph) * .6 + Math.sin(x / 120 * f + ph * 2) * .25 + .5));
  c.lineTo(W, H); c.closePath(); c.fill();
}
function ground(c, y, top = '#8a5a5a', bot = '#3a2440', shift = 0, seed = 9) {
  const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(0, y, W, H - y);
  const R = rnd(seed);
  for (let i = 0; i < 46; i++) {
    const yy = y + 30 + R() * (H - y - 40), k = (yy - y) / (H - y);
    const xx = ((R() * W * 1.4 - shift * (0.4 + k)) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2;
    c.fillStyle = `rgba(30,15,35,${.18 + .15 * k})`;
    c.beginPath(); c.ellipse(xx, yy, 18 + 40 * k * R(), 6 + 12 * k, 0, 0, 7); c.fill();
  }
}
function cityWall(c, y, col, lights = true) {
  c.fillStyle = col;
  c.fillRect(0, y - 90, W, 90);
  for (let x = 0; x < W; x += 46) c.fillRect(x, y - 115, 26, 26);
  [[120, 150], [520, 190], [860, 160]].forEach(([x, h]) => { c.fillRect(x, y - h, 110, h); for (let k = 0; k < 4; k++) c.fillRect(x + k * 30, y - h - 24, 18, 24); });
  if (lights) { const R = rnd(4); c.fillStyle = '#ffcf7a'; for (let i = 0; i < 26; i++) { c.globalAlpha = .5 + R() * .5; c.fillRect(R() * W, y - 20 - R() * 120, 8, 12); } c.globalAlpha = 1; }
}
function shootingStars(c, t) {
  for (let i = 0; i < 3; i++) {
    const p = ((t * .35 + i * .37) % 1); const x = W * (1.1 - p * 1.3) + i * 60, y = 180 + i * 140 + p * 380;
    const g = c.createLinearGradient(x, y, x + 220, y - 70);
    g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    c.strokeStyle = g; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 220, y - 70); c.stroke();
    glow(c, x, y, 26, 'rgba(255,230,170,.9)');
  }
}
function clouds(c, t, a = 1) {
  const R = rnd(21);
  for (let i = 0; i < 9; i++) {
    const x = (R() * W * 1.5 + t * 20 * (R() + .3)) % (W * 1.5) - W * .25, y = 120 + R() * 380, s = 160 + R() * 220;
    c.globalAlpha = a * (.25 + R() * .3); c.fillStyle = '#5b6a8f';
    c.beginPath(); c.ellipse(x, y, s, s * .35, 0, 0, 7); c.ellipse(x + s * .5, y - s * .15, s * .6, s * .3, 0, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
function rainFx(c, t, a = 1) {
  const R = rnd(33); c.strokeStyle = 'rgba(190,210,255,.45)'; c.lineWidth = 2.5; c.globalAlpha = a;
  c.beginPath();
  for (let i = 0; i < 170; i++) {
    const x = R() * W, sp = 1400 + R() * 600, y = ((R() * H + t * sp) % (H + 200)) - 100;
    c.moveTo(x, y); c.lineTo(x - 8, y + 46);
  }
  c.stroke(); c.globalAlpha = 1;
}
function sea(c, y, t, a = 1) {
  c.globalAlpha = a;
  for (let L = 0; L < 3; L++) {
    const yy = y + L * 90, col = ['#2f62b8', '#2552a0', '#1b4088'][L];
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 15) c.lineTo(x, yy + Math.sin(x / 90 + t * 2.2 + L * 1.7) * 14 + Math.sin(x / 37 - t * 3) * 5);
    c.lineTo(W, H); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(200,225,255,.75)'; c.lineWidth = 4; c.beginPath();
    for (let x = 0; x <= W; x += 15) { const yv = yy + Math.sin(x / 90 + t * 2.2 + L * 1.7) * 14 + Math.sin(x / 37 - t * 3) * 5; x ? c.lineTo(x, yv) : c.moveTo(x, yv); }
    c.stroke();
  }
  c.globalAlpha = 1;
}
function ark(c, x, y, s = 1, a = 1, ghost = false) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a;
  const hull = ghost ? 'rgba(150,190,255,.35)' : '#7a4c34', house = ghost ? 'rgba(170,200,255,.3)' : '#8f6a4c';
  c.lineWidth = 5; c.strokeStyle = ghost ? 'rgba(200,225,255,.7)' : OL;
  // house
  rr(c, -170, -250, 340, 120, 8); c.fillStyle = house; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-195, -250); c.lineTo(-150, -300); c.lineTo(150, -300); c.lineTo(195, -250); c.closePath(); c.fillStyle = ghost ? house : '#5e3f2c'; c.fill(); c.stroke();
  c.fillStyle = ghost ? 'rgba(20,30,60,.4)' : '#2b1a14';
  for (let i = 0; i < 6; i++) c.fillRect(-140 + i * 50, -215, 30, 34);
  // hull
  c.beginPath(); c.moveTo(-300, -140); c.lineTo(300, -140); c.quadraticCurveTo(290, 0, 220, 10); c.lineTo(-220, 10); c.quadraticCurveTo(-290, 0, -300, -140); c.closePath();
  c.fillStyle = hull; c.fill(); c.stroke();
  c.save(); c.clip(); c.strokeStyle = ghost ? 'rgba(200,225,255,.3)' : 'rgba(40,20,10,.55)'; c.lineWidth = 3;
  for (let i = -300; i < 300; i += 34) { c.beginPath(); c.moveTo(i, -140); c.lineTo(i + 20, 20); c.stroke(); }
  for (let j = -110; j < 20; j += 34) { c.beginPath(); c.moveTo(-300, j); c.lineTo(300, j); c.stroke(); }
  c.restore(); c.restore();
}
function pillar(c, x, w, top, label, sub, a = 1) {
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#a77a52'); g.addColorStop(.5, '#c99d6e'); g.addColorStop(1, '#8c6040');
  c.fillStyle = g; c.fillRect(x, top, w, H - top);
  c.strokeStyle = 'rgba(70,40,25,.6)'; c.lineWidth = 3;
  for (let y = top + 40, r = 0; y < H; y += 46, r++) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
    for (let k = (r % 2 ? 45 : 0); k < w; k += 90) { c.beginPath(); c.moveTo(x + k, y - 46); c.lineTo(x + k, y); c.stroke(); }
  }
  c.fillStyle = '#e0b888'; c.fillRect(x - 14, top - 8, w + 28, 26);
  c.strokeStyle = OL; c.lineWidth = 4; c.strokeRect(x - 14, top - 8, w + 28, 26);
  if (label) { badge(c, x + w / 2, top + 110, label, sub, 1, 1, 'col'); }
  c.restore();
}
function scroll(c, cx, cy, w, h, open = 1, a = 1) {
  c.save(); c.globalAlpha = a;
  const hh = h * easeOut(open);
  const g = c.createLinearGradient(0, cy - hh / 2, 0, cy + hh / 2); g.addColorStop(0, '#e9d3a3'); g.addColorStop(1, '#d6b77e');
  c.fillStyle = g; c.fillRect(cx - w / 2, cy - hh / 2, w, hh);
  c.strokeStyle = 'rgba(120,80,40,.25)'; c.lineWidth = 2;
  const R = rnd(8); for (let i = 0; i < 30; i++) { c.beginPath(); const xx = cx - w / 2 + R() * w, yy = cy - hh / 2 + R() * hh; c.ellipse(xx, yy, 30 + R() * 60, 10 + R() * 20, R() * 3, 0, 7); c.stroke(); }
  [cy - hh / 2, cy + hh / 2].forEach(yy => {
    rr(c, cx - w / 2 - 30, yy - 22, w + 60, 44, 22); const gg = c.createLinearGradient(0, yy - 22, 0, yy + 22); gg.addColorStop(0, '#d9b57a'); gg.addColorStop(.5, '#f3dcaa'); gg.addColorStop(1, '#a9824d');
    c.fillStyle = gg; c.fill(); c.fillStyle = '#5a3420'; c.fillRect(cx - w / 2 - 44, yy - 14, 16, 28); c.fillRect(cx + w / 2 + 28, yy - 14, 16, 28);
  });
  c.restore();
  return [cy - hh / 2, cy + hh / 2];
}
function fire(c, x, y, t) {
  glow(c, x, y - 60, 420, 'rgba(255,150,60,.45)');
  c.fillStyle = '#4a2a1a'; c.save(); c.translate(x, y);
  [[-1, .3], [1, -.3]].forEach(([d, r]) => { c.save(); c.rotate(r); rr(c, -90, -14, 180, 28, 12); c.fill(); c.restore(); });
  const fl = [['#ff7a2a', 1], ['#ffb040', .72], ['#fff0a0', .42]];
  fl.forEach(([col, s], i) => {
    c.fillStyle = col; c.beginPath();
    const hgt = 190 * s * (1 + .12 * Math.sin(t * 13 + i)), wd = 80 * s;
    c.moveTo(-wd, -5); c.quadraticCurveTo(-wd * 1.1, -hgt * .5, Math.sin(t * 9 + i) * 15, -hgt);
    c.quadraticCurveTo(wd * 1.1, -hgt * .5, wd, -5); c.closePath(); c.fill();
  });
  c.restore();
  const R = rnd(5); c.fillStyle = '#ffd27a';
  for (let i = 0; i < 14; i++) { const p = (t * .6 + R()) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.arc(x + (R() - .5) * 120 + Math.sin(t * 3 + i) * 20, y - 120 - p * 420, 4, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}
function tree(c, x, y, s = 1, lush = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#3e2618'; c.lineCap = 'round'; c.lineWidth = 34; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-10, -150, 0, -260); c.stroke();
  c.lineWidth = 16;[[-1, -200], [1, -230]].forEach(([d, yy]) => { c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(d * 70, yy - 40, d * 120, yy - 110); c.stroke(); });
  if (lush) { [['#2f7d4a', 0, -330, 170], ['#3f9a5a', -90, -280, 120], ['#3f9a5a', 100, -300, 130], ['#5bb870', 20, -380, 110]].forEach(([col, xx, yy, r]) => { c.fillStyle = col; c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill(); });
    c.fillStyle = '#e24a3a';[[-60, -300], [60, -350], [10, -260], [110, -280]].forEach(([xx, yy]) => { c.beginPath(); c.arc(xx, yy, 14, 0, 7); c.fill(); }); }
  c.restore();
}
function tent(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = OL;
  c.beginPath(); c.moveTo(-200, 0); c.lineTo(0, -200); c.lineTo(200, 0); c.closePath(); c.fillStyle = '#8b4a3a'; c.fill(); c.stroke();
  c.fillStyle = '#d9a35a'; for (let i = -160; i < 180; i += 60) c.fillRect(i, -40, 30, 12);
  c.beginPath(); c.moveTo(-40, 0); c.lineTo(0, -110); c.lineTo(40, 0); c.closePath(); c.fillStyle = '#2b1610'; c.fill();
  c.restore();
}
function city(c, y, t) {
  const R = rnd(12);
  for (let L = 0; L < 2; L++) {
    for (let x = -20; x < W; x += 90 + R() * 50) {
      const h = (L ? 420 : 620) + R() * 380, w = 80 + R() * 60;
      c.fillStyle = L ? '#2a3d78' : '#1c2a5c'; c.fillRect(x, y - h, w, h);
      for (let yy = y - h + 24; yy < y - 20; yy += 42) for (let xx = x + 12; xx < x + w - 16; xx += 26) {
        if (R() < .55) { c.fillStyle = `rgba(255,214,130,${.55 + .45 * R()})`; c.fillRect(xx, yy, 12, 18); }
      }
    }
  }
}

// ============================================================ characters
const SKIN = '#c08656';
const C = {
  sem: { robe: '#3f72bf', dark: '#2a5596', beard: '#c9ccd6', hair: '#b9bcc8', beardLen: 170, cape: '#7a2236', band: '#c84a3c' },
  abraham: { robe: '#b54a3c', dark: '#8a3328', beard: '#4a2e1e', hair: '#3a2416', beardLen: 120, cape: '#4f3878', band: '#e0b04a', staff: true },
  adan: { robe: '#5e8b3c', dark: '#44692a', beard: '#f4f4f4', hair: '#ffffff', beardLen: 290, cape: '#7a2236', band: '#c84a3c' },
  matu: { robe: '#c69a63', dark: '#a27a48', beard: '#f7f7f7', hair: '#ffffff', beardLen: 330, cape: '#7a2236', band: '#c84a3c', staff: true },
};
// person facing right, feet at (x,y). opt: dir(1/-1), s(scale), walk(phase or null), arm('down'|'forward'|'raise'|'touch'|'staff'), a(alpha)
function person(c, who, x, y, o = {}) {
  const P = typeof who === 'string' ? C[who] : who;
  const s = o.s || 1, dir = o.dir || 1, a = o.a == null ? 1 : o.a;
  if (a <= 0) return;
  const wp = o.walk, step = wp == null ? 0 : Math.sin(wp) * 26, bob = wp == null ? 0 : Math.abs(Math.cos(wp)) * 7;
  c.save(); c.globalAlpha = a; c.translate(x, y - bob * s); c.scale(s * dir, s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // shadow
  c.fillStyle = 'rgba(10,0,20,.28)'; c.beginPath(); c.ellipse(0, 8 + bob, 105, 16, 0, 0, 7); c.fill();
  // feet
  c.fillStyle = '#24160f';[[-28 + step, 0], [24 - step, 0]].forEach(([fx]) => { c.beginPath(); c.ellipse(fx + 10, -8 + bob, 34, 13, 0, 0, 7); c.fill(); });
  // cape (behind)
  c.fillStyle = P.cape; c.beginPath(); c.moveTo(-40, -485); c.quadraticCurveTo(-120, -260, -98, -26); c.lineTo(-50, -26); c.lineTo(-10, -470); c.closePath(); c.fill();
  // back arm
  limb(c, -10, -450, 0.15 - (wp == null ? 0 : Math.sin(wp) * .25), 0.1, '#a87048', .9);
  // robe
  c.beginPath(); c.moveTo(-48, -488); c.bezierCurveTo(-72, -470, -78, -420, -82, -380); c.lineTo(-102, -22); c.quadraticCurveTo(-102, 0, -80, 0);
  c.lineTo(86, 0); c.quadraticCurveTo(104, 0, 100, -22); c.lineTo(72, -380); c.bezierCurveTo(68, -440, 56, -488, 30, -492); c.closePath();
  c.save(); c.shadowColor = 'rgba(255,215,160,.55)'; c.shadowBlur = 26; c.fillStyle = P.robe; c.fill(); c.restore();
  c.save(); c.clip();
  c.strokeStyle = P.dark; c.lineWidth = 4;[-55, -25, 5, 35, 62].forEach(xx => { c.beginPath(); c.moveTo(xx, -270); c.lineTo(xx * 1.15, -10); c.stroke(); });
  c.fillStyle = '#d9a74e'; c.fillRect(-120, -318, 240, 24); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-120, -296, 240, 6);
  c.restore();
  c.strokeStyle = OL; c.lineWidth = 4.5; c.stroke();
  // neck + head
  c.fillStyle = SKIN; c.fillRect(-16, -515, 36, 36);
  const hx = 8, hy = -560, hr = 56;
  c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fillStyle = SKIN; c.fill();
  // nose
  c.beginPath(); c.moveTo(hx + 48, hy - 12); c.quadraticCurveTo(hx + 76, hy + 10, hx + 54, hy + 18); c.fill();
  // hair (back + top)
  c.fillStyle = P.hair; c.beginPath(); c.arc(hx, hy, hr + 3, Math.PI * .55, Math.PI * 1.62); c.lineTo(hx + 10, hy - 30); c.closePath(); c.fill();
  if (P.beardLen > 200) { c.beginPath(); c.moveTo(hx - 50, hy + 10); c.quadraticCurveTo(hx - 75, hy + 90, hx - 55, hy + 140); c.lineTo(hx - 20, hy + 60); c.closePath(); c.fill(); }
  // headband
  c.save(); c.beginPath(); c.arc(hx, hy, hr + 4, 0, 7); c.clip(); c.fillStyle = P.band; c.fillRect(hx - 70, hy - 40, 140, 15); c.restore();
  c.fillStyle = P.band; c.beginPath(); c.ellipse(hx - 58, hy - 30, 10, 7, .4, 0, 7); c.fill();
  // eye + brow
  c.fillStyle = '#1d120c'; c.beginPath(); c.arc(hx + 30, hy - 8, 5.5, 0, 7); c.fill();
  c.strokeStyle = P.hair === '#ffffff' ? '#e8e8e8' : P.hair; c.lineWidth = 6; c.beginPath(); c.moveTo(hx + 18, hy - 22); c.lineTo(hx + 44, hy - 20); c.stroke();
  // beard
  const L = P.beardLen;
  c.fillStyle = P.beard; c.beginPath();
  c.moveTo(hx - 22, hy + 2); c.quadraticCurveTo(hx - 34, hy + L * .55, hx + 4, hy + L);
  c.quadraticCurveTo(hx + 34, hy + L * .9, hx + 44, hy + L * .55); c.quadraticCurveTo(hx + 60, hy + 30, hx + 56, hy + 14);
  c.quadraticCurveTo(hx + 30, hy + 22, hx + 18, hy + 6); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 3;
  for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(hx - 4 + k * 12, hy + 26); c.quadraticCurveTo(hx - 6 + k * 13, hy + L * .6, hx + 2 + k * 8, hy + L * .85); c.stroke(); }
  // head outline
  c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(hx, hy, hr, -1.1, 0.25); c.stroke();
  // front arm
  let a1 = .12, a2 = .25;
  const arm = o.arm || (P.staff ? 'staff' : 'down');
  if (wp != null && arm === 'down') { a1 = .1 + Math.sin(wp) * .3; a2 = .3; }
  if (arm === 'forward') { a1 = 1.1; a2 = .25; }
  if (arm === 'staff') { a1 = .75; a2 = .45; }
  if (arm === 'raise') { a1 = 2.3 + Math.sin((o.t || 0) * 2) * .06; a2 = .15; }
  if (arm === 'touch') { a1 = 1.25; a2 = -.1; }
  if (arm === 'phone') { a1 = .9; a2 = 1.2; }
  const hand = limb(c, 10, -452, a1, a2, SKIN, 1);
  if (arm === 'staff' || P.staff && arm !== 'touch' && arm !== 'raise') {
    const sx = hand[0] + 8, sy = hand[1];
    c.strokeStyle = OL; c.lineWidth = 20; c.beginPath(); c.moveTo(sx, sy - 150); c.lineTo(sx + 6, -4); c.stroke();
    c.strokeStyle = '#a86e36'; c.lineWidth = 12; c.beginPath(); c.moveTo(sx, sy - 150); c.lineTo(sx + 6, -4); c.stroke();
    c.beginPath(); c.arc(sx + 22, sy - 150, 22, Math.PI, Math.PI * 1.9); c.stroke();
    c.fillStyle = SKIN; c.beginPath(); c.arc(hand[0], hand[1], 22, 0, 7); c.fill();
  }
  c.restore();
}
function limb(c, x, y, a1, a2, col, alpha) {
  const l1 = 118, l2 = 108;
  const ex = x + Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1;
  const hx = ex + Math.sin(a1 + a2) * l2, hy = ey + Math.cos(a1 + a2) * l2;
  c.globalAlpha *= alpha;
  c.lineCap = 'round';
  [[OL, 52], [col, 43]].forEach(([s, w]) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke(); });
  c.fillStyle = col; c.beginPath(); c.arc(hx, hy, 22, 0, 7); c.fill();
  c.globalAlpha /= alpha;
  return [hx, hy];
}
function kid(c, x, y, o = {}) {
  const s = o.s || 1, t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s); c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(10,0,20,.28)'; c.beginPath(); c.ellipse(0, 8, 95, 15, 0, 0, 7); c.fill();
  // legs
  c.fillStyle = '#1e2c5a';[[-40, 0], [10, 0]].forEach(([lx]) => { rr(c, lx, -300, 44, 290, 16); c.fill(); c.strokeStyle = OL; c.lineWidth = 4; c.stroke(); });
  c.fillStyle = '#f2f4f8';[[-48], [4]].forEach(([fx]) => { rr(c, fx, -28, 72, 30, 14); c.fill(); });
  // hoodie
  rr(c, -70, -560, 140, 290, 40); c.save(); c.shadowColor = 'rgba(160,220,255,.5)'; c.shadowBlur = 24; c.fillStyle = '#2f9aa8'; c.fill(); c.restore();
  c.strokeStyle = OL; c.lineWidth = 4.5; c.stroke();
  c.fillStyle = '#257f8b'; c.fillRect(-60, -330, 120, 18);
  // head + hood
  c.fillStyle = '#2f9aa8'; c.beginPath(); c.arc(4, -620, 66, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#b97c4e'; c.beginPath(); c.arc(16, -615, 50, -1.4, 1.6); c.lineTo(0, -600); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(60, -625); c.quadraticCurveTo(80, -605, 62, -596); c.fill();
  c.fillStyle = '#1d120c'; c.beginPath(); c.arc(42, -628, 5, 0, 7); c.fill();
  c.strokeStyle = '#1d120c'; c.lineWidth = 3; c.strokeRect(28, -640, 30, 22);
  // arm + phone
  const hand = o.lamp ? limb(c, 0, -500, .5, .9, '#2f9aa8', 1) : limb(c, 0, -500, .95, 1.25, '#2f9aa8', 1);
  if (o.lamp) {  // oil lantern instead of a phone
    const lx = hand[0] + 6, ly = hand[1] + 20, k = o.lamp;
    glow(c, lx, ly + 40, 380 * k, 'rgba(255,190,90,.6)', .85 + .15 * Math.sin(t * 9));
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 5; c.beginPath(); c.moveTo(lx, ly - 10); c.lineTo(lx, ly + 10); c.stroke();
    rr(c, lx - 30, ly + 10, 60, 80, 12); c.fillStyle = '#ffd27a'; c.fill(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(lx, ly + 52, 10, 18 + 3 * Math.sin(t * 12), 0, 0, 7); c.fill();
  } else {
    c.save(); c.translate(hand[0] + 8, hand[1] - 30); c.rotate(.15);
    rr(c, -16, -50, 34, 70, 8); c.fillStyle = '#111'; c.fill();
    c.fillStyle = '#9fe0ff'; c.fillRect(-11, -44, 24, 56); c.restore();
    glow(c, hand[0] + 30, hand[1] - 40, 160, 'rgba(150,220,255,.55)', .8 + .2 * Math.sin(t * 4));
  }
  c.fillStyle = '#b97c4e'; c.beginPath(); c.arc(hand[0], hand[1], 20, 0, 7); c.fill();
  c.restore();
}

// ============================================================ overlays
function badge(c, x, y, num, suf, a = 1, s = 1, style) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  c.font = `800 ${style === 'col' ? 52 : 70}px ${FONT}`; const w1 = c.measureText(num).width;
  c.font = `700 ${style === 'col' ? 26 : 34}px ${FONT}`; const w2 = suf ? c.measureText(suf).width : 0;
  const col = style === 'col';
  const w = col ? Math.max(w1, w2) + 44 : w1 + w2 + (suf ? 64 : 48), h = col ? 112 : 104;
  c.shadowColor = 'rgba(255,200,110,.6)'; c.shadowBlur = 30;
  rr(c, -w / 2, -h / 2, w, h, 18); c.fillStyle = 'rgba(28,22,40,.82)'; c.fill();
  c.shadowBlur = 0; c.strokeStyle = 'rgba(255,214,150,.55)'; c.lineWidth = 3; c.stroke();
  c.textBaseline = 'middle'; c.fillStyle = '#ffd88a';
  if (col) {
    c.textAlign = 'center'; c.font = `800 52px ${FONT}`; c.fillText(num, 0, -14);
    c.font = `700 26px ${FONT}`; c.fillStyle = '#f4e6cf'; c.fillText(suf, 0, 30);
  } else {
    c.textAlign = 'left'; c.font = `800 70px ${FONT}`; c.fillText(num, -w / 2 + 24, 4);
    if (suf) { c.font = `700 34px ${FONT}`; c.fillStyle = '#f4e6cf'; c.fillText(suf, -w / 2 + 24 + w1 + 14, 14); }
  }
  c.restore();
}
function big(c, txt, x, y, size, a = 1, s = 1, pal = 'gold') {
  if (a <= 0) return;
  const P = { gold: ['#ffe39a', '#f0a84a', '#7a3a1c'], blue: ['#cfe1ff', '#6d93ea', '#1d2c6a'], red: ['#ffc2a0', '#d9644a', '#5a1d1d'] }[pal];
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round';
  for (let d = 14; d > 0; d -= 2) { c.fillStyle = P[2]; c.fillText(txt, d * .5, d); }
  c.strokeStyle = P[2]; c.lineWidth = 12; c.strokeText(txt, 0, 0);
  const g = c.createLinearGradient(0, -size * .45, 0, size * .45); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]);
  c.fillStyle = g; c.shadowColor = 'rgba(255,200,120,.5)'; c.shadowBlur = 40; c.fillText(txt, 0, 0);
  c.restore();
}
function label(c, txt, x, y, a = 1, size = 44) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(txt, x + 2, y + 3); c.fillStyle = '#ffd9a0'; c.fillText(txt, x, y); c.restore();
}
function sparkles(c, x, y, r, t, n = 18, col = '#fff1c4') {
  const R = rnd(77);
  for (let i = 0; i < n; i++) {
    const ang = R() * 7 + t * (.3 + R()), d = r * (.3 + R() * .7), tw = Math.abs(Math.sin(t * 3 + i));
    c.globalAlpha = tw; c.fillStyle = col; c.beginPath(); c.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d * .6, 2 + R() * 4, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
function light(c, x1, y1, x2, y2, p, a = 1) {
  if (p <= 0) return;
  const x = lerp(x1, x2, p), y = lerp(y1, y2, p);
  c.save(); c.globalAlpha = a; c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,220,160,.35)'; c.lineWidth = 18; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x, y); c.stroke();
  c.strokeStyle = '#fff3d6'; c.lineWidth = 6; c.stroke();
  c.restore(); glow(c, x, y, 50, 'rgba(255,235,190,.95)', a);
}

// ============================================================ shared props (end-of-world series)
const APOC = [[0, '#14040a'], [.38, '#3e0c14'], [.62, '#8f1f1c'], [.8, '#dd4f26'], [1, '#f6a23e']];
const DAWN = [[0, '#1d2350'], [.4, '#4a3a78'], [.65, '#c46a7a'], [.8, '#f4a76a'], [1, '#ffd48a']];

function shake(c, k, t) { if (k > 0) c.translate(Math.sin(t * 91) * 14 * k, Math.cos(t * 77) * 14 * k); }
function meteors(c, t, n = 5, seed = 2) {
  const R = rnd(seed);
  for (let i = 0; i < n; i++) {
    const sp = .25 + R() * .3, off = R(), p = (t * sp + off) % 1;
    const x0 = W * (.2 + R() * 1.0), x = x0 - p * 700, y = -100 + p * 1300, len = 220 + R() * 160, r = 10 + R() * 12;
    const g = c.createLinearGradient(x, y, x + len, y - len * 1.2);
    g.addColorStop(0, 'rgba(255,230,160,.95)'); g.addColorStop(.3, 'rgba(255,120,40,.7)'); g.addColorStop(1, 'rgba(255,60,20,0)');
    c.strokeStyle = g; c.lineWidth = r * 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y - len * 1.2); c.stroke();
    glow(c, x, y, r * 5, 'rgba(255,200,120,.9)');
    c.fillStyle = '#fff2c8'; c.beginPath(); c.arc(x, y, r * .7, 0, 7); c.fill();
  }
}
function embers(c, t, n = 40, seed = 6) {
  const R = rnd(seed); c.fillStyle = '#ffb060';
  for (let i = 0; i < n; i++) { const p = (t * (.08 + R() * .12) + R()) % 1; c.globalAlpha = (1 - p) * .8; c.beginPath(); c.arc(R() * W + Math.sin(t + i) * 30, H - p * H * 1.1, 2 + R() * 4, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}
function digital(c, x, y, txt, a = 1, col = '#ff3b2f') {
  c.save(); c.globalAlpha = a;
  rr(c, x - 430, y - 150, 860, 300, 36); c.fillStyle = 'rgba(10,4,8,.88)'; c.fill();
  c.strokeStyle = 'rgba(255,90,60,.7)'; c.lineWidth = 5; c.stroke();
  c.font = `900 170px "DejaVu Sans Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(255,60,40,.12)'; c.fillText('88:88:88', x, y + 6);
  c.shadowColor = col; c.shadowBlur = 40; c.fillStyle = col; c.fillText(txt, x, y + 6);
  c.restore();
}
function globe(c, x, y, r, t, crack = 0, a = 1) {
  c.save(); c.globalAlpha = a;
  glow(c, x, y, r * 1.5, 'rgba(120,180,255,.45)');
  c.beginPath(); c.arc(x, y, r, 0, 7); c.save(); c.clip();
  const g = c.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#5fb0ff'); g.addColorStop(1, '#1b3f8f');
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  const R = rnd(41); c.fillStyle = '#3f9a5a';
  for (let i = 0; i < 9; i++) { const ax = x - r + ((R() * 2 * r + t * 30) % (2.4 * r)), ay = y - r + R() * 2 * r; c.beginPath(); c.ellipse(ax, ay, 60 + R() * 110, 40 + R() * 80, R() * 3, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(0,0,30,.35)'; c.beginPath(); c.arc(x + r * .35, y + r * .3, r, 0, 7); c.fill();
  if (crack > 0) {
    const C2 = rnd(5);
    for (let k = 0; k < 7; k++) {
      let px = x + (C2() - .5) * r * .4, py = y + (C2() - .5) * r * .4, ang = C2() * 7;
      const steps = Math.floor(10 * crack);
      c.strokeStyle = `rgba(255,${120 + 80 * C2()},40,.95)`; c.lineWidth = 7; c.shadowColor = '#ff6a20'; c.shadowBlur = 25;
      c.beginPath(); c.moveTo(px, py);
      for (let s = 0; s < steps; s++) { ang += (C2() - .5) * 1.2; px += Math.cos(ang) * r * .12; py += Math.sin(ang) * r * .12; c.lineTo(px, py); }
      c.stroke();
    }
  }
  c.restore();
  c.strokeStyle = 'rgba(200,230,255,.8)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.restore();
}
function stamp(c, txt, x, y, p, rot = -.12, col = '#e0342a', size = 110) {
  if (p <= 0) return;
  const s = lerp(2.6, 1, easeOut(p));
  c.save(); c.globalAlpha = clamp(p * 2); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.font = `900 ${size}px ${FONT}`; const w = c.measureText(txt).width + 70, h = size * 1.35;
  c.lineWidth = 12; c.strokeStyle = col; rr(c, -w / 2, -h / 2, w, h, 22); c.fillStyle = 'rgba(255,240,235,.12)'; c.fill(); c.stroke();
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 6);
  c.restore();
}
function calCard(c, x, y, w, h, top, num, xp = 0, a = 1) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y);
  c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 20; rr(c, -w / 2, -h / 2, w, h, w * .08); c.fillStyle = '#f7f1e6'; c.fill(); c.shadowBlur = 0;
  c.save(); c.clip(); c.fillStyle = '#d8392f'; c.fillRect(-w / 2, -h / 2, w, h * .26); c.restore();
  c.fillStyle = '#fff'; c.font = `800 ${h * .14}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(top, 0, -h / 2 + h * .13);
  c.fillStyle = '#2a1a1a'; c.font = `900 ${h * .36}px ${FONT}`; c.fillText(num, 0, h * .14);
  if (xp > 0) {
    c.strokeStyle = '#e0342a'; c.lineWidth = w * .09; c.lineCap = 'round'; const q = w * .38;
    c.beginPath(); c.moveTo(-q, -q); c.lineTo(lerp(-q, q, clamp(xp * 2)), lerp(-q, q, clamp(xp * 2))); c.stroke();
    if (xp > .5) { c.beginPath(); c.moveTo(q, -q); c.lineTo(lerp(q, -q, clamp(xp * 2 - 1)), lerp(-q, q, clamp(xp * 2 - 1))); c.stroke(); }
  }
  c.restore();
}
function crowd(c, baseY, t, n, seed, down = 0, lamps = true) {
  const R = rnd(seed);
  const people = [];
  for (let i = 0; i < n; i++) people.push({ x: 40 + R() * (W - 80), row: R(), hat: R(), h: .8 + R() * .35, lamp: R() < .25, ph: R() * 6 });
  people.sort((a, b) => a.row - b.row);
  people.forEach(p => {
    const s = (.55 + p.row * .6) * p.h, y = baseY + p.row * 220, x = p.x;
    const col = `rgb(${20 + p.row * 25},${14 + p.row * 18},${32 + p.row * 30})`;
    c.fillStyle = col;
    rr(c, x - 48 * s, y - 230 * s, 96 * s, 230 * s, 40 * s); c.fill();
    const hy = y - 272 * s + down * 26 * s;
    c.beginPath(); c.arc(x, hy, 36 * s, 0, 7); c.fill();
    if (p.hat < .4) { c.fillRect(x - 50 * s, hy - 30 * s, 100 * s, 10 * s); c.fillRect(x - 30 * s, hy - 82 * s, 60 * s, 56 * s); }
    else if (p.hat < .75) { c.beginPath(); c.ellipse(x, hy - 8 * s, 46 * s, 40 * s, 0, Math.PI, 0); c.fill(); }
    if (lamps && p.lamp) {
      const lx = x + 50 * s, ly = y - 150 * s;
      glow(c, lx, ly, 150 * s, 'rgba(255,190,90,.65)', .8 + .2 * Math.sin(t * 8 + p.ph));
      c.fillStyle = '#ffd27a'; rr(c, lx - 12 * s, ly - 18 * s, 24 * s, 34 * s, 5 * s); c.fill();
    }
  });
}
function moon(c, x, y, r) { glow(c, x, y, r * 3.5, 'rgba(220,230,255,.35)'); c.fillStyle = '#f3f0e0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(180,180,170,.45)';[[-.3, -.2, .2], [.25, .3, .15], [.1, -.4, .1]].forEach(([a, b, k]) => { c.beginPath(); c.arc(x + a * r, y + b * r, k * r, 0, 7); c.fill(); }); }
function billboard(c, x, y, p, fail = 0) {
  const yy = lerp(H + 200, y, easeOut(p));
  c.save(); c.translate(x, yy);
  c.fillStyle = '#3a3346';[-260, 240].forEach(px => c.fillRect(px, 0, 30, 700));
  rr(c, -420, -330, 840, 360, 20); c.fillStyle = '#f5efe2'; c.fill(); c.strokeStyle = OL; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#c8261f'; c.fillRect(-400, -310, 800, 96);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff'; c.font = `900 64px ${FONT}`; c.fillText('¡EL FIN DEL MUNDO!', 0, -262);
  c.fillStyle = '#1e1a28'; c.font = `900 120px ${FONT}`; c.fillText('21 DE MAYO', 0, -120);
  c.font = `800 60px ${FONT}`; c.fillStyle = '#c8261f'; c.fillText('2011', 0, -20);
  for (let i = 0; i < 4; i++) { glow(c, -300 + i * 200, -360, 90, 'rgba(255,240,190,.55)'); }
  c.restore();
  return yy;
}
function pyramid(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = OL;
  for (let i = 0; i < 7; i++) { const w = 760 - i * 90, h = 70; c.fillStyle = i % 2 ? '#8a7a5e' : '#9a8a6a'; c.fillRect(-w / 2, -h * (i + 1), w, h); c.strokeRect(-w / 2, -h * (i + 1), w, h); }
  c.fillStyle = '#7a6a50'; c.fillRect(-100, -620, 200, 130); c.strokeRect(-100, -620, 200, 130);
  c.fillStyle = '#2a2018'; c.fillRect(-35, -575, 70, 85);
  c.fillStyle = '#6c5c44'; c.fillRect(-60, -490, 120, 490);
  c.restore();
}
function mayaDisc(c, x, y, r, rot, a = 1) {
  c.save(); c.globalAlpha = a; c.translate(x, y);
  glow(c, 0, 0, r * 1.6, 'rgba(255,190,90,.4)');
  c.rotate(rot);
  const rings = [[1, '#b9a07a'], [.8, '#a88f69'], [.6, '#c2aa82'], [.38, '#a88f69']];
  rings.forEach(([k, col]) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * k, 0, 7); c.fill(); c.strokeStyle = '#5a4630'; c.lineWidth = 6; c.stroke(); });
  c.fillStyle = '#5a4630';
  for (let i = 0; i < 20; i++) { c.save(); c.rotate(i / 20 * Math.PI * 2); rr(c, -22, -r * .97, 44, r * .15, 6); c.fill(); c.restore(); }
  for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * Math.PI * 2 + .2); c.beginPath(); c.moveTo(0, -r * .58); c.lineTo(-30, -r * .4); c.lineTo(30, -r * .4); c.closePath(); c.fill(); c.restore(); }
  c.rotate(-rot);
  c.fillStyle = '#d8c09a'; c.beginPath(); c.arc(0, 0, r * .3, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#5a4630'; c.beginPath(); c.arc(-r * .1, -r * .05, r * .04, 0, 7); c.arc(r * .1, -r * .05, r * .04, 0, 7); c.fill();
  c.fillRect(-r * .12, r * .1, r * .24, r * .05);
  c.restore();
}
function houses(c, y, lit, t) {
  const R = rnd(17);
  for (let x = -40; x < W + 40; x += 210) {
    const h = 260 + R() * 120, w = 190;
    c.fillStyle = '#2a2448'; c.fillRect(x, y - h, w, h);
    c.beginPath(); c.moveTo(x - 20, y - h); c.lineTo(x + w / 2, y - h - 110); c.lineTo(x + w + 20, y - h); c.closePath(); c.fillStyle = '#3a2f5c'; c.fill();
    [[x + 30, y - h + 60], [x + 110, y - h + 60]].forEach(([wx, wy], i) => {
      const on = clamp(lit * 3 - R() * 2);
      c.fillStyle = on > 0 ? `rgba(255,${200 + 30 * on},${110 + 40 * on},${.25 + .75 * on})` : '#15122a'; c.fillRect(wx, wy, 50, 64);
      if (on > 0) glow(c, wx + 25, wy + 32, 90, 'rgba(255,200,110,.5)', on);
    });
    c.fillStyle = '#15122a'; c.fillRect(x + 70, y - 110, 60, 110);
  }
}
function thief(c, x, y, t, a = 1) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y + Math.abs(Math.sin(t * 10)) * -8); c.fillStyle = '#07060f';
  rr(c, -45, -230, 90, 170, 30); c.fill();
  c.beginPath(); c.arc(10, -270, 38, 0, 7); c.fill();
  c.fillRect(-55, -300, 130, 12); c.fillRect(-25, -350, 80, 54);
  c.beginPath(); c.ellipse(-70, -170, 50, 60, -.3, 0, 7); c.fill();
  const st = Math.sin(t * 10) * 30;
  c.lineWidth = 26; c.strokeStyle = '#07060f'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-15, -70); c.lineTo(-15 + st, 0); c.moveTo(15, -70); c.lineTo(15 - st, 0); c.stroke();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(32, -275, 5, 0, 7); c.fill();
  c.restore();
}
function panel(c, x, y, w, h, title, p, draw) {
  if (p <= 0) return;
  c.save(); c.globalAlpha = clamp(p * 1.5); c.translate(x + w / 2, y + h / 2); const s = lerp(.85, 1, back(p)); c.scale(s, s); c.translate(-w / 2, -h / 2);
  rr(c, 0, 0, w, h, 26); c.save(); c.clip(); draw(c, w, h); c.restore();
  c.strokeStyle = 'rgba(255,220,170,.8)'; c.lineWidth = 6; rr(c, 0, 0, w, h, 26); c.stroke();
  c.font = `900 50px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(title, 26, 70); c.fillStyle = '#fff'; c.fillText(title, 24, 67);
  c.restore();
}


// ============================================================ scenes registry
const S = {};

// ============================================================ captions
function captions(c, t) {
  const TLd = window.TL;
  const ch = TLd.chunks.find(k => t >= k.t0 - .05 && t < k.t1);
  if (!ch) return;
  const words = ch.words.map(i => TLd.words[i]);
  const SZ = 64, LH = 84, MAXW = 900, sp = 18;
  // measure & wrap
  const items = words.map(wd => { c.font = `${wd.bold ? 800 : 500} ${SZ}px ${FONT}`; return { ...wd, w: c.measureText(wd.text).width }; });
  const lines = [[]]; let lw = 0;
  items.forEach(it => { if (lw + it.w > MAXW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(it); lw += it.w + sp; });
  const y0 = 300 - (lines.length - 1) * LH / 2;
  c.save(); c.textBaseline = 'middle'; c.textAlign = 'left';
  lines.forEach((ln, li) => {
    const tw = ln.reduce((s, it) => s + it.w, 0) + sp * (ln.length - 1);
    let x = W / 2 - tw / 2; const y = y0 + li * LH;
    ln.forEach(it => {
      const p = clamp((t - it.t0 + .06) / .14);
      if (p > 0) {
        c.globalAlpha = p; c.font = `${it.bold ? 800 : 500} ${SZ}px ${FONT}`;
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 3;
        c.fillStyle = it.bold ? '#ffffff' : 'rgba(225,220,240,.78)';
        c.fillText(it.text, x, y + (1 - p) * 10);
        c.shadowBlur = 0; c.shadowOffsetY = 0;
        if (it.bold && t >= it.t0 && t < it.t1 + .08) {
          c.strokeStyle = '#4d8dff'; c.lineWidth = 4; c.strokeRect(x - 8, y - SZ * .62, it.w + 16, SZ * 1.22);
          [[x - 8, y - SZ * .62], [x + it.w + 8, y - SZ * .62], [x - 8, y + SZ * .6], [x + it.w + 8, y + SZ * .6]].forEach(([hx, hy]) => {
            c.fillStyle = '#fff'; c.beginPath(); c.arc(hx, hy, 6, 0, 7); c.fill(); c.strokeStyle = '#4d8dff'; c.lineWidth = 3; c.stroke();
          });
        }
      }
      x += it.w + sp;
    });
  });
  c.restore();
}

// ============================================================ frame
function drawScene(ctx, sc, t) {
  const l = t - sc.start, T = sc.end - sc.start;
  const w = txt => { const wd = window.TL.words.find(x => x.scene === sc.id && x.text === txt); if (!wd) { console.warn('missing word', sc.id, txt); return 999; } return wd.t0 - sc.start; };
  ctx.save();
  const z = 1 + .045 * (l / T);
  ctx.translate(W / 2, H * .58); ctx.scale(z, z); ctx.translate(-W / 2, -H * .58);
  S[sc.id](ctx, l, T, w);
  ctx.restore();
}
window.render = function (t) {
  const ctx = cv.getContext('2d');
  const sc = window.TL.scenes;
  let i = sc.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = sc.length - 1;
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, sc[i], t);
  const X = .28; // crossfade into next scene
  if (i + 1 < sc.length && t > sc[i].end - X) {
    const o = off.getContext('2d'); o.clearRect(0, 0, W, H); drawScene(o, sc[i + 1], t < sc[i + 1].start ? sc[i + 1].start : t);
    ctx.globalAlpha = clamp((t - (sc[i].end - X)) / X); ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
  }
  // vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  captions(ctx, t);
  const total = window.TL.total;
  if (t < .25) { ctx.fillStyle = `rgba(0,0,0,${1 - t / .25})`; ctx.fillRect(0, 0, W, H); }
  if (t > total - .6) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (total - .6)) / .6)})`; ctx.fillRect(0, 0, W, H); }
};
window.frame = (t, q = .9) => { window.render(t); return cv.toDataURL('image/jpeg', q); };
