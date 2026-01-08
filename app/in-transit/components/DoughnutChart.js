'use client';
import { Doughnut } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend } from 'chart.js';

Chart.register(ArcElement, Tooltip, Legend);

export default function DoughnutChart({ data, labels, title }) {
  // Define some nice colors for different statuses
  const backgroundColors = [
    '#2563eb', // blue
    '#f59e42', // orange
    '#10b981', // green
    '#f43f5e', // red
    '#8b5cf6', // purple
    '#06b6d4', // cyan
    '#ec4899', // pink
    '#84cc16', // lime
    '#6366f1', // indigo
    '#d946ef', // fuchsia
    '#64748b', // slate
  ];

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: backgroundColors.slice(0, data.length),
        borderWidth: 1,
      },
    ],
  };

  // Chart options for vertical legend on the right
  const options = {
    plugins: {
      legend: {
        display: true,
        position: 'right',
        align: 'start',
        labels: {
          boxWidth: 12,
          padding: 15,
          font: {
            size: 11
          }
        },
      },
      title: {
        display: !!title,
        text: title,
        font: { size: 16, weight: 'bold' },
        padding: { top: 10, bottom: 20 }
      },
    },
    cutout: '60%',
    aspectRatio: 1.5,
    maintainAspectRatio: true,
    responsive: true,
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 h-full">
      <div className="h-full flex flex-col">
        {title && <h2 className="text-lg font-semibold mb-2">{title}</h2>}
        <div className="flex-grow flex items-center justify-center">
          <Doughnut data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
} 