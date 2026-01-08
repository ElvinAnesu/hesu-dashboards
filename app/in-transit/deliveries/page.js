"use client"
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import StatCard from './visuals/StatCard';
import TruckPerformanceChart from './visuals/TruckPerformanceChart';
import BorderCrossingKPI from './visuals/BorderCrossingKPI';

function getColumnMap(columns) {
  const map = {};
  columns?.forEach((col) => {
    map[col.title] = col.id;
  });
  return map;
}

const DATE_FORMAT_OPTIONS = { year: 'numeric', month: 'short', day: 'numeric' };
const formatDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d)) return '-';
  return d.toLocaleDateString(undefined, DATE_FORMAT_OPTIONS);
};

function getRange(filter) {
  const now = new Date();
  let start, end;
  switch(filter) {
    case 'this-month':
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      break;
    case 'last-month':
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      break;
    case 'this-year':
      start = new Date(now.getFullYear(), 0, 1);
      end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
      break;
    case 'last-year':
      start = new Date(now.getFullYear() - 1, 0, 1);
      end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);
      break;
    default:
      start = null;
      end = null;
      break;
  }
  return { start, end };
}

// Parse date from DD/MM/YY or DD.MM.YYYY format
function parseBorderDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  
  // Handle DD/MM/YY format
  const slashMatch = dateStr.trim().match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
  if (slashMatch) {
    const [, day, month, year] = slashMatch;
    const fullYear = parseInt(year) < 50 ? 2000 + parseInt(year) : 1900 + parseInt(year);
    const date = new Date(fullYear, parseInt(month) - 1, parseInt(day));
    return isNaN(date.getTime()) ? null : date;
  }
  
  // Handle DD.MM.YYYY format
  const dotMatch = dateStr.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (dotMatch) {
    const [, day, month, year] = dotMatch;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return isNaN(date.getTime()) ? null : date;
  }
  
  return null;
}

// Parse border crossing details from text
function parseBorderCrossings(text) {
  if (!text || typeof text !== 'string') return [];
  
  const crossings = [];
  const lines = text.split('\n').map(line => line.trim()).filter(line => line);
  
  // Pattern to match: "Border Name IN - DD/MM/YY" or "Border Name OUT - DD/MM/YY"
  // Also handles: "Border Name IN - DD.MM.YYYY" or "Border Name OUT - DD.MM.YYYY"
  const pattern = /^(.+?)\s+(IN|OUT)\s*-\s*(.+)$/i;
  
  const borderMap = {}; // Track IN dates by border name
  
  for (const line of lines) {
    const match = line.match(pattern);
    if (!match) continue;
    
    const [, borderName, direction, dateStr] = match;
    const border = borderName.trim();
    const date = parseBorderDate(dateStr.trim());
    
    if (!date) continue;
    
    if (direction.toUpperCase() === 'IN') {
      // Store IN date
      if (!borderMap[border]) {
        borderMap[border] = { inDate: null, outDate: null };
      }
      borderMap[border].inDate = date;
    } else if (direction.toUpperCase() === 'OUT') {
      // If we have an IN date, calculate duration
      if (!borderMap[border]) {
        borderMap[border] = { inDate: null, outDate: null };
      }
      borderMap[border].outDate = date;
      
      // If we have both IN and OUT, calculate duration
      if (borderMap[border].inDate) {
        const duration = (date - borderMap[border].inDate) / (1000 * 60 * 60 * 24); // days
        if (duration >= 0) {
          crossings.push({
            border,
            duration,
            inDate: borderMap[border].inDate,
            outDate: date
          });
        }
        // Reset for next occurrence of this border
        borderMap[border] = { inDate: null, outDate: null };
      }
    }
  }
  
  return crossings;
}

