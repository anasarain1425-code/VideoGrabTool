import type { Metadata } from 'next';
import { JsonLd } from '@/components/json-ld';
import { ThumbnailMaker } from '@/components/thumbnail-maker';
import { pageMetadata } from '@/lib/site';
import { toolPageStructuredData } from '@/lib/structured-data';

const DESCRIPTION = 'Capture a frame from a local video, crop or fit it to common thumbnail dimensions, and download a JPEG or PNG. Processing stays in your browser.';

export const metadata: Metadata = pageMetadata({
  title: 'Video Thumbnail Maker & Resizer',
  description: DESCRIPTION,
  path: '/thumbnail-maker',
});

const structuredData = toolPageStructuredData({
  name: 'Video Thumbnail Maker & Resizer',
  path: '/thumbnail-maker',
  description: DESCRIPTION,
  browserRequirements: 'Requires JavaScript and a browser that can decode the selected video format.',
  featureList: [
    'Capture a still frame from a local video',
    'Crop or fit a frame to common thumbnail dimensions',
    'Download the result as a JPEG or PNG',
  ],
});

export default function ThumbnailMakerPage() {
  return (
    <div className="page-content tool-page">
      <JsonLd data={structuredData} />
      <header className="tool-intro">
        <p className="eyebrow">Tool 02 · Free browser editor</p>
        <h1>Video thumbnail maker &amp; resizer</h1>
        <p>Pick a frame, choose a common landscape, square, portrait, or custom size, then save the image. Your video stays on this device.</p>
      </header>

      <ThumbnailMaker />

      <section className="content-section" aria-labelledby="thumbnail-guide">
        <p className="eyebrow">How to make a thumbnail</p>
        <h2 id="thumbnail-guide">Capture, resize, and save a video frame</h2>
        <ol className="instruction-list">
          <li>Select a video your browser can play. The video is opened from your device and is never uploaded by this tool.</li>
          <li>Use the video controls to find a frame, then enter its timestamp in seconds.</li>
          <li>Choose an output size. “Fill frame” crops the edges to fill the image; “Fit entire frame” keeps the full image and adds the selected background around it.</li>
          <li>Create the thumbnail and use the download button to save a JPEG or PNG.</li>
        </ol>
        <h3>Browser and memory limits</h3>
        <p>The browser must be able to decode the selected video. Some codecs are not supported on every phone or browser. This tool exports a still image, not a re-encoded video. Very high custom dimensions use more memory, so custom exports are limited to 16 megapixels.</p>
      </section>
      <section className="content-section" aria-labelledby="thumbnail-faq">
        <h2 id="thumbnail-faq">Thumbnail maker FAQs</h2>
        <h3>Why can’t my video open?</h3><p>Your browser must support decoding its codec and container. Try a browser compatible with the source format if playback is unavailable.</p>
        <h3>What do Fill and Fit mean?</h3><p>Fill crops edges to cover the canvas. Fit preserves the whole frame and uses the selected background for unused space.</p>
        <h3>What can I download?</h3><p>The generated still image can be saved as JPEG or PNG at the selected dimensions.</p>
      </section>
    </div>
  );
}
