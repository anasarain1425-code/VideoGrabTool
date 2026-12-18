import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '@/lib/guides';
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

const DESCRIPTION = 'Free browser-based video utilities: estimate bitrate and file size, make thumbnails, or compress video locally. VideoGrabTool is not a video downloader.';

export const metadata: Metadata = pageMetadata({
  title: 'Free Online Video Tools',
  description: DESCRIPTION,
  path: '/',
  absoluteTitle: true,
});

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
    },
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any modern web browser',
      browserRequirements: 'Requires JavaScript. Video compression requires WebAssembly and an internet connection to download the FFmpeg engine.',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: [
        'Video size and bitrate calculator',
        'Video thumbnail maker and resizer',
        'Browser-based video compressor',
      ],
    },
  ],
};

const tools = [
  { href: '/video-calculator', number: '01', name: 'Video size & bitrate calculator', detail: 'Estimate average bitrate from a file, or predict a target file size.' },
  { href: '/thumbnail-maker', number: '02', name: 'Video thumbnail maker', detail: 'Capture a frame, crop it, resize it, and save a JPEG or PNG.' },
  { href: '/video-compressor', number: '03', name: 'Video compressor', detail: 'Re-encode video locally with quality controls and a downloadable MP4.' },
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="page-content home-page">
      <section className="hero-section">
        <p className="eyebrow"><span className="eyebrow-dot" /> Free online video utilities</p>
        <h1>Useful video tools.<br /><span>Files stay on your device.</span></h1>
        <p className="hero-copy">Calculate video size and bitrate, make a thumbnail, or compress a video on your device. VideoGrabTool is a browser-based video utility, not a video downloader: it works on files you select, and they stay in your browser. The compressor downloads its FFmpeg engine from jsDelivr when needed.</p>
        <div className="hero-actions"><Link className="primary-button link-button" href="/video-calculator">Explore the tools <span aria-hidden="true">→</span></Link><span className="browser-note">No account. No software to install.</span></div>
        <div className="privacy-note"><span aria-hidden="true">◉</span><p><strong>Private by design</strong><br />Video processing stays on your device. The compressor also requests FFmpeg engine files from jsDelivr.</p></div>
      </section>

      <section className="tools-section" aria-labelledby="tools-heading">
        <div className="section-heading"><div><p className="eyebrow">Start with a tool</p><h2 id="tools-heading">Video tools for everyday tasks</h2></div><span className="section-count">03 tools</span></div>
        <div className="tool-cards">
          {tools.map((tool) => (
            <Link className="tool-card" href={tool.href} key={tool.href}>
              <span className="tool-card-number">{tool.number}</span>
              <span className="tool-card-body"><strong>{tool.name}</strong><span>{tool.detail}</span></span>
              <span className="tool-card-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="how-section" aria-labelledby="how-heading">
        <div><p className="eyebrow">Simple and local</p><h2 id="how-heading">Use a tool in three steps</h2></div>
        <ol className="steps-list"><li><span>1</span><div><strong>Open a tool</strong><p>Choose the calculator, thumbnail maker, or compressor. No sign-up is needed.</p></div></li><li><span>2</span><div><strong>Select a video if you want</strong><p>The file is read from your device by your browser; it is not sent to our server.</p></div></li><li><span>3</span><div><strong>Get your result</strong><p>View your calculation, save a thumbnail, or download the locally compressed video.</p></div></li></ol>
      </section>

      <section className="content-section" aria-labelledby="local-heading">
        <p className="eyebrow">How it works</p>
        <h2 id="local-heading">What “runs in your browser” means</h2>
        <p>VideoGrabTool is not a video downloader. It does not fetch or save videos from YouTube, social platforms, or other websites, and it does not upload your videos to a server. It is a set of browser-based utilities that work on files you select from your own device. Each tool uses features already built into your browser: the calculator reads a file’s size and duration, the thumbnail maker decodes a frame and draws it to a canvas, and the compressor runs an FFmpeg WebAssembly build inside the tab. There is no account, upload queue, or file history.</p>
        <p>The compressor is the only tool that needs an internet connection while it works. When you start a compression, the browser downloads the FFmpeg engine files from jsDelivr. Those files are code for the encoder, not a copy of your video. Your selected video is read from local memory and written to a temporary in-browser file system that disappears when you leave the page.</p>
        <p>Because the work happens on your own device, speed and capacity depend on your browser and hardware rather than on a server queue. A modern laptop usually handles short clips comfortably; phones and older computers may need smaller files.</p>
      </section>

      <section className="content-section" aria-labelledby="home-guides">
        <div className="section-heading"><div><p className="eyebrow">Guides</p><h2 id="home-guides">Learn the numbers behind the tools</h2></div><Link className="text-link" href="/guides">All guides <span aria-hidden="true">→</span></Link></div>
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

      <section className="content-section" aria-labelledby="home-faq">
        <h2 id="home-faq">Questions before you start</h2>
        <h3>Is VideoGrabTool a video downloader?</h3>
        <p>No. VideoGrabTool provides browser-based video utilities: a size and bitrate calculator, a thumbnail maker, and a compressor. It does not download videos from YouTube or other websites. It works only with files you select from your own device, and those files stay in your browser.</p>
        <h3>Are the tools free to use?</h3>
        <p>Yes. All three tools are free and work without an account, subscription, or software installation. The site does not take payments.</p>
        <h3>Which tool should I use?</h3>
        <p>Use the <Link href="/video-calculator">calculator</Link> to plan an export size or check a file’s average bitrate, the <Link href="/thumbnail-maker">thumbnail maker</Link> to save a still frame as an image, and the <Link href="/video-compressor">compressor</Link> to re-encode a clip as an MP4.</p>
        <h3>Do my videos leave my device?</h3>
        <p>No. The calculator, thumbnail maker, and compressor process selected videos locally in your browser and do not upload them. The compressor downloads FFmpeg engine files from jsDelivr, but your video is not sent to that CDN or to this site.</p>
        <h3>Which browsers are supported?</h3>
        <p>The site is built for current desktop and mobile browsers, including Chrome, Edge, and Firefox. The calculator and thumbnail maker rely on the browser’s own video decoder, so some codecs and containers may not open on every device. The compressor also requires WebAssembly support.</p>
      </section>
      </div>
    </>
  );
}
