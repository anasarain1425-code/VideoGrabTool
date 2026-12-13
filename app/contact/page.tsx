import type { Metadata } from 'next';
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
      <p className="lead-copy">Questions, bug reports, and suggestions help us make these tools more useful.</p>
      <section className="content-section"><h2>Support and feedback</h2><p>Email <a href="mailto:support@videograbtool.com">support@videograbtool.com</a>. Include your browser and operating system, what you were doing, and any visible error message. Do not attach private videos or sensitive files.</p></section>
      <section className="content-section"><h2>Privacy requests</h2><p>Selected video files are processed in your browser and are not uploaded by these tools. For questions about website data or a privacy request, use the same email address and include “Privacy request” in the subject.</p></section>
      <section className="content-section"><h2>Response times</h2><p>We aim to reply within five business days. VideoGrabTool is a small project, so response times can vary.</p></section>
    </article>
  );
}
