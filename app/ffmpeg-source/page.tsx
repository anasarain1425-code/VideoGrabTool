import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'FFmpeg WebAssembly Source Information',
  description: 'Version, integrity and upstream source-provenance information for the FFmpeg WebAssembly engine used by VideoGrabTool.',
  path: '/ffmpeg-source',
});

export default function FFmpegSourcePage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Source information</p>
      <h1>FFmpeg WebAssembly source information</h1>
      <p className="lead-copy">This page documents what we can verify about the runtime downloaded by the video compressor, and what remains unknown.</p>
      <section className="content-section">
        <h2>Published runtime artifact</h2>
        <ul>
          <li>Package: <code>@ffmpeg/core</code>, version <code>0.12.10</code> (single-threaded UMD runtime).</li>
          <li>License declared in npm metadata: <code>GPL-2.0-or-later</code>.</li>
          <li>CDN path used by the application: <code>https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd</code>.</li>
          <li>Official package archive: <a href="https://registry.npmjs.org/@ffmpeg/core/-/core-0.12.10.tgz" rel="noreferrer">core-0.12.10.tgz</a>.</li>
          <li>Archive SHA-512 integrity from npm registry metadata: <code>sha512-dzNplnn2Nxle2c2i2rrDhqcB19q9cglCkWnoMTDN9Q9l3PvdjZWd1HfSPjCNWc/p8Q3CT+Es9fWOR0UhAeYQZA==</code>.</li>
        </ul>
      </section>
      <section className="content-section">
        <h2>Upstream source and build references</h2>
        <p>The package metadata points to the <a href="https://github.com/ffmpegwasm/ffmpeg.wasm" rel="noreferrer">ffmpeg.wasm monorepo</a>. Its currently published metadata identifies the version and GPL license but does not identify a source commit. The project’s former <a href="https://github.com/ffmpegwasm/ffmpeg.wasm-core" rel="noreferrer">ffmpeg.wasm-core repository</a> is archived; its <a href="https://github.com/ffmpegwasm/ffmpeg.wasm-core/tree/n4.3.1-wasm" rel="noreferrer">n4.3.1-wasm source tree</a> and <a href="https://github.com/ffmpegwasm/ffmpeg.wasm-core/tree/n4.3.1-wasm/wasm/build-scripts" rel="noreferrer">build scripts</a> are useful upstream references only.</p>
        <p><strong>We have not verified that this archived tag is the exact source revision used to produce core 0.12.10.</strong> The npm package archive checksum above authenticates that package artifact; it is not a corresponding-source checksum. No source archive is presented here as an exact match.</p>
      </section>
      <section className="content-section">
        <h2>Build options and included libraries</h2>
        <p>The package declares the resulting core GPL-2.0-or-later, which is evidence of its license classification. We have not verified the exact configure flags, enabled codecs, linked external libraries, their source revisions, or all copyright/license notices for the published binary. Upstream build files from a different, mutable or archived revision must not be treated as proof of the settings used for this artifact.</p>
        <p>Consequently, the complete corresponding source and full third-party notice set remain unverified. A definitive source offer requires the package publisher’s exact source revision and build inputs or an independently reproducible build matched to the published artifact.</p>
      </section>
      <section className="content-section">
        <h2>License text</h2>
        <p><a href="https://www.gnu.org/licenses/old-licenses/gpl-2.0.html" rel="noreferrer">GNU GPL version 2 license text</a>. The core package specifies GPL-2.0-or-later. The JavaScript wrapper and utility package are MIT-licensed separately; see the <Link href="/open-source-notices">open-source notices</Link>.</p>
      </section>
    </article>
  );
}
