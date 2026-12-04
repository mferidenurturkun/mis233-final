export interface TelemetryAnalysisResult {
  hasData: boolean;
  median: number;
  mad: number;
  lastValue: number;
  anomalies: number[];
  anomalyIndices: number[];
  status: 'NO_DATA' | 'NORMAL' | 'WARNING' | 'CRITICAL';
  forecast: number | null;
}

export interface DetectionAccuracyMetrics {
  truePositives: number;
  falsePositives: number;
  falseNegatives: number;
  precision: number;
  recall: number;
  detectedIndices: number[];
}

export function analyzeTelemetry(
  values: number[],
  sensitivity?: number,
  windowSize?: number
): TelemetryAnalysisResult;

export function evaluateDetectionAccuracy(
  values: number[],
  knownSpikeIndices: number[],
  sensitivity?: number,
  windowSize?: number
): DetectionAccuracyMetrics;
