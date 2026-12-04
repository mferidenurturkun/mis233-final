import React, { ChangeEvent } from 'react';
import { InlineField, Input } from '@grafana/ui';
import { QueryEditorProps } from '@grafana/data';
import { DataSource } from './datasource';
import { DEFAULT_QUERY, TelemetryMetricType, TurkunDataSourceOptions, TurkunQuery } from './types';

type Props = QueryEditorProps<DataSource, TurkunQuery, TurkunDataSourceOptions>;

export function QueryEditor({ query, onChange, onRunQuery }: Props) {
  const metricType = query.metricType || DEFAULT_QUERY.metricType!;
  const spikeIntensity = query.spikeIntensity ?? DEFAULT_QUERY.spikeIntensity!;

  const onMetricChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...query, metricType: event.target.value as TelemetryMetricType });
    onRunQuery();
  };

  const onSpikeChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...query, spikeIntensity: Number(event.target.value) });
    onRunQuery();
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
      <InlineField label="Telemetry Stream" labelWidth={18}>
        <select
          value={metricType}
          onChange={onMetricChange}
          style={{
            background: '#111827',
            color: '#f8fafc',
            border: '1px solid #334155',
            borderRadius: '4px',
            padding: '6px 10px',
            height: '32px',
          }}
        >
          <option value="ai_latency">AI Inference Latency (ms)</option>
          <option value="cpu_load">Cluster CPU Load (%)</option>
          <option value="anomaly_burst">Periodic Anomaly Burst</option>
          <option value="mock_json_dataset">Mock JSON Telemetry Dataset (Time Series)</option>
          <option value="mock_json_table">Mock JSON Telemetry (Table Format)</option>
          <option value="simulate_api_error">Simulate Unreachable API Error (503)</option>
        </select>
      </InlineField>

      <InlineField label="Anomaly Spike Multiplier (1-5)" labelWidth={26}>
        <Input
          width={12}
          type="number"
          min={1}
          max={5}
          value={spikeIntensity}
          onChange={onSpikeChange}
        />
      </InlineField>
    </div>
  );
}