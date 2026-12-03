import test from 'node:test';
import assert from 'node:assert/strict';

function analyzeTelemetry(values, sensitivity = 3) {
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const threshold = Math.max(0.8, 3.6 - sensitivity * 0.5);

  const anomalies = values.filter((v) => stdDev > 0 && Math.abs(v - mean) / stdDev > threshold);
  const last = values[values.length - 1];
  const prev = values[values.length - 2] ?? last;
  const forecast = Number((last + (last - prev) * 0.5).toFixed(2));

  return { mean: Number(mean.toFixed(2)), anomalies, forecast };
}

test('AI Z-score detector catches sudden latency spikes', () => {
  const series = [62, 64, 61, 65, 63, 145, 64, 66];
  const result = analyzeTelemetry(series, 3);
  assert.equal(result.anomalies.includes(145), true);
  assert.equal(result.forecast, 67);
});

test('Datasource error handler rejects unreachable API streams cleanly', () => {
  const fetchStream = (metricType) => {
    if (metricType === 'simulate_api_error') {
      throw new Error('Telemetry endpoint unreachable (503)');
    }
    return [{ time: 1733240000000, value: 64.2 }];
  };

  assert.throws(() => fetchStream('simulate_api_error'), /unreachable/);
  assert.equal(fetchStream('mock_json_dataset').length, 1);
});
