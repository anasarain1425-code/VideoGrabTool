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
      <section className="content-section"><h2>Availability</h2><p>VideoGrabTool is provided as-is. We cannot guarantee uninterrupted access or compatibility with every file, browser, or device.</p></section>
    </article>
  );
}
