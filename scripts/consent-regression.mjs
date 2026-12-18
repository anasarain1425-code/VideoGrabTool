import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const STORAGE_KEY = 'vgt-analytics-consent';
const GA_SCRIPT_ID = 'videograbtool-google-analytics';
const GA_DISABLE_KEY = 'ga-disable-G-WM0P1N2480';
const root = resolve(import.meta.dirname, '..');
const output = join(root, 'out');
assert.ok(existsSync(join(output, 'index.html')), 'Run `npm run build` before `npm run test:consent`.');

// The exported site only loads gtag.js after valid consent. Intercepting that URL
// keeps this test deterministic and offline while exercising the real script path.
const MOCK_GTAG = `(() => {
  var ID = 'G-WM0P1N2480';
  var DISABLE = 'ga-disable-' + ID;
  window.__mockGtagExecutions = (window.__mockGtagExecutions || 0) + 1;
  window.__mockGtagEvents = window.__mockGtagEvents || [];
  window.__mockConsentUpdates = window.__mockConsentUpdates || [];
  if (!window[DISABLE]) {
    document.cookie = '_ga=GA1.1.' + Date.now() + '.1; Path=/; SameSite=Lax';
    document.cookie = '_ga_WM0P1N2480=GS1.1.' + Date.now() + '.1; Path=/; SameSite=Lax';
  }
  var send = function (name, params) {
    if (window[DISABLE]) return false;
    window.__mockGtagEvents.push({ name: name, params: params || {} });
    var url = 'https://www.google-analytics.com/g/collect?v=2&tid=' + ID + '&en=' + encodeURIComponent(name) + '&_=' + Math.random();
    try { fetch(url, { mode: 'no-cors' }).catch(function () {}); } catch (error) { /* ignore */ }
    return true;
  };
  var queued = Array.prototype.slice.call(window.dataLayer || []);
  if (window.dataLayer) window.dataLayer.length = 0;
  window.gtag = function gtag() {
    var args = Array.prototype.slice.call(arguments);
    if (!args.length || args[0] === 'js') return;
    if (args[0] === 'consent') {
      window.__mockConsentUpdates.push({
        params: args[2] || {},
        scriptPresent: !!document.getElementById('videograbtool-google-analytics')
      });
      return;
    }
    if (window[DISABLE]) return;
    if (args[0] === 'config') { send('page_view', args[2] || {}); return; }
    if (args[0] === 'event') { send(String(args[1]), args[2] || {}); return; }
    send(String(args[0]), {});
  };
  for (var index = 0; index < queued.length; index += 1) {
    var entry = queued[index];
    if (!entry) continue;
    try { window.gtag.apply(null, Array.prototype.slice.call(entry)); } catch (error) { /* ignore */ }
  }
})();`;

const mimeTypes = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.mp4': 'video/mp4', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.webm': 'video/webm',
};

const server = createServer((request, response) => {
  let requestPath;
  try { requestPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400).end(); return; }
  let relativePath = normalize(requestPath.replace(/^[/\\]+/, ''));
  if (relativePath === '.') relativePath = 'index.html';
  let filePath = resolve(output, relativePath);
  if (!filePath.startsWith(output + sep) && filePath !== join(output, 'index.html')) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    const indexPath = join(filePath, 'index.html');
    filePath = existsSync(indexPath) ? indexPath : `${filePath}.html`;
  }
  if (!existsSync(filePath) && !extname(filePath)) filePath = `${filePath}.html`;
  if (!existsSync(filePath)) { response.writeHead(404).end('Not found'); return; }
  response.writeHead(200, { 'Content-Type': mimeTypes[extname(filePath)] ?? 'application/octet-stream' });
  response.end(readFileSync(filePath));
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const siteUrl = `http://127.0.0.1:${server.address().port}`;
console.log('NOTE consent suite: gtag.js and collect requests are served by a local mock; no request reaches Google. Results are mock-based, not real-network verification.');

const browserCandidates = [
  process.env.BROWSER_PATH,
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
  process.env['PROGRAMFILES(X86)'] && join(process.env['PROGRAMFILES(X86)'], 'Microsoft/Edge/Application/msedge.exe'),
  process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Microsoft/Edge/Application/msedge.exe'),
].filter(Boolean);
const browserPath = browserCandidates.find(existsSync);
assert.ok(browserPath, 'Set BROWSER_PATH to an installed Chromium or Edge browser.');

const tempRoot = mkdtempSync(join(tmpdir(), 'videograbtool-consent-test-'));
const profileDir = join(tempRoot, 'profile');

const portProbe = createServer();
portProbe.listen(0, '127.0.0.1');
await once(portProbe, 'listening');
const debugPort = portProbe.address().port;
await new Promise((resolveClose, rejectClose) => portProbe.close((error) => error ? rejectClose(error) : resolveClose()));

