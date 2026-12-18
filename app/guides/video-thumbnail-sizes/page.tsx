import type { Metadata } from 'next';
import Link from 'next/link';
import { GuideShell, GuideToc } from '@/components/guide-shell';
import { getGuide } from '@/lib/guides';
import { pageMetadata } from '@/lib/site';

const guide = getGuide('/guides/video-thumbnail-sizes');

export const metadata: Metadata = pageMetadata({
  title: guide.metaTitle,
  description: guide.description,
  path: guide.path,
  type: 'article',
});

const commonSizes = [
  { size: '1280 × 720', ratio: '16:9', megapixels: '0.92 MP', use: 'Widescreen video preview and standard player cover', tool: 'Preset' },
  { size: '1920 × 1080', ratio: '16:9', megapixels: '2.07 MP', use: 'Full HD video cover or frame grab', tool: 'Custom dimensions' },
  { size: '3840 × 2160', ratio: '16:9', megapixels: '8.29 MP', use: "4K cover; YouTube's recommended size for regular video thumbnails", tool: 'Custom dimensions' },
  { size: '1200 × 627', ratio: '≈1.91:1', megapixels: '0.75 MP', use: "LinkedIn's minimum size for shared link previews", tool: 'Custom dimensions' },
  { size: '1080 × 1080', ratio: '1:1', megapixels: '1.17 MP', use: 'Square feed or profile preview', tool: 'Preset' },
  { size: '1080 × 1350', ratio: '4:5', megapixels: '1.46 MP', use: 'Portrait feed image', tool: 'Preset' },
  { size: '1080 × 1920', ratio: '9:16', megapixels: '2.07 MP', use: 'Vertical short-form cover', tool: 'Preset' },
  { size: '2160 × 3840', ratio: '9:16', megapixels: '8.29 MP', use: "YouTube's recommended size for Shorts thumbnails", tool: 'Custom dimensions' },
];

