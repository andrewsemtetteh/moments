// PNG exports and a preview sheet from the SVGs, via headless Chrome or Edge.
// Run after build.ps1:  node assets/branding/moments-heart-loop/export.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'png');
const scratch = join(tmpdir(), 'moments-heart-loop-export');
mkdirSync(out, { recursive: true });
mkdirSync(scratch, { recursive: true });

const browser = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);
if (!browser) throw new Error('Chrome or Edge is required for PNG exports.');

const src = (name) => 'data:image/svg+xml;base64,' + readFileSync(join(here, name)).toString('base64');

function render(file, width, height, body, css = '', bg = '00000000') {
  const html = join(scratch, file.replace(/[\\/:]/g, '_') + '.html');
  writeFileSync(
    html,
    `<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:transparent}img{display:block}${css}</style></head><body>${body}</body></html>`,
  );
  execFileSync(browser, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--force-device-scale-factor=1', `--default-background-color=${bg}`,
    '--user-data-dir=' + join(scratch, 'profile'),
    `--window-size=${width},${height}`, '--virtual-time-budget=1000',
    '--screenshot=' + (isAbsolute(file) ? file : join(out, file)), pathToFileURL(html).href,
  ], { stdio: 'pipe', windowsHide: true, timeout: 60000 });
  console.log(file);
}

const img = (name, w, h) => `<img width="${w}" height="${h}" src="${src(name)}">`;

render('mark-1024.png', 1024, 1024, img('mark.svg', 1024, 1024));
render('mark-white-1024.png', 1024, 1024, img('mark-white.svg', 1024, 1024));
render('mark-bold-1024.png', 1024, 1024, img('mark-bold.svg', 1024, 1024));
render('mark-bold-white-1024.png', 1024, 1024, img('mark-bold-white.svg', 1024, 1024));
render('icon-android-foreground-1024.png', 1024, 1024, img('icon-android-foreground.svg', 1024, 1024));
render('lockup-light-2440.png', 2440, 560, img('lockup-light.svg', 2440, 560));
render('lockup-dark-2440.png', 2440, 560, img('lockup-dark.svg', 2440, 560));
render('lockup-mono-white-2440.png', 2440, 560, img('lockup-mono-white.svg', 2440, 560));
for (const size of [1024, 512, 180, 120, 87, 80, 60, 58, 40, 29]) {
  render(`icon-coral-${size}.png`, size, size, img('icon-coral.svg', size, size), '', 'FFFFFFFF');
  render(`icon-ivory-${size}.png`, size, size, img('icon-ivory.svg', size, size), '', 'FFFFFFFF');
}

render(
  join(here, 'preview.png'),
  1200, 1000,
  `<section class="l">${img('lockup-light.svg', 860, 197)}</section>
   <section class="d">${img('lockup-dark.svg', 860, 197)}</section>
   <section class="i">
     <div class="ic">${img('icon-coral.svg', 180, 180)}</div>
     <div class="ic">${img('icon-ivory.svg', 180, 180)}</div>
     <div class="ic s">${img('icon-coral.svg', 60, 60)}</div>
     <div class="ic t">${img('icon-coral.svg', 40, 40)}</div>
     <div class="sm">${img('mark-bold.svg', 48, 48)}${img('mark-bold.svg', 32, 32)}${img('mark-bold.svg', 20, 20)}</div>
   </section>`,
  `section{height:333px;display:flex;align-items:center;justify-content:center;gap:44px}
   .l{background:#FFF9F4}.d{background:#2B1B16}.i{background:#F3ECE6}
   .ic{width:180px;height:180px;border-radius:40px;overflow:hidden;box-shadow:0 1px 0 rgba(0,0,0,.06)}
   .ic.s{width:60px;height:60px;border-radius:13px}.ic.t{width:40px;height:40px;border-radius:9px}
   .sm{display:flex;align-items:center;gap:14px}`,
);
