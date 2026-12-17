import type { Metadata } from 'next';
import Link from 'next/link';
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
        <h3>Common output sizes</h3>
        <ul>
          <li><strong>1280 × 720 (16:9)</strong> — standard widescreen size for video sites and players.</li>
          <li><strong>1080 × 1080 (square)</strong> — square social and profile previews.</li>
          <li><strong>1080 × 1350 (4:5)</strong> — portrait feed images.</li>
          <li><strong>1080 × 1920 (9:16)</strong> — vertical short-form covers.</li>
          <li><strong>Custom</strong> — any whole-pixel size from 64 to 3,840 pixels per side, up to 16 megapixels.</li>
        </ul>
        <h3>Getting a clean frame</h3>
        <p>Play the video or drag the preview controls to a moment you like; the frame time field updates as the preview plays. For a precise grab, pause and type the timestamp yourself. The tool seeks the browser’s video element to that time and draws the decoded frame at the selected size. Avoid frames during fast motion or fades if you want the sharpest result.</p>
        <h3>JPEG or PNG?</h3>
        <p>JPEG produces a smaller file and lets you choose a quality level from 50% to 100%, which is usually enough for photographic frames. PNG is lossless and keeps sharp edges and text clean, but the file is larger. The download button uses the format selected when you created the thumbnail.</p>
        <h3>Browser and memory limits</h3>
        <p>The browser must be able to decode the selected video. Some codecs are not supported on every phone or browser. This tool exports a still image, not a re-encoded video. Very high custom dimensions use more memory, so custom exports are limited to 16 megapixels.</p>
        <h3>What happens to the selected file?</h3>
        <p>The video is opened from your device through a temporary browser URL and decoded in this tab. The preview image also uses a temporary local URL for the download button. Neither is uploaded, and both are released when you replace them or leave the page.</p>
      </section>
      <section className="content-section" aria-labelledby="thumbnail-faq">
        <h2 id="thumbnail-faq">Thumbnail maker FAQs</h2>
        <h3>Why can’t my video open?</h3><p>Your browser must support decoding its codec and container. Try a browser compatible with the source format if playback is unavailable.</p>
        <h3>What do Fill and Fit mean?</h3><p>Fill crops edges to cover the canvas. Fit preserves the whole frame and uses the selected background for unused space.</p>
        <h3>What can I download?</h3><p>The generated still image can be saved as JPEG or PNG at the selected dimensions.</p>
        <h3>Is the saved image exactly the size I picked?</h3><p>Yes. The frame is drawn to a canvas at the chosen pixel dimensions and exported at that size.</p>
        <h3>Will creating a thumbnail change my video?</h3><p>No. The tool only reads frames from the file; the original video is not modified or saved again.</p>
        <h3>Can I make a thumbnail on a phone?</h3><p>It works in mobile browsers that can decode the selected video and have enough memory for the chosen dimensions. Very large custom sizes may be limited by the device.</p>
        <div className="inline-links"><Link href="/video-calculator">Estimate bitrate and size</Link><Link href="/video-compressor">Compress a video locally</Link></div>
      </section>
    </div>
  );
}
