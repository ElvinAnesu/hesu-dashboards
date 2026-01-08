'use client';
import { useState, useEffect } from 'react';
import { use } from 'react';
import * as XLSX from 'xlsx';

export default function SharedCustomerDashboard({ params }) {

  const unwrappedParams = use(params);
  const token = decodeURIComponent(unwrappedParams.customerToken);
  const [sheetData, setSheetData] = useState({ columns: [], rows: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filteredRows, setFilteredRows] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showExportModal, setShowExportModal] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [exportDateRange, setExportDateRange] = useState({
    startDate: '',
    endDate: '',
    exportAll: true
  });
  const [exportColumns, setExportColumns] = useState({});

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        // In a real application, you would validate the token and get the customer name
        const response = await fetch('/api/smartsheet');
        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }

        const data = await response.json();
        setSheetData(data);

        // Decode the customer name from the token
        const decodedCustomerName = atob(token);
        setCustomerName(decodedCustomerName);

        // Filter rows for this customer
        const clientNameColumnId = 1568237487449988;
        const statusColumnId = 442337580607364;
        
        const customerRows = data.rows?.filter(row => {
          const clientCell = row.cells.find(cell => cell.columnId === clientNameColumnId);
          const clientName = clientCell?.displayValue || clientCell?.value;
          return clientName === decodedCustomerName;
        }) || [];

        // Calculate status counts
        const statusCountsTemp = {};
        customerRows.forEach(row => {
          const statusCell = row.cells.find(cell => cell.columnId === statusColumnId);
          const status = statusCell?.displayValue || statusCell?.value;
          if (status) {
            statusCountsTemp[status] = (statusCountsTemp[status] || 0) + 1;
          }
        });

        setStatusCounts(statusCountsTemp);
        setFilteredRows(customerRows);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCustomerData();
  }, [token]);

  // Update document title when customer name changes
  useEffect(() => {
    if (customerName) {
      document.title = `${customerName} - Shipment Dashboard`;
    }
  }, [customerName]);

  // Update useEffect to initialize export columns
  useEffect(() => {
    if (sheetData.columns) {
      const initialColumns = {};
      sheetData.columns.forEach(column => {
        initialColumns[column.id] = true; // All columns selected by default
      });
      setExportColumns(initialColumns);
    }
  }, [sheetData.columns]);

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

  // Add this function to handle column selection
  const handleColumnSelection = (columnId) => {
    setExportColumns(prev => ({
      ...prev,
      [columnId]: !prev[columnId]
    }));
  };

  // Update the exportToExcel function
  const exportToExcel = () => {
    const rowsToExport = filterRowsByDateRange(filteredRows);
    const selectedColumns = sheetData.columns.filter(col => exportColumns[col.id]);

    const excelData = rowsToExport.map(row => {
      const rowData = {};
      selectedColumns.forEach(column => {
        const cell = row.cells.find(c => c.columnId === column.id);
        let value = cell?.displayValue || cell?.value || '-';
        
        if (column.type === 'DATE' && value !== '-') {
          value = new Date(value).toLocaleDateString();
        }
        
        rowData[column.title] = value;
      });
      return rowData;
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Shipments');

    const dateRangeStr = exportDateRange.exportAll ? 'all' : 
      `${exportDateRange.startDate}_to_${exportDateRange.endDate}`;
    const fileName = `${customerName.replace(/\s+/g, '_')}_shipments_${dateRangeStr}.xlsx`;

    XLSX.writeFile(wb, fileName);
    setShowExportModal(false);
  };

  // Add this function to filter rows by date range
  const filterRowsByDateRange = (rows) => {
    if (exportDateRange.exportAll) return rows;

    return rows.filter(row => {
      const cell = row.cells.find(c => c.columnId === columnMapping['Trip Start Date']);
      const tripDate = cell?.value ? new Date(cell.value) : null;
      if (!tripDate) return false;

      const start = exportDateRange.startDate ? new Date(exportDateRange.startDate) : null;
      const end = exportDateRange.endDate ? new Date(exportDateRange.endDate) : null;

      if (start && end) {
        return tripDate >= start && tripDate <= end;
      }
      return true;
    });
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

  // Update the visibleColumns definition to use all columns
  const visibleColumns = sheetData.columns || [];

  // Update the Export Modal Component
  const ExportModal = () => (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-[600px] max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Export Shipments</h3>
          <button
            onClick={() => setShowExportModal(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Date Range Section */}
          <div className="border-b pb-4">
            <h4 className="font-medium mb-2">Date Range</h4>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="exportAll"
                checked={exportDateRange.exportAll}
                onChange={(e) => setExportDateRange({
                  ...exportDateRange,
                  exportAll: e.target.checked
                })}
                className="rounded text-blue-600"
              />
              <label htmlFor="exportAll">Export all records</label>
            </div>

            {!exportDateRange.exportAll && (
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Date</label>
                  <input
                    type="date"
                    value={exportDateRange.startDate}
                    onChange={(e) => setExportDateRange({
                      ...exportDateRange,
                      startDate: e.target.value
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Date</label>
                  <input
                    type="date"
                    value={exportDateRange.endDate}
                    onChange={(e) => setExportDateRange({
                      ...exportDateRange,
                      endDate: e.target.value
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Column Selection Section */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-medium">Select Columns to Export</h4>
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    const allSelected = {};
                    sheetData.columns.forEach(col => {
                      allSelected[col.id] = true;
                    });
                    setExportColumns(allSelected);
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Select All
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={() => {
                    const noneSelected = {};
                    sheetData.columns.forEach(col => {
                      noneSelected[col.id] = false;
                    });
                    setExportColumns(noneSelected);
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear All
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto border rounded-lg p-3">
              {sheetData.columns.map(column => (
                <div key={column.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`col-${column.id}`}
                    checked={exportColumns[column.id] || false}
                    onChange={() => handleColumnSelection(column.id)}
                    className="rounded text-blue-600"
                  />
                  <label htmlFor={`col-${column.id}`} className="text-sm text-gray-700">
                    {column.title}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
            <button
              onClick={() => setShowExportModal(false)}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={exportToExcel}
              disabled={!Object.values(exportColumns).some(v => v)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export to Excel</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Customer Header */}
      <div className="bg-blue-50 rounded-xl p-6 border-l-4 border-blue-500 shadow-sm">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-blue-800">{customerName}</h1>
            <p className="text-blue-600 mt-1">Shipment Status Dashboard</p>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <p className="text-sm text-gray-500">Total Shipments</p>
            <p className="text-2xl font-bold text-blue-600">{filteredRows.length}</p>
          </div>
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Shipment Status Summary</h2>
          <p className="text-sm text-gray-500">Showing {filteredRows.length} shipments</p>
        </div>
        
        {/* Add Export Button */}
        <button
          onClick={() => setShowExportModal(true)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
        >
          <svg 
            className="w-5 h-5" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth="2" 
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
            />
          </svg>
          <span>Export to Excel</span>
        </button>
      </div>

      {/* Status Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Object.entries(statusCounts).map(([status, count]) => {
          const colorClass = getStatusColor(status);
          const bgClass = colorClass.split(' ')[0];
          const textClass = colorClass.split(' ')[1];
          
          return (
            <div key={status} className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center">
                <div className={`p-3 ${bgClass} rounded-full`}>
                  <svg className={`h-5 w-5 ${textClass}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-900">{status}</h3>
                  <p className={`text-2xl font-semibold ${textClass}`}>{count}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Update the search bar container to include both search and export */}
      <div className="flex justify-between items-center">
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
      </div>

      {/* Shipments Table with custom scrollbar */}
      <div className="bg-white rounded-xl shadow-sm">
        {/* Top Scrollbar */}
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
        {/* Table Container */}
        <div 
          className="overflow-x-auto scrollbar-container main-table" 
          onScroll={(e) => {
            const topScrollbar = document.querySelector('.scrollbar-container-top');
            if (topScrollbar) {
              topScrollbar.scrollLeft = e.target.scrollLeft;
            }
          }}
        >
          <style jsx>{`
            .scrollbar-container-top {
              overflow-x: auto;
              overflow-y: hidden;
              height: 16px;
              background-color: #e2e8f0;
              margin-bottom: -8px;
            }

            .scrollbar-container-top::-webkit-scrollbar {
              height: 8px;
              background-color: #e2e8f0;
              border-radius: 4px;
            }

            .scrollbar-container-top::-webkit-scrollbar-thumb {
              background-color: #4a5568;
              border-radius: 4px;
              transition: background-color 0.2s ease;
            }

            .scrollbar-container-top::-webkit-scrollbar-thumb:hover {
              background-color: #2d3748;
            }

            .scrollbar-container-top::-webkit-scrollbar-track {
              background-color: #edf2f7;
              border-radius: 4px;
            }

            .main-table {
              overflow-x: auto;
              overflow-y: visible;
              margin-bottom: 4px;
            }

            .main-table::-webkit-scrollbar {
              height: 8px;
              background-color: #e2e8f0;
              border-radius: 4px;
            }

            .main-table::-webkit-scrollbar-thumb {
              background-color: #4a5568;
              border-radius: 4px;
              transition: background-color 0.2s ease;
            }

            .main-table::-webkit-scrollbar-thumb:hover {
              background-color: #2d3748;
            }

            .main-table::-webkit-scrollbar-track {
              background-color: #edf2f7;
              border-radius: 4px;
            }
          `}</style>
          <table className="w-full min-w-max">
            <thead className="bg-gray-50">
              <tr>
                {visibleColumns.map((column) => (
                  <th
                    key={column.id}
                    onClick={() => handleSort(column.id)}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 sticky top-0 bg-gray-50"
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
            <tbody className="divide-y divide-gray-200">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  {visibleColumns.map((column) => {
                    const cell = row.cells.find(c => c.columnId === column.id);
                    const value = cell?.displayValue || cell?.value || '-';
                    
                    if (column.type === 'DATE') {
                      let date = '-';
                      if (value && value !== '-') {
                        const dateObj = new Date(value);
                        // Check if the date is valid before formatting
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

                    // Truncate long text in Border Crossing Details and Remarks columns
                    if (column.title === 'Border Crossing Details' || column.title === 'Remarks') {
                      const truncatedValue = typeof value === 'string' && value.length > 50
                        ? value.substring(0, 50) + '...'
                        : value;
                      
                      return (
                        <td
                          key={column.id}
                          className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                          title={value} // Show full content on hover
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

      {/* Add the modal to the main return statement */}
      {showExportModal && <ExportModal />}
    </div>
  );
} 