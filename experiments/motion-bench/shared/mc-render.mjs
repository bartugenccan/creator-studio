// Motion Canvas için yarı otomatik render sürücüsü (EP aracı).
// Motion Canvas 3.17.2'de headless render CLI'si yok; render editördeki "Render" düğmesiyle başlar [resmi docs].
// Bu betik çalışan vite sunucusundaki editörü mevcut Chrome Headless Shell ile açar, Render düğmesine basar
// ve image-sequence çıktısının dolmasını bekler. Kullanım (motion-canvas/ klasöründen):
//   node C:/Users/bartu/Desktop/personal/creator-studio/experiments/motion-bench/shared/mc-render.mjs <url> <çıktı_klasörü> <beklenen_kare>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(path.resolve('package.json'));
const puppeteer = require('puppeteer-core');
const [url, outDir, expected] = [process.argv[2], process.argv[3], Number(process.argv[4])];
const exe = path.resolve('C:/Users/bartu/Desktop/personal/creator-studio/remotion/node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/win64/chrome-headless-shell-win64/chrome-headless-shell.exe');

const count = () => (fs.existsSync(outDir) ? fs.readdirSync(outDir, { recursive: true }).filter((f) => String(f).endsWith('.png')).length : 0);
if (count() > 0) { console.error(`çıktı klasörü boş değil: ${outDir}`); process.exit(2); }

const t0 = Date.now();
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--window-size=1600,1000'], defaultViewport: { width: 1600, height: 1000 } });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('pageerror:', e.message));
const findAndClick = () => page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((x) => /^\s*render\s*$/i.test(x.textContent ?? ''));
  if (!b) return [...document.querySelectorAll('button')].map((x) => x.textContent?.trim()).filter(Boolean).slice(0, 40);
  b.click();
  return true;
});
let clicked;
// İlk açılışta vite bağımlılık optimizasyonu sayfayı yeniden yükleyebilir; üç deneme.
for (let i = 0; i < 3; i++) {
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 1500));
  clicked = await findAndClick();
  if (clicked === true) break;
}
if (clicked !== true) { console.error('Render düğmesi bulunamadı. Görünen düğmeler:', clicked); await browser.close(); process.exit(3); }
let last = -1, still = 0;
while (true) {
  await new Promise((r) => setTimeout(r, 1000));
  const n = count();
  if (n >= expected) break;
  still = n === last ? still + 1 : 0; last = n;
  if (still > 60) { console.error(`ilerleme durdu: ${n}/${expected}`); await browser.close(); process.exit(4); }
}
await new Promise((r) => setTimeout(r, 1500));
await browser.close();
console.log(`frames=${count()} wall=${((Date.now() - t0) / 1000).toFixed(1)}s`);
