import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How VideoGrabTool handles local video files and ordinary website requests.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Privacy</p>
      <h1>Privacy Policy</h1>
      <p className="last-updated">Last updated: December 11, 2026</p>
      <section className="content-section"><h2>Video files and tool inputs</h2><p>The calculator can read file size and duration from a video you select. The thumbnail maker decodes the selected video and creates an image using your browser. The compressor re-encodes the selected video with FFmpeg WebAssembly. The selected video and generated results are processed in browser memory and are not uploaded to VideoGrabTool. Closing the page releases the page data.</p></section>
      <section className="content-section"><h2>Compressor engine</h2><p>When you start compression, your browser downloads the FFmpeg WebAssembly engine files from jsDelivr. That request goes to the CDN and may expose ordinary request metadata such as your IP address; your selected video is not included in the request. The compressor needs an internet connection to download this engine.</p></section>
      <section className="content-section"><h2>Website requests</h2><p>Opening the website sends ordinary requests to the host serving it. That host may process request details such as an IP address, time, and requested page to deliver and protect the site. If the site is hosted on Cloudflare Pages, see <a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">Cloudflare’s privacy policy</a> for information about Cloudflare’s handling of those requests.</p></section>
      <section className="content-section"><h2>Accounts, analytics, and payments</h2><p>The current browser tools do not have accounts, analytics scripts, advertising trackers, or payment processing. No account or video history is stored by these tools.</p></section>
      <section className="content-section"><h2>Your choices</h2><p>You can use the calculators without selecting a file and can use the thumbnail maker without sending us a video. You can clear locally selected files by closing or reloading the page. Your browser also provides controls for site data.</p></section>
      <section className="content-section"><h2>Contact</h2><p>For privacy questions, email <a href="mailto:support@videograbtool.com?subject=Privacy%20request">support@videograbtool.com</a>.</p></section>
    </article>
  );
}
