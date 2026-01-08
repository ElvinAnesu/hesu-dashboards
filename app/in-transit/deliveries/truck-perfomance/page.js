"use client";
import { useEffect, useState, useMemo } from 'react';
import TruckPerformanceChart from '../visuals/TruckPerformanceChart';

export default function TruckPerfomancePage() {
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

  const truckCounts = useMemo(() => {
    if (!data) return {};
    const columns = data.columns || [];
    const rows = data.rows || [];
    const truckId = columns.find(col => col.title === 'Truck Number')?.id;
    const counts = {};
    rows.forEach(row => {
      const cell = row.cells.find(cell => cell.columnId === truckId);
      const truck = cell?.displayValue ?? cell?.value ?? '';
      if (!truck) return;
      counts[truck] = (counts[truck] || 0) + 1;
    });
    return counts;
  }, [data]);

  const allTrucks = useMemo(() => {
    return Object.entries(truckCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }));
  }, [truckCounts]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Truck Performance Details</h1>
      <TruckPerformanceChart data={allTrucks} />
    </div>
  );
}
