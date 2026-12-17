import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  description: 'Contact the VideoGrabTool team with feedback, accessibility concerns, or technical issues.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Get in touch</p>
      <h1>Contact VideoGrabTool</h1>
      <p className="lead-copy">Questions, bug reports, accessibility feedback, and suggestions help make these tools more useful.</p>
      <section className="content-section">
        <h2>Support and feedback</h2>
        <p>Email <a href="mailto:support@videograbtool.com">support@videograbtool.com</a>. For a technical problem, it helps to include:</p>
        <ul>
          <li>The tool you were using and what you were trying to do.</li>
          <li>Your browser and operating system, and whether you are on a phone or a computer.</li>
          <li>The kind of video involved (format, approximate size, and duration), without sending the file itself.</li>
          <li>The exact error message you saw, if any.</li>
        </ul>
        <p>Do not attach private videos, personal recordings, or other sensitive files.</p>
      </section>
      <section className="content-section">
        <h2>Accessibility</h2>
        <p>If a keyboard, screen reader, zoom level, or mobile layout makes part of the site hard to use, please describe the device, browser, and the step where you got stuck. Accessibility reports are treated as bugs.</p>
      </section>
      <section className="content-section">
        <h2>Privacy requests</h2>
        <p>Selected video files are processed in your browser and are not uploaded by these tools. For questions about website data or a privacy request, use the same email address and include “Privacy request” in the subject. The <Link href="/privacy">Privacy Policy</Link> and <Link href="/cookies">Cookie Policy</Link> explain what the site stores and when analytics loads.</p>
      </section>
      <section className="content-section">
        <h2>What we cannot help with</h2>
        <p>VideoGrabTool does not edit or recover videos for you, and it is not a video downloader. If a file will not open, the <Link href="/thumbnail-maker">thumbnail maker</Link> and <Link href="/video-compressor">compressor</Link> pages list the browser and codec limits that usually explain it. Licensing questions about FFmpeg can start with the <Link href="/open-source-notices">open-source notices</Link>.</p>
      </section>
      <section className="content-section">
        <h2>Response times</h2>
        <p>We aim to reply within five business days. VideoGrabTool is a small project, so response times can vary.</p>
      </section>
    </article>
  );
}
