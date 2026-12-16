// Episode 3 (fin del mundo, parte 2): los falsos cristos y la prueba de Mateo 24

const FAKE = { robe: '#e9e2d4', dark: '#c9bfae', beard: '#3a2a1e', hair: '#3a2a1e', beardLen: 120, cape: '#8a1f2a', band: '#8a1f2a' };
const SABATAI = { robe: '#4a3a7a', dark: '#33285a', beard: '#1e140e', hair: '#1e140e', beardLen: 140, cape: '#1a1630', band: '#e8d9a8' };
const PREACHER = { robe: '#2a2e3c', dark: '#1c1f29', beard: '#a8a8ae', hair: '#a8a8ae', beardLen: 55, cape: '#2a2e3c', band: '#a8a8ae' };

function halo(c, x, y, s, t, a = 1, col = '255,80,60') {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  glow(c, x, y, 140 * s, `rgba(${col},.55)`);
  c.strokeStyle = `rgba(${col},.95)`; c.lineWidth = 10 * s; c.shadowColor = `rgb(${col})`; c.shadowBlur = 30;
  c.beginPath(); c.ellipse(x, y, 70 * s, 20 * s, Math.sin(t * 2) * .05, 0, 7); c.stroke();
  c.restore();
}
function bubble(c, x, y, txt, p, size = 58, tailX = 0) {
  if (p <= 0) return;
  c.save(); c.translate(x, y); c.scale(back(p), back(p)); c.globalAlpha = clamp(p * 2);
  c.font = `900 ${size}px ${FONT}`; const w = c.measureText(txt).width + 70, h = size * 1.7;
  rr(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 24; c.fill(); c.shadowBlur = 0;
  c.beginPath(); c.moveTo(tailX - 24, h / 2 - 4); c.lineTo(tailX + 4, h / 2 + 46); c.lineTo(tailX + 30, h / 2 - 4); c.closePath(); c.fill();
  c.fillStyle = '#1a1020'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 4);
  c.restore();
}
function magnifier(c, x, y, r, a = 1) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  c.strokeStyle = '#5a3a20'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + r * .7, y + r * .7); c.lineTo(x + r * 1.6, y + r * 1.6); c.stroke();
  c.fillStyle = 'rgba(200,230,255,.18)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#e8c27a'; c.lineWidth = 22; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r * .75, 3.6, 4.4); c.stroke();
  c.restore();
}
function ottoman(c, y, col) {
  c.fillStyle = col;
  c.fillRect(0, y - 120, W, 120);
  [[150, 140], [540, 230], [900, 160]].forEach(([x, r]) => { c.beginPath(); c.arc(x, y - 120, r, Math.PI, 0); c.fill(); c.fillRect(x - 6, y - 120 - r - 60, 12, 60); });
  [[330, 420], [750, 460], [60, 320], [1020, 340]].forEach(([x, h]) => { c.fillRect(x - 16, y - h, 32, h); c.beginPath(); c.moveTo(x - 20, y - h); c.lineTo(x, y - h - 70); c.lineTo(x + 20, y - h); c.fill(); c.fillRect(x - 28, y - h + 60, 56, 14); });
}
function palm(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#0c0a1c'; c.lineCap = 'round';
  c.lineWidth = 34; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40, -300, 10, -560); c.stroke();
  c.lineWidth = 22;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .45 + Math.sin(t * 1.5 + i) * .04; c.beginPath(); c.moveTo(10, -560); c.quadraticCurveTo(10 + Math.cos(a) * 160, -560 + Math.sin(a) * 160 - 40, 10 + Math.cos(a) * 280, -560 + Math.sin(a) * 120 + 90); c.stroke(); }
  c.restore();
}
function bolt(c, x1, y1, x2, y2, p, seed = 3, width = 14) {
  if (p <= 0) return;
  const R = rnd(seed), n = 22, pts = [[x1, y1]];
  for (let i = 1; i < n; i++) { const k = i / n; pts.push([lerp(x1, x2, k) + (R() - .5) * 60, lerp(y1, y2, k) + (R() - .5) * 160]); }
  pts.push([x2, y2]);
  const m = Math.max(2, Math.floor(pts.length * clamp(p)));
  [[width * 3, 'rgba(160,190,255,.35)'], [width, '#e8f0ff'], [width * .35, '#fff']].forEach(([lw, col]) => {
    c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.shadowColor = '#9ab8ff'; c.shadowBlur = 40;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < m; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke();
  });
  c.shadowBlur = 0;
  const R2 = rnd(seed + 9); c.strokeStyle = 'rgba(220,230,255,.8)'; c.lineWidth = 4;
  for (let i = 2; i < m - 1; i += 3) { c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i][0] + (R2() - .3) * 120, pts[i][1] + 60 + R2() * 140); c.stroke(); }
}
function sunDark(c, x, y, r, k) {
  // k: 0 bright sun -> 1 black sun with corona
  glow(c, x, y, r * 4, `rgba(255,${200 - 120 * k},${120 - 80 * k},${.7 - .4 * k})`);
  c.fillStyle = `rgb(${Math.round(lerp(255, 18, k))},${Math.round(lerp(220, 10, k))},${Math.round(lerp(140, 16, k))})`;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  if (k > .3) { c.strokeStyle = `rgba(255,210,160,${(k - .3) * 1.2})`; c.lineWidth = 8; c.shadowColor = '#ffcf8a'; c.shadowBlur = 40; c.stroke(); c.shadowBlur = 0; }
}
function xmark(c, x, y, r, p) {
  if (p <= 0) return;
  c.save(); c.strokeStyle = '#e0342a'; c.lineWidth = 30; c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 12;
  const a = clamp(p * 2), b = clamp(p * 2 - 1);
  c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(lerp(x - r, x + r, a), lerp(y - r, y + r, a)); c.stroke();
  if (b > 0) { c.beginPath(); c.moveTo(x + r, y - r); c.lineTo(lerp(x + r, x - r, b), lerp(y - r, y + r, b)); c.stroke(); }
  c.restore();
}
function fakes(c, l, w, dim = 0) {
  const side = ap(l, w('muchos') - .1, .5);
  [[230, 1620, .82, side], [850, 1620, .82, side], [540, 1660, 1, 1]].forEach(([x, y, s, p]) => {
    if (p <= 0) return;
    const k = back(p);
    person(c, FAKE, x, y + (1 - k) * 60, { s, arm: 'raise', t: l + x, a: clamp(p) * (1 - dim * .5) });
    halo(c, x + 8 * s, y - 660 * s, s, l + x, clamp(p) * (1 - dim));
  });
}