export default function DeliveriesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('this-month');
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const res = await fetch('/api/smartsheet/transit/deliveries');
        if (!res.ok) throw new Error('Failed to fetch deliveries');
        const json = await res.json();
        setData(json);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDeliveries();
  }, []);

  let range = {start: null, end: null};
  if (filter !== 'custom') {
    range = getRange(filter);
  } else if (customStart && customEnd) {
    range = {
      start: new Date(customStart),
      end: new Date(customEnd + 'T23:59:59'),
    };
  }

  function isWithinRange(row) {
    if (!range.start || !range.end || !row.createdAt) return true;
    const d = new Date(row.createdAt);
    return d >= range.start && d <= range.end;
  }

  const filteredRows = data?.rows?.filter(isWithinRange) || [];

  // Find column IDs for calculations
  const columnMap = getColumnMap(data?.columns);
  const startId = columnMap["Trip Start Date"];
  const endId = columnMap["Trip End Date"];
  const standingDaysId = columnMap["Standing Days"];
  const standingChargesId = columnMap["Standing Charges"];
  const shipmentId = columnMap["Shipment Order"];
  const truckId = columnMap["Truck Number"];
  const trailerId = columnMap["Trailer Number"];
  const destinationId = columnMap["Destination"];

  const getCellValue = (row, columnId) => {
    const cell = row.cells.find(cell => cell.columnId === columnId);
    return cell?.displayValue ?? cell?.value ?? '';
  };

  // Calculate average transit time (days)
  let totalDays = 0, count = 0;
  filteredRows.forEach(row => {
    const startCell = row.cells.find(cell => cell.columnId === startId);
    const endCell = row.cells.find(cell => cell.columnId === endId);
    if (startCell && endCell && startCell.value && endCell.value) {
      const start = new Date(startCell.value);
      const end = new Date(endCell.value);
      if (!isNaN(start) && !isNaN(end)) {
        const diff = (end - start) / (1000 * 60 * 60 * 24); // in days
        if (diff >= 0) {
          totalDays += diff;
          count += 1;
        }
      }
    }
  });
  const avgTransit = count ? (totalDays / count).toFixed(1) : '-';

  // Calculate average standing days
  let totalStanding = 0, countStanding = 0;
  filteredRows.forEach(row => {
    const cell = row.cells.find(cell => cell.columnId === standingDaysId);
    let value = null;
    if (cell && cell.value != null) {
      if (typeof cell.value === 'number') {
        value = cell.value;
      } else if (typeof cell.value === 'string') {
        // Extract leading number: e.g., '2 Days', '1 Day'
        const match = cell.value.match(/^(\d+\.?\d*)/);
        if (match) value = parseFloat(match[1]);
      }
    }
    if (typeof value === 'number' && !isNaN(value)) {
      totalStanding += value;
      countStanding++;
    }
  });
  const avgStandingDays = countStanding ? (totalStanding / countStanding).toFixed(1) : '-';

  // Calculate average standing charges
  let totalCharges = 0, countCharges = 0;
  filteredRows.forEach(row => {
    const cell = row.cells.find(cell => cell.columnId === standingChargesId);
    const value = cell && cell.value ? Number(cell.value) : null;
    if (typeof value === 'number' && !isNaN(value)) {
      totalCharges += value;
      countCharges++;
    }
  });
  const avgStandingCharges = countCharges ? (totalCharges / countCharges).toFixed(2) : '-';

  const searchValue = search.trim().toLowerCase();

  const truckCounts = useMemo(() => {
    const counts = {};
    filteredRows.forEach((row) => {
      const truck = getCellValue(row, truckId);
      if (!truck) return;
      counts[truck] = (counts[truck] || 0) + 1;
    });
    return counts;
  }, [filteredRows, truckId]);

  const topTrucks = useMemo(() => {
    return Object.entries(truckCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, value]) => ({ label, value }));
  }, [truckCounts]);

  // Calculate average border crossing times
  const borderCrossingData = useMemo(() => {
    const borderCrossingId = columnMap["Border Crossing Details"];
    if (!borderCrossingId) return [];

    const borderDurations = {}; // { borderName: [durations] }

    filteredRows.forEach((row) => {
      const cell = row.cells.find(cell => cell.columnId === borderCrossingId);
      const borderText = cell?.displayValue ?? cell?.value ?? '';
      if (!borderText) return;

      const crossings = parseBorderCrossings(borderText);
      crossings.forEach(({ border, duration }) => {
        if (!borderDurations[border]) {
          borderDurations[border] = [];
        }
        borderDurations[border].push(duration);
      });
    });

    // Calculate averages and sort by average time
    const averages = Object.entries(borderDurations)
      .map(([border, durations]) => ({
        border,
        averageDays: durations.reduce((sum, d) => sum + d, 0) / durations.length,
        count: durations.length
      }))
      .sort((a, b) => b.averageDays - a.averageDays)
      .slice(0, 10); // Top 10 borders by average time

    return averages;
  }, [filteredRows, columnMap]);

  const visibleRows = useMemo(() => {
    if (!searchValue) return filteredRows;
    return filteredRows.filter((row) => {
      const shipmentText = String(getCellValue(row, shipmentId)).toLowerCase();
      const truckText = String(getCellValue(row, truckId)).toLowerCase();
      return shipmentText.includes(searchValue) || truckText.includes(searchValue);
    });
  }, [filteredRows, searchValue, shipmentId, truckId]);

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap gap-3 items-end">
        <label className="font-semibold mr-2">Date Range:</label>
        <select
          className="border rounded p-1"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="this-month">This Month</option>
          <option value="last-month">Last Month</option>
          <option value="this-year">This Year</option>
          <option value="last-year">Last Year</option>
          <option value="custom">Custom</option>
        </select>
        {filter === 'custom' && (
          <>
            <label className="ml-2">Start:</label>
            <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="border rounded p-1"/>
            <label className="ml-2">End:</label>
            <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="border rounded p-1"/>
          </>
        )}
      </div>
      <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl">
        <StatCard label="Completed Trips" value={filteredRows.length} />
        <StatCard label="Average Transit Time (days)" value={avgTransit} />
        <StatCard label="Average Standing Days" value={avgStandingDays} />
        <StatCard label="Average Standing Charges" value={avgStandingCharges !== '-' ? `$${avgStandingCharges}` : '-'} />
      </div>
      {loading && <div className="text-lg">Loading…</div>}
      {error && <div className="text-red-600">Error: {error}</div>}
      {!loading && !error && (
        <>
          <div className="mb-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-6 cursor-pointer" onClick={() => window.location.href = '/in-transit/deliveries/truck-perfomance'}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Truck Performances</h2>
                <p className="text-sm text-gray-500">Top 5 trucks with the most trips</p>
              </div>
              <TruckPerformanceChart data={topTrucks} />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 cursor-pointer" onClick={() => window.location.href = '/in-transit/deliveries/check-points'}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Border Crossing Times</h2>
                <p className="text-sm text-gray-500">Average time spent at each border</p>
              </div>
              <BorderCrossingKPI data={borderCrossingData} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b">
            <h2 className="text-lg font-semibold text-gray-800">Deliveries</h2>
            <input
              type="text"
              placeholder="Search shipment/truck number"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-72 rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Shipment Order</th>
                  <th className="px-4 py-3">Truck Number</th>
                  <th className="px-4 py-3">Trailer Number</th>
                  <th className="px-4 py-3">Trip Start Date</th>
                  <th className="px-4 py-3">Trip End Date</th>
                  <th className="px-4 py-3">Destination</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                      No records found for the selected filters.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => {
                    const shipmentOrder = getCellValue(row, shipmentId);
                    return (
                      <tr key={row.id} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-800">
                          <Link
                            href={`/in-transit/deliveries/${shipmentOrder || row.id}`}
                            className="text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {shipmentOrder || '-'}
                          </Link>
                        </td>
                        <td className="px-4 py-3">{getCellValue(row, truckId) || '-'}</td>
                        <td className="px-4 py-3">{getCellValue(row, trailerId) || '-'}</td>
                        <td className="px-4 py-3">{formatDate(getCellValue(row, startId))}</td>
                        <td className="px-4 py-3">{formatDate(getCellValue(row, endId))}</td>
                        <td className="px-4 py-3">{getCellValue(row, destinationId) || '-'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          </div>
        </>
      )}
    </div>
  );
}
