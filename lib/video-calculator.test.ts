import test from 'node:test';
import assert from 'node:assert/strict';
import { bitrateFromSize, formatDuration, sizeFromBitrate } from './video-calculator';

test('calculates average bitrate using decimal MB and Mbps', () => {
  assert.equal(bitrateFromSize(1000, 3600), 20 / 9);
});

test('estimates output size from bitrate and duration', () => {
  assert.equal(sizeFromBitrate(2.5, 3600), 1125);
});

test('rejects zero, negative, and non-finite inputs', () => {
  assert.equal(bitrateFromSize(0, 30), null);
  assert.equal(bitrateFromSize(10, 0), null);
  assert.equal(sizeFromBitrate(-1, 30), null);
  assert.equal(sizeFromBitrate(1, Number.POSITIVE_INFINITY), null);
});

test('formats durations as minutes or hours', () => {
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(3661), '1:01:01');
  assert.equal(formatDuration(Number.NaN), '—');
});
