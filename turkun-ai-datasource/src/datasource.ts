import {
  DataQueryRequest,
  DataQueryResponse,
  DataSourceApi,
  DataSourceInstanceSettings,
  FieldType,
  MutableDataFrame,
} from '@grafana/data';
import { TurkunDataSourceOptions, TurkunQuery } from './types';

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
        const spikeIntensity = Number(target.spikeIntensity) || 3;

        const frame = new MutableDataFrame({
          refId: target.refId,
          name: `${this.nodeName} (${metricType})`,
          fields: [
            { name: 'Time', type: FieldType.time },
            { name: 'Value', type: FieldType.number },
          ],
        });

        for (let i = 0; i <= points; i++) {
          const time = from + i * step;
          const wave = Math.sin(i * 0.35) * 6;
          const noise = (Math.random() - 0.5) * 4;
          let value = this.baselineValue + wave + noise;

          if (metricType === 'cpu_load') {
            value = Math.min(99, Math.max(5, 48 + Math.cos(i * 0.25) * 15 + noise));
          }

          const isSpike =
            (metricType === 'anomaly_burst' && i % 12 === 0) ||
            i === 42 ||
            i === 55;

          if (isSpike) {
            value += spikeIntensity * 14;
          }

          frame.add({ Time: time, Value: Number(value.toFixed(2)) });
        }

        return frame;
      });

    return { data };
  }

  async testDatasource() {
    return {
      status: 'success',
      message: `Connected to ${this.nodeName} — Developed by Mubeccel Feride Nur Turkun`,
    };
  }
}