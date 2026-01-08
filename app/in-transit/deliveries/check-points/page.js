"use client";
import { useEffect, useState, useMemo } from 'react';
import BorderCrossingKPI from '../visuals/BorderCrossingKPI';

export default function BorderCrossingPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/smartsheet/transit/deliveries')
      .then(res => res.json())
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(e => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  function parseBorderDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const slashMatch = dateStr.trim().match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
    if (slashMatch) {
      const [, day, month, year] = slashMatch;
      const fullYear = parseInt(year) < 50 ? 2000 + parseInt(year) : 1900 + parseInt(year);
      const date = new Date(fullYear, parseInt(month) - 1, parseInt(day));
      return isNaN(date.getTime()) ? null : date;
    }
    const dotMatch = dateStr.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (dotMatch) {
      const [, day, month, year] = dotMatch;
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return isNaN(date.getTime()) ? null : date;
    }
    return null;
  }

  function parseBorderCrossings(text) {
    if (!text || typeof text !== 'string') return [];
    const crossings = [];
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    const pattern = /^(.+?)\s+(IN|OUT)\s*-\s*(.+)$/i;
    const borderMap = {};
    for (const line of lines) {
      const match = line.match(pattern);
      if (!match) continue;
      const [, borderName, direction, dateStr] = match;
      const border = borderName.trim();
      const date = parseBorderDate(dateStr.trim());
      if (!date) continue;
      if (direction.toUpperCase() === 'IN') {
        if (!borderMap[border]) borderMap[border] = { inDate: null, outDate: null };
        borderMap[border].inDate = date;
      } else if (direction.toUpperCase() === 'OUT') {
        if (!borderMap[border]) borderMap[border] = { inDate: null, outDate: null };
        borderMap[border].outDate = date;
        if (borderMap[border].inDate) {
          const duration = (date - borderMap[border].inDate) / (1000 * 60 * 60 * 24);
          if (duration >= 0) {
            crossings.push({ border, duration, inDate: borderMap[border].inDate, outDate: date });
          }
          borderMap[border] = { inDate: null, outDate: null };
        }
      }
    }
    return crossings;
  }

  const borderCrossingData = useMemo(() => {
    if (!data) return [];
    const columns = data.columns || [];
    const rows = data.rows || [];
    const borderCrossingId = columns.find(col => col.title === 'Border Crossing Details')?.id;
    if (!borderCrossingId) return [];
    const borderDurations = {};
    rows.forEach(row => {
      const cell = row.cells.find(cell => cell.columnId === borderCrossingId);
      const borderText = cell?.displayValue ?? cell?.value ?? '';
      if (!borderText) return;
      const crossings = parseBorderCrossings(borderText);
      crossings.forEach(({ border, duration }) => {
        if (!borderDurations[border]) borderDurations[border] = [];
        borderDurations[border].push(duration);
      });
    });
    return Object.entries(borderDurations)
      .map(([border, durations]) => ({
        border,
        averageDays: durations.reduce((sum, d) => sum + d, 0) / durations.length,
        count: durations.length
      }))
      .sort((a, b) => b.averageDays - a.averageDays);
  }, [data]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Border Crossing Details</h1>
      <BorderCrossingKPI data={borderCrossingData} />
    </div>
  );
}
