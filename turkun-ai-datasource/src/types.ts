import { DataQuery, DataSourceJsonData } from '@grafana/data';

export type TelemetryMetricType =
  | 'ai_latency'
  | 'cpu_load'
  | 'anomaly_burst'
  | 'mock_json_dataset'
  | 'mock_json_table'
  | 'simulate_api_error';

export interface TurkunQuery extends DataQuery {
  metricType?: TelemetryMetricType;
  spikeIntensity?: number;
}

export const DEFAULT_QUERY: Partial<TurkunQuery> = {
  metricType: 'ai_latency',
  spikeIntensity: 3,
};

export interface TurkunDataSourceOptions extends DataSourceJsonData {
  nodeName?: string;
  baselineValue?: number;
}