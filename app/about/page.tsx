import type { Metadata } from 'next';
import Link from 'next/link';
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
      <p className="lead-copy">VideoGrabTool is a small set of free browser tools for everyday video tasks: estimating bitrate and file size, saving a thumbnail frame, and compressing a clip.</p>
      <section className="content-section">
        <h2>What the tools do</h2>
        <p>The <Link href="/video-calculator">video size and bitrate calculator</Link> estimates average total bitrate from file size and duration. It can also estimate the bitrate needed for a target file size or the size produced by a target bitrate. The optional file picker reads only the size and duration of a local video so you do not have to type them by hand.</p>
        <p>The <Link href="/thumbnail-maker">thumbnail maker</Link> lets you choose a frame from a video your browser can play, then crop or fit that frame to common sizes such as 1280 × 720 or 1080 × 1920, or to custom dimensions. You can export the result as a JPEG or PNG.</p>
        <p>The <Link href="/video-compressor">video compressor</Link> re-encodes a local clip with FFmpeg WebAssembly and offers Low, Medium, and High quality presets. It shows progress, can be stopped without touching the original file, and produces a downloadable MP4 you can preview in the page.</p>
      </section>
      <section className="content-section">
        <h2>How the tools work</h2>
        <p>The website is a static Next.js export hosted on Cloudflare Pages, with no application server of its own. That design matches how the tools work: the calculator uses plain arithmetic, the thumbnail maker uses the browser’s video decoder and canvas, and the compressor loads an FFmpeg WebAssembly engine from jsDelivr on demand. Your video is read into the current browser tab and is not uploaded to VideoGrabTool.</p>
        <p>The compressor needs an internet connection when you start compression because that is when the engine is downloaded from jsDelivr. The engine is pinned to a specific version (<code>@ffmpeg/core</code> 0.12.10), and the <Link href="/ffmpeg-source">FFmpeg source information</Link> page records what is known about its license and provenance.</p>
      </section>
      <section className="content-section">
        <h2>Who it is for</h2>
        <p>These tools are meant for quick, practical jobs: checking how large an export will be, grabbing a clean still image for a video listing, or shrinking a short clip before sending it. They are not a replacement for a full video editor, and the compressor does not promise that every re-encode will be smaller. The <Link href="/disclaimer">disclaimer</Link> explains the main limits.</p>
      </section>
      <section className="content-section">
        <h2>Simple, free access</h2>
        <p>The current tools do not require an account, subscription, payment, API key, or software installation. This website is intended to stay useful on desktop and mobile browsers while explaining their real format and memory limitations. The <Link href="/privacy">Privacy Policy</Link> explains how the site handles data and analytics, and questions or bug reports are welcome on the <Link href="/contact">contact page</Link>.</p>
      </section>
    </article>
  );
}
