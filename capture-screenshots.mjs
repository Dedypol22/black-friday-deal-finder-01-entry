import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as pause } from 'node:timers/promises';

const chromePath = '/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.50/chrome-linux64/chrome';
const base = 'http://127.0.0.1:8080';
const port = 9222;
const output = new URL('./screenshots/', import.meta.url);
const browser = spawn(chromePath, ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-software-rasterizer', `--remote-debugging-port=${port}`, '--user-data-dir=/tmp/dealhunt-chrome', 'about:blank'], { stdio: 'ignore' });
let socket;
let sequence = 0;
const pending = new Map();
const errors = [];

async function waitForBrowser() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return;
    } catch {}
    await pause(100);
  }
  throw new Error('Headless Chrome did not start');
}

function command(method, params = {}) {
  const id = ++sequence;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function connect() {
  await waitForBrowser();
  const response = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(base)}`, { method: 'PUT' });
  const target = await response.json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  socket.addEventListener('message', event => {
    const packet = JSON.parse(event.data);
    if (packet.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(packet.params.exceptionDetails));
    if (packet.method === 'Log.entryAdded' && packet.params.entry.level === 'error' && !packet.params.entry.url.includes('favicon.ico')) errors.push(packet.params.entry.text);
    if (!packet.id) return;
    const task = pending.get(packet.id);
    if (!task) return;
    pending.delete(packet.id);
    if (packet.error) task.reject(new Error(packet.error.message));
    else task.resolve(packet.result);
  });
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  await command('Page.enable');
  await command('Runtime.enable');
  await command('Log.enable');
  return target;
}

async function evaluate(expression) {
  const result = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}

async function load(target, route, width, height) {
  await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await command('Page.navigate', { url: `${base}/${route}` });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    await pause(50);
    if (await evaluate('window.__shotReady === true')) return;
  }
  throw new Error(`Timed out rendering ${route}: ${JSON.stringify({ state: await evaluate(`({ready:window.__shotReady, cards:document.querySelectorAll('.deal-card').length, body:document.body.innerText.slice(0,300)})`), errors })}`);
}

async function saveScreenshot(name) {
  const capture = await command('Page.captureScreenshot', { format: 'jpeg', quality: 82, fromSurface: true, captureBeyondViewport: false });
  await writeFile(new URL(name, output), Buffer.from(capture.data, 'base64'));
}

async function checkSite(target) {
  await load(target, '?shot=grid', 1280, 800);
  const basics = await evaluate(`({count: document.querySelectorAll('.deal-card').length, total: document.querySelector('#stat-deals').textContent, stores: document.querySelector('#stat-stores').textContent, categories: document.querySelectorAll('.category-chip').length, columns: getComputedStyle(document.querySelector('#deal-grid')).gridTemplateColumns})`);
  if (basics.count !== 25 || basics.total !== '25' || basics.stores !== '4' || basics.categories !== 12) throw new Error(`Unexpected data or layout: ${JSON.stringify(basics)}`);
  await evaluate(`document.querySelector('#search').value='Sony'; document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))`);
  if (await evaluate(`document.querySelectorAll('.deal-card').length`) !== 1) throw new Error('Search did not filter');
  await evaluate(`document.querySelector('#search').value=''; document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('[data-category="Gaming"]').click()`);
  if (await evaluate(`document.querySelectorAll('.deal-card').length`) !== 4) throw new Error('Category filter did not work');
  await evaluate(`document.querySelector('[data-category="all"]').click(); document.querySelector('#store-filter').value='Target'; document.querySelector('#store-filter').dispatchEvent(new Event('change',{bubbles:true}))`);
  if (await evaluate(`document.querySelectorAll('.deal-card').length`) !== 6) throw new Error('Store filter did not work');
  await evaluate(`document.querySelector('#store-filter').value='all'; document.querySelector('#store-filter').dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('#discount-filter').value='50'; document.querySelector('#discount-filter').dispatchEvent(new Event('change',{bubbles:true}))`);
  const filteredCount = await evaluate(`document.querySelectorAll('.deal-card').length`);
  if (filteredCount !== 5) throw new Error(`50% filter returned ${filteredCount}`);
  await evaluate(`document.querySelector('#sort-filter').value='price'; document.querySelector('#sort-filter').dispatchEvent(new Event('change',{bubbles:true}))`);
  if (await evaluate(`document.querySelector('.sale-price').textContent.trim()`) !== '$19.99') throw new Error('Price sort did not work');
  await evaluate(`document.querySelector('#search').value='no such product'; document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))`);
  if (!(await evaluate(`document.querySelector('#empty-state').hidden === false`))) throw new Error('Empty state not shown');
  await evaluate(`document.querySelector('#empty-clear').click()`);
  if (await evaluate(`document.querySelectorAll('.deal-card').length`) !== 25) throw new Error('Clear filters did not restore cards');
  await evaluate(`document.querySelector('[data-deal-id]').click()`);
  if (!(await evaluate(`location.hash.startsWith('#/deal/') && document.querySelector('#detail-view').hidden === false`))) throw new Error('Card detail route did not open');
  await evaluate('history.back()');
  await pause(500);
  if (!(await evaluate(`location.hash === '' && document.querySelector('.finder').hidden === false`))) throw new Error('Browser back did not restore the grid');
  await load(target, '?shot=grid', 390, 844);
  const phone = await evaluate(`({columns:getComputedStyle(document.querySelector('#deal-grid')).gridTemplateColumns, width:document.querySelector('.deal-card').getBoundingClientRect().width, ready:window.__shotReady})`);
  if (phone.columns.split(' ').length !== 1 || !phone.ready) throw new Error(`Phone layout invalid: ${JSON.stringify(phone)}`);
  if (errors.length) throw new Error(`Browser console errors: ${errors.join(' | ')}`);
  return { basics, filteredCount, phone, consoleErrors: errors.length };
}

try {
  await mkdir(output, { recursive: true });
  const target = await connect();
  const checks = await checkSite(target);
  for (const shot of [
    { file: '1-deals.jpg', route: '?shot=grid', width: 1280, height: 800 },
    { file: '2-filtered.jpg', route: '?shot=filtered', width: 1280, height: 800 },
    { file: '3-deal.jpg', route: '?shot=detail', width: 1280, height: 800 },
    { file: '4-phone.jpg', route: '?shot=grid', width: 390, height: 844 }
  ]) {
    await load(target, shot.route, shot.width, shot.height);
    await saveScreenshot(shot.file);
  }
  console.log(JSON.stringify(checks));
} finally {
  if (socket) socket.close();
  browser.kill('SIGTERM');
}
