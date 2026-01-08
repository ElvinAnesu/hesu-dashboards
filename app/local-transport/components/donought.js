'use client';
import { Doughnut } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend } from 'chart.js';

Chart.register(ArcElement, Tooltip, Legend);

export default function DonoughtChart({ data, labels, title }) {
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: [
          '#2563eb', // blue
          '#f59e42', // orange
          '#10b981', // green
          '#f43f5e', // red
        ],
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
          boxWidth: 20,
          padding: 20,
        },
      },
    },
    aspectRatio: 2, // Ensures the chart stays circular and not squished
    maintainAspectRatio: true,
    responsive: true,
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white p-8 rounded-lg shadow flex flex-col items-center">
      <h2 className="text-lg font-semibold text-center mb-4">{title}</h2>
      <div className="w-full flex justify-center">
        <div style={{ width: 400, height: 250 }}>
          <Doughnut data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
}