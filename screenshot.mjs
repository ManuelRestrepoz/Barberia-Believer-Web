import puppeteer from 'puppeteer';
import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] ? `-${process.argv[3]}` : '';
const OUT = join(process.cwd(), 'temporary screenshots');

await mkdir(OUT, { recursive: true });

// auto-increment N, never overwrite
let n = 1;
try {
  const files = await readdir(OUT);
  const nums = files.map((f) => +(f.match(/screenshot-(\d+)/)?.[1] || 0));
  if (nums.length) n = Math.max(...nums) + 1;
} catch {}

const file = join(OUT, `screenshot-${n}${label}.png`);

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1200)); // let animations settle
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await new Promise((r) => setTimeout(r, 600));
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: file, fullPage: true });
await browser.close();

console.log(`Saved ${file}`);
