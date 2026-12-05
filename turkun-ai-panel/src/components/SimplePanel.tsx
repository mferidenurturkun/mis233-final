import React, { useState } from 'react';
import { FieldType, PanelProps } from '@grafana/data';
import { SimpleOptions } from '../types';
import { analyzeTelemetry } from '../utils/telemetryAnalysis';

interface Props extends PanelProps<SimpleOptions> {}

interface HoveredPoint {
  index: number;
  xPct: number;
  yPct: number;
  title: string;
  value: number;
  statusLabel: string;
  badgeColor: string;
}

export const SimplePanel: React.FC<Props> = ({ options, data, width, height }) => {
  const configuredName = (options.developerName ?? options.studentName ?? '').trim();
  const developerName = configuredName || 'Mubeccel Feride Nur Turkun, Fall 2026';
  const accentColor = options.accentColor || '#38bdf8';
  const sensitivity = options.sensitivity ?? 3;
  const showForecast = options.showForecast ?? true;

  const [hoveredPoint, setHoveredPoint] = useState<HoveredPoint | null>(null);

  // Extract real numeric values (and optional timestamps) from Grafana query series
  let values: number[] = [];
  let timestamps: string[] = [];
  let seriesName = '';

  if (data && Array.isArray(data.series)) {
    for (const frame of data.series) {
      const numericField = frame.fields.find((f) => f.type === FieldType.number);
      const timeField = frame.fields.find((f) => f.type === FieldType.time);

      if (numericField && numericField.values && numericField.values.length > 0) {
        const extracted: number[] = [];
        const extractedTimes: string[] = [];

        for (let i = 0; i < numericField.values.length; i++) {
          const num = Number(numericField.values[i]);
          if (Number.isFinite(num)) {
            extracted.push(num);
            if (timeField && timeField.values && timeField.values[i] != null) {
              const rawTime = timeField.values[i];
              const dt = new Date(rawTime);
              extractedTimes.push(
                Number.isNaN(dt.getTime())
                  ? String(rawTime)
                  : dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
              );
            } else {
              extractedTimes.push('');
            }
          }
        }

        if (extracted.length > 0) {
          values = extracted;
          timestamps = extractedTimes;
          seriesName = frame.name || numericField.name || 'Telemetry Stream';
          break;
        }
      }
    }
  }

  const analysis = analyzeTelemetry(values, sensitivity, 16);
  const isCompact = width < 400 || height < 230;
  const isTiny = width < 270 || height < 170;

  const badgeColors: Record<string, { bg: string; fg: string; border: string; label: string }> = {
    NORMAL: { bg: '#052e16', fg: '#4ade80', border: '#166534', label: 'AI: NORMAL' },
    WARNING: { bg: '#451a03', fg: '#fbbf24', border: '#92400e', label: 'AI: RECENT SPIKE' },
    CRITICAL: { bg: '#450a0a', fg: '#f87171', border: '#991b1b', label: 'AI: CRITICAL' },
    NO_DATA: { bg: '#1e293b', fg: '#94a3b8', border: '#334155', label: 'AI: NO DATA' },
  };

  const badge = badgeColors[analysis.status] || badgeColors.NO_DATA;

  const containerStyle: React.CSSProperties = {
    width: `${width}px`,
    height: `${height}px`,
    boxSizing: 'border-box',
    overflow: 'hidden',
    background: 'linear-gradient(145deg, #0b1120 0%, #111827 100%)',
    color: '#f8fafc',
    borderRadius: '8px',
    padding: isTiny ? '8px 10px' : isCompact ? '10px 12px' : '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: isTiny ? '4px' : '8px',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  };

  if (!analysis.hasData) {
    return (
      <div style={containerStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            minWidth: 0,
          }}
        >
          <span
            style={{
              fontSize: isTiny ? '11px' : '13px',
              fontWeight: 700,
              color: accentColor,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Developed by {developerName}
          </span>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '999px',
              background: badge.bg,
              color: badge.fg,
              border: `1px solid ${badge.border}`,
              flexShrink: 0,
            }}
          >
            {badge.label}
          </span>
        </div>

        <div
          style={{
            flex: '1 1 auto',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px dashed #334155',
            borderRadius: '6px',
            padding: '8px',
            textAlign: 'center',
            overflow: 'hidden',
          }}
        >
          <div style={{ fontSize: isTiny ? '12px' : '14px', fontWeight: 600, color: '#e2e8f0' }}>
            Veri yok / No telemetry data returned
          </div>
          {!isTiny && (
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
              Sorgu boş sonuç döndürdü. Veri kaynağı seçin veya zaman aralığını kontrol edin.
            </div>
          )}
        </div>
      </div>
    );
  }

  const allPoints =
    showForecast && analysis.forecast !== null ? [...values, analysis.forecast] : [...values];
  const minVal = Math.min(...allPoints);
  const maxVal = Math.max(...allPoints);
  const span = Math.max(1, maxVal - minVal);
  const padX = 16;
  const padY = 14;
  const svgW = 500;
  const svgH = 160;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;

  const toX = (idx: number) =>
    padX + (allPoints.length <= 1 ? plotW / 2 : (idx / (allPoints.length - 1)) * plotW);
  const toY = (val: number) => padY + plotH - ((val - minVal) / span) * plotH;

  const lineCoords = values.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
  const anomalySet = new Set(analysis.anomalyIndices);

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          minWidth: 0,
          flexShrink: 0,
        }}
      >
        <div style={{ minWidth: 0, flex: '1 1 auto' }}>
          <div
            title={`Developed by ${developerName}`}
            style={{
              fontSize: isTiny ? '11px' : isCompact ? '12px' : '14px',
              fontWeight: 700,
              color: accentColor,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Developed by {developerName}
          </div>
          {!isTiny && (
            <div
              style={{
                fontSize: '11px',
                color: '#94a3b8',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {seriesName} • Sliding Window Median/MAD (W=16)
            </div>
          )}
        </div>

        <span
          style={{
            fontSize: isTiny ? '9px' : '11px',
            fontWeight: 700,
            padding: isTiny ? '2px 6px' : '3px 9px',
            borderRadius: '999px',
            background: badge.bg,
            color: badge.fg,
            border: `1px solid ${badge.border}`,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {badge.label}
        </span>
      </div>

      {/* Responsive Chart Area with Hover Value Tooltip */}
      <div
        style={{
          position: 'relative',
          flex: '1 1 auto',
          minHeight: 0,
          width: '100%',
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid #1e293b',
          borderRadius: '6px',
          overflow: 'hidden',
          display: 'flex',
        }}
        onMouseLeave={() => setHoveredPoint(null)}
      >
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <polyline
            fill="none"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={lineCoords}
          />

          {values.map((v, i) => {
            const isSpike = anomalySet.has(i);
            const isHovered = hoveredPoint?.index === i;
            const cx = toX(i);
            const cy = toY(v);
            const timePart = timestamps[i] ? ` (${timestamps[i]})` : '';
            const statusText = isSpike ? 'ANOMALY' : 'NORMAL';

            return (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : isSpike ? 5 : 2.5}
                  fill={isSpike ? '#ef4444' : accentColor}
                  stroke={isHovered ? '#ffffff' : 'none'}
                  strokeWidth={isHovered ? 1.5 : 0}
                />
                {/* Larger invisible hit area for effortless hovering */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={10}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() =>
                    setHoveredPoint({
                      index: i,
                      xPct: (cx / svgW) * 100,
                      yPct: (cy / svgH) * 100,
                      title: `#${i + 1}${timePart}`,
                      value: Number(v.toFixed(2)),
                      statusLabel: statusText,
                      badgeColor: isSpike ? '#f87171' : accentColor,
                    })
                  }
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  <title>{`Point #${i + 1}${timePart}: ${v} [${statusText}]`}</title>
                </circle>
              </g>
            );
          })}

          {showForecast && analysis.forecast !== null && (
            <g>
              <line
                x1={toX(values.length - 1)}
                y1={toY(values[values.length - 1])}
                x2={toX(values.length)}
                y2={toY(analysis.forecast)}
                stroke="#facc15"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle
                cx={toX(values.length)}
                cy={toY(analysis.forecast)}
                r={hoveredPoint?.index === values.length ? 6.5 : 5}
                fill="#facc15"
                stroke={hoveredPoint?.index === values.length ? '#ffffff' : 'none'}
                strokeWidth={hoveredPoint?.index === values.length ? 1.5 : 0}
              />
              <circle
                cx={toX(values.length)}
                cy={toY(analysis.forecast)}
                r={10}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() =>
                  setHoveredPoint({
                    index: values.length,
                    xPct: (toX(values.length) / svgW) * 100,
                    yPct: (toY(analysis.forecast!) / svgH) * 100,
                    title: 'Next Step',
                    value: analysis.forecast!,
                    statusLabel: 'AI FORECAST',
                    badgeColor: '#facc15',
                  })
                }
                onMouseLeave={() => setHoveredPoint(null)}
              >
                <title>{`AI Next-Step Forecast: ${analysis.forecast}`}</title>
              </circle>
            </g>
          )}
        </svg>

        {/* Floating Value Tooltip */}
        {hoveredPoint && (
          <div
            style={{
              position: 'absolute',
              ...(hoveredPoint.xPct > 65
                ? { right: `${Math.max(4, 100 - hoveredPoint.xPct)}%` }
                : { left: `${Math.max(4, hoveredPoint.xPct)}%` }),
              top:
                hoveredPoint.yPct < 35
                  ? `calc(${hoveredPoint.yPct}% + 10px)`
                  : `calc(${hoveredPoint.yPct}% - 34px)`,
              background: 'rgba(2, 6, 23, 0.94)',
              border: `1px solid ${hoveredPoint.badgeColor}`,
              borderRadius: '6px',
              padding: '3px 8px',
              fontSize: '11px',
              color: '#f8fafc',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.45)',
              zIndex: 10,
            }}
          >
            <span style={{ color: '#94a3b8' }}>{hoveredPoint.title}: </span>
            <strong style={{ color: hoveredPoint.badgeColor }}>{hoveredPoint.value}</strong>
            <span style={{ marginLeft: '6px', fontSize: '9px', color: '#cbd5e1' }}>
              ({hoveredPoint.statusLabel})
            </span>
          </div>
        )}
      </div>

      {/* Footer Metrics */}
      {!isTiny && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px',
            fontSize: isCompact ? '10px' : '11px',
            color: '#cbd5e1',
            flexShrink: 0,
            overflow: 'hidden',
          }}
        >
          <span>
            Last: <strong>{analysis.lastValue}</strong> | Median: <strong>{analysis.median}</strong> | MAD:{' '}
            <strong>{analysis.mad}</strong>
          </span>
          <span>
            Spikes: <strong style={{ color: '#f87171' }}>{analysis.anomalies.length}</strong>
            {showForecast && analysis.forecast !== null ? (
              <>
                {' '}
                | Next: <strong style={{ color: '#facc15' }}>{analysis.forecast}</strong>
              </>
            ) : null}
          </span>
        </div>
      )}
    </div>
  );
};