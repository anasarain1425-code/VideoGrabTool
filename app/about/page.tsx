import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description: 'Learn how VideoGrabTool provides a calculator, thumbnail maker, and local browser video compressor.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">About us</p>
      <h1>Helpful video tools, built to run locally</h1>
      <p className="lead-copy">VideoGrabTool is a small set of free browser tools for practical video tasks.</p>
      <section className="content-section"><h2>What the tools do</h2><p>The video size and bitrate calculator estimates average bitrate and target file size. The thumbnail maker captures a frame from a video your browser can play, then crops, resizes, and exports that frame as a JPEG or PNG. The video compressor uses FFmpeg WebAssembly to re-encode a local file and create a downloadable MP4. All three tools process video data in your browser.</p></section>
      <section className="content-section"><h2>Files stay on your device</h2><p>The calculator reads local file size and duration. The thumbnail maker uses the browser video decoder and canvas. These tools do not upload selected videos to VideoGrabTool. Processing stays within your browser tab.</p></section>
      <section className="content-section"><h2>Simple, free access</h2><p>The current tools do not require an account, subscription, API key, or software installation. This website is intended to stay useful on desktop and mobile browsers while explaining their real format and memory limitations.</p></section>
    </article>
  );
}
