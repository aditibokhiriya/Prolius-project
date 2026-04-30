import React from 'react';
import Chart, { Props as ChartProps } from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';

interface BaseChartProps {
  options: ApexOptions;
  series: ChartProps['series'];
  type: ChartProps['type'];
  height?: number | string;
}

const BaseChart: React.FC<BaseChartProps> = ({ options, series, type, height = 200 }) => {
  const defaultOptions: ApexOptions = {
    chart: {
      toolbar: { show: false },
      fontFamily: 'Inter, system-ui, sans-serif',
      sparkline: { enabled: false },
    },
    stroke: { curve: 'smooth' as const, width: 2 },
    grid: {
      borderColor: '#f1f5f9',
      strokeDashArray: 4,
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
    },
    tooltip: { theme: 'light' },
    ...options
  };

  return (
    <div className="w-full h-full min-h-[150px]">
      <Chart
        options={defaultOptions}
        series={series}
        type={type}
        height={height}
        width="100%"
      />
    </div>
  );
};

export default BaseChart;
