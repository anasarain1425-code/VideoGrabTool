import Link from 'next/link';
import { AnalyticsPreferencesButton } from '@/components/analytics-consent';

const toolLinks = [
  { href: '/video-calculator', label: 'Size & bitrate' },
  { href: '/thumbnail-maker', label: 'Thumbnail maker' },
  { href: '/video-compressor', label: 'Compressor' },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="site-brand" href="/" aria-label="V VideoGrabTool home">
        <span className="brand-mark" aria-hidden="true">V</span>{' '}
        <span>VideoGrabTool</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        {toolLinks.map((tool) => (
          <Link key={tool.href} href={tool.href}>{tool.label}</Link>
        ))}
        <Link href="/guides">Guides</Link>
        <Link href="/about">About</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>Free video utilities that run in your browser. Your files stay on your device.</p>
      <nav aria-label="Footer navigation">
        <Link href="/guides">Guides</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/cookies">Cookies</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/disclaimer">Disclaimer</Link>
        <Link href="/refunds">Refunds</Link>
        <Link href="/open-source-notices">Open-source notices</Link>
        <Link href="/ffmpeg-source">FFmpeg source information</Link>
      </nav>
      <AnalyticsPreferencesButton />
      <small>© {new Date().getFullYear()} VideoGrabTool</small>
    </footer>
  );
}
