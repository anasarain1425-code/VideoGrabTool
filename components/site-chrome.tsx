const toolLinks = [
  { href: '/video-calculator', label: 'Size & bitrate' },
  { href: '/thumbnail-maker', label: 'Thumbnail maker' },
  { href: '/video-compressor', label: 'Compressor' },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="site-brand" href="/" aria-label="VideoGrabTool home">
        <span className="brand-mark" aria-hidden="true">V</span>
        <span>VideoGrabTool</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        {toolLinks.map((tool) => (
          <a key={tool.href} href={tool.href}>{tool.label}</a>
        ))}
        <a href="/about">About</a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>Free video utilities that run in your browser. Your files stay on your device.</p>
      <nav aria-label="Footer navigation">
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
        <a href="/privacy">Privacy</a>
        <a href="/cookies">Cookies</a>
        <a href="/terms">Terms</a>
        <a href="/disclaimer">Disclaimer</a>
        <a href="/open-source-notices">Open-source notices</a>
        <a href="/ffmpeg-source">FFmpeg source information</a>
      </nav>
      <small>© {new Date().getFullYear()} VideoGrabTool</small>
    </footer>
  );
}
import Link from 'next/link';
