// usage: node shoot.js preview t1,t2,... outdir   |   node shoot.js video fps > raw rgb frames (png stream)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const [mode, a, b] = process.argv.slice(2);
  const dir = __dirname;
  const timing = JSON.parse(fs.readFileSync(path.join(dir, 'timing.json'), 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(dir, 'anim.html'));
  await page.evaluate(j => window.setTiming(j), timing);
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  if (mode === 'preview') {
    const ts = a.split(',').map(Number);
    for (const t of ts) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(b, `p_${t.toFixed(2)}.png`) });
    }
  } else {
    const fps = Number(a), n = Math.ceil(timing.duration * fps);
    for (let i = 0; i < n; i++) {
      await page.evaluate(t => window.render(t), i / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
      if (!process.stdout.write(buf)) await new Promise(r => process.stdout.once('drain', r));
      if (i % 150 === 0) process.stderr.write(`frame ${i}/${n}\n`);
    }
  }
  if (errs.length) process.stderr.write('PAGE ERRORS: ' + errs.join('\n') + '\n');
  await browser.close();
})();
