export default function TripTimeline({ metrics }) {
  if (!metrics) {
    return <p className="text-sm text-gray-500">No timeline data available</p>;
  }

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Local helpers for border parsing (matches deliveries main page logic)
  const parseBorderDate = (dateStr) => {
    if (!dateStr || typeof dateStr !== 'string') return null;

    const trimmed = dateStr.trim();

    // DD/MM/YY
    const slashMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
    if (slashMatch) {
      const [, day, month, year] = slashMatch;
      const y = parseInt(year, 10);
      const fullYear = y < 50 ? 2000 + y : 1900 + y;
      const d = new Date(fullYear, parseInt(month, 10) - 1, parseInt(day, 10));
      return isNaN(d.getTime()) ? null : d;
    }

    // DD.MM.YYYY
    const dotMatch = trimmed.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (dotMatch) {
      const [, day, month, year] = dotMatch;
      const d = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
      return isNaN(d.getTime()) ? null : d;
    }

    return null;
  };

  const parseBorderCrossings = (text) => {
    if (!text || typeof text !== 'string') return [];

    const lines = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line);

    const pattern = /^(.+?)\s+(IN|OUT)\s*-\s*(.+)$/i;
    const borderMap = {};
    const crossings = [];

    lines.forEach((line) => {
      const match = line.match(pattern);
      if (!match) return;

      const [, borderName, directionRaw, dateStr] = match;
      const border = borderName.trim();
      const direction = directionRaw.toUpperCase();
      const date = parseBorderDate(dateStr);
      if (!date) return;

      if (!borderMap[border]) {
        borderMap[border] = { inDate: null, outDate: null };
      }

      if (direction === 'IN') {
        borderMap[border].inDate = date;
      } else if (direction === 'OUT') {
        borderMap[border].outDate = date;
        if (borderMap[border].inDate) {
          const duration =
            (borderMap[border].outDate - borderMap[border].inDate) /
            (1000 * 60 * 60 * 24);
          if (duration >= 0) {
            crossings.push({
              border,
              inDate: borderMap[border].inDate,
              outDate: borderMap[border].outDate,
              duration,
            });
          }
          borderMap[border] = { inDate: null, outDate: null };
        }
      }
    });

    return crossings;
  };

  const baseEvents = [
    {
      label: 'Trip Start',
      date: metrics.tripStartDate,
      color: 'blue',
      icon: '🚛',
    },
    {
      label: 'Loading Location Arrival',
      date: metrics.loadingArrivalDate,
      color: 'purple',
      icon: '📍',
      duration: metrics.mobilisation,
      durationLabel: 'Mobilisation',
    },
    {
      label: 'Actual Loading',
      date: metrics.actualLoadingDate,
      color: 'green',
      icon: '📦',
      duration: metrics.waitingToLoad,
      durationLabel: 'Waiting to Load',
    },
    {
      label: 'Dispatch',
      date: metrics.dispatchDate,
      color: 'orange',
      icon: '🚀',
      duration: metrics.waitingForDispatch,
      durationLabel: 'Waiting for Dispatch',
    },
    {
      label: 'Delivery Location Arrival',
      date: metrics.deliveryArrivalDate,
      color: 'indigo',
      icon: '🏁',
    },
    {
      label: 'Actual Delivery',
      date: metrics.actualDeliveryDate,
      color: 'emerald',
      icon: '✅',
      duration: metrics.waitingToOffload,
      durationLabel: 'Waiting to Offload',
    },
  ].filter((event) => event.date !== null && event.date !== undefined);

  // Build border events using parsed border crossing details
  const borderEvents =
    metrics.borderCrossingDetails
      ? parseBorderCrossings(metrics.borderCrossingDetails).map((crossing) => ({
          label: `${crossing.border} border`,
          date: crossing.inDate || crossing.outDate,
          color: 'rose',
          icon: '🚧',
          duration: crossing.duration,
          durationLabel: 'Time at border',
        }))
      : [];

  const timelineEvents = [...baseEvents, ...borderEvents]
    .filter((event) => event.date)
    .sort((a, b) => a.date - b.date);

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-800 border-blue-300',
      purple: 'bg-purple-100 text-purple-800 border-purple-300',
      green: 'bg-green-100 text-green-800 border-green-300',
      orange: 'bg-orange-100 text-orange-800 border-orange-300',
      indigo: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      emerald: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      rose: 'bg-rose-100 text-rose-800 border-rose-300',
    };
    return colors[color] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>

      <div className="space-y-6">
        {timelineEvents.map((event, index) => (
          <div key={index} className="relative flex items-start gap-4">
            {/* Timeline dot */}
            <div className={`relative z-10 flex items-center justify-center w-16 h-16 rounded-full border-2 ${getColorClasses(event.color)}`}>
              <span className="text-xl">{event.icon}</span>
            </div>

            {/* Event content */}
            <div className="flex-1 pt-2">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-gray-800">{event.label}</h3>
                <span className="text-sm text-gray-500">{formatDate(event.date)}</span>
              </div>
              
              {event.duration !== null && event.duration !== undefined && (
                <div className="mt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{event.durationLabel}:</span>
                    <span className={`text-sm font-medium ${
                      event.duration <= 2 ? 'text-green-600' :
                      event.duration <= 4 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {event.duration.toFixed(1)} days
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.mobilisation !== null && (
            <div className="text-center">
              <p className="text-xs text-gray-500">Total Mobilisation</p>
              <p className="text-lg font-bold text-gray-800">{metrics.mobilisation.toFixed(1)} days</p>
            </div>
          )}
          {metrics.waitingToLoad !== null && (
            <div className="text-center">
              <p className="text-xs text-gray-500">Total Waiting to Load</p>
              <p className="text-lg font-bold text-gray-800">{metrics.waitingToLoad.toFixed(1)} days</p>
            </div>
          )}
          {metrics.waitingForDispatch !== null && (
            <div className="text-center">
              <p className="text-xs text-gray-500">Total Waiting for Dispatch</p>
              <p className="text-lg font-bold text-gray-800">{metrics.waitingForDispatch.toFixed(1)} days</p>
            </div>
          )}
          {metrics.waitingToOffload !== null && (
            <div className="text-center">
              <p className="text-xs text-gray-500">Total Waiting to Offload</p>
              <p className="text-lg font-bold text-gray-800">{metrics.waitingToOffload.toFixed(1)} days</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

