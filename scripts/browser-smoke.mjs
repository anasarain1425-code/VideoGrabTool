import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = resolve(import.meta.dirname, '..');
const output = join(root, 'out');
assert.ok(existsSync(join(output, 'index.html')), 'Run the production build before this browser test.');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.mp4': 'video/mp4', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.webm': 'video/webm',
};
const serverRequests = [];
let server;
let siteUrl = process.env.PAGES_PREVIEW_URL;
if (siteUrl) {
  const preview = new URL(siteUrl);
  assert.ok(['127.0.0.1', 'localhost', '::1'].includes(preview.hostname), 'PAGES_PREVIEW_URL must be a local Wrangler preview URL.');
} else {
  server = createServer((request, response) => {
  serverRequests.push({ method: request.method, url: request.url });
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
  siteUrl = `http://127.0.0.1:${server.address().port}`;
}

const browserCandidates = [
  process.env.BROWSER_PATH,
  process.env['PROGRAMFILES(X86)'] && join(process.env['PROGRAMFILES(X86)'], 'Microsoft/Edge/Application/msedge.exe'),
  process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Microsoft/Edge/Application/msedge.exe'),
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
].filter(Boolean);
const browserPath = browserCandidates.find(existsSync);
assert.ok(browserPath, 'Set BROWSER_PATH to an installed Chromium or Edge browser.');

const tempRoot = mkdtempSync(join(tmpdir(), 'videograbtool-browser-test-'));
const profileDir = join(tempRoot, 'profile');
const downloadsDir = join(tempRoot, 'downloads');
const samplePath = join(tempRoot, 'browser-sample.webm');
const textPath = join(tempRoot, 'not-a-video.txt');
const brokenVideoPath = join(tempRoot, 'broken.webm');
await import('node:fs/promises').then(({ mkdir }) => mkdir(downloadsDir));
writeFileSync(textPath, 'not video media');
writeFileSync(brokenVideoPath, 'This is not a valid WebM video stream.');

const portProbe = createServer();
portProbe.listen(0, '127.0.0.1');
await once(portProbe, 'listening');
const debugPort = portProbe.address().port;
await new Promise((resolveClose, rejectClose) => portProbe.close((error) => error ? rejectClose(error) : resolveClose()));

const browser = spawn(browserPath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, 'about:blank',
], { stdio: 'ignore', windowsHide: true });

let socket;
let nextId = 0;
const pending = new Map();
const pageErrors = [];
const networkRequests = [];
let pageTarget;

function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolveResult, rejectResult) => {
    pending.set(id, { resolve: resolveResult, reject: rejectResult });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result?.value;
}

async function waitFor(expression, description, timeout = 30_000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (browser.exitCode !== null) throw new Error(`Browser exited with ${browser.exitCode}.`);
    try {
      const result = await evaluate(expression);
      if (result) return result;
    } catch { /* A navigation may temporarily detach the execution context. */ }
    await delay(250);
  }
  throw new Error(`Timed out waiting for ${description}.`);
}

async function navigate(path) {
  await send('Page.navigate', { url: `${siteUrl}${path}` });
  await waitFor('document.readyState === "complete"', `${path} document`);
  try { await waitFor('!!document.querySelector(".site-shell")', `${path} application`); }
  catch (error) {
    const details = await evaluate('JSON.stringify({url: location.href, ready: document.readyState, title: document.title, body: document.body?.innerText?.slice(0, 300), html: document.documentElement?.outerHTML?.slice(0, 500)})').catch(() => 'browser execution context unavailable');
    throw new Error(`${error.message} Page state: ${details}`);
  }
}

async function attachFile(selector, filePath) {
  const { root: documentNode } = await send('DOM.getDocument');
  const { nodeId } = await send('DOM.querySelector', { nodeId: documentNode.nodeId, selector });
  assert.ok(nodeId, `Found input ${selector}`);
  await send('DOM.setFileInputFiles', { nodeId, files: [filePath] });
}

