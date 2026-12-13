import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Terms of Use',
  description: 'Terms for using the free VideoGrabTool browser utilities.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Terms</p>
      <h1>Terms of Use</h1>
      <p className="last-updated">Last updated: December 11, 2026</p>
      <section className="content-section"><h2>Using the tools</h2><p>VideoGrabTool provides browser-based video calculations, thumbnail creation, and video compression. The tools are provided free of charge and without an account. Compression depends on the browser, device memory, input codec, and the availability of the FFmpeg WebAssembly engine.</p></section>
      <section className="content-section"><h2>Your files and rights</h2><p>You choose which local files to open. You are responsible for having the rights needed to use and edit your own files. These tools do not bypass access controls or upload video files to our server.</p></section>
      <section className="content-section"><h2>Compatibility and results</h2><p>Browser support, available memory, device performance, and video codecs affect whether a file can be read. Calculator results are estimates based on the values entered. A thumbnail is a still image and does not alter the source video. We do not promise that every video or device will work.</p></section>
      <section className="content-section"><h2>Acceptable use</h2><p>Do not use the site to interfere with its operation, attempt unauthorized access, or violate another person’s rights. Do not upload or submit a video through any feature unless a future feature clearly says it sends data to a server.</p></section>
      <section className="content-section"><h2>Changes and contact</h2><p>We may update these terms as the tools change. The current version will be posted on this page. Questions can be sent to <a href="mailto:support@videograbtool.com">support@videograbtool.com</a>.</p></section>
    </article>
  );
}
