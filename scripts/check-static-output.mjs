#!/usr/bin/env node
/**
 * Validates the static export in out/ after `npm run build`.
 *
 * Checks internal links and asset references, required files, security headers,
 * page structure, and that build-only or sensitive files were not exported.
 *
 * Run: node scripts/check-static-output.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('out');

if (!fs.existsSync(outDir)) {
  console.error('out/ not found. Run `npm run build` first.');
  process.exit(1);
}

let failures = 0;

function fail(message) {
  failures += 1;
  console.error(`FAIL ${message}`);
}

function walk(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(fullPath));
    else files.push(fullPath);
  }
  return files;
}

const files = walk(outDir);
const htmlFiles = files.filter((file) => file.endsWith('.html'));

// 1. Required static files.
const requiredFiles = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'opengraph-image.png',
  'icon.png',
  'apple-icon.png',
  'favicon.ico',
  '_headers',
];
for (const relativePath of requiredFiles) {
  if (!fs.existsSync(path.join(outDir, relativePath))) {
    fail(`missing out/${relativePath}`);
  }
}

// 2. No source, secret, dependency, or build-only files in the export.
const forbiddenPatterns = [
  /(^|\/)\.env/i,
  /(^|\/)package\.json$/i,
  /(^|\/)pnpm-lock\.yaml$/i,
  /(^|\/)wrangler\.toml$/i,
  /\.(ts|tsx|map|pem|key|p12|pfx)$/i,
  /(^|\/)node_modules(\/|$)/i,
  /(^|\/)\.git(\/|$)/i,
];
for (const file of files) {
  const relativePath = path.relative(outDir, file).replaceAll('\\', '/');
  for (const pattern of forbiddenPatterns) {
    if (pattern.test(relativePath)) fail(`build-only or sensitive file exported: out/${relativePath}`);
  }
}

// 3. Security headers must reach the static export.
const headersPath = path.join(outDir, '_headers');
if (fs.existsSync(headersPath)) {
  const headers = fs.readFileSync(headersPath, 'utf8');
  const requiredHeaders = [
    'X-Content-Type-Options',
    'Referrer-Policy',
    'X-Frame-Options',
    'Strict-Transport-Security',
    'Content-Security-Policy',
    'Permissions-Policy',
  ];
  for (const header of requiredHeaders) {
    if (!headers.includes(header)) fail(`out/_headers is missing ${header}`);
  }
}

// 4. Internal links and asset references must resolve to an exported file.
function resolveInternalTarget(sourceFile, url) {
  const clean = url.split('#')[0].split('?')[0];
  if (!clean) return null; // Same-page anchor.
  if (/^[a-z][a-z0-9+.-]*:/i.test(clean) || clean.startsWith('//')) return null; // External or mailto/tel/data/blob.

  const baseDir = clean.startsWith('/') ? outDir : path.dirname(sourceFile);
  const relative = clean.startsWith('/') ? clean.replace(/^\/+/, '') : clean;
  let target = path.resolve(baseDir, relative);

  if (!target.startsWith(outDir)) return { escaped: true, target };

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    const indexPath = path.join(target, 'index.html');
    target = fs.existsSync(indexPath) ? indexPath : `${target}.html`;
  }
  if (!fs.existsSync(target) && !path.extname(target)) target = `${target}.html`;

  return { target, exists: fs.existsSync(target) };
}

const checkedReferences = new Set();
let referenceCount = 0;

for (const htmlFile of htmlFiles) {
  const html = fs.readFileSync(htmlFile, 'utf8');
  const relativeHtml = path.relative(outDir, htmlFile).replaceAll('\\', '/');

  for (const match of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    const url = match[1];
    const resolved = resolveInternalTarget(htmlFile, url);
    if (!resolved) continue;
    referenceCount += 1;
    if (resolved.escaped) {
      fail(`out/${relativeHtml} references a path outside the export: ${url}`);
      continue;
    }
    if (!resolved.exists) {
      const key = `${relativeHtml} -> ${url}`;
      if (!checkedReferences.has(key)) {
        checkedReferences.add(key);
        fail(`out/${relativeHtml} has a broken internal reference: ${url}`);
      }
    }
  }

  // 5. Every page needs exactly one h1 and an explicit language.
  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1Count !== 1) fail(`out/${relativeHtml} has ${h1Count} h1 elements (expected 1)`);
  if (!/<html[^>]+lang="[a-z-]+"/i.test(html)) fail(`out/${relativeHtml} is missing an html lang attribute`);

  // 6. No insecure subresources (mixed content) on an HTTPS site.
  for (const match of html.matchAll(/<(?:script|img|link|video|audio|source)[^>]+(?:src|href)="(http:\/\/[^"]+)"/gi)) {
    fail(`out/${relativeHtml} loads an insecure subresource: ${match[1]}`);
  }
}

// 7. Sitemap entries must map to exported pages.
const sitemapPath = path.join(outDir, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    let url;
    try {
      url = new URL(match[1]);
    } catch {
      fail(`sitemap contains an invalid URL: ${match[1]}`);
      continue;
    }
    const pagePath = decodeURIComponent(url.pathname).replace(/^\/+/, '').replace(/\/+$/, '');
    const candidates = pagePath
      ? [path.join(outDir, `${pagePath}.html`), path.join(outDir, pagePath, 'index.html')]
      : [path.join(outDir, 'index.html')];
    if (!candidates.some((candidate) => fs.existsSync(candidate))) {
      fail(`sitemap URL has no exported page: ${match[1]}`);
    }
  }
}

if (failures > 0) {
  console.error(`\n${failures} static output check(s) failed.`);
  process.exit(1);
}

console.log(
  `Static output checks passed: ${htmlFiles.length} HTML pages, ${referenceCount} internal references, ${files.length} files.`,
);
