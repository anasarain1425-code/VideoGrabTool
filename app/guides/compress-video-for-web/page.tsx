import type { Metadata } from 'next';
import Link from 'next/link';
import { GuideShell, GuideToc } from '@/components/guide-shell';
import { getGuide } from '@/lib/guides';
import { pageMetadata } from '@/lib/site';

const guide = getGuide('/guides/compress-video-for-web');

export const metadata: Metadata = pageMetadata({
  title: guide.metaTitle,
  description: guide.description,
  path: guide.path,
  type: 'article',
});

export default function CompressVideoForWebGuidePage() {
  return (
    <GuideShell guide={guide}>
      <GuideToc
        items={[
          { href: '#what-browser-compression-means', label: 'What browser-based compression means' },
          { href: '#how-the-compressor-works', label: 'How this compressor builds its output' },
          { href: '#quality-presets', label: 'Quality presets and what they change' },
          { href: '#codecs-and-compatibility', label: 'Codecs, containers, and compatibility' },
          { href: '#when-compression-helps', label: 'When compression helps, and when it can backfire' },
          { href: '#limits-and-troubleshooting', label: 'Limits and troubleshooting' },
          { href: '#web-workflow', label: 'A practical workflow for web video' },
        ]}
      />

      <section className="content-section" aria-labelledby="what-browser-compression-means">
        <h2 id="what-browser-compression-means">What browser-based compression means</h2>
        <p>Compressing a video for the web usually means <strong>re-encoding</strong> it: decoding the original frames and audio, then encoding them again with fewer bits. It is different from zipping a file, which only removes redundancy without touching the picture, and different from changing a file extension, which does not change the encoding at all.</p>
        <p>Re-encoding is lossy. The goal is to remove detail viewers are unlikely to notice at the size the video will be watched, while keeping the picture clean enough and the file small enough for its destination.</p>
        <p>On this site, the compression runs inside the browser tab using FFmpeg compiled to WebAssembly. The video is read from your device into the tab&apos;s memory and a temporary in-browser file system; it is not uploaded. The FFmpeg engine files are downloaded from jsDelivr when compression starts, so an internet connection is required at that point. The video itself is not sent to jsDelivr or to this site.</p>
      </section>

      <section className="content-section" aria-labelledby="how-the-compressor-works">
        <h2 id="how-the-compressor-works">How this compressor builds its output</h2>
        <p>The <Link href="/video-compressor">video compressor</Link> uses a single-threaded <code>@ffmpeg/core</code> 0.12.10 WebAssembly build. It first reads the duration of your source, then calculates the source&apos;s average total bitrate from its byte size and duration. It budgets the output from that number:</p>
        <ul>
          <li>The <strong>Low</strong>, <strong>Medium</strong>, and <strong>High</strong> presets aim for about 50%, 70%, or 90% of the source&apos;s average total bitrate.</li>
          <li><strong>128 kbps</strong> is reserved for AAC audio.</li>
          <li>The video stream receives the remainder, but never less than 128 kbps.</li>
        </ul>
        <div className="formula-card"><code>video bitrate = max(128 kbps, source total bitrate × preset ratio − 128 kbps)</code></div>
        <p>The encode writes H.264 video with the libx264 encoder using its ultrafast preset and yuv420p pixel format, plus AAC audio at 128 kbps when the source has an audio stream. The container is MP4 with its index moved to the front for faster start of playback. Rate control caps the video at its target bitrate with a two-second buffer. Only the first video stream and the first optional audio stream are mapped; subtitles, data streams, and other tracks are dropped.</p>
        <p>Because the formula reserves 128 kbps for audio whether or not the source actually has an audio stream, a silent clip may land below its nominal target. The result panel always shows the output size beside the original and reports the percentage smaller or larger, so the real outcome is visible before you download. Preview the result before deleting the original.</p>
      </section>

      <section className="content-section" aria-labelledby="quality-presets">
        <h2 id="quality-presets">Quality presets and what they change</h2>
        <div className="table-scroll" role="region" aria-label="Quality preset targets and trade-offs" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Preset</th>
                <th scope="col">Target total bitrate</th>
                <th scope="col">Best for</th>
                <th scope="col">Watch for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Low</th>
                <td>About 50% of the source average</td>
                <td>High-bitrate camera clips and screen recordings where a smaller file matters most</td>
                <td>Softened detail and visible blocking in busy scenes; check faces and on-screen text</td>
              </tr>
              <tr>
                <th scope="row">Medium (default)</th>
                <td>About 70% of the source average</td>
                <td>A balance of size and detail for most clips</td>
                <td>Still a lossy re-encode; inspect motion-heavy scenes</td>
              </tr>
              <tr>
                <th scope="row">High</th>
                <td>About 90% of the source average</td>
                <td>Clips where detail matters more than size</td>
                <td>Output can be nearly as large as the source, or larger, especially if the source is already efficiently compressed</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Presets are ratios, not fixed bitrates. A 40 Mbps source at Low targets around 20 Mbps; an 800 kbps source at Low targets around 400 kbps. The 128 kbps video floor also means very low-bitrate files cannot shrink proportionally. A 200 kbps source with audio, for example, would request 128 kbps for video plus 128 kbps for audio under any preset, which is already more than the source&apos;s total bitrate. That is why the actual output size is always displayed next to the original.</p>
      </section>

      <section className="content-section" aria-labelledby="codecs-and-compatibility">
        <h2 id="codecs-and-compatibility">Codecs, containers, and compatibility</h2>
        <p>A <strong>container</strong> is the wrapper: MP4, WebM, MOV, and MKV hold video and audio streams along with timing and metadata. A <strong>codec</strong> is how a stream is compressed: H.264 and H.265/HEVC are common video codecs, while AAC, Opus, and MP3 are common audio codecs. Compatibility depends on both. A file can be named <code>.mp4</code> and still contain a codec that a given player cannot decode.</p>
        <p>The compressor&apos;s output is deliberately conservative: H.264 video in yuv420p with AAC audio inside an MP4. That combination is widely supported by browsers, phones, editors, and video platforms. It is not a promise that every device or website will accept the file, so test playback in the environment where it will be used.</p>
        <p>Input is a different question. The FFmpeg WebAssembly build can decode many common formats, but not every codec or container. Common MP4, WebM, and MOV files with widely used codecs are the safest starting point. A file that plays in your browser may still fail in the compressor if the FFmpeg WebAssembly build the compressor loads lacks the decoder, and a file that the <Link href="/thumbnail-maker">thumbnail maker</Link> cannot preview may still be accepted by the compressor.</p>
        <p>Output settings also simplify the source. Only one video stream and at most one audio stream are kept, subtitles and data tracks are removed, the output pixel format is 8-bit 4:2:0, and audio is re-encoded to AAC at 128 kbps. Sources that rely on multiple audio tracks, subtitles, alpha transparency, or high-bit-depth and HDR color will not carry those features through unchanged. Check the output if any of them matter.</p>
      </section>

      <section className="content-section" aria-labelledby="when-compression-helps">
        <h2 id="when-compression-helps">When compression helps, and when it can backfire</h2>
        <p>Compression usually helps when the source is large for its duration and resolution: camera originals, high-bitrate screen recordings, old exports, or clips that were never optimized for sharing. Lowering the bitrate target in those cases removes detail that may be invisible at normal viewing sizes.</p>
        <p>It is less likely to help when the source is already efficiently encoded at a modest bitrate. This compressor uses libx264&apos;s ultrafast preset, which trades compression efficiency for speed. The same target bitrate therefore yields lower quality than a slower encoder would achieve, and the High preset can produce a file nearly the same size as the source, or larger, while still losing some detail. Use Low or Medium for most web compression, and compare the result with the original.</p>
        <p>Compression cannot add detail that was never there. If a clip looks soft before processing, a smaller file will not make it sharper.</p>
      </section>

      <section className="content-section" aria-labelledby="limits-and-troubleshooting">
        <h2 id="limits-and-troubleshooting">Limits and troubleshooting</h2>
        <div className="table-scroll" role="region" aria-label="Compressor limits and their practical effects" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Limit</th>
                <th scope="col">What it means in practice</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Input size</th>
                <td>Files at or above 1.8 GB are rejected before processing. Files at or above 200 MB show a warning.</td>
              </tr>
              <tr>
                <th scope="row">Memory</th>
                <td>The WebAssembly engine may need several times the input size in memory. Long or high-resolution clips, phones, and tabs with many other sites open are more likely to run out of memory.</td>
              </tr>
              <tr>
                <th scope="row">Speed</th>
                <td>The core is single-threaded, so encoding is slower than a native desktop encoder. Keep the tab open and expect longer waits for longer clips.</td>
              </tr>
              <tr>
                <th scope="row">One job at a time</th>
                <td>The compressor runs one job per tab. Stop cancels the job, terminates the engine, and discards the result; the original file is untouched.</td>
              </tr>
              <tr>
                <th scope="row">Network</th>
                <td>The FFmpeg engine is fetched from <code>cdn.jsdelivr.net</code> when compression starts. Being offline, using a content blocker, or using a network that blocks jsDelivr stops the engine from loading.</td>
              </tr>
              <tr>
                <th scope="row">Output scope</th>
                <td>No trimming, resizing, cropping, filters, subtitle embedding, or batch queue. The tool re-encodes the file you select with the preset you choose.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Common problems</h3>
        <ul>
          <li><strong>The FFmpeg engine could not load:</strong> check your internet connection, content blockers, and whether <code>cdn.jsdelivr.net</code> is reachable. Your selected video is not uploaded.</li>
          <li><strong>The codec or container is not supported:</strong> try an MP4, WebM, or MOV source with a common codec. If it still fails, re-export the clip from an editor or use a native encoder.</li>
          <li><strong>A memory error appears or the tab stops responding:</strong> use a shorter or smaller file, close other tabs, or switch to a desktop browser.</li>
          <li><strong>The output is larger than the source:</strong> try Low or Medium, or keep the original. Not every file benefits from re-encoding.</li>
        </ul>
      </section>

      <section className="content-section" aria-labelledby="web-workflow">
        <h2 id="web-workflow">A practical workflow for web video</h2>
        <ol className="instruction-list">
          <li><strong>Edit before you compress.</strong> Trim to the part you need, set the frame size and frame rate you plan to serve, and remove unused tracks in an editor. This tool does not trim or resize, and encoding frames you will cut later wastes time.</li>
          <li><strong>Set a budget.</strong> Use the <Link href="/guides/video-bitrate-and-file-size">bitrate and file size guide</Link> or the <Link href="/video-calculator">calculator</Link> to estimate the total bitrate for a target size.</li>
          <li><strong>Compress locally.</strong> Open the <Link href="/video-compressor">compressor</Link>, select the file, and choose a preset. Start with Medium for a first pass; try Low if size matters more than fine detail.</li>
          <li><strong>Inspect the result.</strong> Watch the preview, compare output and original sizes, and check motion-heavy scenes and on-screen text. If the file grew, keep the original.</li>
          <li><strong>Test the destination.</strong> Play the MP4 on the device and browser your audience uses, and check the destination platform&apos;s current upload limits and recommended settings in its own documentation before uploading.</li>
          <li><strong>Keep the original.</strong> Hold on to the source file until the compressed copy has been verified and accepted wherever it is going.</li>
        </ol>
        <p>Need a cover image for the compressed clip? Use the <Link href="/guides/video-thumbnail-sizes">thumbnail sizes guide</Link> to choose dimensions, then capture a frame in the <Link href="/thumbnail-maker">thumbnail maker</Link>.</p>
        <div className="inline-links">
          <Link href="/video-compressor">Open the video compressor</Link>
          <Link href="/video-calculator">Estimate bitrate and file size</Link>
          <Link href="/thumbnail-maker">Make a thumbnail</Link>
        </div>
      </section>
    </GuideShell>
  );
}
