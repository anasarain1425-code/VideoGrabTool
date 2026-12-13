import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Open-Source Notices',
  description: 'Third-party software notices and license information for VideoGrabTool.',
  path: '/open-source-notices',
});

export default function OpenSourceNoticesPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Third-party software</p>
      <h1>Open-source notices</h1>
      <p className="lead-copy">VideoGrabTool uses third-party open-source software. This page identifies the packages we have verified from package metadata. The FFmpeg core is fetched on demand from jsDelivr when you start compression.</p>
      <section className="content-section">
        <h2>FFmpeg WebAssembly core</h2>
        <p><code>@ffmpeg/core</code> version <code>0.12.10</code> declares <strong>GNU GPL version 2 or later (GPL-2.0-or-later)</strong> in its published npm metadata. Its npm package archive includes the runtime distribution but not an independently verifiable source revision or full build recipe.</p>
        <p>Package author metadata names Jerome Wu. FFmpeg is developed by the FFmpeg project and its contributors; copyright notices for FFmpeg and any included external libraries belong to their respective holders and must be retained from the corresponding source distribution.</p>
        <p><a href="https://www.gnu.org/licenses/old-licenses/gpl-2.0.html" rel="noreferrer">Read the full GNU GPL version 2 text</a>. The package allows “or later,” so the applicable license version may be GPL version 2 or a later version under its terms.</p>
        <p>Package and artifact verification: <a href="https://www.npmjs.com/package/@ffmpeg/core/v/0.12.10" rel="noreferrer">versioned npm package metadata</a>; <a href="https://registry.npmjs.org/@ffmpeg/core/-/core-0.12.10.tgz" rel="noreferrer">official npm package archive</a>. The archive’s registry SHA-512 integrity is <code>sha512-dzNplnn2Nxle2c2i2rrDhqcB19q9cglCkWnoMTDN9Q9l3PvdjZWd1HfSPjCNWc/p8Q3CT+Es9fWOR0UhAeYQZA==</code>. This checksum identifies the npm package archive, not a source archive.</p>
        <p>The WebAssembly core is fetched from jsDelivr at <code>cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd</code>. The site’s application code and these GPL-licensed runtime files are separate packages; this notice does not decide whether all distribution obligations have been met.</p>
        <p><strong>Source verification status:</strong> the published package metadata does not expose a <code>gitHead</code> or immutable source commit. The public <a href="https://github.com/ffmpegwasm/ffmpeg.wasm-core" rel="noreferrer">FFmpeg WebAssembly core repository</a> is archived, and available upstream build information is not proven to correspond exactly to this npm artifact. We therefore cannot claim that an exact corresponding source archive or full set of build-time external-library notices has been verified.</p>
      </section>
      <section className="content-section">
        <h2>FFmpeg JavaScript packages</h2>
        <ul>
          <li><code>@ffmpeg/ffmpeg</code> 0.12.15 — MIT, per published package metadata.</li>
          <li><code>@ffmpeg/util</code> 0.12.2 — MIT, per published package metadata.</li>
        </ul>
        <p>These JavaScript packages are distinct from the GPL-licensed core described above.</p>
      </section>
      <section className="content-section">
        <h2>Other production dependencies</h2>
        <p>Application dependencies use their respective upstream licenses. The full dependency graph can change with package updates; this page is not a complete license inventory for every transitive build-time package. License files shipped by each dependency remain authoritative for that dependency.</p>
      </section>
    </article>
  );
}
