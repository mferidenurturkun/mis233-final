import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { analyzeTelemetry, evaluateDetectionAccuracy } from './src/utils/telemetryAnalysis.js';

const mockJsonPath = new URL('../turkun-ai-datasource/src/mock-telemetry.json', import.meta.url);
const mockRecords = JSON.parse(fs.readFileSync(mockJsonPath, 'utf8'));

test('1. Empty query input returns NO_DATA instead of fabricating fake series', () => {
  const emptyResult = analyzeTelemetry([], 3, 16);
  assert.equal(emptyResult.hasData, false);
  assert.equal(emptyResult.status, 'NO_DATA');
  assert.equal(emptyResult.anomalies.length, 0);
  assert.equal(emptyResult.forecast, null);
});

test('2. Sliding-window Median/MAD detects known spikes in mock-telemetry.json with 0 false positives', () => {
  const values = mockRecords.map((r) => r.latencyMs);
  const knownSpikes = mockRecords
    .map((r, idx) => (r.isKnownSpike ? idx : -1))
    .filter((idx) => idx !== -1);

  const metrics = evaluateDetectionAccuracy(values, knownSpikes, 3, 5);
  assert.equal(metrics.truePositives, 2);
  assert.equal(metrics.falsePositives, 0);
  assert.equal(metrics.falseNegatives, 0);
});

test('3. Benchmark on 61-point synthetic stream: measures TP/FP/FN and keeps status NORMAL after recovery', () => {
  const knownSpikes = [20, 42, 55];
  const spikeSet = new Set(knownSpikes);
  const series = [];

  for (let i = 0; i <= 60; i++) {
    let v = 65 + Math.sin(i * 0.35) * 6 + Math.cos(i * 1.7) * 1.5;
    if (spikeSet.has(i)) {
      v += 3 * 14;
    }
    series.push(Number(v.toFixed(2)));
  }

  const analysis = analyzeTelemetry(series, 3, 16);
  const metrics = evaluateDetectionAccuracy(series, knownSpikes, 3, 16);

  // Last point (index 60) is normal, so panel status recovers to NORMAL instead of sticking on CRITICAL
  assert.equal(analysis.status, 'NORMAL');
  assert.equal(metrics.truePositives, 3);
  assert.equal(metrics.falsePositives, 0);
  assert.equal(metrics.falseNegatives, 0);
});
