import type { Metadata } from 'next';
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
      </section>
    </div>
  );
}
