'use client';

import { useEffect, useRef, useState } from 'react';
import type { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

type Quality = 'low' | 'medium' | 'high';

const qualityOptions: Record<Quality, { label: string; bitrateRatio: number; description: string }> = {
  low: { label: 'Low', bitrateRatio: 0.5, description: 'Smaller file, softer detail' },
  medium: { label: 'Medium', bitrateRatio: 0.7, description: 'Balanced size and quality' },
  high: { label: 'High', bitrateRatio: 0.9, description: 'More detail, usually a larger file' },
};

const CORE_VERSION = '0.12.10';
const CORE_BASE_URL = `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE_VERSION}/dist/umd`;
const LARGE_FILE_WARNING_BYTES = 200 * 1024 * 1024;
const MAX_INPUT_BYTES = Math.floor(1.8 * 1024 * 1024 * 1024);

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function safeExtension(file: File) {
  const extension = file.name.match(/\.([a-z0-9]{1,8})$/i)?.[1]?.toLowerCase();
  return extension || 'video';
}

function compressionErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  if (/out of memory|memory access out of bounds|allocation failed|cannot allocate memory|failed to allocate|cannot enlarge memory/i.test(message)) {
    return 'This video exceeded the memory available to this browser tab. Try a shorter or smaller file, close other tabs, or use a computer with more memory.';
  }
  if (/failed to fetch|fetch failed|http \d{3}|networkerror|load failed|cors|core.*load|worker.*load/i.test(message)) {
    return 'The FFmpeg engine could not load. Check your internet connection and any content blocker, then try again. Your video was not uploaded.';
  }
  if (/unknown decoder|decoder .* not found|invalid data|unsupported|could not find codec/i.test(message)) {
    return 'This FFmpeg build could not read the video codec or container. Try an MP4, WebM, or MOV file encoded with a common codec.';
  }
  if (/unknown encoder|encoder .* not found|error initializing output stream|no such filter/i.test(message)) {
    return 'The browser FFmpeg engine does not support an encoder required for this output. Your source file is unchanged; try again later or use another video format.';
  }
  return `Compression failed: ${message.slice(0, 320)}`;
}

