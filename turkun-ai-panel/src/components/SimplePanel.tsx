import React, { useState } from 'react';
import { FieldType, PanelProps } from '@grafana/data';
import { SimpleOptions } from '../types';

interface Props extends PanelProps<SimpleOptions> {}

interface AiInsight {
  mean: number;
  stdDev: number;
  slope: number;
  forecastNext: number;
  anomalies: number[];
  summary: string;
  severity: 'normal' | 'warning' | 'critical';
}

function analyzeSeriesWithClientAi(values: number[], sensitivity: number): AiInsight {
  const n = values.length;
  if (n === 0) {
    return {
      mean: 0,
      stdDev: 0,
      slope: 0,
      forecastNext: 0,
      anomalies: [],
      summary: 'No numeric series detected. Connect a datasource or use Grafana TestData.',
      severity: 'normal',
    };
  }

  const mean = values.reduce((acc, v) => acc + v, 0) / n;
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / n;
  const stdDev = Math.sqrt(variance);

  // Ordinary Least Squares (OLS) linear trend slope
  let num = 0;
  let den = 0;
  const xMean = (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    num += (i - xMean) * (values[i] - mean);
    den += Math.pow(i - xMean, 2);
  }
  const slope = den === 0 ? 0 : num / den;
  const forecastNext = values[n - 1] + slope;

  // Z-score based anomaly detection
  const threshold = Math.max(0.8, 3.0 - sensitivity * 0.4);
  const anomalies: number[] = [];
  values.forEach((v, idx) => {
    const z = stdDev === 0 ? 0 : Math.abs((v - mean) / stdDev);
    if (z >= threshold) {
      anomalies.push(idx);
    }
  });

  const trendText =
    Math.abs(slope) < 0.05
      ? 'stable trajectory'
      : slope > 0
      ? `upward drift (+${slope.toFixed(2)}/step)`
      : `downward drift (${slope.toFixed(2)}/step)`;

  const severity: AiInsight['severity'] =
    anomalies.length >= 2 ? 'critical' : anomalies.length === 1 ? 'warning' : 'normal';

  const summary =
    anomalies.length > 0
      ? `Detected ${anomalies.length} Z-score anomaly point(s) with ${trendText}. Next step forecast: ${forecastNext.toFixed(2)}.`
      : `System operating within normal variance (σ=${stdDev.toFixed(2)}) on a ${trendText}. Next step forecast: ${forecastNext.toFixed(2)}.`;

  return { mean, stdDev, slope, forecastNext, anomalies, summary, severity };
}

export const SimplePanel: React.FC<Props> = ({ options, data, width, height }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Extract first numeric field from Grafana DataFrame
  let numericValues: number[] = [];
  let seriesName = 'Demo Telemetry Stream';

  for (const frame of data.series) {
    const numField = frame.fields.find((f) => f.type === FieldType.number);
    if (numField && numField.values.length > 0) {
      numericValues = Array.from({ length: numField.values.length }, (_, i) => Number(numField.values.get(i)));
      seriesName = frame.name || numField.name || seriesName;
      break;
    }
  }

  // Fallback sample stream if panel is added before selecting a query
  if (numericValues.length === 0) {
    numericValues = [42, 45, 44, 48, 47, 89, 51, 53, 55, 58];
  }

  const insight = analyzeSeriesWithClientAi(numericValues, options.sensitivity ?? 3);
  const accent = options.accentColor || '#38bdf8';

  const chartW = Math.max(240, width - 32);
  const chartH = Math.max(90, height - 165);
  const allPoints = options.showForecast ? [...numericValues, insight.forecastNext] : numericValues;
  const minVal = Math.min(...allPoints);
  const maxVal = Math.max(...allPoints);
  const range = maxVal - minVal || 1;

  const getX = (idx: number) => (idx / Math.max(1, allPoints.length - 1)) * (chartW - 24) + 12;
  const getY = (val: number) => chartH - 14 - ((val - minVal) / range) * (chartH - 28);

  const polylinePoints = numericValues.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');

  const badgeBg =
    insight.severity === 'critical' ? '#ef4444' : insight.severity === 'warning' ? '#f59e0b' : '#10b981';

  return (
    <div
      style={{
        width,
        height,
        padding: '14px 16px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)',
        color: '#f8fafc',
        borderRadius: '10px',
        fontFamily: 'Inter, system-ui, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Header + Student Signature (Mandatory Requirement) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: accent }}>{seriesName}</div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            Developed by <strong>{options.studentName || 'Mubeccel Feride Nur Turkun'}</strong>, Fall 2026
          </div>
        </div>
        <span
          style={{
            background: badgeBg,
            color: '#0f172a',
            fontWeight: 800,
            fontSize: '10px',
            padding: '3px 8px',
            borderRadius: '999px',
            textTransform: 'uppercase',
          }}
        >
          AI: {insight.severity}
        </span>
      </div>

      {/* Interactive SVG Telemetry Chart */}
      <svg width={chartW} height={chartH} style={{ background: 'rgba(15, 23, 42, 0.55)', borderRadius: '8px' }}>
        <polyline fill="none" stroke={accent} strokeWidth="2.5" points={polylinePoints} />
        {options.showForecast && numericValues.length > 0 && (
          <line
            x1={getX(numericValues.length - 1)}
            y1={getY(numericValues[numericValues.length - 1])}
            x2={getX(numericValues.length)}
            y2={getY(insight.forecastNext)}
            stroke="#facc15"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        )}
        {numericValues.map((val, idx) => {
          const isAnomaly = insight.anomalies.includes(idx);
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={getX(idx)}
                cy={getY(val)}
                r={isHovered ? 6 : isAnomaly ? 5 : 3.5}
                fill={isAnomaly ? '#ef4444' : accent}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
        {options.showForecast && (
          <circle
            cx={getX(numericValues.length)}
            cy={getY(insight.forecastNext)}
            r={4.5}
            fill="#facc15"
          />
        )}
      </svg>

      {/* AI Summary & Live Hover Readout */}
      <div
        style={{
          background: 'rgba(30, 41, 59, 0.9)',
          border: `1px solid ${accent}44`,
          borderRadius: '8px',
          padding: '8px 10px',
          fontSize: '11.5px',
          lineHeight: 1.4,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#cbd5e1' }}>
          <span>
            Mean: <b>{insight.mean.toFixed(2)}</b> | σ: <b>{insight.stdDev.toFixed(2)}</b>
          </span>
          <span>
            {hoveredIdx !== null
              ? `Point #${hoveredIdx + 1}: ${numericValues[hoveredIdx].toFixed(2)}`
              : `Latest: ${numericValues[numericValues.length - 1]?.toFixed(2)}`}
          </span>
        </div>
        <div style={{ color: '#e2e8f0' }}>🤖 {insight.summary}</div>
      </div>
    </div>
  );
};
