// Episode 2: ¿Cuándo se acaba el mundo?
// Uses engine.js helpers (sky, glow, ground, person, kid, scroll, big, badge, label, ...)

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

// ------------------------------------------------------------------ scenes
S[1] = (c, l, T, w) => {
  c.save(); shake(c, .35 + .65 * Math.max(0, 1 - Math.abs(l - w('sabía.')) * 3), l);
  sky(c, APOC, .5, l, 21); meteors(c, l, 6);
  hills(c, 1320, 120, '#2a0a10', 1);
  // burning ruins on the horizon
  c.fillStyle = '#1a0608';[[60, 220], [190, 320], [330, 180], [700, 260], [840, 360], [980, 200]].forEach(([x, h]) => { c.fillRect(x, 1420 - h, 110, h); c.fillRect(x + 20, 1420 - h - 40, 30, 40); });
  [[240, 1440, .45], [880, 1450, .5], [560, 1470, .3]].forEach(([x, y, k]) => { c.save(); c.translate(x, y); c.scale(k, k); fire(c, 0, 0, l + x); c.restore(); });
  ground(c, 1420, '#3a1216', '#12040a', 0, 3); embers(c, l, 60);
  const beam = ap(l, w('Jesús') - .1, .5);
  if (beam > 0) { const g = c.createLinearGradient(540, 0, 540, 1400); g.addColorStop(0, `rgba(255,240,200,${.6 * beam})`); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(440, 0); c.lineTo(640, 0); c.lineTo(820, 1400); c.lineTo(260, 1400); c.closePath(); c.fill(); sparkles(c, 540, 700, 360, l, 30); }
  const frozen = l >= w('sabía.');
  const R = Math.floor(l * 14); const dg = k => String((R * 7 + k * 13) % 100).padStart(2, '0');
  digital(c, 540, 1000, frozen ? '??:??:??' : `${dg(1)}:${dg(2)}:${dg(3)}`);
  label(c, 'TIEMPO RESTANTE', 540, 800, 1, 44);
  const pq = back(ap(l, w('sabía.'), .45));
  big(c, '?', 540, 600, 260, clamp(pq), pq, 'red');
  c.restore();
};
S[2] = (c, l, T, w) => {
  const hit = Math.max(0, 1 - (l - w('mundo.')) * 3) * (l >= w('mundo.') ? 1 : 0);
  c.save(); shake(c, .3 + hit, l);
  sky(c, APOC, .4, l, 22); meteors(c, l + 3, 7, 9);
  globe(c, 540, 1060, 340, l, clamp(l / T * 1.3 + ap(l, w('fin'), .3) * .4));
  embers(c, l, 30, 8);
  const pf = back(ap(l, w('fecha'), .4));
  calCard(c, 540, 600, 260, 260, 'FECHA', '??', 0, clamp(pf));
  c.restore();
  if (hit > 0) { c.fillStyle = `rgba(255,230,200,${hit * .7})`; c.fillRect(0, 0, W, H); }
};
S[3] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 23); glow(c, 540, 1000, 700, 'rgba(255,210,140,.25)');
  const [y0] = scroll(c, 540, 1100, 860, 1000, ap(l, 0, .6));
  const pt = ap(l, w('Mateo'), .4);
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.globalAlpha = pt; c.fillStyle = '#5a3218'; c.font = `900 80px ${FONT}`; c.fillText('Mateo 24:36', 540, y0 + 140);
  const lines = [['"Del día y la hora', w('día')], ['nadie sabe,', w('nadie')], ['ni los ángeles,', w('ángeles,')], ['ni el Hijo,', w('Hijo.')], ['sino solo el Padre."', w('Padre.')]];
  lines.forEach(([tx, t0], i) => {
    const k = ap(l, t0 - .1, .35); c.globalAlpha = k;
    const hot = i === 1 || i === 4;
    c.font = `${hot ? 900 : 600} ${hot ? 70 : 60}px ${FONT}`; c.fillStyle = hot ? '#b0461d' : '#4a2a14';
    c.fillText(tx, 540 + (1 - k) * 30, y0 + 290 + i * 120);
  });
  c.restore();
  sparkles(c, 540, 1100, 560, l, 30);
};
const YEARS = ['1000', '1033', '1284', '1524', '1666', '1843', '1844', '1874', '1914', '1925', '1975', '1988', '1994', '1999', '2000', '2011', '2012', '2017', '2020', '1260', '1533', '1689', '1792', '1806', '1910', '1936', '1982', '1997', '2003', '2007', '2008', '2021', '1700', '1881', '1954'];
S[4] = (c, l, T, w) => {
  sky(c, [[0, '#0d0a1c'], [1, '#2a1b3a']], .6, l, 24);
  const R = rnd(3);
  for (let i = 0; i < 14; i++) {
    const t0 = i * (T / 16), p = ap(l, t0, .3); if (p <= 0) continue;
    const x = 140 + R() * 800, y = 820 + R() * 900, rot = (R() - .5) * .5;
    c.save(); c.translate(x, y); c.rotate(rot); calCard(c, 0, 0, 200, 220, 'FIN', YEARS[i], ap(l, t0 + .2, .25), clamp(p * 2) * .9); c.restore();
  }
  const yr = YEARS[Math.floor(l * 9) % YEARS.length];
  calCard(c, 540, 1100, 420, 460, 'EL FIN', yr, 0, 1);
  label(c, 'Predicciones del fin del mundo', 540, 640, ap(l, w('gente')), 46);
};
S[5] = (c, l, T, w) => {
  const dawn = ap(l, w('nada.') - .2, 1.2);
  sky(c, [[0, '#070a1e'], [.6, '#141a40'], [1, '#26305e']], 1, l, 25);
  if (dawn > 0) { c.globalAlpha = dawn * .6; sky(c, DAWN, 0, l, 25); c.globalAlpha = 1; }
  moon(c, 820, 520, 70);
  hills(c, 1380, 120, '#101430', 2);
  c.fillStyle = '#0d1028'; c.beginPath(); c.ellipse(540, 1700, 900, 380, 0, Math.PI, 0); c.fill(); c.fillRect(0, 1700, W, 300);
  crowd(c, 1420, l, 26, 4, 0);
  const p = back(ap(l, w('1844.'), .5));
  big(c, '1844', 540, 640, 210, clamp(p), p);
  label(c, 'Estados Unidos', 540, 770, clamp(p), 44);
  const pm = ap(l, w('Miles'), .4); label(c, 'miles esperando', 540, 850, pm * (1 - dawn), 40);
};
S[6] = (c, l, T, w) => {
  sky(c, DAWN, .2, l, 26); glow(c, 540, 1380, 520, 'rgba(255,210,130,.75)');
  c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(540, 1390, 120, Math.PI, 0); c.fill();
  hills(c, 1390, 90, '#5a3a60', 2);
  c.fillStyle = '#3a2848'; c.beginPath(); c.ellipse(540, 1700, 900, 380, 0, Math.PI, 0); c.fill(); c.fillRect(0, 1700, W, 300);
  crowd(c, 1420, l, 26, 4, 1, false);
  const ps = ap(l, w('Gran') - .05, .3);
  c.save(); shake(c, Math.max(0, .8 - (l - w('Gran')) * 2) * (ps > 0 ? 1 : 0), l);
  stamp(c, 'EL GRAN CHASCO', 540, 760, ps, -.1, '#e0342a', 78);
  c.restore();
};
S[7] = (c, l, T, w) => {
  sky(c, [[0, '#120f33'], [.5, '#3a2a6a'], [.8, '#b35a7a'], [1, '#f0a065']], .6, l, 27);
  city(c, 1500, l); c.fillStyle = '#1a1f40'; c.fillRect(0, 1500, W, H - 1500);
  const by = billboard(c, 540, 1180, ap(l, 0, .7));
  const p21 = ap(l, w('21'), .3); if (p21 > 0) glow(c, 540, by - 120, 420, 'rgba(255,220,150,.35)', p21 * (.7 + .3 * Math.sin(l * 10)));
  const pp = ap(l, w('predicador'), .4); label(c, 'Un predicador de radio', 540, 620, pp, 46);
  stamp(c, 'FALLÓ', 540, by - 150, ap(l, w('Tampoco.') - .05, .3), -.15, '#e0342a', 150);
};
S[8] = (c, l, T, w) => {
  sky(c, [[0, '#1a0f2a'], [.5, '#4a2a4a'], [.8, '#c0603a'], [1, '#f0a050']], .5, l, 28);
  glow(c, 540, 1500, 600, 'rgba(255,170,90,.5)');
  pyramid(c, 540, 1760, .9);
  c.fillStyle = '#1e3a24';[[-40, 1780], [180, 1820], [900, 1800], [1100, 1780]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 170, 0, 7); c.fill(); });
  const pd = ap(l, 0, .6);
  mayaDisc(c, 540, 1000, 300 * easeOut(pd), l * .6, pd);
  const p = back(ap(l, w('2012,'), .45)); big(c, '2012', 540, 1000, 190, clamp(p), p);
  stamp(c, 'NADA', 540, 1000, ap(l, w('Nada.') - .05, .3), .12, '#e0342a', 150);
};
S[9] = (c, l, T, w) => {
  sky(c, [[0, '#0d0a1c'], [1, '#240f22']], .4, l, 29);
  const cols = 5, rows = 7, cw = 190, ch = 200;
  for (let i = 0; i < cols * rows; i++) {
    const cx = 110 + (i % cols) * 215, cy = 560 + Math.floor(i / cols) * 215;
    const t0 = i * (w('fallaron.') / (cols * rows));
    calCard(c, cx, cy, cw, ch, 'FIN', YEARS[i % YEARS.length], ap(l, t0, .25), .95);
  }
  const p = back(ap(l, w('100'), .45));
  if (p > 0) { c.fillStyle = `rgba(10,4,12,${.55 * clamp(p)})`; c.fillRect(0, 0, W, H); }
  big(c, '+100', 540, 1150, 280, clamp(p), p, 'red');
  label(c, 'fechas fallidas', 540, 1330, clamp(p), 56);
};
S[10] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 30);
  const pS = ap(l, w('señales:'), .4); label(c, 'Las señales (Mateo 24)', 540, 560, pS, 52);
  const pw = 470, ph = 470, x1 = 55, x2 = 555, y1 = 650, y2 = 1150;
  panel(c, x1, y1, pw, ph, 'Guerras', ap(l, w('guerras,') - .05, .35), (c, w2, h2) => {
    const g = c.createLinearGradient(0, 0, 0, h2); g.addColorStop(0, '#3a0c10'); g.addColorStop(1, '#c2401f'); c.fillStyle = g; c.fillRect(0, 0, w2, h2);
    fire(c, w2 / 2, h2 - 40, l);
    c.save(); c.translate(w2 / 2, h2 / 2 + 20); c.strokeStyle = '#d8dde8'; c.lineWidth = 18; c.lineCap = 'round';
    [-1, 1].forEach(d => { c.save(); c.rotate(d * .7); c.beginPath(); c.moveTo(0, -150); c.lineTo(0, 120); c.stroke(); c.strokeStyle = '#8a5a2a'; c.beginPath(); c.moveTo(-40, 80); c.lineTo(40, 80); c.stroke(); c.strokeStyle = '#d8dde8'; c.restore(); });
    c.restore();
  });
  panel(c, x2, y1, pw, ph, 'Hambres', ap(l, w('hambres,') - .05, .35), (c, w2, h2) => {
    const g = c.createLinearGradient(0, 0, 0, h2); g.addColorStop(0, '#f0b060'); g.addColorStop(1, '#a8642c'); c.fillStyle = g; c.fillRect(0, 0, w2, h2);
    glow(c, w2 * .7, 140, 160, 'rgba(255,250,200,.9)');
    c.fillStyle = '#8a5428'; c.fillRect(0, h2 * .62, w2, h2); c.strokeStyle = '#4a2a12'; c.lineWidth = 5;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 70, h2 * .65); c.lineTo(i * 70 + 30, h2 * .8); c.lineTo(i * 70 + 10, h2); c.stroke(); }
    c.strokeStyle = '#6a5a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(w2 / 2, h2 * .64); c.quadraticCurveTo(w2 / 2 + 10, h2 * .45, w2 / 2 + 60, h2 * .5); c.stroke();
    c.beginPath(); c.moveTo(w2 / 2, h2 * .55); c.quadraticCurveTo(w2 / 2 - 40, h2 * .45, w2 / 2 - 70, h2 * .55); c.stroke();
  });
  panel(c, x1, y2, pw, ph, 'Terremotos', ap(l, w('terremotos,') - .05, .35), (c, w2, h2) => {
    const q = Math.sin(l * 40) * 8 * ap(l, w('terremotos,'), .2) * Math.max(0, 1 - (l - w('terremotos,')) * .8);
    c.fillStyle = '#4a4466'; c.fillRect(0, 0, w2, h2); c.translate(q, 0);
    c.fillStyle = '#6e6488'; c.fillRect(-20, h2 * .55, w2 + 40, h2);
    c.fillStyle = '#2a2240';[[60, 160, 90, 150], [190, 110, 110, 200], [330, 170, 90, 140]].forEach(([x, y, ww, hh], i) => { c.save(); c.translate(x + ww / 2, y + hh); c.rotate((i - 1) * .12); c.fillRect(-ww / 2, -hh, ww, hh); c.restore(); });
    c.strokeStyle = '#ff8a3a'; c.lineWidth = 10; c.shadowColor = '#ff6a20'; c.shadowBlur = 20; c.beginPath(); c.moveTo(0, h2 * .7);
    [[90, .75], [150, .66], [230, .8], [300, .7], [380, .82], [w2, .72]].forEach(([x, y]) => c.lineTo(x, h2 * y)); c.stroke();
  });
  panel(c, x2, y2, pw, ph, 'Todo el mundo', ap(l, w('mensaje') - .05, .35), (c, w2, h2) => {
    c.fillStyle = '#10183a'; c.fillRect(0, 0, w2, h2);
    const pm = ap(l, w('mundo.'), .5);
    for (let i = 0; i < 12; i++) { c.save(); c.translate(w2 / 2, h2 / 2 + 30); c.rotate(i / 12 * Math.PI * 2 + l * .3); c.fillStyle = `rgba(255,230,160,${.25 * pm})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -400); c.lineTo(30, -400); c.closePath(); c.fill(); c.restore(); }
    globe(c, w2 / 2, h2 / 2 + 30, 150, l, 0);
  });
};
S[11] = (c, l, T, w) => {
  const lit = ap(l, w('listos.') - .1, .6);
  sky(c, [[0, '#060818'], [.6, '#121a3c'], [1, '#1e2a52']], 1, l, 31);
  moon(c, 800, 560, 80);
  houses(c, 1560, lit, l);
  c.fillStyle = '#0f1430'; c.fillRect(0, 1560, W, H - 1560);
  const pt = ap(l, w('ladrón') - .4, 2.2);
  thief(c, lerp(-150, 1250, pt), 1450 - 300, l, pt > 0 && pt < 1 ? 1 : 0);
  kid(c, 330, 1800, { s: .95, t: l, lamp: 1 + lit * .8 });
  const pb = back(ap(l, w('Biblia'), .4)); badge(c, 540, 700, 'Mateo 24:44', '', clamp(pb), pb);
  const pl = back(ap(l, w('listos.'), .4)); big(c, 'ESTÉN LISTOS', 540, 880, 110, clamp(pl), pl);
};
S[12] = (c, l, T, w) => {
  sky(c, [[0, '#0a1030'], [.6, '#1b2a66'], [1, '#2c3c80']], 1, l, 32);
  city(c, 1380, l); c.fillStyle = '#1a2148'; c.fillRect(0, 1380, W, H - 1380);
  c.fillStyle = '#f2c94c'; for (let x = 0; x < W; x += 150) c.fillRect(x + ((l * 120) % 150) - 150, 1720, 80, 14);
  kid(c, 420, 1640, { s: 1.05, t: l });
  const pn = back(ap(l, w('fecha,') - .1, .4));
  if (pn > 0) {
    c.save(); c.translate(560, 820); c.scale(pn, pn);
    rr(c, -380, -120, 760, 240, 40); c.fillStyle = 'rgba(245,245,250,.96)'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#e0342a'; rr(c, -350, -90, 90, 90, 22); c.fill(); c.fillStyle = '#fff'; c.font = `900 70px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', -305, -42);
    c.textAlign = 'left'; c.fillStyle = '#1a1a2a'; c.font = `800 46px ${FONT}`; c.fillText('ALERTA', -230, -60);
    c.font = `600 44px ${FONT}`; c.fillStyle = '#333'; c.fillText('El mundo se acaba en 2027', -350, 50);
    c.restore();
  }
  stamp(c, 'MATEO 24:36', 560, 820, ap(l, w('responder.') - .05, .3), -.08, '#2a9d5a', 90);
  const pp = back(ap(l, w('parte'), .4));
  if (pp > 0) {
    c.save(); c.translate(540, 560); const pul = 1 + .04 * Math.sin(l * 8); c.scale(pp * pul, pp * pul);
    rr(c, -260, -80, 520, 160, 80); c.fillStyle = '#ffd04d'; c.shadowColor = 'rgba(255,210,80,.8)'; c.shadowBlur = 40; c.fill();
    c.shadowBlur = 0; c.fillStyle = '#2a1a0a'; c.font = `900 84px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Parte 2  →', 0, 6); c.restore();
  }
};