async function click(selector) {
  const clicked = await evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element || element.disabled) return false; element.click(); return true; })()`);
  assert.ok(clicked, `Clicked ${selector}`);
}

async function waitForDownload(name, timeout = 30_000) {
  const path = join(downloadsDir, name);
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (existsSync(path) && statSync(path).size > 0) return path;
    await delay(250);
  }
  throw new Error(`Timed out waiting for download ${name}.`);
}

async function fillCalculator(values) {
  return evaluate(`(() => {
    const values = ${JSON.stringify(values)};
    const inputs = [...document.querySelectorAll('input[type=number]')];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    for (const [input, value] of inputs.map((input, index) => [input, values[index]])) {
      setter.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return [...document.querySelectorAll('.result-card strong')].map((node) => node.textContent.trim());
  })()`);
}

try {
  const versionUrl = `http://127.0.0.1:${debugPort}/json/version`;
  let version;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try { version = await (await fetch(versionUrl)).json(); break; }
    catch { await delay(250); }
  }
  assert.ok(version?.webSocketDebuggerUrl, 'Chromium DevTools protocol is available.');
  const targetResponse = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
  const targets = await targetResponse.json();
  pageTarget = targets.find((target) => target.type === 'page');
  assert.ok(pageTarget?.webSocketDebuggerUrl, 'A browser tab is available.');
  socket = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await once(socket, 'open');
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const task = pending.get(message.id);
      if (!task) return;
      pending.delete(message.id);
      if (message.error) task.reject(new Error(message.error.message));
      else task.resolve(message.result ?? {});
    } else if (message.method === 'Runtime.exceptionThrown') {
      pageErrors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
    } else if (message.method === 'Network.requestWillBeSent') {
      networkRequests.push({ url: message.params.request.url, method: message.params.request.method, hasPostData: message.params.request.hasPostData ?? false });
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');
  await send('Network.enable');
  await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadsDir });

  await navigate('/');
  const generated = await evaluate(`(async () => {
    const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 360;
    const context = canvas.getContext('2d');
    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 8000000 });
    const chunks = []; recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
    const stopped = new Promise((resolve) => recorder.onstop = resolve); recorder.start();
    const start = performance.now();
    const image = context.createImageData(640, 360);
    const timer = setInterval(() => {
      const n = (performance.now() - start) / 1000;
      for (let i = 0; i < image.data.length; i += 4) { const shade = Math.random() * 255; image.data[i] = shade; image.data[i + 1] = (shade + n * 11) % 255; image.data[i + 2] = (shade + n * 23) % 255; image.data[i + 3] = 255; }
      context.putImageData(image, 0, 0);
      context.fillStyle = '#55d9c6'; context.fillRect((n * 90) % 550,90,90,90);
    }, 40);
    await new Promise((resolve) => setTimeout(resolve, 3000)); clearInterval(timer); recorder.stop(); await stopped;
    stream.getTracks().forEach((track) => track.stop());
    const blob = new Blob(chunks, { type: 'video/webm' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'browser-sample.webm'; link.click();
    return { size: blob.size, type: blob.type, supported: MediaRecorder.isTypeSupported('video/webm;codecs=vp8') };
  })()`);
  assert.ok(generated.supported && generated.size > 1000, `Generated actual browser video sample: ${JSON.stringify(generated)}`);
  await waitForDownload('browser-sample.webm');
  const downloadedSample = join(downloadsDir, 'browser-sample.webm');
  const sampleStats = statSync(downloadedSample);
  assert.ok(sampleStats.size > 1000, 'Browser-generated WebM sample is nonempty.');
  // A Chromium-generated file on disk is then used as the real input to all three tools.
  const { copyFileSync } = await import('node:fs');
  copyFileSync(downloadedSample, samplePath);

  await navigate('/');
  await click('.tool-card[href="/video-calculator"]');
  await waitFor('location.pathname === "/video-calculator" && !!document.querySelector(".site-shell")', 'static internal anchor navigation to calculator');
  console.log('PASS static navigation: home tool link opens the exported calculator page.');

  await navigate('/video-calculator');
  await attachFile('input[type="file"]', samplePath);
  const calculatorMetadata = await waitFor('document.querySelector("#calculator-file-status")?.textContent?.includes("Read")', 'calculator video metadata');
  assert.ok(calculatorMetadata);
  const calculatorNumbers = await fillCalculator(['120', '250', '100', '5']);
  assert.ok(calculatorNumbers[0].includes('16.67'), `Calculator expected 16.67 Mbps, received ${calculatorNumbers[0]}`);
  assert.ok(calculatorNumbers[1].includes('6.67'), `Calculator expected 6.67 Mbps, received ${calculatorNumbers[1]}`);
  assert.ok(calculatorNumbers[2].includes('75'), `Calculator expected 75 MB, received ${calculatorNumbers[2]}`);
  console.log('PASS calculator: actual video metadata plus three displayed result calculations.');

  await attachFile('input[type="file"]', textPath);
  await waitFor('document.querySelector("#calculator-file-status")?.textContent?.includes("Choose a video file")', 'calculator non-video error');
  const calculatorFileError = await evaluate('document.querySelector("#calculator-file-status")?.textContent ?? ""');
  assert.match(calculatorFileError, /Choose a video file/i);
  const calculatorAfterInvalid = await evaluate(`(() => ({
    fileName: document.querySelector('.file-name')?.textContent ?? null,
    inputs: [...document.querySelectorAll('input[type=number]')].map((input) => input.value),
    results: [...document.querySelectorAll('.result-card strong')].map((node) => node.textContent.trim()),
  }))()`);
  assert.equal(calculatorAfterInvalid.fileName, null, 'Calculator must clear the previous filename after an invalid selection.');
  assert.deepEqual(calculatorAfterInvalid.inputs.slice(0, 2), ['', ''], 'Calculator must clear previous file-derived duration and size.');
  assert.deepEqual(calculatorAfterInvalid.inputs.slice(2), ['100', '5'], 'Manual target inputs should remain available.');
  assert.ok(calculatorAfterInvalid.results.every((result) => result.includes('Enter valid values')), `Calculator must invalidate stale results: ${JSON.stringify(calculatorAfterInvalid.results)}`);
  const manualAfterInvalid = await fillCalculator(['120', '250', '100', '5']);
  assert.ok(manualAfterInvalid[0].includes('16.67') && manualAfterInvalid[1].includes('6.67') && manualAfterInvalid[2].includes('75'), `Manual calculator should still work after an invalid selection: ${JSON.stringify(manualAfterInvalid)}`);
  console.log('PASS calculator error handling: invalid file clears previous filename, file-derived inputs and stale results; manual calculation still works.');

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await navigate('/thumbnail-maker');
  await attachFile('input[type="file"]', samplePath);
  await waitFor('document.querySelector(".video-preview-wrap video")?.videoWidth > 0 && document.querySelector(".video-preview-wrap video")?.duration > 0', 'thumbnail video metadata and playable preview');
  const thumbnailStatus = await evaluate('document.querySelector(".video-preview-wrap .file-name")?.textContent');
  assert.ok(thumbnailStatus?.includes('seconds'), `Thumbnail metadata: ${thumbnailStatus}`);
  await click('button.primary-button');
  await waitFor('document.querySelector(".result-preview img")?.complete && document.querySelector(".result-preview img")?.naturalWidth === 1280', 'thumbnail generation and image preview', 30_000);
  const thumbnail = await evaluate('(() => ({width: document.querySelector(\'.result-preview img\').naturalWidth, height: document.querySelector(\'.result-preview img\').naturalHeight, href: document.querySelector(\'.result-preview a[download]\').href, name: document.querySelector(\'.result-preview a[download]\').download, scroll: document.documentElement.scrollWidth, viewport: innerWidth}))()');
  assert.equal(thumbnail.width, 1280);
  assert.equal(thumbnail.height, 720);
  assert.ok(thumbnail.scroll <= thumbnail.viewport, `Mobile page overflow: ${JSON.stringify(thumbnail)}`);
  await click('.result-preview a[download]');
  await waitForDownload(thumbnail.name);
  console.log(`PASS thumbnail: browser decoded actual video; metadata, 1280x720 JPEG preview, mobile width and ${statSync(join(downloadsDir, thumbnail.name)).size}-byte download verified.`);

  await navigate('/video-compressor');
  await attachFile('input[type="file"]', samplePath);
  const fileStatus = await waitFor('document.querySelector("#compressor-status")?.textContent?.includes("Ready")', 'compressor file selection');
  assert.ok(fileStatus);
  const qualityPresetCount = await evaluate('document.querySelectorAll("input[name=compression-quality]").length');
  assert.equal(qualityPresetCount, 3, 'Low, Medium, and High compression presets are present.');
  await evaluate('document.querySelector("input[name=compression-quality][value=low]").click()');
  await evaluate('window.__progressSamples = []; window.__progressSampler = setInterval(() => { const progress = document.querySelector(".compression-progress progress"); if (progress) window.__progressSamples.push(progress.value); }, 20)');
  await click('button.primary-button');
  await waitFor('!!document.querySelector(".compression-progress progress")', 'visible compression progress indicator');
  try {
    await waitFor('document.querySelector("#compressor-error")?.textContent || document.querySelector("#compressor-status")?.textContent?.includes("Compression complete")', 'FFmpeg compression or an explicit error', 240_000);
  } catch (error) {
    const state = await evaluate('JSON.stringify({status: document.querySelector(\'#compressor-status\')?.textContent, error: document.querySelector(\'#compressor-error\')?.textContent, progress: document.querySelector(\'.compression-progress progress\')?.value})').catch(() => 'browser state unavailable');
    console.error(`Compressor state at timeout: ${state}`);
    throw error;
  }
  const compressionResult = await evaluate(`(() => ({
    error: document.querySelector('#compressor-error')?.textContent ?? '',
    status: document.querySelector('#compressor-status')?.textContent ?? '',
    progress: document.querySelector('progress')?.value ?? null,
    download: document.querySelector('.result-preview a[download]')?.download ?? '',
    size: document.querySelector('.file-name')?.textContent ?? '',
  }))()`);
  assert.equal(compressionResult.error, '', `Compressor returned an error: ${compressionResult.error}`);
  assert.ok(compressionResult.status.includes('Compression complete'), `Unexpected compressor status: ${JSON.stringify(compressionResult)}`);
  assert.ok(compressionResult.progress === null || (compressionResult.progress >= 0 && compressionResult.progress <= 100));
  const sampledProgress = await evaluate('clearInterval(window.__progressSampler); window.__progressSamples');
  assert.ok(sampledProgress.length > 0, 'The progress indicator was visible while the file was processing.');
  const playback = await evaluate(`(async () => {
    const video = document.querySelector('.result-preview video');
    if (!video) return null;
    video.muted = true;
    await new Promise((resolve, reject) => { if (video.readyState >= 2) resolve(); else { video.addEventListener('loadeddata', resolve, { once: true }); video.addEventListener('error', () => reject(new Error('Compressed result could not be decoded')), { once: true }); } });
    await video.play(); await new Promise((resolve) => setTimeout(resolve, 300));
    const result = {duration: video.duration, width: video.videoWidth, height: video.videoHeight, type: video.currentSrc.startsWith('blob:'), played: !video.paused && video.currentTime > 0};
    video.pause(); return result;
  })()`);
  assert.ok(playback?.duration > 0 && playback.width > 0 && playback.height > 0 && playback.type && playback.played, `Compressed output did not play: ${JSON.stringify(playback)}`);
  await click('.result-preview a[download]');
  await waitForDownload(compressionResult.download);
  const compressedStats = statSync(join(downloadsDir, compressionResult.download));
  assert.ok(compressedStats.size > 0, 'Compressed video download is nonempty.');
  assert.ok(compressedStats.size < sampleStats.size, `Low-quality preset should reduce this high-bitrate sample (${sampleStats.size} -> ${compressedStats.size} bytes).`);
  const mobileLayout = await evaluate('({scroll: document.documentElement.scrollWidth, viewport: innerWidth})');
  assert.ok(mobileLayout.scroll <= mobileLayout.viewport, `Compressor mobile page overflow: ${JSON.stringify(mobileLayout)}`);
  console.log(`PASS compressor: FFmpeg WebAssembly processed ${formatSize(sampleStats.size)} WebM to playable ${playback.width}x${playback.height} MP4 (${formatSize(compressedStats.size)}); progress and download verified.`);

  await attachFile('input[type="file"]', textPath);
  const unsupportedMessage = await waitFor('document.querySelector("#compressor-error")?.textContent', 'unsupported file error');
  assert.match(unsupportedMessage, /Choose a video file/i);
  console.log('PASS error handling: non-video input is rejected with an accessible message.');

  await navigate('/thumbnail-maker');
  await attachFile('input[type="file"]', textPath);
  const thumbnailError = await waitFor('document.querySelector("#thumbnail-error")?.textContent', 'thumbnail non-video error');
  assert.match(thumbnailError, /Choose a video file/i);
  console.log('PASS thumbnail error handling: non-video input is rejected.');
  await attachFile('input[type="file"]', brokenVideoPath);
  const thumbnailDecodeError = await waitFor('document.querySelector("#thumbnail-error")?.textContent?.includes("could not decode")', 'thumbnail browser decode error');
  assert.ok(thumbnailDecodeError);
  const thumbnailErrorState = await evaluate(`(() => ({
    buttonDisabled: document.querySelector('button.primary-button').disabled,
    previewMounted: !!document.querySelector('.video-preview-wrap'),
    fileName: document.querySelector('.file-name')?.textContent ?? null,
    status: document.querySelector('#thumbnail-status')?.textContent ?? '',
  }))()`);
  assert.equal(thumbnailErrorState.buttonDisabled, true);
  assert.equal(thumbnailErrorState.previewMounted, false, 'Corrupt video preview and reading-duration label must be cleared.');
  assert.equal(thumbnailErrorState.fileName, null, 'Corrupt video must not leave a lingering filename label.');
  assert.equal(thumbnailErrorState.status, '');
  console.log('PASS thumbnail error handling: corrupt video decode error is shown, broken preview/label cleared and export is disabled.');

  await navigate('/video-compressor');
  await attachFile('input[type="file"]', brokenVideoPath);
  await waitFor('document.querySelector("#compressor-status")?.textContent?.includes("Ready")', 'invalid video selection');
  await click('button.primary-button');
  const invalidVideoError = await waitFor('document.querySelector("#compressor-error")?.textContent', 'FFmpeg unsupported or corrupt media error', 60_000);
  assert.ok(invalidVideoError.length > 10, 'FFmpeg errors must be shown to the user.');
  console.log('PASS compressor error handling: invalid video data produces an accessible error.');

  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.setBlockedURLs', { urls: ['*cdn.jsdelivr.net*'] });
  await navigate('/video-compressor');
  await attachFile('input[type="file"]', samplePath);
  await waitFor('document.querySelector("#compressor-status")?.textContent?.includes("Ready")', 'compressor CDN failure setup');
  await click('button.primary-button');
  const engineError = await waitFor('document.querySelector("#compressor-error")?.textContent', 'blocked FFmpeg engine load error');
  assert.match(engineError, /FFmpeg engine could not load/i);
  console.log('PASS compressor engine error handling: blocked CDN results in a clear retry message.');

  const cdnAssets = networkRequests.filter((request) => request.url.startsWith('https://cdn.jsdelivr.net/npm/@ffmpeg/core@'));
  assert.ok(cdnAssets.some((request) => request.url.endsWith('/ffmpeg-core.js')));
  assert.ok(cdnAssets.some((request) => request.url.endsWith('/ffmpeg-core.wasm')));
  const uploads = networkRequests.filter((request) => request.hasPostData || (['POST', 'PUT', 'PATCH'].includes(request.method) && new URL(request.url).origin === new URL(siteUrl).origin));
  assert.deepEqual(uploads, [], 'No browser page request uploaded a file or request body.');
  if (!process.env.PAGES_PREVIEW_URL) {
    assert.ok(serverRequests.every((request) => ['GET', 'HEAD'].includes(request.method)), 'No upload method reached the local static website.');
  }
  console.log('PASS local-only processing: FFmpeg core fetched from CDN; no video upload request was sent.');
  assert.deepEqual(pageErrors, [], `Browser JavaScript exceptions: ${pageErrors.join(' | ')}`);
  console.log('PASS browser runtime: no uncaught page JavaScript exceptions.');
} catch (error) {
  console.error('FAIL browser smoke test:', error);
  process.exitCode = 1;
} finally {
  try { socket?.close(); } catch { /* Already disconnected. */ }
  if (browser.exitCode === null) browser.kill();
  await Promise.race([once(browser, 'exit').catch(() => undefined), delay(5_000)]);
  if (server) await new Promise((resolveClose) => server.close(() => resolveClose()));
  try { rmSync(tempRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); }
  catch (error) { console.warn(`Could not remove browser test profile ${tempRoot}: ${error.message}`); }
}

function formatSize(size) {
  return size < 1024 * 1024 ? `${(size / 1024).toFixed(0)} KB` : `${(size / 1024 / 1024).toFixed(1)} MB`;
}