// ------------------------------------------------------------------ scenes
S[1] = (c, l, T, w) => {
  c.save(); shake(c, .25 + .6 * Math.max(0, 1 - Math.abs(l - w('Cristo.')) * 3), l);
  sky(c, APOC, .5, l, 41); meteors(c, l, 5, 4);
  hills(c, 1330, 110, '#2a0a10', 3); ground(c, 1400, '#3a1216', '#12040a', 0, 5); embers(c, l, 50);
  fakes(c, l, w);
  badge(c, 540, 520, 'Mateo 24:5', '', clamp(back(ap(l, w('advirtió'), .4))), back(ap(l, w('advirtió'), .4)));
  bubble(c, 540, 700, '¡Yo soy el Cristo!', ap(l, w('yo') - .05, .35), 64);
  bubble(c, 200, 860, '¡Soy yo!', ap(l, w('yo') + .1, .35), 44, 20);
  bubble(c, 880, 860, '¡Soy yo!', ap(l, w('yo') + .2, .35), 44, -20);
  c.restore();
};
S[2] = (c, l, T, w) => {
  sky(c, APOC, .4, l, 42); hills(c, 1330, 110, '#2a0a10', 3); ground(c, 1400, '#3a1216', '#12040a', 0, 5);
  fakes(c, l, () => -1, ap(l, w('engañen.'), .4));
  const pm = ap(l, w('prueba,') - .2, .4);
  const mx = lerp(180, 900, easeIO(ap(l, w('prueba,'), T * .8)));
  magnifier(c, mx, 1050, 170, pm);
  c.save(); shake(c, Math.max(0, .9 - (l - w('engañen.')) * 2) * (l > w('engañen.') ? 1 : 0), l);
  stamp(c, 'FALSOS', 540, 780, ap(l, w('engañen.') - .05, .3), -.12, '#e0342a', 150);
  c.restore();
};
S[3] = (c, l, T, w) => {
  sky(c, DUSK, .8, l, 43); glow(c, 540, 1150, 520, 'rgba(255,190,110,.55)');
  ottoman(c, 1300, '#3a2346');
  ground(c, 1300, '#7a4f5a', '#2a1a30', 0, 7);
  c.fillStyle = '#5a3a3a'; rr(c, 360, 1420, 360, 80, 12); c.fill(); c.strokeStyle = OL; c.lineWidth = 4; c.stroke();
  const ps = ap(l, w('Sabatai') - .2, .6);
  person(c, SABATAI, 540, 1420, { s: .8, arm: 'raise', t: l, a: clamp(ps * 2) });
  label(c, 'Sabatai Zeví', 540, 690, ps, 48);
  crowd(c, 1470, l, 22, 9, 0, true);
  const p = back(ap(l, w('1665:'), .45)); big(c, '1665', 540, 560, 200, clamp(p), p);
  const pm = ap(l, w('Miles'), .4); label(c, 'Miles de seguidores', 540, 755, pm, 42);
  label(c, 'Imperio otomano y Europa', 540, 810, ap(l, w('países.') - .2, .4), 38);
};
S[4] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 44); moon(c, 820, 560, 60);
  c.fillStyle = '#1d1838'; c.beginPath(); c.arc(540, 1250, 300, Math.PI, 0); c.fill(); c.fillRect(160, 1250, 760, 200);
  [[200, 520], [880, 520]].forEach(([x, h]) => { c.fillRect(x - 22, 1450 - h, 44, h); c.beginPath(); c.moveTo(x - 26, 1450 - h); c.lineTo(x, 1450 - h - 80); c.lineTo(x + 26, 1450 - h); c.fill(); });
  ground(c, 1450, '#2a2244', '#120e22', 0, 8);
  person(c, SABATAI, 540, 1700, { s: 1, arm: 'down' });
  const p = back(ap(l, w('después,') - .1, .45)); big(c, '1666', 540, 620, 200, clamp(p), p);
  label(c, 'Ante el sultán: morir o convertirse', 540, 760, ap(l, w('vida,') - .1, .4), 40);
  stamp(c, 'FALSO', 540, 1000, ap(l, w('religión.') - .05, .3), -.12, '#e0342a', 150);
};
S[5] = (c, l, T, w) => {
  sky(c, [[0, '#120a2a'], [.55, '#3a1a5a'], [.8, '#b0407a'], [1, '#f08a6a']], .5, l, 45);
  city(c, 1500, l); c.fillStyle = '#140f2a'; c.fillRect(0, 1500, W, H - 1500);
  palm(c, 70, 1560, .9, l); palm(c, 1010, 1580, 1, l + 2);
  const g = c.createLinearGradient(330, 500, 330, 1700); g.addColorStop(0, 'rgba(255,250,220,.55)'); g.addColorStop(1, 'rgba(255,250,220,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(300, 500); c.lineTo(360, 500); c.lineTo(560, 1700); c.lineTo(100, 1700); c.closePath(); c.fill();
  c.fillStyle = '#3a2a22'; rr(c, 110, 1560, 300, 160, 10); c.fill();
  person(c, PREACHER, 260, 1580, { s: .95, arm: 'raise', t: l });
  label(c, 'Miami', 540, 560, ap(l, w('Miami,') - .1, .4), 54);
  bubble(c, 520, 760, 'Soy Jesucristo hombre', ap(l, w('Jesucristo') - .1, .35), 50, -120);
  const pt = back(ap(l, w('tatuaron') - .2, .45));
  if (pt > 0) {
    c.save(); c.translate(790, 1100); c.scale(pt, pt);
    c.beginPath(); c.arc(0, 0, 220, 0, 7); c.fillStyle = '#2a1830'; c.fill(); c.strokeStyle = OL; c.lineWidth = 8; c.stroke(); c.clip();
    c.fillStyle = '#c99068'; c.save(); c.rotate(-.35); rr(c, -320, -95, 640, 190, 90); c.fill();
    c.fillStyle = '#1a1a2e'; c.font = `900 120px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('666', 0, 6); c.restore();
    c.restore();
  }
  const p6 = back(ap(l, w('666.'), .4)); big(c, '666', 730, 1480, 210, clamp(p6), p6, 'red');
};
S[6] = (c, l, T, w) => {
  sky(c, [[0, '#08060f'], [1, '#1e1426']], .5, l, 46);
  const p = back(ap(l, w('2013.') - .1, .35));
  calCard(c, 540, 1000, 440, 480, 'MURIÓ', '2013', 0, clamp(p));
  stamp(c, 'FALSO', 540, 1000, ap(l, w('2013.') + .25, .25), -.15, '#e0342a', 150);
};
S[7] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 47);
  badge(c, 540, 520, 'Mateo 24:26', '', clamp(back(ap(l, w('prueba?'), .4))), back(ap(l, w('prueba?'), .4)));
  panel(c, 90, 640, 900, 540, 'En el desierto', ap(l, w('desierto,') - .3, .4), (c, pw, ph) => {
    const g = c.createLinearGradient(0, 0, 0, ph); g.addColorStop(0, '#f7b267'); g.addColorStop(1, '#f4845f'); c.fillStyle = g; c.fillRect(0, 0, pw, ph);
    glow(c, 700, 150, 160, 'rgba(255,250,210,.95)');
    c.fillStyle = '#d98b4a'; c.beginPath(); c.moveTo(0, ph); c.quadraticCurveTo(250, 250, 520, 380); c.quadraticCurveTo(760, 300, pw, 360); c.lineTo(pw, ph); c.fill();
    c.fillStyle = '#b8683a'; c.beginPath(); c.moveTo(0, ph); c.quadraticCurveTo(400, 380, pw, 470); c.lineTo(pw, ph); c.fill();
    c.fillStyle = '#5a3a20'; c.fillRect(300, 250, 16, 200); rr(c, 200, 200, 300, 90, 10); c.fill();
    c.fillStyle = '#ffe9b0'; c.font = `900 50px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡Aquí está!', 350, 246);
  });
  xmark(c, 540, 910, 190, ap(l, w('vayas.') - .05, .35));
  panel(c, 90, 1220, 900, 540, 'Escondido', ap(l, w('escondido,') - .3, .4), (c, pw, ph) => {
    c.fillStyle = '#2a2040'; c.fillRect(0, 0, pw, ph);
    c.fillStyle = '#3a2f58'; c.fillRect(0, ph * .72, pw, ph);
    c.fillStyle = '#5a3a28'; rr(c, 340, 120, 220, 330, 10); c.fill(); c.fillStyle = '#e8c27a'; c.beginPath(); c.arc(520, 300, 12, 0, 7); c.fill();
    glow(c, 450, 460, 200, 'rgba(255,210,120,.5)');
    c.fillStyle = '#ffe9b0'; c.font = `900 46px ${FONT}`; c.textAlign = 'center'; c.fillText('"Está aquí dentro"', 450, 95);
  });
  xmark(c, 540, 1490, 190, ap(l, w('creas.') - .05, .35));
};
S[8] = (c, l, T, w) => {
  const pb = ap(l, w('relámpago') - .1, .5), lit = ap(l, w('venida.') - .2, .5);
  const fl = pb > 0 && pb < 1 ? .5 * Math.abs(Math.sin(l * 40)) : 0;
  sky(c, [[0, '#04061a'], [.6, '#101a44'], [1, '#1e2c62']], 1, l, 48);
  if (lit > 0) { c.globalAlpha = lit * .55; sky(c, [[0, '#6a7ad0'], [1, '#e8d6ff']], 0, l, 48); c.globalAlpha = 1; }
  bolt(c, -40, 760, W + 40, 820, pb, 7, 16);
  bolt(c, -40, 900, W + 40, 700, ap(l, w('occidente,') - .2, .4), 12, 9);
  hills(c, 1450, 90, '#0e1230', 4);
  crowd(c, 1500, l, 24, 12, -1, false);
  label(c, 'ORIENTE', 170, 640, ap(l, w('oriente') - .1, .3), 44);
  label(c, 'OCCIDENTE', 880, 640, ap(l, w('occidente,') - .1, .3), 44);
  badge(c, 540, 1080, 'Mateo 24:27', '', clamp(back(ap(l, w('venida.') - .1, .4))), back(ap(l, w('venida.') - .1, .4)));
  if (fl > 0) { c.fillStyle = `rgba(220,230,255,${fl * .5})`; c.fillRect(0, 0, W, H); }
};
S[9] = (c, l, T, w) => {
  sky(c, [[0, '#0a0e2e'], [.6, '#2a2a6a'], [1, '#5a4a9a']], 1, l, 49);
  const pm = ap(l, w('mundo.') - .2, .6);
  for (let i = 0; i < 16; i++) { c.save(); c.translate(540, 1100); c.rotate(i / 16 * Math.PI * 2 + l * .25); c.fillStyle = `rgba(255,235,180,${.08 + .18 * pm})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-50, -900); c.lineTo(50, -900); c.closePath(); c.fill(); c.restore(); }
  globe(c, 540, 1100, 330, l, 0);
  if (pm > 0) { const R = rnd(8); for (let i = 0; i < 40; i++) { const a = R() * 7, d = R() * 300; glow(c, 540 + Math.cos(a) * d, 1100 + Math.sin(a) * d * .9, 26, 'rgba(255,240,180,.95)', pm * (.5 + .5 * Math.sin(l * 6 + i))); } }
  const pa = ap(l, w('anuncios.') - .1, .4);
  label(c, 'Sin anuncios', 540, 620, pa * (1 - pm), 60);
  label(c, 'Todo el mundo lo verá', 540, 620, pm, 60);
};
S[10] = (c, l, T, w) => {
  const kS = ap(l, w('oscurecerá,') - .1, .8), kM = ap(l, w('luz,') - .3, .6), kF = ap(l, w('estrellas') - .1, .3);
  sky(c, [[0, '#0a0610'], [.6, '#2a1430'], [1, '#4a2040']], 1 - kF * .5, l, 50);
  sunDark(c, 400, 820, 150, kS);
  c.save(); c.globalAlpha = 1 - kM * .85; moon(c, 860, 560, 70); c.restore();
  if (kF > 0) {
    const R = rnd(14); c.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const st = R() * 1.2, p = clamp((l - w('estrellas') - st * .6) / (.9 + R() * .6)); if (p <= 0 || p >= 1) continue;
      const x = R() * W, y0 = R() * 500, y = y0 + p * 1300, x2 = x - p * 180;
      const g = c.createLinearGradient(x2, y, x2 + 60, y - 260); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = g; c.lineWidth = 6; c.beginPath(); c.moveTo(x2, y); c.lineTo(x2 + 60, y - 260); c.stroke();
      glow(c, x2, y, 20, 'rgba(255,255,255,.95)');
    }
  }
  hills(c, 1450, 100, '#120a1a', 6);
  crowd(c, 1480, l, 24, 15, -1, false);
  badge(c, 540, 520, 'Mateo 24:29', '', clamp(back(ap(l, w('sol') - .2, .4))), back(ap(l, w('sol') - .2, .4)));
};
S[11] = (c, l, T, w) => {
  sky(c, [[0, '#0a1030'], [.6, '#1b2a66'], [1, '#2c3c80']], 1, l, 51);
  city(c, 1380, l); c.fillStyle = '#1a2148'; c.fillRect(0, 1380, W, H - 1380);
  c.fillStyle = '#f2c94c'; for (let x = 0; x < W; x += 150) c.fillRect(x + ((l * 120) % 150) - 150, 1720, 80, 14);
  kid(c, 420, 1640, { s: 1.05, t: l });
  const pn = back(ap(l, w('soy') - .15, .4));
  if (pn > 0) {
    c.save(); c.translate(560, 840); c.scale(pn, pn);
    rr(c, -380, -120, 760, 240, 40); c.fillStyle = 'rgba(245,245,250,.96)'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#7a5af0'; c.beginPath(); c.arc(-300, -40, 46, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 50px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -300, -36);
    c.textAlign = 'left'; c.fillStyle = '#1a1a2a'; c.font = `800 44px ${FONT}`; c.fillText('Desconocido', -230, -60);
    c.font = `600 46px ${FONT}`; c.fillStyle = '#333'; c.fillText('Soy yo. Ya volví.', -230, 40);
    c.restore();
  }
  stamp(c, 'MATEO 24:26', 560, 840, ap(l, w('respuesta.') - .05, .3), -.08, '#2a9d5a', 90);
  const pp = back(ap(l, w('parte'), .4));
  if (pp > 0) {
    c.save(); c.translate(540, 560); const pul = 1 + .04 * Math.sin(l * 8); c.scale(pp * pul, pp * pul);
    rr(c, -260, -80, 520, 160, 80); c.fillStyle = '#ffd04d'; c.shadowColor = 'rgba(255,210,80,.8)'; c.shadowBlur = 40; c.fill();
    c.shadowBlur = 0; c.fillStyle = '#2a1a0a'; c.font = `900 84px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Parte 3  →', 0, 6); c.restore();
  }
};
