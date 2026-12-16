// Episode 2: ¿Cuándo se acaba el mundo?
// Uses engine.js helpers (sky, glow, ground, person, kid, scroll, big, badge, label, ...)

// helpers (APOC, meteors, globe, stamp, calCard, crowd, ...) live in engine.js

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
