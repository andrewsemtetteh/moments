import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const scratch = join(tmpdir(), 'moments-heart-flow-export');
mkdirSync(scratch, { recursive: true });
const chrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);
if (!chrome) throw new Error('Chrome or Edge is required for PNG exports.');
const data = (name) => 'data:image/svg+xml;base64,' + readFileSync(join(here, name)).toString('base64');
function render(name, width, height, body, css = '') {
  const input = join(scratch, name + '.html');
  writeFileSync(input, `<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:transparent}img{display:block} ${css}</style></head><body>${body}</body></html>`);
  const output = join(here, name + '.png');
  execFileSync(chrome, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--force-device-scale-factor=1', '--default-background-color=00000000',
    '--user-data-dir=' + join(scratch, 'chrome-profile'),
    '--window-size=' + width + ',' + height,
    '--virtual-time-budget=1000', '--screenshot=' + output, pathToFileURL(input).href,
  ], { stdio: 'pipe', windowsHide: true, timeout: 60000 });
  console.log(output);
}
render('mark-transparent-1024', 1024, 1024, `<img width="1024" height="1024" src="${data('mark-transparent.svg')}">`);
render('lockup-light-transparent-2080', 2080, 704, `<img width="2080" height="704" src="${data('lockup-light.svg')}">`);
render('lockup-dark-transparent-2080', 2080, 704, `<img width="2080" height="704" src="${data('lockup-dark.svg')}">`);
render('preview', 1200, 800,
  `<section class="light"><img src="${data('lockup-light.svg')}"></section><section class="dark"><img src="${data('lockup-dark.svg')}"></section>`,
  'section{height:400px;display:flex;align-items:center;justify-content:center}section img{width:940px;height:auto}.light{background:#FFF9F4}.dark{background:#2B1B16}'
);
