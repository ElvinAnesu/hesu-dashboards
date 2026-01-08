'use client';
import { Bar } from 'react-chartjs-2';
import { Chart, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Barchart({ labels, data, title }) {
  const chartData = {
    labels,
    datasets: [
      {
        label: 'Number of Trips',
        data,
        backgroundColor: '#2563eb',
        borderRadius: 6,
        maxBarThickness: 40,
      },
    ],
  };

  const options = {
    plugins: {
      legend: { display: false },
      title: {
        display: !!title,
        text: title,
        font: { size: 18, weight: 'bold' },
        padding: { top: 10, bottom: 20 }
      },
    },
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { display: false },
        title: { display: true, text: 'Truck' }
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Trips' },
        ticks: {
          stepSize: 1,
          callback: function(value) {
            if (Number.isInteger(value)) {
              return value;
            }
            return null;
          }
        }
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white p-8 rounded-lg shadow flex flex-col items-center">
    <h2 className="text-lg font-semibold text-center mb-4">{title}</h2>
    <div className="w-full flex justify-center">
      <div style={{ width: 400, height: 250 }}>
        <Bar data={chartData} options={options} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  </div>
  );
}