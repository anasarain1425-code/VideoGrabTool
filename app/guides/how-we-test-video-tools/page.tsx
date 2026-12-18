import type { Metadata } from 'next';
import Link from 'next/link';
import { GuideShell, GuideToc } from '@/components/guide-shell';
import { getGuide } from '@/lib/guides';
import { pageMetadata } from '@/lib/site';

const guide = getGuide('/guides/how-we-test-video-tools');

export const metadata: Metadata = pageMetadata({
  title: guide.metaTitle,
  description: guide.description,
  path: guide.path,
  type: 'article',
});

export default function HowWeTestVideoToolsGuidePage() {
  return (
    <GuideShell guide={guide}>
      <GuideToc
        items={[
          { href: '#local-processing', label: 'How the tools process files locally' },
          { href: '#automated-checks', label: 'What the automated checks cover' },
          { href: '#browser-smoke-test', label: 'A closer look at the browser test' },
          { href: '#formats', label: 'Supported formats and browser requirements' },
          { href: '#known-limitations', label: 'Known limitations' },
          { href: '#what-we-do-not-claim', label: 'What we do not claim' },
        ]}
      />

      <div className="guide-callout">
        <strong>Scope of this page:</strong> it describes what the repository&apos;s scripts and documentation currently check. It is not a claim that every device, browser, or video file has been tested.
      </div>

      <section className="content-section" aria-labelledby="local-processing">
        <h2 id="local-processing">How the tools process files locally</h2>
        <p>The site is a static export. There is no application server, login, database, upload endpoint, or API route handling your video. Each tool does its work inside the current browser tab.</p>
        <ul>
          <li><strong>Calculator:</strong> the optional file picker reads the file&apos;s size and asks the browser for its duration through a temporary video element. If the duration cannot be read, you can type it in. The arithmetic then runs in JavaScript. Nothing is uploaded, and manual calculations work without choosing a file.</li>
          <li><strong>Thumbnail maker:</strong> the selected video is opened through a temporary browser URL and decoded by the browser&apos;s native video support. The tool seeks to the chosen time, draws that frame onto a canvas at the selected dimensions, and exports the canvas as a JPEG or PNG. Temporary object URLs are released when you replace the file or leave the page.</li>
          <li><strong>Compressor:</strong> the video is read into browser memory and written into FFmpeg&apos;s temporary in-browser file system. FFmpeg WebAssembly decodes and re-encodes it on your device. The engine itself, <code>ffmpeg-core.js</code> and <code>ffmpeg-core.wasm</code>, is fetched from jsDelivr when compression starts. Those are code files, not video data; the selected video is not sent to the CDN or this site.</li>
        </ul>
        <p>The browser test described below records network requests during a run and checks that no page request uses an upload method or carries post data.</p>
      </section>

      <section className="content-section" aria-labelledby="automated-checks">
        <h2 id="automated-checks">What the automated checks cover</h2>
        <p>These are the project&apos;s actual scripts. They are run from the repository root after installing dependencies; the browser-based checks need a production build in <code>out/</code> first. The README documents the same commands for local development.</p>
        <div className="table-scroll" role="region" aria-label="Automated checks, commands, and what each verifies" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Check</th>
                <th scope="col">Command</th>
                <th scope="col">What it verifies</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Unit tests</th>
                <td><code>npm run test</code></td>
                <td>Tests the calculator&apos;s arithmetic and input validation (bitrate from size, size from bitrate, rejection of zero, negative, and non-finite values, and duration formatting). Also runs fixture-based tests showing that the server/client boundary checker catches a forbidden import and allows one inside an API route handler.</td>
              </tr>
              <tr>
                <th scope="row">TypeScript</th>
                <td><code>npm run typecheck</code></td>
                <td>Runs <code>tsc --noEmit</code> across the project.</td>
              </tr>
              <tr>
                <th scope="row">Lint</th>
                <td><code>npm run lint</code></td>
                <td>Runs ESLint across the project.</td>
              </tr>
              <tr>
                <th scope="row">Production build</th>
                <td><code>npm run build</code></td>
                <td>Runs the server/client boundary check, then builds the static Next.js export into <code>out/</code>. The boundary check scans client components for imports that reach server-only modules.</td>
              </tr>
              <tr>
                <th scope="row">Metadata check</th>
                <td><code>npm run check:metadata</code></td>
                <td>After a build: checks titles, descriptions, canonical URLs, Open Graph tags, and Twitter tags for every indexable route; checks that titles are unique; parses the JSON-LD on tool and guide pages; checks that the 404 page is <code>noindex</code>; verifies sitemap coverage and <code>robots.txt</code>; and checks the social image dimensions and size.</td>
              </tr>
              <tr>
                <th scope="row">Static output check</th>
                <td><code>npm run check:output</code></td>
                <td>After a build: checks that required files exist and build-only or sensitive files were not exported; checks security headers and CSP values and that the exported headers match <code>public/_headers</code>; confirms every internal link and asset resolves; verifies each page has one <code>h1</code> and an explicit language; rejects insecure subresources; and confirms every sitemap URL maps to an exported page.</td>
              </tr>
              <tr>
                <th scope="row">Consent regression</th>
                <td><code>npm run test:consent</code></td>
                <td>After a build, drives an installed Chrome or Edge against the local export while intercepting Google Analytics requests with a local mock. It covers the default state, accept and reject persistence, reloads, keyboard behavior, malformed stored values, read-only or failing storage, cross-tab changes, and layout at a 320 px width and a 200% zoom equivalent. No request reaches Google; the test is mock-based rather than a live-network check.</td>
              </tr>
              <tr>
                <th scope="row">Browser smoke test</th>
                <td><code>npm run test:browser</code></td>
                <td>After a build, exercises all three tools end to end in a real Chromium-based browser. It also needs an installed Chrome or Edge, and the compressor portion needs an internet connection to reach jsDelivr. Details are below.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="content-section" aria-labelledby="browser-smoke-test">
        <h2 id="browser-smoke-test">A closer look at the browser test</h2>
        <p><code>scripts/browser-smoke.mjs</code> serves the built <code>out/</code> directory from a local HTTP server (or uses a local Wrangler preview URL when <code>PAGES_PREVIEW_URL</code> is set), launches an installed Chrome or Edge in headless mode, and controls it through the browser&apos;s DevTools protocol.</p>
        <h3>A real generated video sample</h3>
        <p>The script does not ship a stock sample file. It opens the site, uses a canvas and the browser&apos;s <code>MediaRecorder</code> to generate a short, high-bitrate WebM clip with moving, noisy frames, downloads it, and uses that file as the input for the three tool checks.</p>
        <h3>Calculator</h3>
        <p>The test uploads the generated clip and waits for its duration and size to be read. It then enters 120 seconds, 250 MB, a 100 MB target size, and a 5 Mbps target bitrate, expecting the three results to show 16.67 Mbps, 6.67 Mbps, and 75 MB. It also selects a text file to confirm the calculator shows an error, clears the previous filename and file-derived inputs, invalidates stale results, and still accepts manual values afterward.</p>
        <h3>Thumbnail maker</h3>
        <p>The test switches the browser to a 390 × 844 mobile viewport, uploads the clip, waits for a playable preview, creates a thumbnail at the default settings, and checks that the preview is a 1280 × 720 image, that the page does not overflow horizontally, and that the downloaded file is non-empty. It also checks that a text file is rejected and that a corrupt WebM file shows a decode error, clears the broken preview and filename, disables export, and leaves no stale status message.</p>
        <h3>Compressor</h3>
        <p>The test uploads the clip, checks that three quality options exist, selects Low, and starts compression. It waits for the progress bar and for a completion status or an explicit error. It checks that progress was visible during the run, that the result preview is a playable <code>blob:</code> video with real dimensions and advancing playback time, that the MP4 download is non-empty, and that the Low preset reduced this particular high-bitrate sample. It also checks that the compressor page does not overflow at the mobile viewport.</p>
        <h3>Errors, network requests, and runtime</h3>
        <p>The script confirms that a text file and invalid video data produce visible compressor errors, and that blocking <code>cdn.jsdelivr.net</code> causes a clear engine-load error. It records network requests and asserts that the FFmpeg core JavaScript and WebAssembly files were requested from jsDelivr, that no page request used an upload method or carried post data, and that the local static server received only GET or HEAD requests. Finally, it fails if the page produced any uncaught JavaScript exceptions.</p>
        <h3>What this test does not establish</h3>
        <p>It runs one short generated clip through one Chromium-based browser on one machine. It is not a codec matrix, a performance benchmark, or a substitute for testing on Safari, Firefox, physical phones, or your own files. The compressor portion also depends on an internet connection because it loads the FFmpeg core from jsDelivr.</p>
      </section>

      <section className="content-section" aria-labelledby="formats">
        <h2 id="formats">Supported formats and browser requirements</h2>
        <div className="table-scroll" role="region" aria-label="Inputs, dependencies, and outputs for each tool" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Tool</th>
                <th scope="col">Input</th>
                <th scope="col">What it depends on</th>
                <th scope="col">Output</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Calculator</th>
                <td>Optionally a file whose type starts with <code>video/</code>; manual entry always works</td>
                <td>File size and the browser&apos;s ability to read duration metadata</td>
                <td>Numbers on the page</td>
              </tr>
              <tr>
                <th scope="row">Thumbnail maker</th>
                <td>A video your browser can decode</td>
                <td>Browser video decoding and canvas support</td>
                <td>JPEG or PNG at 64 to 3,840 pixels per side, up to 16 megapixels</td>
              </tr>
              <tr>
                <th scope="row">Compressor</th>
                <td>A video file the FFmpeg WebAssembly build can decode, under 1.8 GB</td>
                <td>WebAssembly, enough memory, and network access to jsDelivr for the engine</td>
                <td>MP4 with H.264 yuv420p video and AAC audio at 128 kbps when audio is present</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>The project README describes MP4/H.264 and WebM as the most widely supported inputs, but that is a practical starting point rather than a guarantee. Some MOV, MKV, AVI, or unusual codec files may not open. Desktop and mobile browsers differ in which codecs they include, and the FFmpeg WebAssembly build has its own decoder list that does not exactly match any browser&apos;s. If a file fails, try a current version of another major browser for the browser-decoded tools, or re-export the clip as MP4/H.264 or WebM from an editor.</p>
      </section>

      <section className="content-section" aria-labelledby="known-limitations">
        <h2 id="known-limitations">Known limitations</h2>
        <ul>
          <li><strong>No universal codec support.</strong> Input decoding depends on the browser (calculator duration and thumbnail maker) or, for the compressor, on the FFmpeg WebAssembly build it loads. Unsupported or corrupt files produce an error instead of a result.</li>
          <li><strong>Compression is not guaranteed to shrink a file.</strong> Re-encoding with the fast ultrafast preset can produce a file about the same size as the source, or larger, especially when the source is already efficiently compressed. The tool shows both sizes so you can compare.</li>
          <li><strong>Memory and file size limits.</strong> The compressor warns at 200 MB and rejects files at or above 1.8 GB. WebAssembly memory use can be several times the input size, so low-memory devices may fail earlier. Thumbnail exports are capped at 16 megapixels and 3,840 pixels per side.</li>
          <li><strong>The compressor is slower than native software.</strong> It uses a single-threaded FFmpeg core, so expect long waits for long or high-resolution clips, and keep the tab open. Only one compression runs per tab at a time.</li>
          <li><strong>The compressor needs a network connection to start.</strong> The engine is loaded from jsDelivr on demand. It does not upload the video, but a blocked CDN or an offline connection prevents processing.</li>
          <li><strong>Scope.</strong> These are focused utilities, not a video editor. They do not download videos from other sites, do not batch-process files, and the compressor does not trim, resize, crop, or add subtitles. Prepare the clip first, then compress it.</li>
          <li><strong>Browser coverage.</strong> The automated browser checks run in an installed Chromium-based Chrome or Edge. Safari, Firefox, and physical mobile devices are not part of that automated run, and results can differ with codec availability, memory, and device performance.</li>
        </ul>
      </section>

      <section className="content-section" aria-labelledby="what-we-do-not-claim">
        <h2 id="what-we-do-not-claim">What we do not claim</h2>
        <p>Being specific about limits is part of making a useful tool. We do not claim that:</p>
        <ul>
          <li>every video file will open, decode, or compress successfully;</li>
          <li>compression will always make a file smaller or preserve its quality;</li>
          <li>every browser, operating system, or phone has been tested;</li>
          <li>the tools support editing features they do not have;</li>
          <li>platform specifications in our guides are permanent. They reflect the official documentation we checked on the date shown on each dated guide.</li>
        </ul>
        <p>When a tool or guide changes, the tests and documentation are meant to change with it. If you find a file that fails, a broken link, or a guide that is out of date, the <Link href="/contact">contact page</Link> is the place to report it.</p>
        <div className="inline-links">
          <Link href="/video-calculator">Try the calculator</Link>
          <Link href="/thumbnail-maker">Try the thumbnail maker</Link>
          <Link href="/video-compressor">Try the compressor</Link>
        </div>
      </section>
    </GuideShell>
  );
}
