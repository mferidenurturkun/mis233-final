import { PanelPlugin } from '@grafana/data';
import { SimpleOptions } from './types';
import { SimplePanel } from './components/SimplePanel';

export const plugin = new PanelPlugin<SimpleOptions>(SimplePanel).setPanelOptions((builder) => {
  return builder
    .addTextInput({
      path: 'developerName',
      name: 'Developer / Student Name',
      description: 'Displayed inside the panel header for assignment verification',
      defaultValue: 'Mubeccel Feride Nur Turkun, Fall 2026',
    })
    .addColorPicker({
      path: 'accentColor',
      name: 'Chart Accent Color',
      defaultValue: '#38bdf8',
    })
    .addSliderInput({
      path: 'sensitivity',
      name: 'AI Anomaly Sensitivity (1-5)',
      defaultValue: 3,
      settings: {
        min: 1,
        max: 5,
        step: 1,
      },
    })
    .addBooleanSwitch({
      path: 'showForecast',
      name: 'Show Next-Step AI Forecast',
      defaultValue: true,
    });
});