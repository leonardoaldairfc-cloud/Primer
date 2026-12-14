// Renders scene.html frame by frame into an MP4 (or preview stills).
//   node render.js <episode_dir> preview 1.2 5.0 ...   -> <ep>/preview/frame_<t>.jpg
//   node render.js <episode_dir> video                  -> <ep>/out/video_sin_audio.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const EP = path.resolve(process.argv[2]);
  const mode = process.argv[3] || 'preview';
  const TL = JSON.parse(fs.readFileSync(path.join(EP, 'timeline.json'), 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('[page]', m.text()); });
  await page.goto('file://' + path.join(__dirname, 'player.html') + '?ep=' + encodeURIComponent(path.relative(__dirname, EP)));
  await page.evaluate(tl => { window.TL = tl; }, TL);
  await page.evaluate(() => document.fonts.ready);

  if (mode === 'preview') {
    fs.mkdirSync(path.join(EP, 'preview'), { recursive: true });
    for (const t of process.argv.slice(4).map(Number)) {
      const url = await page.evaluate(t => window.frame(t, .85), t);
      fs.writeFileSync(path.join(EP, 'preview', `frame_${t.toFixed(2)}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
  } else {
    fs.mkdirSync(path.join(EP, 'out'), { recursive: true });
    const fps = TL.fps, n = Math.ceil(TL.total * fps);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(fps),
      path.join(EP, 'out', 'video_sin_audio.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    const B = 10;
    for (let i = 0; i < n; i += B) {
      const ts = []; for (let k = i; k < Math.min(n, i + B); k++) ts.push(k / fps);
      const urls = await page.evaluate(ts => ts.map(t => window.frame(t, .92)), ts);
      for (const u of urls) { if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
      if (i % 300 === 0) console.log(`frame ${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('done', n, 'frames');
  }
  await browser.close();
})();