export function VideoCompressor() {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const loadControllerRef = useRef<AbortController | null>(null);
  const ffmpegLogRef = useRef<string[]>([]);
  const outputUrlRef = useRef<string | null>(null);
  // Incremented whenever a run starts, is stopped, or the page unloads, so a
  // superseded async run can never reset the state of a newer one.
  const runIdRef = useRef(0);
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<Quality>('medium');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Select a video to begin. It stays on this device.');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [outputSize, setOutputSize] = useState<number | null>(null);
  const [outputName, setOutputName] = useState('compressed-video.mp4');

  useEffect(() => () => {
    runIdRef.current += 1;
    loadControllerRef.current?.abort();
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    if (ffmpegRef.current) ffmpegRef.current.terminate();
  }, []);

  function clearOutput() {
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    outputUrlRef.current = null;
    setDownloadUrl('');
    setOutputSize(null);
  }

  function selectFile(nextFile?: File) {
    if (!nextFile) return;
    if (busy) return;
    setError('');
    setProgress(0);
    clearOutput();
    setStatus('Select a video to begin. It stays on this device.');
    if (!nextFile.size) {
      setFile(null);
      setError('This file is empty. Select a video with data.');
      return;
    }
    if (nextFile.size >= MAX_INPUT_BYTES) {
      setFile(null);
      setError('This file is too large for the browser-based FFmpeg engine. The current input limit is 1.8 GB; smaller files are more reliable.');
      return;
    }
    if (nextFile.type && !nextFile.type.startsWith('video/')) {
      setFile(null);
      setError('Choose a video file. Image and audio-only files are not supported by this tool.');
      return;
    }
    setFile(nextFile);
    setStatus(`Ready: ${nextFile.name} (${formatBytes(nextFile.size)}). This file is not uploaded.`);
  }

  async function loadEngine(runId: number) {
    if (ffmpegRef.current?.loaded) return ffmpegRef.current;
    setStatus('Loading the FFmpeg WebAssembly engine from jsDelivr. This may take a while the first time…');
    const { FFmpeg: FFmpegEngine } = await import('@ffmpeg/ffmpeg');
    if (runIdRef.current !== runId) throw new Error('Compression was stopped.');
    const ffmpeg = new FFmpegEngine();
    ffmpegLogRef.current = [];
    const controller = new AbortController();
    loadControllerRef.current = controller;
    ffmpeg.on('progress', ({ progress: nextProgress }) => {
      if (Number.isFinite(nextProgress)) setProgress(Math.max(0, Math.min(100, Math.round(nextProgress * 100))));
    });
    ffmpeg.on('log', ({ message }) => {
      ffmpegLogRef.current.push(message);
      if (ffmpegLogRef.current.length > 30) ffmpegLogRef.current.shift();
    });
    let coreURL = '';
    let wasmURL = '';
    try {
      const fetchCoreAsset = async (asset: string, contentType: string) => {
        const response = await fetch(`${CORE_BASE_URL}/${asset}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`FFmpeg core fetch failed (HTTP ${response.status}).`);
        return URL.createObjectURL(new Blob([await response.arrayBuffer()], { type: contentType }));
      };
      [coreURL, wasmURL] = await Promise.all([
        fetchCoreAsset('ffmpeg-core.js', 'text/javascript'),
        fetchCoreAsset('ffmpeg-core.wasm', 'application/wasm'),
      ]);
      if (runIdRef.current !== runId) throw new Error('Compression was stopped.');
      ffmpegRef.current = ffmpeg;
      await ffmpeg.load({ coreURL, wasmURL });
      if (runIdRef.current !== runId) throw new Error('Compression was stopped.');
      URL.revokeObjectURL(coreURL);
      URL.revokeObjectURL(wasmURL);
      loadControllerRef.current = null;
      return ffmpeg;
    } catch (cause) {
      if (coreURL) URL.revokeObjectURL(coreURL);
      if (wasmURL) URL.revokeObjectURL(wasmURL);
      ffmpeg.terminate();
      if (ffmpegRef.current === ffmpeg) ffmpegRef.current = null;
      if (loadControllerRef.current === controller) loadControllerRef.current = null;
      throw cause;
    }
  }

  async function compress() {
    if (!file || busy) return;
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    const isCurrentRun = () => runIdRef.current === runId;
    setBusy(true);
    setError('');
    clearOutput();
    setProgress(0);
    let inputName = '';
    let resultName = '';
    try {
      const ffmpeg = await loadEngine(runId);
      if (!isCurrentRun()) return;
      setStatus('Preparing the video in local browser memory…');
      inputName = `input.${safeExtension(file)}`;
      resultName = 'videograbtool-compressed.mp4';
      await ffmpeg.writeFile(inputName, await fetchFile(file));
      if (!isCurrentRun()) return;
      ffmpegLogRef.current = [];
      await ffmpeg.exec(['-hide_banner', '-i', inputName]);
      const probeOutput = ffmpegLogRef.current.join('\n');
      const durationMatch = probeOutput.match(/Duration:\s*(\d+):(\d+):([\d.]+)/i);
      if (!durationMatch) throw new Error('The video duration could not be read. Try a supported MP4, WebM, or MOV file.');
      const videoDuration = Number(durationMatch[1]) * 3600 + Number(durationMatch[2]) * 60 + Number(durationMatch[3]);
      if (!Number.isFinite(videoDuration) || videoDuration <= 0) throw new Error('The video duration is invalid or unavailable.');
      const sourceBitrate = file.size * 8 / videoDuration;
      const requestedVideoBitrate = Math.max(128_000, Math.floor(sourceBitrate * qualityOptions[quality].bitrateRatio - 128_000));
      const maxBitrate = Math.max(requestedVideoBitrate, 128_000);
      setStatus(`Compressing locally at an estimated ${Math.round((requestedVideoBitrate + 128_000) / 1000)} kbps. Keep this tab open…`);
      const exitCode = await ffmpeg.exec([
        '-hide_banner', '-i', inputName,
        '-map', '0:v:0', '-map', '0:a:0?',
        '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', String(requestedVideoBitrate),
        '-maxrate', String(maxBitrate), '-bufsize', String(maxBitrate * 2),
        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k',
        '-movflags', '+faststart', '-sn', '-dn', '-y', resultName,
      ]);
      if (exitCode !== 0) {
        const diagnostics = ffmpegLogRef.current.slice(-8).join('\n');
        throw new Error(`FFmpeg stopped with exit code ${exitCode}.${diagnostics ? ` ${diagnostics}` : ''}`);
      }
      if (!isCurrentRun()) return;
      const data = await ffmpeg.readFile(resultName);
      if (typeof data === 'string' || data.byteLength === 0) throw new Error('FFmpeg returned an empty output file.');
      const blob = new Blob([data], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      outputUrlRef.current = url;
      setDownloadUrl(url);
      setOutputSize(blob.size);
      setOutputName(`${file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 64) || 'video'}-compressed.mp4`);
      setProgress(100);
      const change = Math.round((1 - blob.size / file.size) * 100);
      setStatus(`Compression complete. Output is ${formatBytes(blob.size)} (${change >= 0 ? `${change}% smaller` : `${Math.abs(change)}% larger`}).`);
    } catch (cause) {
      // A superseded run was already reported as stopped by cancel().
      if (isCurrentRun()) {
        setError(compressionErrorMessage(cause));
        setStatus('');
      }
    } finally {
      if (isCurrentRun()) {
        const ffmpeg = ffmpegRef.current;
        if (ffmpeg && inputName) await ffmpeg.deleteFile(inputName).catch(() => undefined);
        if (ffmpeg && resultName) await ffmpeg.deleteFile(resultName).catch(() => undefined);
        setBusy(false);
      }
    }
  }

  function cancel() {
    runIdRef.current += 1;
    loadControllerRef.current?.abort();
    loadControllerRef.current = null;
    ffmpegRef.current?.terminate();
    ffmpegRef.current = null;
    setBusy(false);
    setProgress(0);
    setStatus('Compression stopped. The original file is unchanged.');
  }

  const largeFile = Boolean(file && file.size >= LARGE_FILE_WARNING_BYTES);
  return (
    <div className="tool-stack">
      <section className="tool-panel" aria-labelledby="compressor-file-heading">
        <div className="panel-heading">
          <div><p className="step-label">Step 1</p><h2 id="compressor-file-heading">Choose a video</h2></div>
          <span className="privacy-chip">Local processing</span>
        </div>
        <label className="file-picker">
          <span className="file-icon" aria-hidden="true">↑</span>
          <span><strong>Select a video file</strong><small>Processed in this tab; nothing is uploaded.</small></span>
          <input type="file" accept="video/*,.mkv,.avi,.mov,.mp4,.webm,.m4v" disabled={busy} onChange={(event) => { const input = event.currentTarget; selectFile(input.files?.[0]); input.value = ''; }} aria-describedby={['compressor-status', largeFile && 'compressor-large-warning', error && 'compressor-error'].filter(Boolean).join(' ')} />
        </label>
        {file && <p className="file-name">{file.name} · {formatBytes(file.size)}</p>}
        {largeFile && <p className="form-warning" id="compressor-large-warning" role="note">Large file warning: this video is 200 MB or larger. The browser may need several times its size in memory. Processing can be very slow or stop on a phone.</p>}
        <p className="form-status" id="compressor-status" role="status" aria-live="polite">{status}</p>
        {error && <p className="form-error" id="compressor-error" role="alert">{error}</p>}
      </section>

      <section className="tool-panel" aria-labelledby="compressor-quality-heading">
        <div className="panel-heading">
          <div><p className="step-label">Step 2</p><h2 id="compressor-quality-heading">Choose quality</h2></div>
        </div>
        <div className="field-grid quality-grid" role="radiogroup" aria-label="Compression quality">
          {(Object.entries(qualityOptions) as [Quality, typeof qualityOptions[Quality]][]).map(([value, option]) => (
            <label className={`quality-option${quality === value ? ' selected' : ''}`} key={value}>
              <input type="radio" name="compression-quality" value={value} checked={quality === value} onChange={() => setQuality(value)} disabled={busy} />
              <span><strong>{option.label}</strong><small>{option.description}</small></span>
            </label>
          ))}
        </div>
        <p className="field-help">Compression can make a video larger when the source is already highly compressed. Compare the result before replacing the original.</p>
        {busy && (
          <div className="compression-progress">
            <progress max="100" value={progress} aria-label="Compression progress" />
            <span>{progress}%</span>
          </div>
        )}
        <div className="compressor-actions">
          <button className="primary-button" type="button" onClick={compress} disabled={!file || busy}>{busy ? 'Compressing…' : 'Compress video'}</button>
          {busy && <button className="secondary-button" type="button" onClick={cancel}>Stop</button>}
        </div>
      </section>

      {downloadUrl && (
        <section className="tool-panel result-preview" aria-labelledby="compressor-result-heading">
          <div className="panel-heading">
            <div><p className="step-label">Step 3</p><h2 id="compressor-result-heading">Compressed video</h2></div>
            <a className="download-button" href={downloadUrl} download={outputName}>Download MP4</a>
          </div>
          <video src={downloadUrl} controls playsInline preload="metadata" aria-label="Preview of the compressed video" />
          <p className="file-name">Output: {formatBytes(outputSize ?? 0)} · Original: {file ? formatBytes(file.size) : '—'}</p>
        </section>
      )}
    </div>
  );
}
