'use client';
import { Line } from 'react-chartjs-2';
import { 
  Chart, 
  LineElement, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  Tooltip, 
  Legend 
} from 'chart.js';

Chart.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

// Deep merge utility for options
function mergeDeep(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] instanceof Object && key in target) {
      Object.assign(source[key], mergeDeep(target[key], source[key]));
    }
  }
  return { ...target, ...source };
}

export default function LineChart({ labels, datasets, title, options: userOptions = {} }) {
  const chartData = {
    labels,
    datasets: datasets.map((dataset, index) => ({
      label: dataset.label,
      data: dataset.data,
      borderColor: dataset.color || '#2563eb',
      backgroundColor: `${dataset.color || '#2563eb'}22`,
      borderWidth: 2,
      tension: 0.3,
      fill: dataset.fill || false,
      pointBackgroundColor: dataset.color || '#2563eb',
      pointRadius: 3,
    }))
  };

  // Default options
  const defaultOptions = {
    plugins: {
      legend: { 
        display: true,
        position: 'top',
      },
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
        title: { display: true, text: 'Date' }
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Count' },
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

  // Merge user options with defaults, but always enforce integer y-axis
  const mergedOptions = mergeDeep(defaultOptions, userOptions);
  mergedOptions.scales = mergedOptions.scales || {};
  mergedOptions.scales.y = mergedOptions.scales.y || {};
  mergedOptions.scales.y.ticks = {
    ...mergedOptions.scales.y.ticks,
    stepSize: 1,
    callback: function(value) {
      if (Number.isInteger(value)) {
        return value;
      }
      return null;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 h-full">
      <div className="h-full flex flex-col">
        {title && <h2 className="text-lg font-semibold mb-2">{title}</h2>}
        <div className="flex-grow" style={{ minHeight: '250px' }}>
          <Line data={chartData} options={mergedOptions} />
        </div>
      </div>
    </div>
  );
} 