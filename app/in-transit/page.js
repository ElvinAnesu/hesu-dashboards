'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import StatCard from './components/StatCard';
import DoughnutChart from './components/DoughnutChart';
import BarChart from './components/BarChart';
import LineChart from './components/LineChart';

export default function SmartsheetData() {
  const [sheetData, setSheetData] = useState({ columns: [], rows: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRows, setFilteredRows] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [uniqueCustomers, setUniqueCustomers] = useState(0);
  const [uniqueTrucks, setUniqueTrucks] = useState(0);
  const [statusCounts, setStatusCounts] = useState({});
  const [customerTrucks, setCustomerTrucks] = useState({});
  const [timelineData, setTimelineData] = useState({ labels: [], datasets: [] });
  const router = useRouter();

  // Column IDs from smartsheet
  const CLIENT_NAME_COLUMN_ID = 1568237487449988;
  const TRUCK_NUMBER_COLUMN_ID = 7197737021663108;
  const TRUCK_STATUS_COLUMN_ID = 442337580607364;
  const TRIP_START_DATE_COLUMN_ID = 6353312091531140;
  const CARGO_TYPE_COLUMN_ID = 3435349965334404;
  const TONNAGE_COLUMN_ID = 160862603896708;

  useEffect(() => {
    const fetchSmartsheetData = async () => {
      try {
        const response = await fetch('/api/smartsheet');
        
        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }

        const data = await response.json();
        console.log('Fetched data:', data); // For debugging
        setSheetData(data);
        setFilteredRows(data.rows || []);

        // Process data for analytics
        processAnalyticsData(data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchSmartsheetData();
  }, []);

  // Process data for analytics
  const processAnalyticsData = (data) => {
    if (!data.rows) return;

    // For unique customers and trucks
    const uniqueCustomerSet = new Set();
    const uniqueTruckSet = new Set();
    const statusCountsTemp = {};
    const customerTrucksTemp = {};
    const cargoTypeCounts = {};
    const totalTonnage = { value: 0, count: 0 };
    
    // For timeline data
    const timelineMap = {};
    
    data.rows.forEach(row => {
      const clientCell = row.cells.find(cell => cell.columnId === CLIENT_NAME_COLUMN_ID);
      const truckCell = row.cells.find(cell => cell.columnId === TRUCK_NUMBER_COLUMN_ID);
      const statusCell = row.cells.find(cell => cell.columnId === TRUCK_STATUS_COLUMN_ID);
      const dateCell = row.cells.find(cell => cell.columnId === TRIP_START_DATE_COLUMN_ID);
      const cargoTypeCell = row.cells.find(cell => cell.columnId === CARGO_TYPE_COLUMN_ID);
      const tonnageCell = row.cells.find(cell => cell.columnId === TONNAGE_COLUMN_ID);
      
      const clientName = clientCell?.displayValue || clientCell?.value;
      const truckNumber = truckCell?.displayValue || truckCell?.value;
      const status = statusCell?.displayValue || statusCell?.value;
      const startDate = dateCell?.displayValue || dateCell?.value;
      const cargoType = cargoTypeCell?.displayValue || cargoTypeCell?.value;
      const tonnage = parseFloat(tonnageCell?.displayValue || tonnageCell?.value || 0);
      
      // Count unique entities
      if (clientName) uniqueCustomerSet.add(clientName);
      if (truckNumber) uniqueTruckSet.add(truckNumber);
      
      // Count statuses
      if (status) {
        statusCountsTemp[status] = (statusCountsTemp[status] || 0) + 1;
      }
      
      // Count trucks per customer
      if (clientName && truckNumber) {
        if (!customerTrucksTemp[clientName]) {
          customerTrucksTemp[clientName] = new Set();
        }
        customerTrucksTemp[clientName].add(truckNumber);
      }
      
      // Count cargo types
      if (cargoType) {
        cargoTypeCounts[cargoType] = (cargoTypeCounts[cargoType] || 0) + 1;
      }
      
      // Calculate total tonnage
      if (!isNaN(tonnage)) {
        totalTonnage.value += tonnage;
        totalTonnage.count++;
      }
      
      // Process timeline data
      if (startDate) {
        const dateStr = startDate.split('T')[0]; // Format: YYYY-MM-DD
        if (!timelineMap[dateStr]) {
          timelineMap[dateStr] = { total: 0 };
        }
        timelineMap[dateStr].total++;
        
        if (status) {
          if (!timelineMap[dateStr][status]) {
            timelineMap[dateStr][status] = 0;
          }
          timelineMap[dateStr][status]++;
        }
      }
    });
    
    // Convert customer trucks from sets to counts
    const finalCustomerTrucks = {};
    Object.keys(customerTrucksTemp).forEach(customer => {
      finalCustomerTrucks[customer] = customerTrucksTemp[customer].size;
    });
    
    // Format timeline data for chart
    const timelineDates = Object.keys(timelineMap).sort();
    const timelineDatasets = [
      {
        label: 'Total Shipments',
        data: timelineDates.map(date => timelineMap[date].total),
        color: '#2563eb',
      }
    ];
    
    // Get top status to add to timeline
    const topStatus = Object.entries(statusCountsTemp)
      .sort(([, a], [, b]) => b - a)[0]?.[0];
      
    if (topStatus) {
      timelineDatasets.push({
        label: topStatus,
        data: timelineDates.map(date => timelineMap[date][topStatus] || 0),
        color: '#10b981',
      });
    }
    
    // Set state with processed data
    setUniqueCustomers(uniqueCustomerSet.size);
    setUniqueTrucks(uniqueTruckSet.size);
    setStatusCounts(statusCountsTemp);
    setCustomerTrucks(finalCustomerTrucks);
    setTimelineData({
      labels: timelineDates,
      datasets: timelineDatasets
    });
  };

  // Search functionality
  useEffect(() => {
    if (!sheetData.rows) return;
    
    const filtered = sheetData.rows.filter(row => 
      row.cells.some(cell => 
        (cell.displayValue || cell.value || '')
          .toString()
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      )
    );
    setFilteredRows(filtered);
  }, [searchTerm, sheetData.rows]);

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

  // Prepare data for charts
  const statusLabels = Object.keys(statusCounts);
  const statusData = statusLabels.map(label => statusCounts[label]);
  
  // Prepare customer data for bar chart (top 5 customers by truck count)
  const sortedCustomers = Object.entries(customerTrucks)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);
  const customerLabels = sortedCustomers.map(([name]) => name);
  const customerData = sortedCustomers.map(([, count]) => count);

  // Calculate some additional metrics for stat cards
  const totalShipments = filteredRows.length;
  const movingShipments = statusCounts['Moving Loaded'] || 0;
  const deliveredShipments = statusCounts['Delivered'] || 0;
  const delayedShipments = (statusCounts['Minor Breakdown'] || 0) + 
                          (statusCounts['Workshop - Awaiting facilities'] || 0);

  // Use all columns from the API response instead of filtering
  const visibleColumns = sheetData.columns || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">In-Transit Dashboard</h1>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Active Customers" 
          value={uniqueCustomers}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          color="blue"
        />
        
        <StatCard 
          title="Trucks in Operation" 
          value={uniqueTrucks}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          }
          color="green"
          subValue={`${movingShipments} currently moving`}
        />
        
        <StatCard 
          title="Completed Deliveries" 
          value={deliveredShipments}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          }
          color="purple"
          subValue={`${Math.round((deliveredShipments / totalShipments) * 100)}% completion rate`}
        />
        
        <StatCard 
          title="Delayed Shipments" 
          value={delayedShipments}
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="amber"
          change={delayedShipments > 0 ? 5 : -2} // Simulated change
        />
      </div>
      
      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DoughnutChart 
          data={statusData} 
          labels={statusLabels} 
          title="Truck Status Distribution"
        />
        
        <BarChart 
          labels={customerLabels} 
          data={customerData} 
          title="Top Customers by Fleet Size"
        />
      </div>
      
      {/* Timeline Chart */}
      <div className="mt-6">
        <LineChart 
          labels={timelineData.labels} 
          datasets={timelineData.datasets} 
          title="Shipment Timeline"
        />
      </div>
      
      {/* Search and Refresh Controls */}
      <div className="flex justify-between items-center mt-6">
        <h2 className="text-xl font-semibold text-gray-800">Transit Fleet Details</h2>
        <div className="flex space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search any field..."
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
      
      {/* Table Section with Sticky Scrollbar */}
      <div className="relative bg-white rounded-xl shadow-sm">
        {/* Top Scrollbar - Sticky */}
        <div 
          className="sticky top-0 z-10 bg-white" 
          style={{ 
            padding: '8px 0',
            borderTopLeftRadius: '0.75rem',
            borderTopRightRadius: '0.75rem',
          }}
        >
          <div 
            className="scrollbar-container-top" 
            style={{ overflowX: 'auto', overflowY: 'hidden', height: '16px', backgroundColor: '#e2e8f0' }}
            onScroll={(e) => {
              const mainTable = document.querySelector('.main-table');
              if (mainTable) {
                mainTable.scrollLeft = e.target.scrollLeft;
              }
            }}
          >
            <div style={{ width: '200%', height: '8px' }}></div>
          </div>
        </div>

        {/* Table Container */}
        <div className="main-table overflow-auto" style={{ maxHeight: '60vh' }} 
          onScroll={(e) => {
            const topScrollbar = document.querySelector('.scrollbar-container-top');
            if (topScrollbar) {
              topScrollbar.scrollLeft = e.target.scrollLeft;
            }
          }}
        >
          <table className="min-w-full table-auto border-collapse text-sm">
            <thead className="sticky top-0 bg-white shadow-sm z-10">
              <tr>
                {visibleColumns.map((column) => (
                  <th 
                    key={column.id} 
                    className="px-4 py-3 text-left font-semibold text-gray-700 border-b cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort(column.id)}
                  >
                    <div className="flex items-center">
                      {column.title}
                      {sortConfig.key === column.id && (
                        <span className="ml-1">
                          {sortConfig.direction === 'asc' ? '▲' : '▼'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr 
                  key={row.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => router.push(`/in-transit/${row.id}`)}
                >
                  {row.cells.map((cell) => {
                    const column = visibleColumns.find(col => col.id === cell.columnId);
                    
                    if (!column) return null;
                    
                    // Special formatting for status column
                    if (column.title === 'Truck Status') {
                      const status = cell.displayValue || cell.value;
                      const colorClass = getStatusColor(status);
                      
                      return (
                        <td key={cell.columnId} className="px-4 py-3 border-b">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs ${colorClass}`}>
                            {status}
                          </span>
                        </td>
                      );
                    }
                    
                    // Regular cell display
                    return (
                      <td 
                        key={cell.columnId} 
                        className="px-4 py-3 border-b truncate max-w-xs"
                        title={typeof (cell.displayValue || cell.value) === 'string' && (cell.displayValue || cell.value) ? cell.displayValue || cell.value : undefined}
                      >
                        {cell.displayValue || cell.value}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td 
                    colSpan={visibleColumns.length} 
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No data found. Try adjusting your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
} 