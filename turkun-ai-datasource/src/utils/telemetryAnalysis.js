function computeMedian(arr) {
  if (!arr || arr.length === 0) {
    return 0;
  }
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/**
 * Sliding-window Median + MAD (Median Absolute Deviation) anomaly detector.
 * Resistant to outlier masking and avoids keeping the live status stuck on CRITICAL.
 */
export function analyzeTelemetry(values, sensitivity = 3, windowSize = 10) {
  if (!Array.isArray(values) || values.length === 0) {
    return {
      hasData: false,
      median: 0,
      mad: 0,
      lastValue: 0,
      anomalies: [],
      anomalyIndices: [],
      status: 'NO_DATA',
      forecast: null,
    };
  }

  const clampedSensitivity = Math.min(5, Math.max(1, Number(sensitivity) || 3));
  const threshold = Number((6.2 - clampedSensitivity * 0.7).toFixed(2));
  const anomalyIndices = [];
  const anomalies = [];

  for (let i = 0; i < values.length; i++) {
    const windowSlice =
      i >= windowSize
        ? values.slice(i - windowSize, i)
        : values.slice(0, Math.min(values.length, windowSize)).filter((_, idx) => idx !== i);

    const reference = windowSlice.length > 0 ? windowSlice : [values[i]];
    const winMedian = computeMedian(reference);
    const absDevs = reference.map((v) => Math.abs(v - winMedian));
    const mad = computeMedian(absDevs);
    const scaledMad = Math.max(1.4826 * mad, 1.5);
    const modifiedZ = Math.abs(values[i] - winMedian) / scaledMad;

    if (modifiedZ > threshold) {
      anomalyIndices.push(i);
      anomalies.push(values[i]);
    }
  }

  const overallMedian = Number(computeMedian(values).toFixed(2));
  const overallMad = Number(
    computeMedian(values.map((v) => Math.abs(v - overallMedian))).toFixed(2)
  );
  const lastIdx = values.length - 1;
  const lastValue = Number(values[lastIdx].toFixed(2));

  // Status reflects current/recent behavior rather than sticking permanently on old spikes
  let status = 'NORMAL';
  if (anomalyIndices.includes(lastIdx)) {
    status = 'CRITICAL';
  } else if (anomalyIndices.some((idx) => idx >= values.length - 5)) {
    status = 'WARNING';
  }

  // Robust next-step forecast using median of recent step deltas
  const recent = values.slice(-4);
  const deltas = [];
  for (let i = 1; i < recent.length; i++) {
    deltas.push(recent[i] - recent[i - 1]);
  }
  const medianDelta = deltas.length > 0 ? computeMedian(deltas) : 0;
  const forecast = Number((lastValue + medianDelta * 0.5).toFixed(2));

  return {
    hasData: true,
    median: overallMedian,
    mad: overallMad,
    lastValue,
    anomalies,
    anomalyIndices,
    status,
    forecast,
  };
}

/**
 * Evaluates True Positives, False Positives, and False Negatives against known spike indices.
 */
export function evaluateDetectionAccuracy(values, knownSpikeIndices, sensitivity = 3, windowSize = 10) {
  const analysis = analyzeTelemetry(values, sensitivity, windowSize);
  const detectedSet = new Set(analysis.anomalyIndices);
  const truthSet = new Set(knownSpikeIndices);

  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;

  for (const idx of detectedSet) {
    if (truthSet.has(idx)) {
      truePositives++;
    } else {
      falsePositives++;
    }
  }

  for (const idx of truthSet) {
    if (!detectedSet.has(idx)) {
      falseNegatives++;
    }
  }

  const precision =
    truePositives + falsePositives > 0
      ? Number(((truePositives / (truePositives + falsePositives)) * 100).toFixed(1))
      : 100;
  const recall =
    truePositives + falseNegatives > 0
      ? Number(((truePositives / (truePositives + falseNegatives)) * 100).toFixed(1))
      : 100;

  return {
    truePositives,
    falsePositives,
    falseNegatives,
    precision,
    recall,
    detectedIndices: analysis.anomalyIndices,
  };
}