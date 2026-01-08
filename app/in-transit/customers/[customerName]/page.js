'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import DoughnutChart from '../../components/DoughnutChart';
import BarChart from '../../components/BarChart';
import LineChart from '../../components/LineChart';
import StatCard from '../../components/StatCard';

export default function CustomerDetail({ params }) {
  
  const unwrappedParams = use(params);
  const customerName = decodeURIComponent(unwrappedParams.customerName);
  const [sheetData, setSheetData] = useState({ columns: [], rows: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filteredRows, setFilteredRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showShareModal, setShowShareModal] = useState(false);
  const [analyticsData, setAnalyticsData] = useState({
    statusCounts: {},
    cargoTypeCounts: {},
    timelineData: { labels: [], datasets: [] },
    totalShipments: 0,
    activeShipments: 0,
    deliveredShipments: 0,
    delayedShipments: 0
  });
  const router = useRouter();
 // const customerName = decodeURIComponent(params.customerName);

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        const response = await fetch('/api/smartsheet');
        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }

        const data = await response.json();
        setSheetData(data);

        // Filter rows for this customer
        const clientNameColumnId = 1568237487449988; // ID for 'Client Name' column
        const customerRows = data.rows?.filter(row => {
          const clientCell = row.cells.find(cell => cell.columnId === clientNameColumnId);
          const clientName = clientCell?.displayValue || clientCell?.value;
          return clientName === customerName;
        }) || [];

        setFilteredRows(customerRows);
        
        // Process analytics data
        processAnalyticsData(customerRows);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCustomerData();
  }, [customerName]);

  // Process analytics data
  const processAnalyticsData = (rows) => {
    const statusCounts = {};
    const cargoTypeCounts = {};
    const timelineMap = {};
    let activeShipments = 0;
    let deliveredShipments = 0;
    let delayedShipments = 0;

    // Get current month's dates
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Helper to format date as YYYY-MM-DD
    const toYMD = (dateInput) => {
      if (!dateInput) return null;
      const d = new Date(dateInput);
      if (isNaN(d.getTime())) return null;
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    // Initialize timeline map with all days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      timelineMap[dateStr] = {
        tripStart: 0,
        loaArrival: 0,
        actualLoading: 0,
        dispatch: 0,
        delivery: 0
      };
    }

    rows.forEach(row => {
      const statusCell = row.cells.find(cell => cell.columnId === 442337580607364);
      const cargoTypeCell = row.cells.find(cell => cell.columnId === 3435349965334404);
      
      // Date column IDs
      const tripStartDateId = 6353312091531140;
      const loaArrivalDateId = 1234567890123456; // Replace with actual column ID
      const actualLoadingDateId = 2345678901234567; // Replace with actual column ID
      const dispatchDateId = 3456789012345678; // Replace with actual column ID
      const deliveryDateId = 4567890123456789; // Replace with actual column ID

      const status = statusCell?.displayValue || statusCell?.value;
      const cargoType = cargoTypeCell?.displayValue || cargoTypeCell?.value;

      // Get all date values and normalize
      const tripStartDate = toYMD(row.cells.find(cell => cell.columnId === tripStartDateId)?.displayValue || row.cells.find(cell => cell.columnId === tripStartDateId)?.value);
      const loaArrivalDate = toYMD(row.cells.find(cell => cell.columnId === loaArrivalDateId)?.displayValue || row.cells.find(cell => cell.columnId === loaArrivalDateId)?.value);
      const actualLoadingDate = toYMD(row.cells.find(cell => cell.columnId === actualLoadingDateId)?.displayValue || row.cells.find(cell => cell.columnId === actualLoadingDateId)?.value);
      const dispatchDate = toYMD(row.cells.find(cell => cell.columnId === dispatchDateId)?.displayValue || row.cells.find(cell => cell.columnId === dispatchDateId)?.value);
      const deliveryDate = toYMD(row.cells.find(cell => cell.columnId === deliveryDateId)?.displayValue || row.cells.find(cell => cell.columnId === deliveryDateId)?.value);

      // Count statuses
      if (status) {
        statusCounts[status] = (statusCounts[status] || 0) + 1;
        if (status === 'Moving Loaded' || status === 'Moving Empty') {
          activeShipments++;
        } else if (status === 'Delivered') {
          deliveredShipments++;
        } else if (status === 'Minor Breakdown' || status === 'Workshop - Awaiting facilities') {
          delayedShipments++;
        }
      }
      if (cargoType) {
        cargoTypeCounts[cargoType] = (cargoTypeCounts[cargoType] || 0) + 1;
      }

      // Increment timeline counts if date is in current month
      const processDate = (dateStr, type) => {
        if (!dateStr) return;
        const d = new Date(dateStr);
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
          if (timelineMap[dateStr]) {
            timelineMap[dateStr][type]++;
          }
        }
      };
      processDate(tripStartDate, 'tripStart');
      processDate(loaArrivalDate, 'loaArrival');
      processDate(actualLoadingDate, 'actualLoading');
      processDate(dispatchDate, 'dispatch');
      processDate(deliveryDate, 'delivery');
    });

    // Format timeline data for chart
    const timelineDates = Object.keys(timelineMap).sort();
    const timelineDatasets = [
      {
        label: 'Trip Start Date',
        data: timelineDates.map(date => timelineMap[date].tripStart),
        color: '#2563eb', // blue
      },
      {
        label: 'LOA Arrival Date',
        data: timelineDates.map(date => timelineMap[date].loaArrival),
        color: '#f59e42', // orange
      },
      {
        label: 'Actual Loading Date',
        data: timelineDates.map(date => timelineMap[date].actualLoading),
        color: '#10b981', // green
      },
      {
        label: 'Dispatch Date',
        data: timelineDates.map(date => timelineMap[date].dispatch),
        color: '#8b5cf6', // purple
      },
      {
        label: 'Delivery Date',
        data: timelineDates.map(date => timelineMap[date].delivery),
        color: '#ec4899', // pink
      }
    ];

    setAnalyticsData({
      statusCounts,
      cargoTypeCounts,
      timelineData: {
        labels: timelineDates,
        datasets: timelineDatasets
      },
      totalShipments: rows.length,
      activeShipments,
      deliveredShipments,
      delayedShipments
    });
  };

  // Search functionality
  useEffect(() => {
    if (!sheetData.rows) return;
    
    const customerRows = sheetData.rows.filter(row => {
      const clientCell = row.cells.find(cell => cell.columnId === 1568237487449988);
      return (clientCell?.displayValue || clientCell?.value) === customerName;
    });

    const searchFiltered = customerRows.filter(row => 
      row.cells.some(cell => 
        (cell.displayValue || cell.value || '')
          .toString()
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      )
    );
    setFilteredRows(searchFiltered);
  }, [searchTerm, sheetData.rows, customerName]);

  const handleSort = (columnId) => {
    let direction = 'asc';
    if (sortConfig.key === columnId && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: columnId, direction });

    const sorted = [...filteredRows].sort((a, b) => {
      const aCell = a.cells.find(cell => cell.columnId === columnId);
      const bCell = b.cells.find(cell => cell.columnId === columnId);
      const aValue = aCell?.displayValue || aCell?.value || '';
      const bValue = bCell?.displayValue || bCell?.value || '';

      if (direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    setFilteredRows(sorted);
  };

  const getStatusColor = (status) => {
    const statusColors = {
      'Delivered': 'bg-green-100 text-green-800',
      'Moving Loaded': 'bg-blue-100 text-blue-800',
      'Moving Empty': 'bg-yellow-100 text-yellow-800',
      'Waiting to Load': 'bg-orange-100 text-orange-800',
      'Loaded Waiting for Dispatch': 'bg-purple-100 text-purple-800',
      'Waiting for Import Clearance': 'bg-indigo-100 text-indigo-800',
      'Waiting for RIT Clearance': 'bg-pink-100 text-pink-800',
      'Waiting for Export Clearance': 'bg-cyan-100 text-cyan-800',
      'Waiting to Offload': 'bg-teal-100 text-teal-800',
      'Minor Breakdown': 'bg-red-100 text-red-800',
      'Workshop - Awaiting facilities': 'bg-gray-100 text-gray-800',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-600';
  };

  // Generate shareable link
  const getShareableLink = () => {
    const token = btoa(customerName); // Simple encoding - in production use a more secure method
    return `${window.location.origin}/client-portal/${token}`;
  };

  // Modal component for sharing
  const ShareModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-lg w-full m-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Share Dashboard</h3>
          <button
            onClick={() => setShowShareModal(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Share this link with your customer to give them access to their shipment dashboard:
          </p>
          <div className="flex space-x-2">
            <input
              type="text"
              readOnly
              value={getShareableLink()}
              className="flex-1 px-3 py-2 border rounded-lg bg-gray-50"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(getShareableLink());
                alert('Link copied to clipboard!');
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Copy
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">
          Error: {error}
        </div>
      </div>
    );
  }

  // Use all columns from the API response instead of filtering
  const visibleColumns = sheetData.columns || [];

  return (
    <div className="space-y-6 max-w-full overflow-x-hidden">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">{customerName}</h2>
            <p className="text-sm text-gray-500">Showing {filteredRows.length} shipments</p>
          </div>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => setShowShareModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            <span>Share Link</span>
          </button>
          <div className="relative">
            <input
              type="text"
              placeholder="Search shipments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-3 top-2.5">🔍</span>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Refresh Data
          </button>
        </div>
      </div>

      {showShareModal && <ShareModal />}

      {/* Analytics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Shipments" 
          value={analyticsData.totalShipments}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
          color="blue"
        />
        
        <StatCard 
          title="Active Shipments" 
          value={analyticsData.activeShipments}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          }
          color="green"
        />
        
        <StatCard 
          title="Delivered" 
          value={analyticsData.deliveredShipments}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          }
          color="purple"
          subValue={`${Math.round((analyticsData.deliveredShipments / analyticsData.totalShipments) * 100)}% completion rate`}
        />
        
        <StatCard 
          title="Delayed" 
          value={analyticsData.delayedShipments}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="amber"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DoughnutChart 
          data={Object.values(analyticsData.statusCounts)} 
          labels={Object.keys(analyticsData.statusCounts)} 
          title="Shipment Status Distribution"
        />
        
        <BarChart 
          labels={Object.keys(analyticsData.cargoTypeCounts)} 
          data={Object.values(analyticsData.cargoTypeCounts)} 
          title="Cargo Type Distribution"
        />
      </div>

      {/* Timeline Chart */}
      {/* <div className="mt-6">
        <LineChart 
          labels={analyticsData.timelineData.labels} 
          datasets={analyticsData.timelineData.datasets} 
          title="Shipment Timeline"
        />
      </div> */}

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {visibleColumns.map((column) => (
                  <th
                    key={column.id}
                    onClick={() => handleSort(column.id)}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                  >
                    <div className="flex items-center space-x-1">
                      <span>{column.title}</span>
                      {sortConfig.key === column.id && (
                        <span>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  {visibleColumns.map((column) => {
                    const cell = row.cells.find(c => c.columnId === column.id);
                    const value = cell?.displayValue || cell?.value || '-';
                    
                    if (column.type === 'DATE') {
                      let date = '-';
                      if (value && value !== '-') {
                        const dateObj = new Date(value);
                        date = !isNaN(dateObj.getTime()) ? dateObj.toLocaleDateString() : '-';
                      }
                      
                      return (
                        <td key={column.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {date}
                        </td>
                      );
                    }

                    if (column.title === 'Truck Status') {
                      return (
                        <td key={column.id} className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(value)}`}>
                            {value}
                          </span>
                        </td>
                      );
                    }
                    
                    if (column.title === 'Border Crossing Details' || column.title === 'Remarks') {
                      const truncatedValue = typeof value === 'string' && value.length > 50
                        ? value.substring(0, 50) + '...'
                        : value;
                      
                      return (
                        <td
                          key={column.id}
                          className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                          title={value}
                        >
                          {truncatedValue}
                        </td>
                      );
                    }

                    return (
                      <td
                        key={column.id}
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                      >
                        {value}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
} 