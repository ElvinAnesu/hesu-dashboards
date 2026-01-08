export default function BorderCrossingKPI({ data = [] }) {
  if (!data.length) {
    return <p className="text-sm text-gray-500">No border crossing data available for this period.</p>;
  }

  const maxValue = Math.max(...data.map((item) => item.averageDays), 0.1);

  return (
    <div className="space-y-3">
      {data.map(({ border, averageDays, count }) => (
        <div key={border}>
          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
            <span className="font-medium text-gray-800">{border}</span>
            <span className="text-gray-500">
              {averageDays.toFixed(1)} days
              <span className="ml-2 text-xs text-gray-400">({count} crossings)</span>
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-green-600 transition-all duration-300"
              style={{ width: `${(averageDays / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

