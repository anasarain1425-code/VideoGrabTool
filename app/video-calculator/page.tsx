import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/json-ld';
import { VideoCalculator } from '@/components/video-calculator';
import { pageMetadata } from '@/lib/site';
import { toolPageStructuredData } from '@/lib/structured-data';

const DESCRIPTION = 'Calculate a video’s average bitrate or estimate its file size from a target bitrate. Optional video metadata is read locally in your browser.';

export const metadata: Metadata = pageMetadata({
  title: 'Video Size & Bitrate Calculator',
  description: DESCRIPTION,
  path: '/video-calculator',
});

const structuredData = toolPageStructuredData({
  name: 'Video Size & Bitrate Calculator',
  path: '/video-calculator',
  description: DESCRIPTION,
  browserRequirements: 'Requires JavaScript. Optional video metadata is read locally in the browser.',
  featureList: [
    'Calculate average bitrate from file size and duration',
    'Estimate the bitrate needed for a target file size',
    'Estimate file size at a target bitrate',
    'Read duration and size from an optional local video',
  ],
});

export default function VideoCalculatorPage() {
  return (
    <div className="page-content tool-page">
      <JsonLd data={structuredData} />
      <header className="tool-intro">
        <p className="eyebrow">Tool 01 · Free calculator</p>
        <h1>Video size &amp; bitrate calculator</h1>
        <p>Estimate the average bitrate of a video, find the bitrate for a target file size, or estimate the size at a bitrate you choose.</p>
      </header>

      <VideoCalculator />

      <section className="content-section" aria-labelledby="calculator-guide">
        <p className="eyebrow">How it works</p>
        <h2 id="calculator-guide">Understand video bitrate and file size</h2>
        <p>Bitrate describes how much data a video uses each second. For a completed file, this calculator estimates the <strong>average total bitrate</strong> from its size and duration. That average includes video, audio, subtitles, and container overhead; it is not the video stream’s exact encoder setting.</p>
        <div className="formula-card"><code>average bitrate (Mbps) = file size (MB) × 8 ÷ duration (seconds)</code></div>
        <p>To estimate a target size, multiply the bitrate in megabits per second by the duration in seconds, then divide by 8. The calculator uses decimal units (1 MB = 1,000,000 bytes). Actual export size can vary because video encoders use variable bitrates and the audio track also occupies space.</p>
        <h3>A worked example</h3>
        <p>Suppose a 250 MB recording lasts 4 minutes (240 seconds). Its average total bitrate is 250 × 8 ÷ 240 ≈ 8.33 Mbps. If you need the same 240 seconds to fit in 100 MB, the average total bitrate needs to be about 100 × 8 ÷ 240 ≈ 3.33 Mbps, split between video and audio.</p>
        <p>Some editors and operating systems report sizes in mebibytes (1 MiB = 1,048,576 bytes) rather than decimal megabytes. If you compare the calculator with a file manager, expect a small difference from that unit choice.</p>
        <h3>Planning an encode</h3>
        <p>Average bitrate is a starting point, not an encoder setting. For a target size, leave room for audio and container overhead before choosing a video bitrate, and add headroom if the encoder uses variable bitrate. Encoders handle motion, noise, and long static scenes differently, so check the exported file after a short test.</p>
        <h3>Use the calculator</h3>
        <ol className="instruction-list">
          <li>Optionally select a local video. Your browser reads the file size and duration without uploading the file.</li>
          <li>Enter or adjust the duration in seconds and file size in decimal megabytes.</li>
          <li>Enter a desired file size or target bitrate to see the corresponding estimate.</li>
        </ol>
        <p className="field-help">A bitrate estimate is useful for planning an encode, but it does not compress the video. For best results, test the chosen settings in your video editor and check the exported file.</p>
      </section>
      <section className="content-section" aria-labelledby="calculator-faq">
        <h2 id="calculator-faq">Video bitrate calculator FAQs</h2>
        <h3>Is this the same as the encoder bitrate?</h3><p>No. The calculator estimates average total bitrate from file size and duration, including audio and container overhead.</p>
        <h3>Why can an exported file differ from the estimate?</h3><p>Variable bitrate encoding, audio, and container overhead affect the final size.</p>
        <h3>Is my selected video uploaded?</h3><p>No. The browser reads its metadata locally; no video upload is made.</p>
        <h3>Should I enter the video bitrate or the total bitrate?</h3><p>Use the total bitrate for the whole file. The calculator works from file size and duration, so its answer includes video, audio, and container overhead.</p>
        <h3>Does the calculator work without selecting a file?</h3><p>Yes. Selecting a local video only fills in the duration and file size automatically. You can type both values yourself, or ignore the file picker entirely.</p>
        <h3>Can I use it for audio-only files?</h3><p>The same size-to-bitrate arithmetic applies to any digital file. The file picker is designed for video files, so for audio-only files enter the duration and size manually.</p>
        <h3>What do the units MB and Mbps mean here?</h3><p>MB means decimal megabytes (1,000,000 bytes) and Mbps means megabits per second. One byte contains eight bits, which is why the formulas multiply or divide by 8.</p>
        <div className="inline-links"><Link href="/video-compressor">Compress a video locally</Link><Link href="/thumbnail-maker">Make a thumbnail</Link></div>
      </section>
    </div>
  );
}
