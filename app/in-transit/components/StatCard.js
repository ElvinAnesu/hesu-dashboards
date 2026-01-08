'use client';

export default function StatCard({ title, value, icon, color, subValue, change }) {
  // Color variations
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    amber: 'bg-amber-100 text-amber-600',
    red: 'bg-red-100 text-red-600',
  };

  // Default to blue if color not specified or invalid
  const colorClass = colorClasses[color] || colorClasses.blue;

  // Determine if change is positive, negative, or neutral
  const changeClass = change > 0 
    ? 'text-green-600' 
    : change < 0 
      ? 'text-red-600' 
      : 'text-gray-600';

  const changeIcon = change > 0 
    ? '↑' 
    : change < 0 
      ? '↓' 
      : '→';

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 h-full">
      <div className="flex items-start">
        <div className={`p-3 rounded-full ${colorClass}`}>
          {icon}
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-sm font-medium text-gray-700">{title}</h3>
          <p className="text-2xl font-semibold mt-1">{value}</p>
          
          {(subValue || change !== undefined) && (
            <div className="mt-1 flex items-center text-sm">
              {subValue && <span className="text-gray-500">{subValue}</span>}
              
              {change !== undefined && (
                <span className={`flex items-center ml-2 ${changeClass}`}>
                  <span className="mr-1">{changeIcon}</span>
                  {Math.abs(change)}%
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 