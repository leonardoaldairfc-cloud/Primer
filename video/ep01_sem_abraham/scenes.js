// Episode 1: El hijo de Noé que sobrevivió a Abraham
// ============================================================ scenes
// each: (c, l, T, w) — l = local time, T = scene length, w(text) = local time a word starts
S[1] = (c, l, T, w) => {
  sky(c, DUSK, 1, l, 1); glow(c, 160, 1150, 380, 'rgba(255,190,110,.55)'); shootingStars(c, l);
  hills(c, 1230, 140, '#5a3466', 1); cityWall(c, 1300, '#3e2450');
  ground(c, 1290, '#8e5b62', '#3a2342', l * 160);
  const pS = back(ap(l, w('Noé'), .5)), pA = back(ap(l, w('Abraham?'), .5));
  person(c, 'sem', 360, 1560, { walk: l * 6, s: 1.08 });
  person(c, 'abraham', 720, 1580, { walk: l * 6 + 1.6, s: 1.1 });
  badge(c, 360, 860, String(Math.round(600 * easeOut(ap(l, w('Noé'), .8)))), 'años', pS, pS);
  badge(c, 730, 860, String(Math.round(175 * easeOut(ap(l, w('Abraham?'), .8)))), 'años', pA, pA);
  label(c, 'Sem', 360, 1625, ap(l, w('Noé')));
  label(c, 'Abraham', 730, 1645, ap(l, w('Abraham?')));
};
S[2] = (c, l, T, w) => {
  sky(c, DUSK, .8, l, 2); glow(c, 820, 1080, 420, 'rgba(255,200,120,.6)');
  hills(c, 1180, 160, '#53305f', 2);
  c.fillStyle = '#6e4257'; c.beginPath(); c.ellipse(760, 1330, 520, 150, 0, Math.PI, 0); c.fill();
  ark(c, 760 + Math.sin(l) * 4, 1210, .95);
  ground(c, 1330, '#8a5a5f', '#3a2342', 0, 5);
  const ps = easeOut(ap(l, 0, .8));
  person(c, 'sem', lerp(140, 330, ps), 1640, { s: 1.22, walk: ps < 1 ? l * 7 : null });
  label(c, 'Sem', 330, 1700, ap(l, w('Sem.')));
  const pb = back(ap(l, w('500'), .5));
  badge(c, 340, 820, '+' + Math.round(500 * easeOut(ap(l, w('500'), .9))), 'años', pb, pb);
  sparkles(c, 340, 820, 220, l, 14 * pb);
};
S[3] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 3); glow(c, 540, 1050, 700, 'rgba(255,200,120,.25)');
  const [y0] = scroll(c, 540, 1080, 820, 900, ap(l, 0, .7));
  if (ap(l, .4) > 0) {
    c.save(); c.globalAlpha = ap(l, .4); c.textAlign = 'center'; c.fillStyle = '#5a3218';
    c.font = `900 72px ${FONT}`; c.fillText('Génesis 11:10-11', 540, y0 + 150);
    c.globalAlpha = 1;
    const lines = [['Sem, de 100 años,', .8], ['engendró a Arfaxad', 1.2], ['2 años después', 1.6], ['del diluvio...', 1.9], ['y vivió Sem', w('cuenta') - .6], ['500 años más.', w('cuenta') - .3]];
    lines.forEach(([tx, t0], i) => {
      const k = ap(l, t0, .35); c.globalAlpha = k;
      const hot = i === 5;
      c.font = `${hot ? 900 : 600} ${hot ? 66 : 56}px ${FONT}`; c.fillStyle = hot ? '#b0461d' : '#4a2a14';
      c.fillText(tx, 540 + (1 - k) * 30, y0 + 270 + i * 92 + (i > 3 ? 30 : 0));
    });
    if (ap(l, w('cuenta') - .3) > 0) { c.globalAlpha = ap(l, w('cuenta') - .3); c.strokeStyle = '#d0582a'; c.lineWidth = 7; c.beginPath(); c.ellipse(540, y0 + 270 + 5 * 92 + 10, 280 * ap(l, w('cuenta') - .3, .5), 64, 0, 0, 7); c.stroke(); }
    c.restore();
  }
  sparkles(c, 540, 1080, 520, l, 26);
};
S[4] = (c, l, T, w) => {
  sky(c, STORM, .2, l, 4); clouds(c, l);
  const fl = Math.max(0, 1 - Math.abs(l - .35) * 5) + Math.max(0, 1 - Math.abs(l - .6) * 8) * .6;
  ark(c, 700, 1290 + Math.sin(l * 2) * 12, .85);
  sea(c, 1290, l);
  c.fillStyle = '#2b2440'; c.beginPath(); c.ellipse(250, 1580, 260, 90, 0, Math.PI, 0); c.fill();
  const p98 = back(ap(l, w('98.'), .5));
  person(c, 'sem', 250, 1580, { s: .95 });
  rainFx(c, l);
  const pb = ap(l, w('1656'), .5), shrink = ap(l, w('98.') - .2, .5);
  big(c, '1656', 540, lerp(640, 560, shrink), 230, pb * (1 - shrink * .35), back(pb) * (1 - shrink * .35));
  label(c, 'año del diluvio', 540, lerp(790, 680, shrink), pb * (1 - shrink), 46);
  badge(c, 250, 940, '98', 'años', p98, p98);
  label(c, 'Sem', 250, 1645, ap(l, w('Sem')));
  if (fl > 0) { c.fillStyle = `rgba(220,230,255,${fl * .55})`; c.fillRect(0, 0, W, H); }
};
S[5] = (c, l, T, w) => {
  sky(c, STORM, .4, l, 5); clouds(c, l, .7); sea(c, 1420, l * .7);
  ark(c, 820, 1420, .6, .9);
  person(c, 'sem', 300, 1500, { s: .9, a: 1 });
  rainFx(c, l, .6);
  const p1 = ap(l, .1, .4), p2 = ap(l, w('600'), .4), pSum = ap(l, w('Súmalo:'), .5), pR = ap(l, w('2158.'), .5);
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  const eqA = 1 - pR;
  c.globalAlpha = p1 * eqA; c.font = `800 74px ${FONT}`; c.fillStyle = '#e8ecff';
  c.fillText('1656 − 98 = 1558', 540, 560); c.font = `600 38px ${FONT}`; c.fillStyle = '#b9c3e8'; c.fillText('(nace Sem)', 540, 625);
  c.globalAlpha = p2 * eqA; c.font = `800 90px ${FONT}`; c.fillStyle = '#ffd88a'; c.fillText('1558 + 600', 540 + (1 - p2) * 60, 760);
  c.globalAlpha = pSum * eqA; c.fillStyle = '#fff'; c.font = `900 90px ${FONT}`; c.fillText('= ?', 540, 880);
  c.restore();
  big(c, '2158', 540, 720, 250, pR, back(pR));
  label(c, 'muere Sem', 540, 880, pR, 50);
  glow(c, 540, 720, 420, 'rgba(255,200,120,.35)', pR);
};
S[6] = (c, l, T, w) => {
  sky(c, DUSK, .9, l, 6); glow(c, 900, 1100, 400, 'rgba(255,190,110,.55)');
  hills(c, 1220, 130, '#5a3466', 3);
  tent(c, 830, 1300, .9);
  ground(c, 1300, '#8e5b62', '#3a2342', l * 90, 12);
  const px = lerp(260, 560, easeIO(l / T));
  light(c, 0, 1640, px, 1640, 1);
  person(c, 'abraham', px - 20, 1610, { walk: l * 6, s: 1.1 });
  label(c, 'Abraham', px - 20, 1700, ap(l, w('Abraham.')));
  const p1 = ap(l, w('1948'), .5), p2 = ap(l, w('175.'), .5);
  big(c, '1948', 540, 610, 200, p1, back(p1));
  label(c, 'nace', 540, 735, p1, 44);
  c.save(); c.globalAlpha = p2; c.textAlign = 'center'; c.font = `900 110px ${FONT}`; c.fillStyle = '#ffd88a';
  c.shadowColor = 'rgba(255,200,120,.6)'; c.shadowBlur = 30; c.fillText('+ 175 años', 540 + (1 - back(p2)) * 80, 880); c.restore();
};
S[7] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 7); glow(c, 540, 1000, 600, 'rgba(255,190,120,.25)');
  const pA = easeOut(ap(l, 0, .7)), pS = easeOut(ap(l, w('Sem'), .8));
  const topA = lerp(H + 40, 1420, pA), topS = lerp(H + 40, 1200, pS);
  pillar(c, 140, 330, topA, '2123', 'Abraham', 1);
  pillar(c, 610, 330, topS, '2158', 'Sem', pS > 0 ? 1 : 0);
  person(c, 'abraham', 305, topA - 8, { s: .85 });
  if (pS > 0) person(c, 'sem', 775, topS - 8, { s: .85 });
  const p35 = back(ap(l, w('35'), .5));
  badge(c, 540, 500, '+' + Math.round(35 * easeOut(ap(l, w('35'), .8))), 'años', p35, p35 * 1.15);
  label(c, 'Sem vivió más', 540, 600, ap(l, w('después.')), 48);
};
S[8] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 8);
  const pg = ap(l, w('diluvio.') - .3, .8);
  c.save(); c.globalAlpha = pg; ark(c, 560, 960 + Math.sin(l * 1.5) * 10, .8, .9, true);
  c.strokeStyle = 'rgba(180,210,255,.35)'; c.lineWidth = 3; c.beginPath();
  for (let i = 0; i < 40; i++) { const x = 280 + (i * 53) % 560, y = (i * 97 + l * 900) % 300 + 660; c.moveTo(x, y); c.lineTo(x - 5, y + 30); } c.stroke(); c.restore();
  hills(c, 1240, 110, '#271f4c', 4);
  ground(c, 1290, '#4a3560', '#1c1534', 0, 8);
  fire(c, 540, 1560, l);
  const raise = ap(l, w('mundo'), .4) > 0 ? 'raise' : 'down';
  person(c, 'sem', 250, 1600, { s: 1, arm: raise, t: l });
  person(c, 'abraham', 830, 1600, { s: 1, dir: -1 });
  label(c, 'antes del diluvio', 540, 560, pg * (1 - ap(l, T - .4)), 50);
};
S[9] = (c, l, T, w) => {
  const sw = easeIO(ap(l, w('Matusalén,') - .35, .7));
  sky(c, DUSK, .9, l, 9); glow(c, 540, 1120, 420, 'rgba(255,190,120,.6)');
  hills(c, 1230, 140, '#5a3466', 5 + sw);
  ground(c, 1290, '#8e5b62', '#3a2342', sw * 600, 14);
  const dx = -sw * 1100;
  // part A: Matusalén (left) with Sem; part B: Adán (left) with Matusalén
  person(c, 'matu', 330 + dx, 1600, { s: 1.08, arm: 'touch' });
  person(c, 'sem', 760 + dx, 1600, { s: 1, dir: -1 });
  label(c, 'Matusalén', 330 + dx, 1665, 1); label(c, 'Sem', 760 + dx, 1665, 1);
  const p98 = back(ap(l, w('98'), .5));
  badge(c, 540 + dx, 860, '98', 'años juntos', p98, p98);
  person(c, 'adan', 330 + dx + 1100, 1600, { s: 1.08, arm: 'touch' });
  person(c, 'matu', 760 + dx + 1100, 1600, { s: 1.02, dir: -1, arm: 'down' });
  label(c, 'Adán', 330 + dx + 1100, 1665, 1); label(c, 'Matusalén', 760 + dx + 1100, 1665, 1);
  const p243 = back(ap(l, w('243'), .5));
  badge(c, 540 + dx + 1100, 860, String(Math.round(243 * easeOut(ap(l, w('243'), .8)))), 'años juntos', p243, p243);
  sparkles(c, 560, 1150, 180, l, 12);
};
S[10] = (c, l, T, w) => {
  sky(c, DUSK, 1, l, 10); glow(c, 540, 1150, 460, 'rgba(255,190,120,.55)');
  hills(c, 1250, 120, '#5a3466', 6);
  tree(c, 90, 1330, .8); tent(c, 990, 1330, .55);
  ground(c, 1320, '#8e5b62', '#3a2342', 0, 15);
  const xs = [150, 400, 660, 920], who = ['adan', 'matu', 'sem', 'abraham'], nm = ['Adán', 'Matusalén', 'Sem', 'Abraham'];
  const ts = [w('Adán.'), w('Matusalén.'), w('Sem.'), w('Abraham.')];
  for (let i = 0; i < 3; i++) light(c, xs[i] + 50, 1240, xs[i + 1] - 50, 1240, ap(l, ts[i + 1] - .2, .5), .9);
  xs.forEach((x, i) => {
    const p = back(ap(l, ts[i], .45));
    if (p <= 0) return;
    person(c, who[i], x, 1600, { s: .62 * p, a: clamp(p) });
    label(c, nm[i], x, 1650, clamp(p), 38);
  });
  const p3 = back(ap(l, w('tres'), .5));
  big(c, '3', 540, 640, 300, clamp(p3), p3);
  label(c, 'personas entre el Edén y Abraham', 540, 810, ap(l, w('personas'), .5), 44);
  // highlight the 3 bridges
  if (ap(l, w('tres')) > 0) for (let i = 0; i < 3; i++) glow(c, xs[i], 1270, 150, 'rgba(255,230,170,.35)', ap(l, w('tres')) * (.6 + .4 * Math.sin(l * 4 + i)));
};
S[11] = (c, l, T, w) => {
  sky(c, NIGHT, 1, l, 11);
  const [y0, y1] = scroll(c, 540, 1120, 760, 1220, ap(l, 0, .6));
  const panels = [['Edén', w('Edén'), 'eden'], ['Diluvio', w('boca'), 'flood'], ['Abraham', w('estuvo'), 'tent']];
  panels.forEach(([name, t0, kind], i) => {
    const p = ap(l, t0 - .1, .45); if (p <= 0) return;
    const x = 210, y = y0 + 70 + i * 370, pw = 660, ph = 330;
    c.save(); c.globalAlpha = p; c.translate(0, (1 - easeOut(p)) * 40);
    rr(c, x, y, pw, ph, 22); c.fillStyle = '#2c2050'; c.fill(); c.save(); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + ph); g.addColorStop(0, '#2d1f57'); g.addColorStop(.7, '#c4607a'); g.addColorStop(1, '#f0a065'); c.fillStyle = g; c.fillRect(x, y, pw, ph);
    if (kind === 'eden') { tree(c, x + 470, y + ph - 10, .62); person(c, 'adan', x + 230, y + ph - 10, { s: .4 }); }
    if (kind === 'flood') { c.fillStyle = '#121c3f'; c.fillRect(x, y, pw, ph); ark(c, x + 380, y + ph - 70, .55); c.save(); c.translate(0, y + ph - 70 - 1290 * .25); c.restore(); c.fillStyle = '#2f62b8'; c.fillRect(x, y + ph - 70, pw, 70); rainFx(c, l * .5, .5); }
    if (kind === 'tent') { tent(c, x + 450, y + ph - 10, .7); person(c, 'abraham', x + 200, y + ph - 10, { s: .42 }); sparkles(c, x + 330, y + 80, 260, l, 16); }
    c.restore();
    c.strokeStyle = '#8a5a2c'; c.lineWidth = 6; rr(c, x, y, pw, ph, 22); c.stroke();
    c.font = `900 56px ${FONT}`; c.textAlign = 'left'; c.fillStyle = 'rgba(0,0,0,.5)'; c.fillText(name, x + 30, y + 70); c.fillStyle = '#fff'; c.fillText(name, x + 28, y + 67);
    c.restore();
  });
  // mouth-to-mouth arrows
  for (let i = 0; i < 2; i++) { const p = ap(l, panels[i + 1][1] - .2, .4); if (p > 0) { c.save(); c.globalAlpha = p; c.fillStyle = '#ffd88a'; c.font = `900 70px ${FONT}`; c.textAlign = 'center'; c.fillText('↓', 160, y0 + 70 + i * 370 + 360); c.restore(); } }
};
S[12] = (c, l, T, w) => {
  sky(c, [[0, '#0a1030'], [.6, '#1b2a66'], [1, '#2c3c80']], 1, l, 12);
  city(c, 1380, l);
  c.fillStyle = '#1a2148'; c.fillRect(0, 1380, W, H - 1380);
  c.fillStyle = '#f2c94c'; for (let x = 0; x < W; x += 150) c.fillRect(x + ((l * 120) % 150) - 150, 1720, 80, 14);
  const pk = back(ap(l, w('Sígueme') - .2, .6));
  person(c, 'sem', lerp(1180, 770, clamp(pk)), 1640, { s: 1.0, dir: -1, arm: 'raise', t: l });
  kid(c, 330, 1640, { s: 1.0, t: l });
  const pp = back(ap(l, w('parte'), .4));
  if (pp > 0) {
    c.save(); c.translate(540, 700); const pul = 1 + .04 * Math.sin(l * 8); c.scale(pp * pul, pp * pul);
    rr(c, -260, -80, 520, 160, 80); c.fillStyle = '#ffd04d'; c.shadowColor = 'rgba(255,210,80,.8)'; c.shadowBlur = 40; c.fill();
    c.shadowBlur = 0; c.fillStyle = '#2a1a0a'; c.font = `900 84px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Parte 2  →', 0, 6); c.restore();
  }
};

