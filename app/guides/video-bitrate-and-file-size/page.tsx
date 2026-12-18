import type { Metadata } from 'next';
import Link from 'next/link';
import { GuideShell, GuideToc } from '@/components/guide-shell';
import { getGuide } from '@/lib/guides';
import { pageMetadata } from '@/lib/site';

const guide = getGuide('/guides/video-bitrate-and-file-size');

export const metadata: Metadata = pageMetadata({
  title: guide.metaTitle,
  description: guide.description,
  path: guide.path,
  type: 'article',
});

const sizeLookup = [
  { duration: '30 seconds', m25: '6.67 Mbps', m100: '26.67 Mbps', m250: '66.67 Mbps' },
  { duration: '1 minute (60 s)', m25: '3.33 Mbps', m100: '13.33 Mbps', m250: '33.33 Mbps' },
  { duration: '2 minutes (120 s)', m25: '1.67 Mbps', m100: '6.67 Mbps', m250: '16.67 Mbps' },
  { duration: '5 minutes (300 s)', m25: '0.67 Mbps', m100: '2.67 Mbps', m250: '6.67 Mbps' },
];

export default function VideoBitrateAndFileSizeGuidePage() {
  return (
    <GuideShell guide={guide}>
      <GuideToc
        items={[
          { href: '#bitrate-basics', label: 'What bitrate actually measures' },
          { href: '#formulas', label: 'The three formulas' },
          { href: '#worked-examples', label: 'Worked examples' },
          { href: '#units', label: 'MB, MiB, and Mbps' },
          { href: '#variable-bitrate', label: 'Why real files differ from the estimate' },
          { href: '#planning', label: 'Planning an export step by step' },
        ]}
      />

      <section className="content-section" aria-labelledby="bitrate-basics">
        <h2 id="bitrate-basics">What bitrate actually measures</h2>
        <p>Bitrate is the amount of data a video uses in a given amount of time. A 250 MB file that lasts 4 minutes carries about 8.33 megabits every second on average. That figure is an average across the entire file: picture, sound, subtitles, and the container&apos;s own bookkeeping all share it.</p>
        <p>Two different numbers often get called “the bitrate”:</p>
        <ul>
          <li><strong>Video bitrate</strong> counts only the bits used for the picture stream.</li>
          <li><strong>Total (or overall) bitrate</strong> counts everything in the file. The <Link href="/video-calculator">calculator on this site</Link> estimates total bitrate, because file size and duration can only tell you about the whole file.</li>
        </ul>
        <p>Neither number describes quality on its own. A clean 720p animation and a noisy 4K camera clip can share a bitrate and look very different. Bitrate is a budgeting tool: it tells you how many bits you have to spend each second, not how well an encoder will spend them.</p>
      </section>

      <section className="content-section" aria-labelledby="formulas">
        <h2 id="formulas">The three formulas</h2>
        <p>Every estimate in this guide comes from the same relationship between size, bitrate, and time. Multiply by 8 because bitrate is measured in bits per second while file size is measured in bytes, and one byte holds eight bits.</p>
        <div className="formula-card"><code>average total bitrate (Mbps) = file size (MB) × 8 ÷ duration (seconds)</code></div>
        <div className="formula-card"><code>estimated size (MB) = bitrate (Mbps) × duration (seconds) ÷ 8</code></div>
        <div className="formula-card"><code>bitrate for a target size (Mbps) = target size (MB) × 8 ÷ duration (seconds)</code></div>
        <p>Convert duration to seconds first: 4 minutes is 240 seconds, and 1 hour is 3,600 seconds. The calculator uses decimal megabytes, where 1 MB is 1,000,000 bytes. Keeping that definition fixed is what lets the three formulas agree with one another.</p>
      </section>

      <section className="content-section" aria-labelledby="worked-examples">
        <h2 id="worked-examples">Worked examples</h2>
        <h3>Example 1: check an existing file</h3>
        <p>A 250 MB export runs for 4 minutes (240 seconds). 250 × 8 ÷ 240 ≈ <strong>8.33 Mbps</strong> total. If you want to know what bitrate setting to use for a similar export, that is your starting point.</p>
        <h3>Example 2: fit the same clip into 100 MB</h3>
        <p>100 × 8 ÷ 240 ≈ <strong>3.33 Mbps</strong> total. If the audio is AAC at 128 kbps, subtract 0.128 Mbps, leaving roughly <strong>3.2 Mbps</strong> for the picture. Setting a video encoder to 3.33 Mbps and adding separate audio on top would overshoot the 100 MB target.</p>
        <h3>Example 3: estimate size before exporting</h3>
        <p>At 5 Mbps for 2 minutes (120 seconds): 5 × 120 ÷ 8 = <strong>75 MB</strong>. This is the same 120-second, 5 Mbps case the calculator displays as a live result.</p>
        <h3>Example 4: a longer clip</h3>
        <p>At 8 Mbps for 45 minutes (2,700 seconds): 8 × 2,700 ÷ 8 = <strong>2,700 MB</strong>, or 2.7 GB in decimal units. If the 8 Mbps figure was video-only, add audio: 128 kbps for 2,700 seconds adds about 43 MB, plus a little container overhead.</p>
        <h3>Quick lookup: total bitrate for a target size</h3>
        <div className="table-scroll" role="region" aria-label="Total bitrate needed for common durations and target sizes" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Duration</th>
                <th scope="col">25 MB target</th>
                <th scope="col">100 MB target</th>
                <th scope="col">250 MB target</th>
              </tr>
            </thead>
            <tbody>
              {sizeLookup.map((row) => (
                <tr key={row.duration}>
                  <th scope="row">{row.duration}</th>
                  <td>{row.m25}</td>
                  <td>{row.m100}</td>
                  <td>{row.m250}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="field-help">Values are rounded to two decimal places and represent average total bitrate, including audio and container overhead. Use the <Link href="/video-calculator">calculator</Link> to check your own numbers.</p>
      </section>

      <section className="content-section" aria-labelledby="units">
        <h2 id="units">MB, MiB, and Mbps: why the same file gets different numbers</h2>
        <p>File managers and video apps are not consistent about what “MB” means, and bitrate adds a second layer of unit confusion.</p>
        <div className="table-scroll" role="region" aria-label="Units used for video size and bitrate" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Unit</th>
                <th scope="col">Bytes</th>
                <th scope="col">Where you see it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Megabyte (MB, decimal)</th>
                <td>1,000,000</td>
                <td>This calculator and many storage labels</td>
              </tr>
              <tr>
                <th scope="row">Mebibyte (MiB, binary)</th>
                <td>1,048,576</td>
                <td>Many operating systems show this value while labeling it “MB”</td>
              </tr>
              <tr>
                <th scope="row">Megabit (Mb)</th>
                <td>125,000 (one eighth of a decimal MB)</td>
                <td>Bitrates, usually written Mbps</td>
              </tr>
              <tr>
                <th scope="row">Megabyte per second (MB/s)</th>
                <td>1,000,000</td>
                <td>Transfer speeds: 8 Mbps equals about 1 MB/s</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p><strong>A worked comparison.</strong> A 250 MiB file contains 262,144,000 bytes, or 262.144 decimal MB. Over 240 seconds, its average total bitrate is 262.144 × 8 ÷ 240 ≈ <strong>8.74 Mbps</strong>, compared with 8.33 Mbps when 250 is treated as decimal MB. The file has not changed; only the unit has. The binary reading is about 4.9% larger because 1 MiB is 1.048576 times 1 MB.</p>
        <p>Watch the capitalization too: <strong>Mbps</strong> means megabits per second, while <strong>MB/s</strong> means megabytes per second. An 8 Mbps stream moves about 1 MB of data per second.</p>
      </section>

      <section className="content-section" aria-labelledby="variable-bitrate">
        <h2 id="variable-bitrate">Why real files differ from the estimate</h2>
        <p>An encoder rarely spends bits evenly. Most video encoding uses <strong>variable bitrate (VBR)</strong>: scenes with fast motion, grain, or detailed textures receive more bits, while static shots receive fewer. The average can land near the target while individual seconds differ a lot.</p>
        <p>Several other things move the final size away from a simple bitrate × duration estimate:</p>
        <ul>
          <li><strong>Audio:</strong> 128 kbps audio adds about 0.96 MB per minute, or 57.6 MB per hour. Music or surround audio can use more.</li>
          <li><strong>Container overhead:</strong> MP4, WebM, and MKV files store indexes, timestamps, and metadata alongside the streams.</li>
          <li><strong>Extra tracks:</strong> subtitles, chapters, and additional audio languages add bytes.</li>
          <li><strong>Encoder behavior:</strong> bitrate caps, constant-quality modes, and single-pass versus two-pass settings change how bits are distributed.</li>
        </ul>
        <p><strong>Two-pass VBR</strong> can get closer to a target because the first pass analyzes the video before the second pass encodes it. <strong>Constant bitrate (CBR)</strong> spends a steady amount per second, which is predictable for streaming but usually less efficient per byte than well-tuned VBR.</p>
      </section>

      <section className="content-section" aria-labelledby="planning">
        <h2 id="planning">Planning an export step by step</h2>
        <p>A target size is a budget. Split it before you touch the encoder:</p>
        <ol className="instruction-list">
          <li><strong>Convert the limit to decimal MB.</strong> If a destination states a size in MiB or GiB, convert it first so your numbers match the formulas.</li>
          <li><strong>Enter duration and target size in the calculator.</strong> The result is the total bitrate your whole file can use.</li>
          <li><strong>Reserve space for audio.</strong> For one stereo AAC track at 128 kbps, subtract 0.128 Mbps.</li>
          <li><strong>Leave a small margin.</strong> Container overhead and VBR variation can push the file slightly above the nominal estimate, so aim a little under a hard limit.</li>
          <li><strong>Set the encoder&apos;s video bitrate to the remainder.</strong> Prefer two-pass VBR when the target is tight, export a short test, and check the real file size and visible quality.</li>
        </ol>
        <div className="table-scroll" role="region" aria-label="Example bitrate budget for a 100 MB, 240-second video" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Budget item</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Target size</th>
                <td>100 MB</td>
              </tr>
              <tr>
                <th scope="row">Duration</th>
                <td>240 seconds (4 minutes)</td>
              </tr>
              <tr>
                <th scope="row">Total bitrate for the target</th>
                <td>3.33 Mbps</td>
              </tr>
              <tr>
                <th scope="row">Audio allowance (128 kbps AAC)</th>
                <td>0.128 Mbps</td>
              </tr>
              <tr>
                <th scope="row">Bitrate available for video</th>
                <td>About 3.2 Mbps</td>
              </tr>
              <tr>
                <th scope="row">Margin to keep free</th>
                <td>Container overhead and VBR variation</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Lowering the bitrate target usually means fewer bits per second, but the visible cost depends on the content. Motion, grain, and fine text are usually the first details to soften. A bitrate estimate does not compress anything by itself: use the calculator to plan, then encode in your editor or try the <Link href="/video-compressor">browser compressor</Link> and compare the output with your original. When the export is ready, the <Link href="/thumbnail-maker">thumbnail maker</Link> can capture a cover frame at a chosen size.</p>
        <div className="inline-links">
          <Link href="/video-calculator">Open the size &amp; bitrate calculator</Link>
          <Link href="/video-compressor">Compress a video locally</Link>
          <Link href="/guides/compress-video-for-web">Read the compression guide</Link>
        </div>
      </section>
    </GuideShell>
  );
}