const browser = spawn(browserPath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  '--disable-background-networking', '--disable-sync', '--no-proxy-server',
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, 'about:blank',
], { stdio: 'ignore', windowsHide: true });

class Tab {
  constructor(socket, targetId) {
    this.socket = socket;
    this.targetId = targetId;
    this.nextId = 0;
    this.pending = new Map();
    this.scriptLoads = [];
    this.collects = [];
    this.pageErrors = [];
    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data);
      if (message.id) {
        const task = this.pending.get(message.id);
        if (!task) return;
        this.pending.delete(message.id);
        if (message.error) task.reject(new Error(message.error.message));
        else task.resolve(message.result ?? {});
        return;
      }
      if (message.method === 'Fetch.requestPaused') void this.handlePaused(message.params);
      else if (message.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolveResult, rejectResult) => {
      this.pending.set(id, { resolve: resolveResult, reject: rejectResult });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async init() {
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('Network.enable');
    await this.send('Network.setCacheDisabled', { cacheDisabled: true });
    await this.send('Fetch.enable', {
      patterns: [
        { urlPattern: '*googletagmanager.com/gtag/js*', requestStage: 'Request' },
        { urlPattern: '*google-analytics.com/*', requestStage: 'Request' },
      ],
    });
  }

  async handlePaused({ requestId, request }) {
    try {
      if (request.url.includes('googletagmanager.com/gtag/js')) {
        this.scriptLoads.push(request.url);
        await this.send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 200,
          responseHeaders: [
            { name: 'Content-Type', value: 'text/javascript; charset=utf-8' },
            { name: 'Cache-Control', value: 'no-store' },
          ],
          body: Buffer.from(MOCK_GTAG, 'utf8').toString('base64'),
        });
      } else {
        this.collects.push(request.url);
        await this.send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: [], body: '' });
      }
    } catch {
      try { await this.send('Fetch.continueRequest', { requestId }); } catch { /* Target closed. */ }
    }
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression, awaitPromise: true, returnByValue: true, userGesture: true,
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result?.value;
  }

  async waitFor(expression, description, timeout = 20_000) {
    const started = Date.now();
    while (Date.now() - started < timeout) {
      if (browser.exitCode !== null) throw new Error(`Browser exited with ${browser.exitCode}.`);
      try {
        const result = await this.evaluate(expression);
        if (result) return result;
      } catch { /* Navigation can briefly detach the execution context. */ }
      await delay(120);
    }
    throw new Error(`Timed out waiting for ${description}.`);
  }

  async navigate(path) {
    await this.evaluate('window.__vgtNavToken = "stale"').catch(() => undefined);
    await this.send('Page.navigate', { url: `${siteUrl}${path}` });
    await this.waitFor('document.readyState === "complete" && window.__vgtNavToken !== "stale"', `document ${path}`);
    await this.waitFor('!!document.querySelector(".site-shell")', `application shell ${path}`);
    await this.waitFor('!!document.querySelector(".footer-preferences")', `preferences button ${path}`);
    await delay(250); // Let passive mount effects run after hydration.
  }

  async click(selector) {
    const clicked = await this.evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element || element.disabled) return false;
      element.click();
      return true;
    })()`);
    assert.ok(clicked, `Clicked ${selector}`);
  }

  async key(key, code, keyCode) {
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode,
    });
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode,
    });
  }

  close() {
    try { this.socket.close(); } catch { /* Already closed. */ }
  }
}

async function connect(target) {
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await once(socket, 'open');
  const tab = new Tab(socket, target.id);
  await tab.init();
  return tab;
}

async function newTab() {
  const response = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' });
  assert.ok(response.ok, `Created a second browser tab (${response.status}).`);
  return connect(await response.json());
}

function stateExpression() {
  return `(() => ({
    stored: localStorage.getItem('${STORAGE_KEY}'),
    banner: !!document.querySelector('.consent-banner'),
    script: !!document.getElementById('${GA_SCRIPT_ID}'),
    disabled: window['${GA_DISABLE_KEY}'] === true,
    announcement: document.querySelector('.consent-sr-only')?.textContent ?? '',
    explanation: document.querySelector('#analytics-consent-text')?.textContent?.replace(/\\s+/g, ' ').trim() ?? '',
    cookies: document.cookie.split(';').map((entry) => entry.trim()).filter(Boolean),
    gtagExecutions: window.__mockGtagExecutions || 0,
    activeTag: document.activeElement?.tagName ?? '',
  }))()`;
}

async function state(tab) {
  return tab.evaluate(stateExpression());
}

async function waitForBanner(tab) {
  await tab.waitFor('!!document.querySelector(".consent-banner")', 'consent banner');
}

async function openPreferences(tab) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await tab.evaluate('!!document.querySelector(".consent-banner")')) {
      if (await tab.evaluate('document.activeElement === document.querySelector(".consent-banner")')) return;
    }
    await tab.evaluate(`(() => {
      const button = document.querySelector('.footer-preferences');
      if (!button) return false;
      button.focus();
      button.click();
      return true;
    })()`);
    try {
      await tab.waitFor('!!document.querySelector(".consent-banner")', 'consent banner', 300);
      await tab.waitFor('document.activeElement === document.querySelector(".consent-banner")', 'banner focus', 2_000);
      return;
    } catch { await delay(60); }
  }
  throw new Error('Could not open analytics preferences.');
}

async function assertNoNewCollect(tab, action, label) {
  const before = tab.collects.length;
  await tab.evaluate(`(() => { try { ${action} } catch (error) { return String(error); } return 'ok'; })()`);
  await delay(400);
  assert.equal(tab.collects.length, before, `${label}: no analytics collect request was sent`);
  assert.equal(await tab.evaluate(`window['${GA_DISABLE_KEY}'] === true`), true, `${label}: GA disable flag is set`);
}

function hasAnalyticsCookie(cookies) {
  return cookies.some((entry) => entry.startsWith('_ga=') || entry.startsWith('_ga_') || entry.startsWith('_gid=') || entry.startsWith('_gat'));
}

let tabA;
let tabB;
try {
  let version;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      version = await (await fetch(`http://127.0.0.1:${debugPort}/json/version`)).json();
      break;
    } catch { await delay(150); }
  }
  assert.ok(version?.webSocketDebuggerUrl, 'Chromium DevTools protocol is available.');
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
  const pageTarget = targets.find((target) => target.type === 'page');
  assert.ok(pageTarget?.webSocketDebuggerUrl, 'A browser tab is available.');
  tabA = await connect(pageTarget);

  // 1. Default state: no stored choice, banner open, no analytics request at all.
  await tabA.navigate('/');
  await waitForBanner(tabA);
  const initial = await state(tabA);
  assert.equal(initial.stored, null);
  assert.equal(initial.script, false);
  assert.equal(initial.gtagExecutions, 0);
  assert.match(initial.announcement, /Analytics is off by default/);
  assert.match(initial.explanation, /Analytics is off by default and only runs if you accept/);
  assert.match(initial.explanation, /continued browsing does not count as consent/);
  assert.doesNotMatch(initial.explanation, /currently allowed|currently disabled|off until you choose/i);
  assert.equal(tabA.scriptLoads.length, 0, 'Default state never requests gtag.js.');
  assert.equal(tabA.collects.length, 0, 'Default state never sends an analytics collect request.');
  assert.equal(await tabA.evaluate('document.activeElement === document.querySelector(".consent-banner")'), false, 'First visit does not steal keyboard focus.');
  assert.equal(await tabA.evaluate('document.querySelector(".consent-banner").getAttribute("aria-modal")'), 'false');
  console.log('PASS default state: banner and live-region announcement, no gtag.js or collect request, no focus steal.');

  // 2. First-visit Reject: denial persists, nothing loads, and focus moves to main.
  await tabA.click('.consent-reject');
  await tabA.waitFor('!document.querySelector(".consent-banner")', 'banner close after first-visit reject');
  const firstReject = await state(tabA);
  assert.equal(firstReject.stored, 'denied');
  assert.equal(firstReject.disabled, true);
  assert.equal(firstReject.script, false);
  assert.equal(await tabA.evaluate('document.activeElement === document.getElementById("main")'), true, 'First-visit Reject moves focus to main content instead of body.');
  assert.equal(tabA.scriptLoads.length, 0, 'Rejecting before consent never requests gtag.js.');
  await assertNoNewCollect(tabA, 'if (window.gtag) window.gtag("event", "after-first-visit-reject")', 'First-visit reject');
  console.log('PASS first-visit reject: denial persisted, analytics off, focus moved to main content.');

  // 2b. Stale GA4 cookies are removed when no consent choice is stored.
  await tabA.evaluate(`localStorage.removeItem('${STORAGE_KEY}')`);
  await tabA.evaluate(`(() => {
    document.cookie = '_ga=GA1.1.stale.1; Path=/';
    document.cookie = '_ga_WM0P1N2480=GS2.1.stale; Path=/';
    document.cookie = 'vgt_unrelated_pref=keep; Path=/';
    return document.cookie;
  })()`);
  assert.equal(hasAnalyticsCookie((await state(tabA)).cookies), true, 'Stale GA4 cookies were planted before the load.');
  const staleScripts = tabA.scriptLoads.length;
  const staleCollects = tabA.collects.length;
  await tabA.navigate('/');
  await waitForBanner(tabA);
  const staleCookies = await state(tabA);
  assert.equal(staleCookies.stored, null);
  assert.equal(staleCookies.script, false);
  assert.equal(staleCookies.disabled, true, 'No stored consent leaves the GA disable flag set.');
  assert.equal(hasAnalyticsCookie(staleCookies.cookies), false, 'A load with no stored consent deletes stale GA4 cookies.');
  assert.ok(staleCookies.cookies.some((entry) => entry.startsWith('vgt_unrelated_pref=')), 'Only analytics cookies are removed.');
  assert.equal(tabA.scriptLoads.length, staleScripts, 'Cleaning stale cookies never requests gtag.js.');
  assert.equal(tabA.collects.length, staleCollects, 'Cleaning stale cookies never sends an analytics request.');
  console.log('PASS no-consent cleanup: stale GA4 cookies deleted, unrelated cookies kept, nothing loaded or sent.');

  // Reset to undecided so the Accept flow starts from a clean first visit.
  await tabA.evaluate(`localStorage.removeItem('${STORAGE_KEY}')`);
  await tabA.navigate('/');
  await waitForBanner(tabA);

  // 3. Accept: persists granted, loads the script, and sends a page view.
  await tabA.click('.consent-accept');
  await tabA.waitFor(`!!document.getElementById('${GA_SCRIPT_ID}')`, 'GA script element');
  await tabA.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'mock gtag execution');
  await tabA.waitFor('window.__vgtGtagLoaded === true', 'gtag.js load event');
  const accepted = await state(tabA);
  assert.equal(accepted.stored, 'granted');
  assert.equal(accepted.banner, false);
  assert.equal(accepted.disabled, false);
  await tabA.waitFor('document.activeElement === document.getElementById("main")', 'focus moved to main after accept');
  assert.equal(await tabA.evaluate('document.activeElement === document.getElementById("main")'), true, 'First-visit Accept moves focus to main content instead of body.');
  assert.ok(hasAnalyticsCookie(accepted.cookies), 'Accepting creates the analytics cookies.');
  assert.equal(tabA.scriptLoads.length, 1);
  await delay(300);
  assert.ok(tabA.collects.length >= 1, 'Accepting sends the initial analytics collect request.');
  console.log('PASS accept: granted persisted, gtag.js requested once, cookies created, page view sent.');

  // 3. Reload while granted: analytics stays on without showing the banner.
  const grantedScripts = tabA.scriptLoads.length;
  const grantedCollects = tabA.collects.length;
  await tabA.navigate('/');
  await tabA.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'mock gtag execution after reload');
  await tabA.waitFor('window.__vgtGtagLoaded === true', 'gtag.js load event after reload');
  const reloadGranted = await state(tabA);
  assert.equal(reloadGranted.stored, 'granted');
  assert.equal(reloadGranted.banner, false);
  assert.equal(reloadGranted.script, true);
  assert.equal(tabA.scriptLoads.length, grantedScripts + 1);
  await delay(300);
  assert.ok(tabA.collects.length > grantedCollects, 'A granted reload sends a page view.');
  console.log('PASS reload granted: analytics loads from the stored preference without the banner.');

  // 4. Reject: disables GA, removes script and accessible cookies, restores focus.
  await openPreferences(tabA);
  assert.equal(await tabA.evaluate('document.activeElement === document.querySelector(".consent-banner")'), true, 'Opening preferences focuses the banner.');
  const grantedBanner = await state(tabA);
  assert.match(grantedBanner.explanation, /Analytics is currently allowed/);
  assert.match(grantedBanner.explanation, /change your choice at any time/);
  assert.doesNotMatch(grantedBanner.explanation, /off by default|off until you choose|currently disabled/i);
  const rejectedScripts = tabA.scriptLoads.length;
  await tabA.evaluate('document.cookie = "vgt_unrelated_pref=keep; Path=/"');
  await tabA.click('.consent-reject');
  await tabA.waitFor(`window['${GA_DISABLE_KEY}'] === true`, 'GA disable flag');
  await tabA.waitFor(`!document.getElementById('${GA_SCRIPT_ID}')`, 'GA script removal');
  const consentUpdates = await tabA.evaluate('window.__mockConsentUpdates || []');
  assert.ok(
    consentUpdates.some((entry) => entry.params.analytics_storage === 'denied' && entry.scriptPresent === true),
    'Reject updates GA4 consent to denied while the tag is still loaded.',
  );
  await tabA.waitFor('!document.querySelector(".consent-banner")', 'banner close');
  await tabA.waitFor('document.activeElement === document.querySelector(".footer-preferences")', 'focus restored to preferences button');
  const rejected = await state(tabA);
  assert.equal(rejected.stored, 'denied');
  assert.equal(rejected.disabled, true);
  assert.equal(hasAnalyticsCookie(rejected.cookies), false, 'Rejecting deletes accessible analytics cookies.');
  assert.ok(rejected.cookies.some((entry) => entry.startsWith('vgt_unrelated_pref=')), 'Rejecting leaves unrelated first-party cookies intact.');
  assert.equal(tabA.scriptLoads.length, rejectedScripts);
  await assertNoNewCollect(tabA, 'if (window.gtag) window.gtag("event", "after-reject")', 'Reject');
  console.log('PASS reject: disabled flag set, script removed, cookies deleted, focus restored, no further collect.');

  // 5. Reload while denied: banner stays closed and no analytics request is made.
  const deniedScripts = tabA.scriptLoads.length;
  const deniedCollects = tabA.collects.length;
  await tabA.navigate('/');
  assert.equal(await tabA.evaluate('!!document.querySelector(".consent-banner")'), false);
  assert.equal(await tabA.evaluate('!!document.getElementById("videograbtool-google-analytics")'), false);
  await delay(300);
  assert.equal(tabA.scriptLoads.length, deniedScripts, 'A denied reload never requests gtag.js.');
  assert.equal(tabA.collects.length, deniedCollects, 'A denied reload never sends an analytics request.');
  console.log('PASS reload denied: no banner, no gtag.js request, no collect request.');

  // 6. Keyboard access: focus is not trapped, and Escape closes and restores focus.
  await openPreferences(tabA);
  const deniedBanner = await state(tabA);
  assert.match(deniedBanner.explanation, /Analytics is currently disabled/);
  assert.match(deniedBanner.explanation, /change your choice at any time/);
  assert.doesNotMatch(deniedBanner.explanation, /off by default|off until you choose|currently allowed/i);
  console.log('PASS banner copy: undecided explains default-off; granted explains currently allowed; denied explains currently disabled.');
  for (const expected of [/Privacy Policy/, /Cookie Policy/, /Accept Analytics/, /Reject Analytics/, /Close/]) {
    await tabA.key('Tab', 'Tab', 9);
    assert.match(await tabA.evaluate('document.activeElement?.textContent ?? ""'), expected);
  }
  await tabA.key('Escape', 'Escape', 27);
  await tabA.waitFor('!document.querySelector(".consent-banner")', 'banner close on Escape');
  await tabA.waitFor('document.activeElement === document.querySelector(".footer-preferences")', 'focus restored after Escape');
  console.log('PASS keyboard: controls follow tab order, Escape closes without trapping focus, focus returns.');

  // 7. Malformed values are treated as undecided and never enable analytics.
  for (const malformed of ['yes', 'GRANTED', '']) {
    await tabA.evaluate(`localStorage.setItem('${STORAGE_KEY}', ${JSON.stringify(malformed)})`);
    const beforeScripts = tabA.scriptLoads.length;
    const beforeCollects = tabA.collects.length;
    await tabA.navigate('/');
    await waitForBanner(tabA);
    const malformedState = await state(tabA);
    assert.equal(malformedState.stored, malformed);
    assert.equal(malformedState.script, false);
    assert.equal(malformedState.gtagExecutions, 0);
    assert.equal(tabA.scriptLoads.length, beforeScripts);
    assert.equal(tabA.collects.length, beforeCollects);
  }
  console.log('PASS malformed values: unknown, uppercase, and empty preferences stay undecided and send nothing.');

  // 8. Read-only storage on Accept: the page-only choice works, warning is shown, nothing persists.
  await tabA.evaluate(`localStorage.removeItem('${STORAGE_KEY}')`);
  await tabA.navigate('/');
  await waitForBanner(tabA);
  await tabA.evaluate(`(() => {
    const original = Storage.prototype.setItem;
    window.__restoreSetItem = original;
    Storage.prototype.setItem = function (key, value) {
      if (this === window.localStorage) throw new DOMException('Blocked by test', 'SecurityError');
      return original.call(this, key, value);
    };
  })()`);
  await tabA.click('.consent-accept');
  await tabA.waitFor('!!document.querySelector("[role=alert]")', 'storage warning');
  await tabA.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'page-only analytics execution');
  const readOnlyAccept = await state(tabA);
  assert.equal(readOnlyAccept.stored, null);
  assert.equal(readOnlyAccept.banner, false);
  assert.match(await tabA.evaluate('document.querySelector("[role=alert]").textContent'), /could not be saved/i);
  assert.equal(readOnlyAccept.script, true, 'The current page still honors the in-memory accept.');
  await tabA.navigate('/');
  await waitForBanner(tabA);
  assert.equal(await tabA.evaluate('!!document.getElementById("videograbtool-google-analytics")'), false, 'Unpersisted accept does not survive reload.');
  console.log('PASS read-only Accept: page-only analytics, accessible warning, preference not persisted.');

  // 9. Read-only storage on Reject with a stale granted value: removal is attempted and works.
  await tabA.click('.consent-accept');
  await tabA.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'granted analytics for removal test');
  await tabA.evaluate(`(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === window.localStorage) throw new DOMException('Blocked by test', 'SecurityError');
      return original.call(this, key, value);
    };
  })()`);
  await openPreferences(tabA);
  await tabA.click('.consent-reject');
  await tabA.waitFor('!!document.querySelector("[role=alert]")', 'removed-preference warning');
  const removalWorked = await state(tabA);
  assert.equal(removalWorked.stored, null, 'The stale granted value was removed.');
  assert.equal(removalWorked.disabled, true);
  assert.equal(removalWorked.script, false);
  assert.match(await tabA.evaluate('document.querySelector("[role=alert]").textContent'), /previous preference was removed/i);
  await assertNoNewCollect(tabA, 'if (window.gtag) window.gtag("event", "after-removal")', 'Reject with removed preference');
  await tabA.navigate('/');
  await waitForBanner(tabA);
  assert.equal(await tabA.evaluate('!!document.getElementById("videograbtool-google-analytics")'), false);
  console.log('PASS reject with stale grant: failed write removed the old grant; analytics stays off after reload.');

  // 9b. Read-only storage with an existing denied preference: the denial already stands.
  await tabA.evaluate(`localStorage.setItem('${STORAGE_KEY}', 'denied')`);
  await tabA.navigate('/');
  assert.equal(await tabA.evaluate('!!document.querySelector(".consent-banner")'), false);
  await tabA.evaluate(`(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === window.localStorage) throw new DOMException('Blocked by test', 'SecurityError');
      return original.call(this, key, value);
    };
  })()`);
  await openPreferences(tabA);
  await tabA.click('.consent-reject');
  await tabA.waitFor('!document.querySelector(".consent-banner")', 'banner close with existing denial');
  assert.equal(await tabA.evaluate('!!document.querySelector("[role=alert]")'), false, 'No false failure warning when the denial is already stored.');
  assert.equal(await tabA.evaluate(`localStorage.getItem('${STORAGE_KEY}')`), 'denied', 'The existing denial was not removed.');
  await tabA.navigate('/');
  assert.equal(await tabA.evaluate('!!document.querySelector(".consent-banner")'), false);
  assert.equal(await tabA.evaluate('!!document.getElementById("videograbtool-google-analytics")'), false);
  console.log('PASS reject with existing denial: write failure leaves the stored denial intact and shows no false warning.');

  // 10. Read-only storage on Reject with failed removal: session denial plus accurate warning.
  await openPreferences(tabA);
  await tabA.click('.consent-accept');
  await tabA.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'granted analytics for failed removal test');
  await tabA.evaluate(`(() => {
    const originalSet = Storage.prototype.setItem;
    const originalRemove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === window.localStorage) throw new DOMException('Blocked by test', 'SecurityError');
      return originalSet.call(this, key, value);
    };
    Storage.prototype.removeItem = function (key) {
      if (this === window.localStorage) throw new DOMException('Blocked by test', 'SecurityError');
      return originalRemove.call(this, key);
    };
  })()`);
  await openPreferences(tabA);
  await tabA.click('.consent-reject');
  await tabA.waitFor('!!document.querySelector("[role=alert]")', 'failed-removal warning');
  const failedRemoval = await state(tabA);
  assert.equal(failedRemoval.stored, 'granted', 'The stale granted value could not be removed.');
  assert.equal(failedRemoval.disabled, true, 'Analytics is denied for the current page.');
  assert.equal(failedRemoval.script, false);
  const failedRemovalWarning = await tabA.evaluate('document.querySelector("[role=alert]").textContent');
  assert.match(failedRemovalWarning, /could not be removed/i);
  assert.match(failedRemovalWarning, /may be re-enabled after a reload/i);
  assert.doesNotMatch(failedRemovalWarning, /saved permanently/i);
  await assertNoNewCollect(tabA, 'if (window.gtag) window.gtag("event", "after-failed-removal")', 'Reject with failed removal');
  await tabA.navigate('/');
  await tabA.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'stale grant re-enables analytics after reload');
  const afterFailedRemovalReload = await state(tabA);
  assert.equal(afterFailedRemovalReload.stored, 'granted');
  assert.equal(afterFailedRemovalReload.banner, false);
  assert.equal(afterFailedRemovalReload.script, true);
  console.log('PASS reject with failed removal: session denial, accurate "may be re-enabled" warning, documented reload behavior.');

  // 11. Same-tab removal outside the site controls takes effect on reload, not immediately.
  assert.equal(await tabA.evaluate(`localStorage.getItem('${STORAGE_KEY}')`), 'granted');
  await tabA.evaluate(`localStorage.removeItem('${STORAGE_KEY}')`);
  await delay(250);
  assert.equal(await tabA.evaluate('!!document.getElementById("videograbtool-google-analytics")'), true, 'Same-tab storage changes do not fire a storage event.');
  assert.equal(await tabA.evaluate('!!document.querySelector(".consent-banner")'), false);
  await tabA.navigate('/');
  await waitForBanner(tabA);
  assert.equal(await tabA.evaluate('!!document.getElementById("videograbtool-google-analytics")'), false);
  console.log('PASS same-tab removal: current page is unchanged; reload returns to default off with the banner.');

  // 12. Layout: 320px width and a 200% zoom equivalent (640 CSS px at 2x scale).
  const layoutChecks = [];
  for (const metrics of [
    { width: 320, height: 640, deviceScaleFactor: 1, mobile: true, label: '320px' },
    { width: 640, height: 450, deviceScaleFactor: 2, mobile: false, label: '200% zoom equivalent' },
  ]) {
    await tabA.send('Emulation.setDeviceMetricsOverride', metrics);
    await tabA.navigate('/');
    await waitForBanner(tabA);
    const layout = await tabA.evaluate(`(() => {
      const banner = document.querySelector('.consent-banner');
      const rect = banner.getBoundingClientRect();
      const controls = [...document.querySelectorAll('.consent-actions button')];
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        bannerHeight: rect.height,
        viewportHeight: innerHeight,
        bannerBottom: rect.bottom,
        controls: controls.map((button) => ({ label: button.textContent.trim(), tabIndex: button.tabIndex, disabled: button.disabled })),
      };
    })()`);
    assert.ok(layout.overflow <= 0, `${metrics.label}: no horizontal overflow (${layout.overflow}).`);
    assert.ok(layout.bannerHeight <= layout.viewportHeight + 1, `${metrics.label}: banner fits the viewport.`);
    assert.ok(layout.bannerBottom <= layout.viewportHeight + 1, `${metrics.label}: banner bottom stays in view.`);
    for (const control of layout.controls) {
      assert.ok(control.tabIndex >= 0, `${metrics.label}: ${control.label} is keyboard reachable.`);
      assert.equal(control.disabled, false);
    }
    layoutChecks.push(`${metrics.label} overflow ${layout.overflow}, banner ${Math.round(layout.bannerHeight)}/${layout.viewportHeight}px`);
  }
  await tabA.send('Emulation.clearDeviceMetricsOverride');
  console.log(`PASS layout: ${layoutChecks.join('; ')}; all controls keyboard reachable.`);

  // 13. Two real tabs: grant in A, then mutate storage from B.
  await tabA.evaluate('localStorage.clear()');
  await tabA.navigate('/');
  await waitForBanner(tabA);
  await tabA.click('.consent-accept');
  await tabA.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'Tab A granted');
  tabB = await newTab();
  await tabB.navigate('/');
  await tabB.waitFor('(window.__mockGtagExecutions || 0) >= 1', 'Tab B reads granted');
  const tabBGranted = await state(tabB);
  assert.equal(tabBGranted.stored, 'granted');
  assert.equal(tabBGranted.banner, false);

  await tabA.evaluate(`(() => {
    window.__storageProbe = [];
    window.addEventListener('storage', (event) => {
      window.__storageProbe.push({
        key: event.key,
        newValue: event.newValue,
        isTrusted: event.isTrusted,
        localArea: event.storageArea === window.localStorage,
      });
    });
  })()`);

  // 13a. removeItem in Tab B.
  await tabB.evaluate(`localStorage.removeItem('${STORAGE_KEY}')`);
  await tabA.waitFor('!!document.querySelector(".consent-banner")', 'banner reopened after cross-tab removeItem');
  await tabA.waitFor(`window['${GA_DISABLE_KEY}'] === true`, 'GA disabled after cross-tab removeItem');
  await tabA.waitFor(`!document.getElementById('${GA_SCRIPT_ID}')`, 'script removed after cross-tab removeItem');
  const removeProbe = await tabA.evaluate('window.__storageProbe');
  assert.ok(removeProbe.some((event) => event.key === STORAGE_KEY && event.newValue === null && event.isTrusted && event.localArea), `Real removeItem storage event: ${JSON.stringify(removeProbe)}`);
  assert.match((await state(tabA)).announcement, /preference cleared/i);
  assert.equal(await tabA.evaluate('document.activeElement === document.querySelector(".consent-banner")'), false, 'Cross-tab changes do not steal focus.');
  await assertNoNewCollect(tabA, 'if (window.gtag) window.gtag("event", "after-cross-tab-remove")', 'Cross-tab removeItem');
  console.log(`PASS cross-tab removeItem: real trusted event, banner reopened, analytics disabled, no further collect (${removeProbe.length} event).`);

  // 13b. clear() in Tab B produces key === null in Tab A.
  await tabA.click('.consent-accept');
  await tabA.waitFor(`!!document.getElementById('${GA_SCRIPT_ID}')`, 'Tab A granted again');
  await tabA.waitFor(`window['${GA_DISABLE_KEY}'] === false`, 'Tab A GA re-enabled');
  await tabA.evaluate('window.__storageProbe = []');
  await tabB.evaluate('localStorage.clear()');
  await tabA.waitFor('!!document.querySelector(".consent-banner")', 'banner reopened after cross-tab clear');
  await tabA.waitFor(`window['${GA_DISABLE_KEY}'] === true`, 'GA disabled after cross-tab clear');
  await tabA.waitFor(`!document.getElementById('${GA_SCRIPT_ID}')`, 'script removed after cross-tab clear');
  const clearProbe = await tabA.evaluate('window.__storageProbe');
  assert.ok(clearProbe.some((event) => event.key === null && event.newValue === null && event.isTrusted && event.localArea), `Real clear() storage event: ${JSON.stringify(clearProbe)}`);
  assert.equal((await state(tabA)).stored, null);
  assert.match((await state(tabA)).announcement, /preference cleared/i);
  await assertNoNewCollect(tabA, 'if (window.gtag) window.gtag("event", "after-cross-tab-clear")', 'Cross-tab clear');
  console.log('PASS cross-tab clear: real trusted key=null storage event detected; analytics disabled, banner reopened, no further collect.');

  // 13c. Reject from Tab B disables Tab A without reopening its banner.
  await tabA.click('.consent-accept');
  await tabA.waitFor(`!!document.getElementById('${GA_SCRIPT_ID}')`, 'Tab A granted before cross-tab reject');
  await openPreferences(tabB);
  await tabB.click('.consent-reject');
  await tabB.waitFor(`window['${GA_DISABLE_KEY}'] === true`, 'Tab B rejected');
  await tabA.waitFor(`window['${GA_DISABLE_KEY}'] === true`, 'Tab A disabled by cross-tab reject');
  await tabA.waitFor(`!document.getElementById('${GA_SCRIPT_ID}')`, 'Tab A script removed by cross-tab reject');
  const rejectState = await state(tabA);
  assert.equal(rejectState.stored, 'denied');
  assert.equal(rejectState.banner, false);
  assert.match(rejectState.announcement, /denied in another tab/i);
  assert.equal(hasAnalyticsCookie(rejectState.cookies), false);
  await assertNoNewCollect(tabA, 'if (window.gtag) window.gtag("event", "after-cross-tab-reject")', 'Cross-tab reject');
  console.log('PASS cross-tab reject: Tab A disabled analytics, removed the script and cookies, and left the banner closed.');

  // 13d. Grant from Tab B re-enables analytics in Tab A.
  await openPreferences(tabB);
  await tabB.click('.consent-accept');
  await tabB.waitFor('(window.__mockGtagExecutions || 0) >= 2', 'Tab B granted again');
  await tabA.waitFor(`!!document.getElementById('${GA_SCRIPT_ID}')`, 'Tab A script restored by cross-tab grant');
  await tabA.waitFor(`window['${GA_DISABLE_KEY}'] === false`, 'Tab A GA enabled by cross-tab grant');
  const grantState = await state(tabA);
  assert.equal(grantState.stored, 'granted');
  assert.equal(grantState.banner, false);
  assert.match(grantState.announcement, /allowed in another tab/i);
  await delay(300);
  assert.ok(hasAnalyticsCookie(grantState.cookies), 'Cross-tab grant recreates analytics cookies.');
  console.log('PASS cross-tab grant: Tab A restored the script, cookies and analytics after the real storage event.');

  assert.deepEqual(tabA.pageErrors, [], `Tab A JavaScript exceptions: ${tabA.pageErrors.join(' | ')}`);
  assert.deepEqual(tabB.pageErrors, [], `Tab B JavaScript exceptions: ${tabB.pageErrors.join(' | ')}`);
  assert.equal((await fetch(`http://127.0.0.1:${debugPort}/json/close/${tabB.targetId}`)).ok, true, 'Closed the second tab.');
  tabB.close();
  console.log('PASS consent regression suite: all scenarios completed.');
} catch (error) {
  console.error('FAIL consent regression suite:', error);
  process.exitCode = 1;
} finally {
  tabB?.close();
  tabA?.close();
  if (browser.exitCode === null) browser.kill();
  await Promise.race([once(browser, 'exit').catch(() => undefined), delay(5_000)]);
  await new Promise((resolveClose) => server.close(() => resolveClose()));
  try { rmSync(tempRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); }
  catch (error) { console.warn(`Could not remove consent test profile ${tempRoot}: ${error.message}`); }
}
