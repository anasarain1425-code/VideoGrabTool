import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Disclaimer',
  description: 'Limitations and appropriate use of VideoGrabTool browser utilities.',
  path: '/disclaimer',
});

export default function DisclaimerPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Important information</p>
      <h1>Disclaimer</h1>
      <section className="content-section"><h2>Calculator estimates</h2><p>Bitrate and output-size values are mathematical estimates. Actual encoded size depends on the codec, content, encoder settings, audio, and container overhead. The calculator does not encode or compress a video.</p></section>
      <section className="content-section"><h2>Browser-based image processing</h2><p>Thumbnail capture depends on the browser being able to decode the selected file and allocate enough memory for the requested image. Supported formats vary by browser and device. The source file remains unchanged.</p></section>
      <section className="content-section"><h2>Compression results</h2><p>Video compression runs locally through FFmpeg WebAssembly. Output size and quality depend on the source, selected preset, codec, and device. A completed encoding does not guarantee that the result will be smaller. Keep your original until you have checked the downloaded file.</p></section>
      <section className="content-section"><h2>Third-party engine and CDN</h2><p>The compressor downloads the FFmpeg WebAssembly engine and its core files from jsDelivr. VideoGrabTool does not control that delivery network, and a network outage, content blocker, or CDN policy change can prevent the engine from loading. FFmpeg is a separate open-source project; its licensing and source details are described on the <a href="/ffmpeg-source">FFmpeg source</a> and <a href="/open-source-notices">open-source notices</a> pages.</p></section>
      <section className="content-section"><h2>Availability</h2><p>VideoGrabTool is provided as-is. We cannot guarantee uninterrupted access or compatibility with every file, browser, or device.</p></section>
      <section className="content-section"><h2>Your responsibility</h2><p>You are responsible for making sure you have the right to use, edit, and share any video or image you process, and for keeping a copy of your original files. The tools are not a substitute for professional video editing, legal, or compliance advice. For more about what data the site handles, see the <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Use</a>.</p></section>
    </article>
  );
}
