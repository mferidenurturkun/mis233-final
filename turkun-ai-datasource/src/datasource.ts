import {
  DataQueryRequest,
  DataQueryResponse,
  DataSourceApi,
  DataSourceInstanceSettings,
  FieldType,
  MutableDataFrame,
} from '@grafana/data';
import { TurkunDataSourceOptions, TurkunQuery } from './types';

declare const require: (path: string) => unknown;

interface MockTelemetryRecord {
  offsetMin: number;
  node: string;
  latencyMs: number;
  isKnownSpike: boolean;
}

const mockTelemetryRecords = require('./mock-telemetry.json') as MockTelemetryRecord[];

export const KNOWN_SPIKE_INDICES: Record<string, number[]> = {
  ai_latency: [20, 42, 55],
  cpu_load: [20, 42, 55],
  anomaly_burst: [15, 30, 45, 58],
  mock_json_dataset: [5, 9],
};

export class DataSource extends DataSourceApi<TurkunQuery, TurkunDataSourceOptions> {
  nodeName: string;
  baselineValue: number;

  constructor(instanceSettings: DataSourceInstanceSettings<TurkunDataSourceOptions>) {
    super(instanceSettings);
    this.nodeName = instanceSettings.jsonData?.nodeName || 'turkun-ai-node-01';
    this.baselineValue = Number(instanceSettings.jsonData?.baselineValue) || 65;
  }

  async query(options: DataQueryRequest<TurkunQuery>): Promise<DataQueryResponse> {
    const { range } = options;
    const from = range!.from.valueOf();
    const to = range!.to.valueOf();
    const points = 60;
    const step = Math.max(1000, Math.floor((to - from) / points));

    const data = options.targets
      .filter((target) => !target.hide)
      .map((target) => {
        const metricType = target.metricType || 'ai_latency';
        const spikeIntensity = Number(target.spikeIntensity ?? 3);

        if (metricType === 'simulate_api_error') {
          throw new Error(
            `[Turkun Datasource 503] Telemetry endpoint for "${this.nodeName}" is unreachable.`
          );
        }

        if (Number.isNaN(spikeIntensity) || spikeIntensity < 1 || spikeIntensity > 5) {
          throw new Error(
            `[Turkun Datasource 400] Invalid spike multiplier (${spikeIntensity}). Must be between 1 and 5.`
          );
        }

        if (metricType === 'mock_json_table') {
          const tableFrame = new MutableDataFrame({
            refId: target.refId,
            name: `${this.nodeName} (Mock JSON Table)`,
            meta: { preferredVisualisationType: 'table' },
            fields: [
              { name: 'Time', type: FieldType.time },
              { name: 'Node', type: FieldType.string },
              { name: 'Latency_ms', type: FieldType.number },
              { name: 'Expected_Label', type: FieldType.string },
            ],
          });

          for (const rec of mockTelemetryRecords) {
            tableFrame.add({
              Time: to - rec.offsetMin * 60 * 1000,
              Node: rec.node || this.nodeName,
              Latency_ms: rec.latencyMs,
              Expected_Label: rec.isKnownSpike ? 'SPIKE' : 'NORMAL',
            });
          }
          return tableFrame;
        }

        const frame = new MutableDataFrame({
          refId: target.refId,
          name: `${this.nodeName} (${metricType})`,
          fields: [
            { name: 'Time', type: FieldType.time },
            { name: 'Value', type: FieldType.number },
          ],
        });

        if (metricType === 'mock_json_dataset') {
          for (const rec of mockTelemetryRecords) {
            frame.add({
              Time: to - rec.offsetMin * 60 * 1000,
              Value: rec.latencyMs,
            });
          }
          return frame;
        }

        const spikeSet = new Set(KNOWN_SPIKE_INDICES[metricType] || [20, 42, 55]);

        for (let i = 0; i <= points; i++) {
          const time = from + i * step;
          const wave = Math.sin(i * 0.35) * 6;
          const jitter = Math.cos(i * 1.7) * 1.5;
          let value = this.baselineValue + wave + jitter;

          if (metricType === 'cpu_load') {
            value = Math.min(99, Math.max(5, 48 + Math.cos(i * 0.25) * 14 + jitter));
          }

          if (spikeSet.has(i)) {
            value += spikeIntensity * 14;
          }

          frame.add({ Time: time, Value: Number(value.toFixed(2)) });
        }

        return frame;
      });

    return { data };
  }

  async testDatasource() {
    if (!this.nodeName.trim()) {
      return {
        status: 'error',
        message: 'AI Telemetry Node name cannot be empty.',
      };
    }

    return {
      status: 'success',
      message: `Connected to ${this.nodeName} (mock-telemetry.json loaded) — Developed by Mubeccel Feride Nur Turkun`,
    };
  }
}