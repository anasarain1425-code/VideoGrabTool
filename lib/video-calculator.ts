/** Calculates decimal megabits per second from decimal megabytes and seconds. */
export function bitrateFromSize(sizeMegabytes: number, durationSeconds: number): number | null {
  if (!Number.isFinite(sizeMegabytes) || !Number.isFinite(durationSeconds)) return null;
  if (sizeMegabytes <= 0 || durationSeconds <= 0) return null;
  return (sizeMegabytes * 8) / durationSeconds;
}

/** Estimates decimal megabytes from decimal megabits per second and seconds. */
export function sizeFromBitrate(bitrateMbps: number, durationSeconds: number): number | null {
  if (!Number.isFinite(bitrateMbps) || !Number.isFinite(durationSeconds)) return null;
  if (bitrateMbps <= 0 || durationSeconds <= 0) return null;
  return (bitrateMbps * durationSeconds) / 8;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '—';
  const wholeSeconds = Math.floor(seconds);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const remainingSeconds = wholeSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
    : `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}
