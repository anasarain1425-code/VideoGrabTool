import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/json-ld';
import { GUIDES } from '@/lib/guides';
import { pageMetadata } from '@/lib/site';
import { guidesIndexStructuredData } from '@/lib/structured-data';

const DESCRIPTION = 'Practical guides to video bitrate, file size, thumbnail dimensions, browser compression, and how the VideoGrabTool utilities are tested.';

export const metadata: Metadata = pageMetadata({
  title: 'Video Guides',
  description: DESCRIPTION,
  path: '/guides',
});

const structuredData = guidesIndexStructuredData({
  description: DESCRIPTION,
  guides: GUIDES.map((guide) => ({ name: guide.heading, path: guide.path })),
});

export default function GuidesPage() {
  return (
    <div className="page-content guide-page">
      <JsonLd data={structuredData} />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Guides</span>
      </nav>
      <header className="guide-intro">
        <p className="eyebrow">Guides</p>
        <h1>Practical guides for working with video in a browser</h1>
        <p className="lead-copy">Straightforward explanations of bitrate, thumbnails, compression, and testing. Each guide is written to help you make a concrete decision, not to pad out a keyword.</p>
      </header>

      <section className="content-section" aria-labelledby="all-guides-heading">
        <h2 id="all-guides-heading">All guides</h2>
        <div className="guide-links">
          {GUIDES.map((guide) => (
            <Link className="guide-link" href={guide.path} key={guide.path}>
              <span className="guide-link-topic">{guide.topic}</span>
              <strong>{guide.navLabel}</strong>
              <span>{guide.description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="content-section" aria-labelledby="guides-tools-heading">
        <h2 id="guides-tools-heading">Try the tools the guides talk about</h2>
        <p>Every guide connects back to the free browser utilities on this site. Files you select stay on your device, and the <Link href="/video-compressor">compressor</Link> fetches its FFmpeg engine from jsDelivr when needed.</p>
        <div className="inline-links">
          <Link href="/video-calculator">Estimate bitrate and file size</Link>
          <Link href="/thumbnail-maker">Capture and resize a thumbnail</Link>
          <Link href="/video-compressor">Compress a video locally</Link>
        </div>
      </section>

      <section className="content-section" aria-labelledby="guides-standards-heading">
        <h2 id="guides-standards-heading">How these guides are written</h2>
        <p>Tool descriptions reflect what the site and its checks actually do. Platform-specific thumbnail values are taken from official platform documentation and labeled with the date they were checked; platforms that could not be verified against primary documentation are left out rather than filled in from memory. The <Link href="/guides/how-we-test-video-tools">testing guide</Link> explains exactly what the automated checks cover and what they do not.</p>
      </section>
    </div>
  );
}
