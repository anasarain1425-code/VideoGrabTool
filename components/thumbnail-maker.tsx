'use client';

import { useEffect, useRef, useState } from 'react';

const sizes = {
  '1280x720': [1280, 720],
  '1080x1080': [1080, 1080],
  '1080x1350': [1080, 1350],
  '1080x1920': [1080, 1920],
  custom: [0, 0],
} as const;

type SizePreset = keyof typeof sizes;

export function ThumbnailMaker() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sourceUrl = useRef<string | null>(null);
  const resultUrl = useRef<string | null>(null);
  const [sourceName, setSourceName] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState('0');
  const [preset, setPreset] = useState<SizePreset>('1280x720');
  const [customWidth, setCustomWidth] = useState('1280');
  const [customHeight, setCustomHeight] = useState('720');
  const [fit, setFit] = useState<'cover' | 'contain'>('cover');
  const [background, setBackground] = useState('#111827');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [previewUrl, setPreviewUrl] = useState('');
  const [resultFormat, setResultFormat] = useState<'image/jpeg' | 'image/png' | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => () => {
    if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
  }, []);

  function handleVideoFile(file?: File) {
    if (!file) return;
    setError('');
    setStatus('');
    setPreviewUrl('');
    setResultFormat(null);
    if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
    sourceUrl.current = null;
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = null;
    setVideoUrl('');
    setSourceName('');
    setDuration(0);
    setTime('0');
    if (file.type && !file.type.startsWith('video/')) {
      setError('Choose a video file your browser can play.');
      return;
    }

    const url = URL.createObjectURL(file);
    sourceUrl.current = url;
    setSourceName(file.name);
    setDuration(0);
    setTime('0');
    setVideoUrl(url);
    setStatus('Video selected. Choose a frame and output size. The file stays local.');
  }

  function handleMetadata() {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    setDuration(video.duration);
    setTime('0');
  }

  function handleVideoError() {
    if (sourceUrl.current) {
      URL.revokeObjectURL(sourceUrl.current);
      sourceUrl.current = null;
    }
    setVideoUrl('');
    setSourceName('');
    setDuration(0);
    setTime('0');
    setError('Your browser could not decode this video. Try an MP4, WebM, or MOV file with a supported codec.');
    setStatus('');
  }

  async function seekTo(video: HTMLVideoElement, seconds: number) {
    if (Math.abs(video.currentTime - seconds) < 0.02) return;
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error('Seeking took too long. Try playing the video first, then select a frame.'));
      }, 12_000);
      const cleanup = () => {
        window.clearTimeout(timeout);
        video.removeEventListener('seeked', onSeeked);
        video.removeEventListener('error', onError);
      };
      const onSeeked = () => { cleanup(); resolve(); };
      const onError = () => { cleanup(); reject(new Error('This video frame could not be decoded by your browser.')); };
      video.addEventListener('seeked', onSeeked, { once: true });
      video.addEventListener('error', onError, { once: true });
      video.currentTime = seconds;
    });
  }

  async function waitForFrameData(video: HTMLVideoElement) {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) return;
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error('The browser could not decode this frame in time. Try playing the video first.'));
      }, 12_000);
      const cleanup = () => {
        window.clearTimeout(timeout);
        video.removeEventListener('loadeddata', onLoaded);
        video.removeEventListener('error', onError);
      };
      const onLoaded = () => { cleanup(); resolve(); };
      const onError = () => { cleanup(); reject(new Error('This video frame could not be decoded by your browser.')); };
      video.addEventListener('loadeddata', onLoaded, { once: true });
      video.addEventListener('error', onError, { once: true });
    });
  }

  async function createThumbnail() {
    const video = videoRef.current;
    if (!video || !videoUrl || !duration) {
      setError('Choose a playable video before creating a thumbnail.');
      return;
    }

    const [presetWidth, presetHeight] = sizes[preset];
    const width = preset === 'custom' ? Number(customWidth) : presetWidth;
    const height = preset === 'custom' ? Number(customHeight) : presetHeight;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 64 || height < 64 || width > 3840 || height > 3840 || width * height > 16_000_000) {
      setError('Use dimensions from 64 to 3,840 pixels and keep the image under 16 megapixels.');
      return;
    }

    const requestedTime = Number(time);
    if (!Number.isFinite(requestedTime) || requestedTime < 0 || requestedTime > duration) {
      setError('Choose a frame time within the video duration.');
      return;
    }

    setBusy(true);
    setError('');
    setStatus('Seeking to the selected frame…');
    try {
      const frameTime = Math.min(requestedTime, Math.max(0, duration - 0.05));
      await seekTo(video, frameTime);
      await waitForFrameData(video);
      if (!video.videoWidth || !video.videoHeight) throw new Error('The selected video has no readable frame dimensions.');

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not create an image canvas.');

      context.fillStyle = background;
      context.fillRect(0, 0, width, height);
      const scale = fit === 'cover'
        ? Math.max(width / video.videoWidth, height / video.videoHeight)
        : Math.min(width / video.videoWidth, height / video.videoHeight);
      const drawWidth = video.videoWidth * scale;
      const drawHeight = video.videoHeight * scale;
      context.drawImage(video, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (value) => value ? resolve(value) : reject(new Error('The browser could not export this thumbnail.')),
          format,
          quality / 100,
        );
      });
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setPreviewUrl(url);
      setResultFormat(format);
      setStatus(`Thumbnail ready: ${width} × ${height} ${format === 'image/png' ? 'PNG' : 'JPEG'}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the thumbnail. Try another frame or video.');
      setStatus('');
    } finally {
      setBusy(false);
    }
  }

  const downloadName = `${sourceName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 64) || 'video'}-thumbnail.${resultFormat === 'image/png' ? 'png' : 'jpg'}`;

  return (
    <div className="tool-stack">
      <section className="tool-panel" aria-labelledby="thumbnail-upload-heading">
        <div className="panel-heading">
          <div>
            <p className="step-label">Step 1</p>
            <h2 id="thumbnail-upload-heading">Choose a video</h2>
          </div>
          <span className="privacy-chip">Local processing</span>
        </div>
        <label className="file-picker">
          <span className="file-icon" aria-hidden="true">↑</span>
          <span><strong>Select a video file</strong><small>Decoded in this tab; nothing is uploaded.</small></span>
          <input type="file" accept="video/*" onChange={(event) => { const input = event.currentTarget; handleVideoFile(input.files?.[0]); input.value = ''; }} aria-describedby={error ? 'thumbnail-status thumbnail-error' : 'thumbnail-status'} />
        </label>
        {videoUrl && (
          <div className="video-preview-wrap">
            <video ref={videoRef} src={videoUrl} controls muted playsInline preload="auto" onLoadedMetadata={handleMetadata} onError={handleVideoError} onTimeUpdate={() => { if (videoRef.current) setTime(videoRef.current.currentTime.toFixed(1)); }} aria-label={`Local video preview: ${sourceName}`} />
            <p className="file-name">{sourceName} · {duration ? `${duration.toFixed(1)} seconds` : 'reading duration…'}</p>
          </div>
        )}
        <p className="form-status" id="thumbnail-status" role="status">{status}</p>
        {error && <p className="form-error" id="thumbnail-error" role="alert">{error}</p>}
      </section>

      <section className="tool-panel" aria-labelledby="thumbnail-settings-heading">
        <div className="panel-heading">
          <div>
            <p className="step-label">Step 2</p>
            <h2 id="thumbnail-settings-heading">Choose the frame and size</h2>
          </div>
        </div>
        <div className="field-grid">
          <label className="field-label">
            Frame time <span>(seconds)</span>
            <input className="tool-input" type="number" min="0" max={duration || undefined} step="0.1" inputMode="decimal" value={time} onChange={(event) => setTime(event.target.value)} />
          </label>
          <label className="field-label">
            Output dimensions
            <select className="tool-input" value={preset} onChange={(event) => setPreset(event.target.value as SizePreset)}>
              <option value="1280x720">1280 × 720 (16:9)</option>
              <option value="1080x1080">1080 × 1080 (square)</option>
              <option value="1080x1350">1080 × 1350 (4:5)</option>
              <option value="1080x1920">1080 × 1920 (9:16)</option>
              <option value="custom">Custom dimensions</option>
            </select>
          </label>
          {preset === 'custom' && (
            <>
              <label className="field-label">Width <span>(px)</span><input className="tool-input" type="number" min="64" max="3840" value={customWidth} onChange={(event) => setCustomWidth(event.target.value)} /></label>
              <label className="field-label">Height <span>(px)</span><input className="tool-input" type="number" min="64" max="3840" value={customHeight} onChange={(event) => setCustomHeight(event.target.value)} /></label>
            </>
          )}
          <label className="field-label">
            Fit mode
            <select className="tool-input" value={fit} onChange={(event) => setFit(event.target.value as 'cover' | 'contain')}>
              <option value="cover">Fill frame (crop edges)</option>
              <option value="contain">Fit entire frame</option>
            </select>
          </label>
          {fit === 'contain' && <label className="field-label">Background color<input className="color-input" type="color" value={background} onChange={(event) => setBackground(event.target.value)} /></label>}
          <label className="field-label">
            Image format
            <select className="tool-input" value={format} onChange={(event) => setFormat(event.target.value as 'image/jpeg' | 'image/png')}>
              <option value="image/jpeg">JPEG (smaller file)</option>
              <option value="image/png">PNG (lossless)</option>
            </select>
          </label>
          {format === 'image/jpeg' && (
            <label className="field-label range-field">JPEG quality <span>{quality}%</span><input type="range" min="50" max="100" step="1" value={quality} onChange={(event) => setQuality(Number(event.target.value))} /></label>
          )}
        </div>
        <p className="field-help">Large dimensions need more browser memory. Custom exports are limited to 16 megapixels for mobile reliability.</p>
        <button className="primary-button" type="button" onClick={createThumbnail} disabled={!videoUrl || !duration || busy}>{busy ? 'Creating thumbnail…' : 'Create thumbnail'}</button>
      </section>

      {previewUrl && (
        <section className="tool-panel result-preview" aria-labelledby="thumbnail-result-heading">
          <div className="panel-heading">
            <div><p className="step-label">Step 3</p><h2 id="thumbnail-result-heading">Your thumbnail</h2></div>
            <a className="download-button" href={previewUrl} download={downloadName}>Download image</a>
          </div>
          {/* This is a local preview generated from the selected frame. */}
          <img src={previewUrl} alt={`${resultFormat === 'image/png' ? 'PNG' : 'JPEG'} thumbnail from ${sourceName} at ${Number(time).toFixed(1)} seconds`} />
        </section>
      )}
    </div>
  );
}
