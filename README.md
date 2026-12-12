# VideoGrabTool

Free browser-based utilities for everyday video tasks. The static site uses Next.js App Router and exports HTML, CSS, JavaScript, and assets for Cloudflare Pages. Video files are read and processed in the browser.

## Available tools

- **Video size and bitrate calculator**: optionally reads a local file’s size and duration, estimates average total bitrate, calculates bitrate for a desired size, and estimates file size from a target bitrate.
- **Video thumbnail maker and resizer**: captures a frame from a browser-playable local video, crops or fits it to common or custom dimensions, and downloads JPEG or PNG.
- **Video compressor**: re-encodes a selected video locally with a single-thread FFmpeg WebAssembly core. It offers Low, Medium, and High quality presets, progress, cancellation, playback preview, and MP4 download. The core is fetched on demand from pinned jsDelivr package URLs; video data is not sent to the CDN or this site.

## Local development

Requirements: Node.js 20.9 or newer and pnpm 10.33.4.

```bash
pnpm install
pnpm dev
```

## Quality checks

```bash
pnpm test
pnpm test:browser # requires an installed Chrome or Edge; set BROWSER_PATH if needed
pnpm typecheck
pnpm lint
pnpm build
pnpm preview:pages
```

`pnpm build` runs the server/client boundary check and creates the static export in `out/`. `pnpm preview:pages` serves that export locally using Wrangler. No database, API credentials, environment variables, or paid APIs are required to build the browser tools.

## Cloudflare Pages settings

- Framework preset: **Next.js (Static HTML Export)**
- Build command: `pnpm build`
- Build output directory: `out`
- Build environment: Node.js 22 or newer; pnpm 10.33.4 via Corepack

Connecting a GitHub repository enables automatic builds. The root `wrangler.toml` declares the static output directory for Pages tooling. The Pages Git connection and custom domain still need to be configured in the Cloudflare dashboard; this repository does not deploy itself.

Cloudflare Pages static hosting has no application server or API routes. The previous downloader, login, database, and payment source is retained under `legacy/` for reference and is excluded from the static build. It is not part of the new website.

## Local file handling

The calculator reads file metadata in the current tab. The thumbnail maker decodes a chosen file using browser media APIs and draws the selected frame to a canvas. The compressor uses FFmpeg WebAssembly in a worker and fetches its engine from jsDelivr only when compression starts. These tools do not upload video files. Browser codec support and available memory vary by device; custom thumbnail exports are limited to 16 megapixels. Compression is memory intensive; files over 200 MB trigger a warning and files at or above 1.8 GB are rejected.

The FFmpeg wrapper is MIT licensed; the pinned `@ffmpeg/core` WebAssembly build is GPL-2.0-or-later and includes separately licensed codecs. See the [FFmpeg WebAssembly source and licensing notes](https://github.com/ffmpegwasm/ffmpeg.wasm#license) and [core build source](https://github.com/ffmpegwasm/ffmpeg.wasm-core). The core is loaded from jsDelivr at runtime rather than copied into `out/`, which also avoids Cloudflare Pages' per-file asset limit.

## Privacy and contact

See the [Privacy Policy](/privacy), [Cookie Policy](/cookies), [Terms of Use](/terms), [About](/about), and [Contact](/contact) pages. Contact: support@videograbtool.com.
