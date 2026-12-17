'use client';

import { useEffect, useRef, useState } from 'react';
import { bitrateFromSize, formatDuration, sizeFromBitrate } from '@/lib/video-calculator';

function numericValue(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}

function displayNumber(value: number | null, digits = 2): string {
  return value === null || !Number.isFinite(value)
    ? 'Enter valid values'
    : value.toLocaleString(undefined, { maximumFractionDigits: digits });
}

export function VideoCalculator() {
  const [duration, setDuration] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [targetSize, setTargetSize] = useState('');
  const [targetBitrate, setTargetBitrate] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileStatus, setFileStatus] = useState('');
  const objectUrl = useRef<string | null>(null);

  useEffect(() => () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  function clearFileState() {
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
    }
    setFileName('');
    setDuration('');
    setFileSize('');
  }

  function handleVideoFile(file?: File) {
    if (!file) return;
    // Clear the previous file's details and derived inputs before validating,
    // so a rejected selection can never show stale information or results.
    // Target size and target bitrate remain as manual planning inputs.
    clearFileState();
    if (file.type && !file.type.startsWith('video/')) {
      setFileStatus('Choose a video file supported by your browser.');
      return;
    }

    const url = URL.createObjectURL(file);
    objectUrl.current = url;
    setFileName(file.name);
    setFileSize((file.size / 1_000_000).toString());
    setFileStatus('Reading duration locally…');

    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      if (objectUrl.current !== url) return;
      if (Number.isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration.toFixed(2));
        setFileStatus(`Read ${formatDuration(video.duration)} of video metadata on this device.`);
      } else {
        setFileStatus('Duration is not available. Enter it manually below.');
      }
      URL.revokeObjectURL(url);
      objectUrl.current = null;
    };
    video.onerror = () => {
      if (objectUrl.current !== url) return;
      setFileStatus('Your browser could not read this video’s duration. Enter it manually below.');
      URL.revokeObjectURL(url);
      objectUrl.current = null;
    };
    video.src = url;
  }

  const seconds = numericValue(duration);
  const actualBitrate = bitrateFromSize(numericValue(fileSize), seconds);
  const requiredBitrate = bitrateFromSize(numericValue(targetSize), seconds);
  const estimatedSize = sizeFromBitrate(numericValue(targetBitrate), seconds);

  return (
    <div className="tool-stack">
      <section className="tool-panel" aria-labelledby="video-file-heading">
        <div className="panel-heading">
          <div>
            <p className="step-label">Optional</p>
            <h2 id="video-file-heading">Read a local video</h2>
          </div>
          <span className="privacy-chip">Stays on your device</span>
        </div>
        <label className="file-picker">
          <span className="file-icon" aria-hidden="true">↑</span>
          <span><strong>Choose a video</strong><small>No upload. We read only its size and duration.</small></span>
          <input
            type="file"
            accept="video/*"
            onChange={(event) => { const input = event.currentTarget; handleVideoFile(input.files?.[0]); input.value = ''; }}
            aria-describedby="calculator-file-status"
          />
        </label>
        {fileName && <p className="file-name">{fileName}</p>}
        <p className="form-status" id="calculator-file-status" role="status">{fileStatus}</p>
      </section>

      <section className="tool-panel" aria-labelledby="calculator-inputs-heading">
        <div className="panel-heading">
          <div>
            <p className="step-label">Calculator</p>
            <h2 id="calculator-inputs-heading">Enter video details</h2>
          </div>
        </div>
        <div className="field-grid">
          <label className="field-label">
            Duration <span>(seconds)</span>
            <input className="tool-input" type="number" min="0.01" step="any" inputMode="decimal" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="e.g. 120" />
          </label>
          <label className="field-label">
            Current file size <span>(MB)</span>
            <input className="tool-input" type="number" min="0.01" step="any" inputMode="decimal" value={fileSize} onChange={(event) => setFileSize(event.target.value)} placeholder="e.g. 250" />
          </label>
          <label className="field-label">
            Desired file size <span>(MB)</span>
            <input className="tool-input" type="number" min="0.01" step="any" inputMode="decimal" value={targetSize} onChange={(event) => setTargetSize(event.target.value)} placeholder="e.g. 100" />
          </label>
          <label className="field-label">
            Target average bitrate <span>(Mbps)</span>
            <input className="tool-input" type="number" min="0.01" step="any" inputMode="decimal" value={targetBitrate} onChange={(event) => setTargetBitrate(event.target.value)} placeholder="e.g. 5" />
          </label>
        </div>
      </section>

      <section className="results-grid" aria-label="Calculated results" aria-live="polite">
        <article className="result-card">
          <span>Current average bitrate</span>
          <strong>{displayNumber(actualBitrate)} <small>Mbps</small></strong>
          <p>Estimated from the whole file, including audio and container overhead.</p>
        </article>
        <article className="result-card">
          <span>Bitrate for desired size</span>
          <strong>{displayNumber(requiredBitrate)} <small>Mbps</small></strong>
          <p>Average total bitrate needed to reach the desired file size.</p>
        </article>
        <article className="result-card">
          <span>Estimated size at target bitrate</span>
          <strong>{displayNumber(estimatedSize)} <small>MB</small></strong>
          <p>Uses decimal megabytes; real output can vary by container and audio.</p>
        </article>
      </section>
    </div>
  );
}
