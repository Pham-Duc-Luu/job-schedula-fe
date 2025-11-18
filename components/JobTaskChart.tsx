'use client';
import { Chart } from 'react-google-charts';

export default function App({}) {
  const data = [
    [
      { type: 'string', id: 'Role' },
      { type: 'string', id: 'Name' },
      { type: 'number', id: 'Start' },
      { type: 'number', id: 'End' },
    ],
    ['Job 0', '', new Date(0, 0, 0, 0, 0, 0), new Date(0, 0, 0, 2, 0, 0)],
    ['Job 2', '', new Date(0, 0, 0, 0, 0, 0), new Date(0, 0, 0, 0, 0, 0)],
  ];

  const options = {
    timeline: {
      showRowLabels: true,
      // colorByRowLabel: true,
      barLabelStyle: { fontSize: 12 },
    },
    avoidOverlappingGridLines: false,
  };

  return (
    <Chart chartType="Timeline" data={data} options={options} width="100%" />
  );
}
