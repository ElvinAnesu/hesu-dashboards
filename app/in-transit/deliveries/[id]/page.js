"use client"
import { useEffect, useMemo, useState } from 'react';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import MetricCard from '../visuals/MetricCard';
import TripTimeline from '../visuals/TripTimeline';

function getColumnMap(columns) {
  const map = {};
  columns?.forEach((col) => {
    map[col.title] = col.id;
  });
  return map;
}

function getCellValue(row, columnId) {
  const cell = row.cells.find(cell => cell.columnId === columnId);
  return cell?.displayValue ?? cell?.value ?? '';
}

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

function calculateDays(startDate, endDate) {
  if (!startDate || !endDate) return null;
  const diff = (endDate - startDate) / (1000 * 60 * 60 * 24);
  return diff >= 0 ? diff : null;
}

// Acceptable ranges (in days)
const ACCEPTABLE_RANGES = {
  mobilisation: { min: 0, max: 2 }, // 0-2 days acceptable
  waitingToLoad: { min: 0, max: 3 }, // 0-3 days acceptable
  waitingForDispatch: { min: 0, max: 2 }, // 0-2 days acceptable
  waitingToOffload: { min: 0, max: 2 }, // 0-2 days acceptable
};

function getAlertStatus(days, range) {
  if (days === null) return { status: 'unknown', color: 'gray', message: 'Data not available' };
  if (days <= range.max) return { status: 'good', color: 'green', message: 'Within acceptable range' };
  if (days <= range.max * 1.5) return { status: 'warning', color: 'yellow', message: 'Slightly delayed' };
  return { status: 'alert', color: 'red', message: 'Significant delay' };
}

