'use client';
import { Bar } from 'react-chartjs-2';
import { 
  Chart, 
  BarElement, 
  CategoryScale, 
  LinearScale, 
  Tooltip, 
  Legend 
} from 'chart.js';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function BarChart({ labels, data, title }) {
  const chartData = {
    labels,
    datasets: [
      {
        label: 'Number of Trucks',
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
        font: { size: 16, weight: 'bold' },
        padding: { top: 10, bottom: 20 }
      },
    },
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { display: false },
        title: { display: true, text: 'Customer' }
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Trucks' },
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
    <div className="bg-white rounded-xl shadow-sm p-4 h-full">
      <div className="h-full flex flex-col">
        {title && <h2 className="text-lg font-semibold mb-2">{title}</h2>}
        <div className="flex-grow" style={{ minHeight: '250px' }}>
          <Bar data={chartData} options={options} style={{ width: '100%', height: '100%' }} />
        </div>
      </div>
    </div>
  );
} 