export default function VideoThumbnailSizesGuidePage() {
  return (
    <GuideShell guide={guide} checkedLabel="Platform specifications checked against official documentation on December 17, 2026. Re-check the linked source before uploading, because platforms update their requirements.">
      <GuideToc
        items={[
          { href: '#thumbnail-basics', label: 'Dimensions, resolution, and aspect ratio' },
          { href: '#common-sizes', label: 'Common sizes and when to use them' },
          { href: '#platform-specs', label: 'Platform reference table' },
          { href: '#fit-or-crop', label: 'Crop to fill or fit the whole frame' },
          { href: '#jpeg-or-png', label: 'JPEG or PNG?' },
          { href: '#thumbnail-checklist', label: 'Before you export' },
        ]}
      />

      <section className="content-section" aria-labelledby="thumbnail-basics">
        <h2 id="thumbnail-basics">Dimensions, resolution, and aspect ratio</h2>
        <p>Three terms get mixed together when people talk about thumbnails:</p>
        <ul>
          <li><strong>Pixel dimensions</strong> are the width and height of the exported image, such as 1280 × 720. They define the file&apos;s actual shape and the amount of detail it can hold.</li>
          <li><strong>Resolution</strong> is often used to mean those same pixel dimensions, or more loosely the amount of detail in an image. A 3840 × 2160 image has four times as many pixels as a 1920 × 1080 image.</li>
          <li><strong>Aspect ratio</strong> is width divided by height, reduced to its simplest form. 1280 ÷ 720 reduces to 16:9. To keep the same ratio, width and height have to change together.</li>
        </ul>
        <p>Thumbnails are often displayed small, so it is tempting to export tiny images. In practice, platforms may show larger previews on some surfaces, and starting with more pixels than the display size leaves room for sharper downscaling. A platform&apos;s current help page is the final authority for any specific upload.</p>
      </section>

      <section className="content-section" aria-labelledby="common-sizes">
        <h2 id="common-sizes">Common sizes and when to use them</h2>
        <p>The <Link href="/thumbnail-maker">thumbnail maker</Link> has four built-in presets and accepts custom whole-pixel sizes from 64 to 3,840 pixels per side, up to 16 megapixels. The table shows how common web sizes map to those options.</p>
        <div className="table-scroll" role="region" aria-label="Common thumbnail dimensions, aspect ratios, and uses" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Size</th>
                <th scope="col">Aspect ratio</th>
                <th scope="col">Pixels</th>
                <th scope="col">Typical use</th>
                <th scope="col">In thumbnail maker</th>
              </tr>
            </thead>
            <tbody>
              {commonSizes.map((row) => (
                <tr key={row.size}>
                  <th scope="row">{row.size}</th>
                  <td>{row.ratio}</td>
                  <td>{row.megapixels}</td>
                  <td>{row.use}</td>
                  <td>{row.tool}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="field-help">All eight sizes fit inside the tool&apos;s 3,840-pixel and 16-megapixel limits. The 2160 × 3840 Shorts size and 3840 × 2160 video size are entered through the custom dimensions option.</p>
      </section>

      <section className="content-section" aria-labelledby="platform-specs">
        <h2 id="platform-specs">Platform reference table</h2>
        <p>The table below covers three platforms whose official documentation was accessible and specific enough to verify. Values are quoted or closely paraphrased from those pages and were checked on <strong>December 17, 2026</strong>. Platforms whose current specs could not be confirmed against primary documentation are deliberately left out rather than guessed.</p>
        <div className="table-scroll" role="region" aria-label="Verified thumbnail and image specifications for YouTube, LinkedIn, and Vimeo" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Platform and surface</th>
                <th scope="col">Dimensions</th>
                <th scope="col">Aspect ratio</th>
                <th scope="col">Formats and size limit</th>
                <th scope="col">Official source</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">YouTube: regular video thumbnail</th>
                <td>Recommended 3840 × 2160; minimum width 640 pixels</td>
                <td>16:9 recommended</td>
                <td>JPG or PNG (YouTube lists formats &ldquo;such as JPG or PNG&rdquo;); 50 MB limit on desktop and mobile</td>
                <td><a href="https://support.google.com/youtube/answer/72431?hl=en" rel="noreferrer">YouTube Help: custom thumbnails</a></td>
              </tr>
              <tr>
                <th scope="row">YouTube: Shorts thumbnail</th>
                <td>Recommended 2160 × 3840; minimum height 640 pixels</td>
                <td>9:16 recommended</td>
                <td>JPG or PNG; 50 MB desktop limit stated for Shorts</td>
                <td><a href="https://support.google.com/youtube/answer/72431?hl=en" rel="noreferrer">YouTube Help: custom thumbnails</a></td>
              </tr>
              <tr>
                <th scope="row">LinkedIn: shared link preview</th>
                <td>Minimum 1200 × 627 pixels</td>
                <td>1.91:1 recommended</td>
                <td>Maximum 5 MB; the sharing-module list does not state image formats</td>
                <td><a href="https://www.linkedin.com/help/linkedin/answer/a521928" rel="noreferrer">LinkedIn Help: image specifications</a></td>
              </tr>
              <tr>
                <th scope="row">LinkedIn: single-image ads</th>
                <td>
                  Maximum 7680 × 4320 pixels. Horizontal minimum 640 × 360; square minimum 360 × 360 and maximum 4320 × 4320; vertical minimum 360 × 640 and maximum 2340 × 4320
                </td>
                <td>Horizontal 1.91:1 (recommended); square 1:1; vertical 1:1.91</td>
                <td>JPG, PNG, or GIF (animated GIFs must be 300 frames or shorter); maximum 5 MB</td>
                <td><a href="https://www.linkedin.com/help/linkedin/answer/a521928" rel="noreferrer">LinkedIn Help: image specifications</a></td>
              </tr>
              <tr>
                <th scope="row">Vimeo: custom video thumbnail</th>
                <td>Upload an image with the exact dimensions of your video, for example 1280 × 720 pixels for a 1280 × 720 video</td>
                <td>Match the video frame</td>
                <td>JPG, JPEG, GIF, BMP, TIFF, or PNG; animated GIFs are not currently supported. The article does not state a maximum file size.</td>
                <td><a href="https://help.vimeo.com/hc/en-us/articles/12426471350289-How-to-change-the-thumbnail-image-for-my-video" rel="noreferrer">Vimeo Help: change the thumbnail image</a></td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Additional notes from the same official pages</h3>
        <ul>
          <li><strong>YouTube:</strong> For podcast playlists, YouTube recommends a 1:1 thumbnail instead of 16:9. The page also notes that vertical videos with 16:9 custom thumbnails are replaced by an auto-generated 4:5 thumbnail on the home, explore, and subscriptions pages.</li>
          <li><strong>LinkedIn:</strong> LinkedIn notes that images less than 401 pixels wide display as a thumbnail image, and that square and vertical images might be cropped when ads are shared organically.</li>
          <li><strong>Vimeo:</strong> Vimeo says custom thumbnails undergo slight compression, recommends matching the video&apos;s exact dimensions, and states that at a minimum 80% of the image must have an alpha (transparency) level above 250. The article adds that Google does not permit transparent thumbnails for video indexing.</li>
        </ul>
        <p>These specs cover each platform&apos;s own thumbnail or image surfaces, not every possible placement. If you are uploading to a different surface, such as a channel banner or an ad format not listed here, use that surface&apos;s current specification.</p>
      </section>

      <section className="content-section" aria-labelledby="fit-or-crop">
        <h2 id="fit-or-crop">Crop to fill or fit the whole frame</h2>
        <p>Changing aspect ratio means deciding what to do with the parts that do not fit. The thumbnail maker offers two modes:</p>
        <ul>
          <li><strong>Fill frame (cover)</strong> scales the frame until it covers the whole output, then crops the overflow. Nothing is stretched, but content near the edges disappears. This suits a centered subject or a background where the edges do not matter. Keep titles, faces, and logos away from the edges when the target ratio differs from the source.</li>
          <li><strong>Fit entire frame (contain)</strong> scales the frame until everything fits, then fills the unused space with a chosen background color. Nothing is cut off, but the result includes bars. Pick a background color that matches the scene or a brand color that looks intentional.</li>
          <li><strong>Same ratio</strong> needs neither treatment: a 16:9 frame exported at 1280 × 720 fills the canvas without cropping or bars.</li>
        </ul>
        <p>Both modes preserve proportions. Neither stretches the frame to force it into a new shape.</p>
      </section>

      <section className="content-section" aria-labelledby="jpeg-or-png">
        <h2 id="jpeg-or-png">JPEG or PNG?</h2>
        <div className="table-scroll" role="region" aria-label="Comparison of JPEG and PNG thumbnail exports" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Format</th>
                <th scope="col">How it compresses</th>
                <th scope="col">Best for</th>
                <th scope="col">Trade-offs</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">JPEG</th>
                <td>Lossy: discards some detail, controlled by the quality setting (50% to 100% in the tool)</td>
                <td>Photographic frames, gradients, and most video covers</td>
                <td>Smaller files; low quality settings can blur fine text and create blocky edges</td>
              </tr>
              <tr>
                <th scope="row">PNG</th>
                <td>Lossless: keeps the drawn pixels exactly</td>
                <td>Sharp text, logos, diagrams, and flat interface colors</td>
                <td>Larger files; often unnecessary for photographic frames</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Both exports use the exact pixel dimensions you select. The thumbnail maker fills the canvas with the chosen background color before drawing, so its JPEG and PNG output are opaque; transparency is not exported.</p>
      </section>

      <section className="content-section" aria-labelledby="thumbnail-checklist">
        <h2 id="thumbnail-checklist">Before you export</h2>
        <ol className="instruction-list">
          <li><strong>Check the destination&apos;s current official guidance</strong> for dimensions, aspect ratio, format, and file size. Platform requirements change.</li>
          <li><strong>Pick the exact dimensions</strong> in the thumbnail maker. Use a preset or custom dimensions from 64 to 3,840 pixels per side, up to 16 megapixels.</li>
          <li><strong>Choose a clean frame.</strong> Pause on a sharp moment and avoid motion blur, fades, and transitions. Type the timestamp if you need an exact frame.</li>
          <li><strong>Decide between fill and fit before checking edges.</strong> Look for cropped text, faces, or logos when the target ratio differs from the video.</li>
          <li><strong>Preview the image small.</strong> One clear subject and short, high-contrast text usually survive a small preview better than a busy frame.</li>
          <li><strong>Export and check the file.</strong> Choose JPEG for photographic frames or PNG when crisp text matters, then confirm the file size is within the destination&apos;s limit.</li>
        </ol>
        <p>The thumbnail maker creates an image file only. Upload it through the destination platform&apos;s own thumbnail or image settings; it does not publish or upload anything for you. If the same project needs a smaller video file, use the <Link href="/video-calculator">size and bitrate calculator</Link> to plan the bitrate and the <Link href="/video-compressor">video compressor</Link> to re-encode the clip locally.</p>
        <div className="inline-links">
          <Link href="/thumbnail-maker">Open the thumbnail maker</Link>
          <Link href="/guides/video-bitrate-and-file-size">Read the bitrate and file size guide</Link>
          <Link href="/guides/compress-video-for-web">Read the compression guide</Link>
        </div>
      </section>
    </GuideShell>
  );
}