export default function TripDetailPage({ params }) {
  const unwrappedParams = use(params);
  const tripId = decodeURIComponent(unwrappedParams.id);
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTripData = async () => {
      try {
        const res = await fetch('/api/smartsheet/transit/deliveries');
        if (!res.ok) throw new Error('Failed to fetch deliveries');
        const json = await res.json();
        setData(json);
        
        // Find trip by shipment order or row id
        const trip = json.rows?.find(row => {
          const columnMap = getColumnMap(json.columns);
          const shipmentId = columnMap["Shipment Order"];
          const shipmentOrder = getCellValue(row, shipmentId);
          return shipmentOrder === tripId || row.id.toString() === tripId.toString();
        });
        
        if (!trip) {
          setError('Trip not found');
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTripData();
  }, [tripId]);

  const tripData = useMemo(() => {
    if (!data) return null;
    const columnMap = getColumnMap(data.columns);
    return data.rows?.find(row => {
      const shipmentId = columnMap["Shipment Order"];
      const shipmentOrder = getCellValue(row, shipmentId);
      return shipmentOrder === tripId || row.id.toString() === tripId.toString();
    });
  }, [data, tripId]);

  const metrics = useMemo(() => {
    if (!tripData || !data) return null;
    
    const columnMap = getColumnMap(data.columns);
    
    // Get all date column IDs
    const tripStartId = columnMap["Trip Start Date"];
    const loadingArrivalId = columnMap["Loading Location Arrival Date"];
    const actualLoadingId = columnMap["Actual Loading Date"];
    const dispatchId = columnMap["Dispatch Date"];
    const deliveryArrivalId = columnMap["Delivery Location Arrival Date"];
    const actualDeliveryId = columnMap["Actual Delivery Date"];
    
    // Parse dates
    const tripStartDate = parseDate(getCellValue(tripData, tripStartId));
    const loadingArrivalDate = parseDate(getCellValue(tripData, loadingArrivalId));
    const actualLoadingDate = parseDate(getCellValue(tripData, actualLoadingId));
    const dispatchDate = parseDate(getCellValue(tripData, dispatchId));
    const deliveryArrivalDate = parseDate(getCellValue(tripData, deliveryArrivalId));
    const actualDeliveryDate = parseDate(getCellValue(tripData, actualDeliveryId));
    const borderCrossingDetails = getCellValue(tripData, columnMap["Border Crossing Details"]);
    
    // Calculate metrics
    const mobilisation = calculateDays(tripStartDate, loadingArrivalDate);
    const waitingToLoad = calculateDays(loadingArrivalDate, actualLoadingDate);
    const waitingForDispatch = calculateDays(actualLoadingDate, dispatchDate);
    const waitingToOffload = calculateDays(deliveryArrivalDate, actualDeliveryDate);
    
    return {
      tripStartDate,
      loadingArrivalDate,
      actualLoadingDate,
      dispatchDate,
      deliveryArrivalDate,
      actualDeliveryDate,
      borderCrossingDetails,
      mobilisation,
      waitingToLoad,
      waitingForDispatch,
      waitingToOffload,
      mobilisationAlert: getAlertStatus(mobilisation, ACCEPTABLE_RANGES.mobilisation),
      waitingToLoadAlert: getAlertStatus(waitingToLoad, ACCEPTABLE_RANGES.waitingToLoad),
      dispatchAlert: getAlertStatus(waitingForDispatch, ACCEPTABLE_RANGES.waitingForDispatch),
      offloadAlert: getAlertStatus(waitingToOffload, ACCEPTABLE_RANGES.waitingToOffload),
    };
  }, [tripData, data]);

  // Get additional trip information
  const tripInfo = useMemo(() => {
    if (!tripData || !data) return null;
    const columnMap = getColumnMap(data.columns);
    return {
      shipmentOrder: getCellValue(tripData, columnMap["Shipment Order"]),
      truckNumber: getCellValue(tripData, columnMap["Truck Number"]),
      trailerNumber: getCellValue(tripData, columnMap["Trailer Number"]),
      driverName: getCellValue(tripData, columnMap["Driver Name"]),
      clientName: getCellValue(tripData, columnMap["Client Name"]),
      destination: getCellValue(tripData, columnMap["Destination"]),
      cargoType: getCellValue(tripData, columnMap["Cargo Type"]),
      containerNumber: getCellValue(tripData, columnMap["Container Number"]),
      truckStatus: getCellValue(tripData, columnMap["Truck Status"]),
    };
  }, [tripData, data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading trip details...</div>
      </div>
    );
  }

  if (error || !tripData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">
          {error || 'Trip not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800 mb-4 flex items-center gap-2"
        >
          ← Back to Deliveries
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          Trip Details - {tripInfo?.shipmentOrder || tripId}
        </h1>
      </div>

      {/* Trip Information Card */}
      <div className="mb-6 bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Trip Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <span className="text-sm text-gray-500">Truck Number</span>
            <p className="font-medium text-gray-800">{tripInfo?.truckNumber || '-'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Trailer Number</span>
            <p className="font-medium text-gray-800">{tripInfo?.trailerNumber || '-'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Driver Name</span>
            <p className="font-medium text-gray-800">{tripInfo?.driverName || '-'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Client Name</span>
            <p className="font-medium text-gray-800">{tripInfo?.clientName || '-'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Destination</span>
            <p className="font-medium text-gray-800">{tripInfo?.destination || '-'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Cargo Type</span>
            <p className="font-medium text-gray-800">{tripInfo?.cargoType || '-'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Container Number</span>
            <p className="font-medium text-gray-800">{tripInfo?.containerNumber || '-'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Truck Status</span>
            <p className="font-medium text-gray-800">{tripInfo?.truckStatus || '-'}</p>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      {metrics && (
        <>
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Mobilisation"
              value={metrics.mobilisation !== null ? `${metrics.mobilisation.toFixed(1)} days` : 'N/A'}
              description="Loading Location Arrival - Trip Start"
              alert={metrics.mobilisationAlert}
            />
            <MetricCard
              title="Waiting to Load"
              value={metrics.waitingToLoad !== null ? `${metrics.waitingToLoad.toFixed(1)} days` : 'N/A'}
              description="Actual Loading - Loading Arrival"
              alert={metrics.waitingToLoadAlert}
            />
            <MetricCard
              title="Waiting for Dispatch"
              value={metrics.waitingForDispatch !== null ? `${metrics.waitingForDispatch.toFixed(1)} days` : 'N/A'}
              description="Dispatch - Actual Loading"
              alert={metrics.dispatchAlert}
            />
            <MetricCard
              title="Waiting to Offload"
              value={metrics.waitingToOffload !== null ? `${metrics.waitingToOffload.toFixed(1)} days` : 'N/A'}
              description="Actual Delivery - Delivery Arrival"
              alert={metrics.offloadAlert}
            />
          </div>

          {/* Trip Timeline */}
          <div className="mb-6 bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Trip Timeline</h2>
            <TripTimeline metrics={metrics} />
          </div>
        </>
      )}
    </div>
  );
}

