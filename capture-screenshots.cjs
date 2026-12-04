/* Capture the 3 Token Radar v3 screenshots (builder B).
   Usage: node capture-screenshots.cjs [outDir]
   Default outDir: ./out-v3 (the integrated build). Writes into
   ./screenshots/: 1-board.png, 2-detail.png, 3-filtered.png.
   Viewport 1280x900. Fails if the build is missing, if any shot is
   over 512 KiB, or if 2-detail.png is identical to 1-board.png. */
const { chromium } = require('/home/hatch/workspace/.pw-tools/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const OUT = process.argv[2] || process.env.OUT_DIR || path.join(ROOT, 'out-v3');
const SHOTS = path.join(ROOT, 'screenshots');
const DASH = 'file://' + path.join(OUT, 'dashboard', 'index.html');
const MAX_BYTES = 512 * 1024;

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { bytes: b.length, width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
function hash(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

(async () => {
  if (!fs.existsSync(path.join(OUT, 'dashboard', 'index.html'))) {
    console.error('FAIL: no built dashboard at ' + path.join(OUT, 'dashboard', 'index.html'));
    console.error('Build it first, then re-run: node capture-screenshots.cjs [outDir]');
    process.exit(1);
  }
  if (!fs.existsSync(path.join(OUT, 'data.js'))) {
    console.error('FAIL: no data.js in ' + OUT);
    process.exit(1);
  }
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({
    executablePath: '/home/hatch/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  await page.goto(DASH);
  await page.waitForTimeout(800);

  // 1 — full board, default sort, rank 1 detail open.
  const count1 = await page.textContent('#count');
  await page.screenshot({ path: path.join(SHOTS, '1-board.png') });
  console.log('1-board.png | ' + count1.trim());

  // 2 — a different row's detail open, scrolled so the detail panel
  // dominates the shot (must visibly differ from 1-board.png).
  const slugs = await page.$$eval('#rows tr', trs => trs.slice(0, 6).map(t => t.getAttribute('data-slug')));
  const pick = slugs[4] || slugs[0];
  await page.click('tr[data-slug="' + pick + '"]');
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    document.querySelector('#detail').scrollIntoView({ block: 'start' });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(200);
  const detailName = await page.$eval('#detail h2', h => h.textContent);
  await page.screenshot({ path: path.join(SHOTS, '2-detail.png') });
  console.log('2-detail.png | detail open: ' + detailName);

  // 3 — WATCHLIST ONLY checked, count showing 40.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.check('#watchOnly');
  await page.waitForTimeout(400);
  const count3 = await page.textContent('#count');
  const rows3 = await page.locator('#rows tr').count();
  await page.screenshot({ path: path.join(SHOTS, '3-filtered.png') });
  console.log('3-filtered.png | ' + count3.trim() + ' | rows: ' + rows3);

  if (errors.length) console.error('console/page errors: ' + JSON.stringify(errors));
  await browser.close();

  let ok = true;
  for (const name of ['1-board.png', '2-detail.png', '3-filtered.png']) {
    const info = pngSize(path.join(SHOTS, name));
    const good = info.bytes <= MAX_BYTES && info.width === 1280 && info.height === 900;
    if (!good) ok = false;
    console.log(name + ' | ' + info.bytes + ' bytes | ' + info.width + 'x' + info.height + (good ? ' | OK' : ' | FAIL'));
  }
  const h1 = hash(path.join(SHOTS, '1-board.png'));
  const h2 = hash(path.join(SHOTS, '2-detail.png'));
  const h3 = hash(path.join(SHOTS, '3-filtered.png'));
  if (h1 === h2) { console.error('FAIL: 2-detail.png is byte-identical to 1-board.png'); ok = false; }
  else console.log('2-detail.png differs from 1-board.png | OK');
  if (h1 === h3) { console.error('FAIL: 3-filtered.png is byte-identical to 1-board.png'); ok = false; }
  else console.log('3-filtered.png differs from 1-board.png | OK');
  if (!/Showing 40 of/.test(count3) || rows3 !== 40) {
    console.error('FAIL: filtered shot did not show 40 watchlist rows');
    ok = false;
  }
  if (errors.length) ok = false;
  console.log(ok ? 'ALL SCREENSHOT CHECKS PASSED' : 'SCREENSHOT CHECKS FAILED');
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
