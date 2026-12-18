# VideoGrabTool

Free browser-based utilities for everyday video tasks. The static site uses Next.js App Router and exports HTML, CSS, JavaScript, and assets for Cloudflare Pages. Video files are read and processed in the browser.

## Available tools

- **Video size and bitrate calculator**: optionally reads a local file's size and duration, estimates average total bitrate, calculates bitrate for a desired size, and estimates file size from a target bitrate.
- **Video thumbnail maker and resizer**: captures a frame from a browser-playable local video, crops or fits it to common or custom dimensions, and downloads JPEG or PNG.
- **Video compressor**: re-encodes a selected video locally with a single-thread FFmpeg WebAssembly core. It offers Low, Medium, and High quality presets, progress, cancellation, playback preview, and MP4 download. The core is fetched on demand from pinned jsDelivr package URLs; video data is not sent to the CDN or this site.

## Local development

Requirements: Node.js 22 or newer. The browser and consent checks use the built-in `WebSocket` client and `import.meta.dirname`, which are supported in Node.js 22. The repository pins pnpm 10.33.4 through the `packageManager` field; npm also runs the same scripts.

With pnpm through Corepack:

```bash
corepack pnpm install
corepack pnpm dev
```

Or with npm:

```bash
npm install
npm run dev
```

The development server listens on port 13000 (`http://localhost:13000`).

## Quality checks

```bash
corepack pnpm test
corepack pnpm test:browser # requires an installed Chrome or Edge; set BROWSER_PATH if needed
corepack pnpm test:consent # requires the built export and an installed Chrome or Edge
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm build
corepack pnpm check:metadata
corepack pnpm check:output
```

`build` runs the server/client boundary check and writes the static export to `out/`. `test:browser` also needs that export and an internet connection, because the compressor fetches its FFmpeg engine from jsDelivr. `test:consent` needs the export and a Chrome or Edge installation; it serves the export locally and intercepts Google's analytics endpoints, so it sends no request to Google. `check:metadata` and `check:output` validate the export and must run after `build`.

No database, API credentials, environment variables, or paid APIs are required to build the browser tools.

## Cloudflare Pages settings

- Framework preset: **Next.js (Static HTML Export)**
- Build command: `corepack pnpm build` (or `npm run build`)
- Build output directory: `out`
- Build environment: Node.js 22 or newer; pnpm 10.33.4 via Corepack

Connecting a GitHub repository enables automatic builds. The root `wrangler.toml` declares the static output directory for Pages tooling. The Pages Git connection, custom domains, and host-level redirects are configured in the Cloudflare dashboard; this repository does not deploy itself. The apex `https://videograbtool.com` is served by the `videograbtool` Pages project, `www.videograbtool.com` redirects permanently (301) to the apex with the path and query string preserved, and plain HTTP requests redirect to HTTPS.

Cloudflare Pages static hosting has no application server or API routes. The previous downloader, login, database, and payment source is retained under `legacy/` for reference and is excluded from the static build. It is not part of the new website.

`public/_headers` supplies `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Strict-Transport-Security`, a narrow `Content-Security-Policy`, and `Permissions-Policy` headers. `out/404.html` is served automatically for unknown paths. The host-level `www` to apex redirect is a Cloudflare Redirect Rule rather than a `_redirects` entry, because Cloudflare Pages `_redirects` matches paths rather than hostnames. Cloudflare also normalizes `/about/` and `/about.html` to `/about` with a 308 redirect, so each page has a single canonical URL.

## Local file handling

The calculator reads file metadata in the current tab. The thumbnail maker decodes a chosen file using browser media APIs and draws the selected frame to a canvas. The compressor uses FFmpeg WebAssembly in a worker and fetches its engine from jsDelivr only when compression starts. These tools do not upload video files. Browser codec support and available memory vary by device; custom thumbnail exports are limited to 16 megapixels. Compression is memory intensive; files over 200 MB trigger a warning and files at or above 1.8 GB are rejected.

The FFmpeg wrapper is MIT licensed; the pinned `@ffmpeg/core` WebAssembly build is GPL-2.0-or-later and includes separately licensed codecs. See the [FFmpeg WebAssembly source and licensing notes](https://github.com/ffmpegwasm/ffmpeg.wasm#license) and [core build source](https://github.com/ffmpegwasm/ffmpeg.wasm-core). The core is loaded from jsDelivr at runtime rather than copied into `out/`, which also avoids Cloudflare Pages' per-file asset limit.

## Browser requirements and known limitations

- The calculator and thumbnail maker depend on the codecs the browser can decode. MP4/H.264 and WebM are the most widely supported; some MOV, MKV, AVI, or unusual codec files may not open.
- The compressor requires WebAssembly. It uses a single-threaded FFmpeg core, so it is slower than a native encoder.
- Compression memory use can be several times the input size. Files at or above 200 MB show a warning, files at or above 1.8 GB are rejected, and low-memory devices may stop earlier.
- The FFmpeg engine is downloaded from jsDelivr on demand, so compression requires an internet connection and a network that allows `cdn.jsdelivr.net`. Video bytes are not sent to the CDN.
- A browser-based encode does not guarantee a smaller file. Compare the result with the original before deleting it.

## Troubleshooting

- **The FFmpeg engine could not load**: check the internet connection, content blockers, and whether `cdn.jsdelivr.net` is reachable. The selected video is not uploaded.
- **The video cannot be decoded**: the browser or the WebAssembly build does not support that codec or container. Try an MP4/H.264 or WebM source.
- **A memory error appears or the tab stops responding**: use a shorter or smaller file, close other tabs, or try a desktop browser.
- **`www.videograbtool.com` does not redirect**: the apex domain is the canonical host, and the `www` hostname reaches it through a Cloudflare Redirect Rule and Pages custom-domain attachment. If the redirect stops working, check the zone's Redirect Rules and the Pages project's custom domains in the Cloudflare dashboard; this repository cannot change DNS.
- **A route returns 404 on a static host**: the export uses extensionless routes such as `/about`. Cloudflare Pages serves `about.html` for `/about` automatically; a host without that behavior needs equivalent routing rules.

## Privacy and contact

The site can load Google Analytics 4 for aggregate usage measurement, but only after a visitor selects **Accept Analytics**; analytics is off by default. The site does not currently display advertisements or load ad scripts. The [Privacy Policy](/privacy) and [Cookie Policy](/cookies) describe the analytics choice, local-only video processing, and the current advertising status. See also the [Terms of Use](/terms), [About](/about), and [Contact](/contact) pages. Contact: support@videograbtool.com.
