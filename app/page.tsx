const tools = [
  { href: '/video-calculator', number: '01', name: 'Video size & bitrate calculator', detail: 'Estimate average bitrate from a file, or predict a target file size.' },
  { href: '/thumbnail-maker', number: '02', name: 'Video thumbnail maker', detail: 'Capture a frame, crop it, resize it, and save a JPEG or PNG.' },
  { href: '/video-compressor', number: '03', name: 'Video compressor', detail: 'Re-encode video locally with quality controls and a downloadable MP4.' },
];

export default function HomePage() {
  return (
    <div className="page-content home-page">
      <section className="hero-section">
        <p className="eyebrow"><span className="eyebrow-dot" /> Free online video utilities</p>
        <h1>Useful video tools.<br /><span>Files stay on your device.</span></h1>
        <p className="hero-copy">Calculate video size and bitrate, make a thumbnail, or compress a video on your device. Video files stay in your browser; the compressor downloads its FFmpeg engine from jsDelivr when needed.</p>
        <div className="hero-actions"><a className="primary-button link-button" href="/video-calculator">Explore the tools <span aria-hidden="true">→</span></a><span className="browser-note">No account. No software to install.</span></div>
        <div className="privacy-note"><span aria-hidden="true">◉</span><p><strong>Private by design</strong><br />Video processing stays on your device. The compressor also requests FFmpeg engine files from jsDelivr.</p></div>
      </section>

      <section className="tools-section" aria-labelledby="tools-heading">
        <div className="section-heading"><div><p className="eyebrow">Start with a tool</p><h2 id="tools-heading">Video tools for everyday tasks</h2></div><span className="section-count">03 tools</span></div>
        <div className="tool-cards">
          {tools.map((tool) => (
            <a className="tool-card" href={tool.href} key={tool.href}>
              <span className="tool-card-number">{tool.number}</span>
              <span className="tool-card-body"><strong>{tool.name}</strong><span>{tool.detail}</span></span>
              <span className="tool-card-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="how-section" aria-labelledby="how-heading">
        <div><p className="eyebrow">Simple and local</p><h2 id="how-heading">Use a tool in three steps</h2></div>
        <ol className="steps-list"><li><span>1</span><div><strong>Open a tool</strong><p>Choose the calculator, thumbnail maker, or compressor. No sign-up is needed.</p></div></li><li><span>2</span><div><strong>Select a video if you want</strong><p>The file is read from your device by your browser; it is not sent to our server.</p></div></li><li><span>3</span><div><strong>Get your result</strong><p>View your calculation, save a thumbnail, or download the locally compressed video.</p></div></li></ol>
      </section>
    </div>
  );
}
