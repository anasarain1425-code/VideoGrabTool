import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/cookies' },
  title: 'Cookie Policy',
  description: 'Information about cookies and browser storage used by VideoGrabTool.',
};

export default function CookiePolicyPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Cookies and storage</p>
      <h1>Cookie Policy</h1>
      <p className="last-updated">Last updated: December 11, 2026</p>
      <section className="content-section"><h2>Cookies</h2><p>The current VideoGrabTool pages do not set login, analytics, or advertising cookies. There are no account sessions in this browser-only version.</p></section>
      <section className="content-section"><h2>Local browser data</h2><p>When you choose a video, your browser opens a temporary local object URL so the page can read its metadata or display it. The thumbnail maker creates a temporary image URL for the preview and download. These are local browser resources, not uploads or persistent cookies, and are released when replaced or when you leave the page.</p></section>
      <section className="content-section"><h2>Hosting</h2><p>The site is intended for static hosting. The hosting provider may process normal request data to serve and protect the website. See the <a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">Cloudflare privacy policy</a>.</p></section>
      <section className="content-section"><h2>Contact</h2><p>Email <a href="mailto:support@videograbtool.com">support@videograbtool.com</a> with questions about this policy.</p></section>
    </article>
  );
}
