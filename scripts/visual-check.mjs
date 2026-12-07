// Visual check (CH-003): serves the exported web build in-process and screenshots routes at
// phone and desktop sizes in both themes. Run `pnpm --filter @kinelo/mobile export:web` first.
// Usage: node scripts/visual-check.mjs [outDir] [route ...]
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('apps/mobile/dist');
const outDir = resolve(process.argv[2] ?? 'tmp/visual');
// Extra routes may be passed after outDir, e.g. /exercise/barbell-squat.
const routes = process.argv.length > 3 ? process.argv.slice(3) : ['/', '/train', '/nutrition', '/body', '/profile', '/gallery'];
const sizes = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
];
const themes = ['dark', 'light'];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ico': 'image/x-icon', '.png': 'image/png', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };

if (!existsSync(join(root, 'index.html'))) {
  console.error('Missing apps/mobile/dist: run the web export first.');
  process.exit(1);
}

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  let file = join(root, path);
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    if (!existsSync(file) || !extname(file)) file = existsSync(`${file}.html`) ? `${file}.html` : join(root, 'index.html');
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
let count = 0;
try {
  for (const theme of themes) {
    for (const size of sizes) {
      const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, colorScheme: theme });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      for (const route of routes) {
        await page.goto(base + route, { waitUntil: 'networkidle' });
        // Let staggered entrance animations (Reveal) finish so screenshots show the settled UI.
        await page.waitForTimeout(1000);
        const slug = route === '/' ? 'today' : route.slice(1).replaceAll('/', '-');
        await page.screenshot({ path: join(outDir, `${slug}-${size.name}-${theme}.png`), fullPage: true });
        count += 1;
      }
      if (errors.length) console.warn(`page errors (${size.name}/${theme}):`, [...new Set(errors)].join(' | '));
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`Saved ${count} screenshots to ${outDir}`);
