export default function MetricCard({ title, value, description, alert }) {
  const getAlertColor = (color) => {
    switch (color) {
      case 'green':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'yellow':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'red':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getAlertIcon = (status) => {
    switch (status) {
      case 'good':
        return '✓';
      case 'warning':
        return '⚠';
      case 'alert':
        return '⚠';
      default:
        return '?';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4" style={{ borderLeftColor: alert?.color === 'green' ? '#10b981' : alert?.color === 'yellow' ? '#f59e0b' : alert?.color === 'red' ? '#ef4444' : '#6b7280' }}>
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        {alert && (
          <span className={`text-xs px-2 py-1 rounded-full ${getAlertColor(alert.color)}`}>
            {getAlertIcon(alert.status)}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-800 mb-1">{value}</p>
      <p className="text-xs text-gray-500 mb-1">{description}</p>
    </div>
  );
}

