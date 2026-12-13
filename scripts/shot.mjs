// 多尺寸截图 + 布局检查
// 用法: node scripts/shot.mjs <输出目录> [width...]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4321';
const outDir = process.argv[2] || './shots';
const widths = (process.argv.slice(3).length ? process.argv.slice(3) : ['390', '414', '768', '1024', '1600']).map(Number);

const pages = [
  ['home', '/'],
  ['post', '/post/markdown-%E7%94%A8%E6%B3%95%E9%80%9F%E6%9F%A5/'],
  ['bangumi', '/bangumi/'],
  ['archives', '/archives/'],
];

fs.mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  pipe: false,
  args: ['--no-sandbox', '--hide-scrollbars', '--disable-gpu'],
});

for (const w of widths) {
  for (const [name, path] of pages) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
    await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 500));
    const info = await page.evaluate(() => ({
      vw: document.documentElement.clientWidth,
      scrollW: document.documentElement.scrollWidth,
      title: document.title,
    }));
    const overflow = info.scrollW > info.vw + 1;
    console.log(`${w}px ${name}: vw=${info.vw} scrollW=${info.scrollW}${overflow ? ' ⚠️ 横向溢出' : ''}`);
    await page.screenshot({ path: `${outDir}/${name}-${w}.png`, fullPage: false });
    await page.close();
  }
}

await browser.close();
console.log('done →', outDir);
