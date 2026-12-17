import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/json-ld';
import { VideoCompressor } from '@/components/video-compressor';
import { pageMetadata } from '@/lib/site';
import { toolPageStructuredData } from '@/lib/structured-data';

const DESCRIPTION = 'Compress a video locally in your browser with FFmpeg WebAssembly. Choose a quality preset, view progress, and download the result without uploading your video.';

export const metadata: Metadata = pageMetadata({
  title: 'Free Video Compressor',
  description: DESCRIPTION,
  path: '/video-compressor',
});

const structuredData = toolPageStructuredData({
  name: 'Free Video Compressor',
  path: '/video-compressor',
  description: DESCRIPTION,
  browserRequirements: 'Requires JavaScript, WebAssembly, and an internet connection to download the FFmpeg engine from jsDelivr.',
  featureList: [
    'Compress video locally with FFmpeg WebAssembly',
    'Choose low, medium, or high quality presets',
    'Download the re-encoded MP4 result',
  ],
});

export default function VideoCompressorPage() {
  return (
    <div className="page-content tool-page">
      <JsonLd data={structuredData} />
      <header className="tool-intro">
        <p className="eyebrow">Tool 03 · Runs on your device</p>
        <h1>Video compressor</h1>
        <p>Re-encode a video in this browser tab with FFmpeg WebAssembly. Your selected video is processed locally and is never sent to our server.</p>
      </header>
      <VideoCompressor />
      <section className="content-section">
        <h2>How to use the compressor</h2>
        <ol className="instruction-list">
          <li>Select a video file. For best results, begin with a short clip under 200 MB.</li>
          <li>Choose Low, Medium, or High quality. Lower quality usually creates a smaller file.</li>
          <li>Start compression and keep this tab open until processing finishes.</li>
          <li>Preview or download the MP4 result. Compare its size and playback before deleting your original.</li>
        </ol>
        <h3>What the quality presets do</h3>
        <p>The presets aim for about 50% (Low), 70% (Medium), or 90% (High) of the source file’s average total bitrate. From that target the compressor reserves 128 kbps for AAC audio and sets the video stream to the remainder, never below 128 kbps. The output is encoded as H.264 (libx264, ultrafast preset, yuv420p) with AAC audio in an MP4 container and fast-start metadata for quicker playback.</p>
        <h3>When compression helps — and when it does not</h3>
        <p>Compression tends to help when the source is large for its duration, such as a high-bitrate screen recording, camera clip, or older export. A clip that is already efficiently compressed can lose detail or even grow when it is re-encoded at a high preset, because the fast encoder spends bits less efficiently. The result line always shows the output size next to the original so you can compare before replacing anything.</p>
        <h3>Privacy, compatibility and size limits</h3>
        <p>The video is read into browser memory and written to a temporary in-browser file system. It is not uploaded. The FFmpeg engine is loaded on demand from jsDelivr, so this tool needs an internet connection to initialize. The standard WebAssembly build has a hard input limit below 2 GB; memory use can be several times the file size, and compression is slow on many phones. Files above 200 MB show a warning; files at or above 1.8 GB are rejected.</p>
        <p>MP4/H.264 and AAC are requested for broad playback support. Input codecs vary; an unsupported codec, missing browser features, low memory, or blocked CDN can make processing fail. If that happens, the tool reports the error and keeps the original untouched.</p>
        <h3>If something goes wrong</h3>
        <ul>
          <li><strong>The engine will not load:</strong> check your internet connection, content blockers, and whether <code>cdn.jsdelivr.net</code> is reachable. Your selected video is not uploaded.</li>
          <li><strong>The video cannot be decoded:</strong> the WebAssembly build may not support that codec or container. Try an MP4/H.264 or WebM source.</li>
          <li><strong>A memory error appears or the tab stops responding:</strong> use a shorter or smaller file, close other tabs, or switch to a desktop browser.</li>
        </ul>
        <p>This tool loads <code>@ffmpeg/core</code> version <code>0.12.10</code> from jsDelivr. Its package metadata declares <strong>GPL-2.0-or-later</strong>. Review the <a href="https://www.gnu.org/licenses/old-licenses/gpl-2.0.html" rel="noreferrer">full GPL version 2 license</a>, the <a href="https://www.npmjs.com/package/@ffmpeg/core/v/0.12.10" rel="noreferrer">versioned core package and metadata</a>, and the <a href="https://github.com/ffmpegwasm/ffmpeg.wasm-core" rel="noreferrer">FFmpeg WebAssembly core build source</a>. The separately installed <code>@ffmpeg/ffmpeg</code> wrapper and <code>@ffmpeg/util</code> are MIT-licensed. A license link by itself does not establish that all corresponding-source and notice requirements for a distributed GPL build have been met.</p>
        <h3>Compressor FAQs</h3>
        <h4>Does compression upload my video?</h4><p>No. Video bytes are processed in this browser tab; the FFmpeg engine itself is fetched from jsDelivr when needed.</p>
        <h4>Will every compressed file be smaller?</h4><p>No. The result depends on the original encoding and selected quality; compare it with your original before replacing it.</p>
        <h4>Why might compression fail?</h4><p>Unsupported codecs, a blocked CDN request, or insufficient device memory can stop processing. Large videos can be slow and use substantial memory.</p>
        <h4>Why does the compressor need an internet connection?</h4><p>The FFmpeg engine is downloaded from jsDelivr when compression starts rather than bundled with the page, so you need network access at that point. The encoding itself then runs on your device.</p>
        <h4>Can I compress more than one video at a time?</h4><p>One compression runs per tab. Wait for the current job to finish or stop it before starting another, and keep the tab open while it works.</p>
        <h4>What happens if I press Stop?</h4><p>The in-browser engine is terminated, the result is discarded, and your original file is left untouched.</p>
        <div className="inline-links"><Link href="/video-calculator">Estimate bitrate and size</Link><Link href="/thumbnail-maker">Make a thumbnail</Link></div>
      </section>
    </div>
  );
}
