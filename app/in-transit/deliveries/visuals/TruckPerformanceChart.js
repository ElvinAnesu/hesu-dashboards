export default function TruckPerformanceChart({ data = [] }) {
  if (!data.length) {
    return <p className="text-sm text-gray-500">No truck performance data available for this period.</p>;
  }

  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="space-y-3">
      {data.map(({ label, value }) => (
        <div key={label}>
          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
            <span className="font-medium text-gray-800">{label}</span>
            <span className="text-gray-500">{value} trips</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(value / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

