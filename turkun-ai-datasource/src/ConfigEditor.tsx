import React, { ChangeEvent } from 'react';
import { InlineField, Input } from '@grafana/ui';
import { DataSourcePluginOptionsEditorProps } from '@grafana/data';
import { TurkunDataSourceOptions } from './types';

type Props = DataSourcePluginOptionsEditorProps<TurkunDataSourceOptions>;

export function ConfigEditor(props: Props) {
  const { onOptionsChange, options } = props;
  const jsonData = options.jsonData || {};

  const onNodeNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      jsonData: {
        ...jsonData,
        nodeName: event.target.value,
      },
    });
  };

  const onBaselineChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      jsonData: {
        ...jsonData,
        baselineValue: Number(event.target.value) || 65,
      },
    });
  };

  return (
    <div style={{ paddingTop: '8px' }}>
      <div style={{ marginBottom: '12px', color: '#94a3b8', fontSize: '12px' }}>
        Turkun AI Telemetry Datasource — Developed by Mubeccel Feride Nur Turkun, Fall 2026
      </div>
      <InlineField label="AI Telemetry Node" labelWidth={20}>
        <Input
          width={32}
          value={jsonData.nodeName || ''}
          placeholder="turkun-ai-node-01"
          onChange={onNodeNameChange}
        />
      </InlineField>
      <InlineField label="Baseline Metric Value" labelWidth={20}>
        <Input
          width={16}
          type="number"
          value={jsonData.baselineValue ?? 65}
          onChange={onBaselineChange}
        />
      </InlineField>
    </div>
  );
}