"use client"
import { useEffect, useState } from "react";
import DonoughtChart from "./components/donought";
import Map from "./components/map";
import Barchart from "./components/barchart";

export default function LocalTransport() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/smartsheet/local-trips");
        if (!res.ok) {
          throw new Error(`Failed to fetch: ${res.status}`);
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message);
        console.error("Local Transport Dashboard Error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Helper to map columnId to column title
  const getCellValue = (cells, columnId) => {
    const cell = cells.find((c) => c.columnId === columnId);
    if (!cell) return "";
    // Prefer displayValue if available, else value, else empty string
    return cell.displayValue || cell.value || "";
  };

  // --- Truck Status Doughnut Chart Logic ---
  // Truck Status columnId
  const TRUCK_STATUS_COLUMN_ID = 1823203854602116;
  const TRUCK_NUMBER_COLUMN_ID = 978641485516676;
  let statusCounts = {};
  let statusLabels = [];
  let statusData = [];

  // --- Top 5 Trucks by Number of Trips Bar Chart Logic ---
  let truckTripCounts = {};
  let topTruckLabels = [];
  let topTruckData = [];

  if (data && data.rows) {
    // Count occurrences of each truck status
    data.rows.forEach((row) => {
      const status = getCellValue(row.cells, TRUCK_STATUS_COLUMN_ID);
      if (status) {
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      }
      // Count trips per truck
      const truckNumber = getCellValue(row.cells, TRUCK_NUMBER_COLUMN_ID);
      if (truckNumber) {
        truckTripCounts[truckNumber] = (truckTripCounts[truckNumber] || 0) + 1;
      }
    });
    statusLabels = Object.keys(statusCounts);
    statusData = statusLabels.map((label) => statusCounts[label]);

    // Get top 5 trucks by number of trips
    const sortedTrucks = Object.entries(truckTripCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    topTruckLabels = sortedTrucks.map(([truck]) => truck);
    topTruckData = sortedTrucks.map(([, count]) => count);
  }

  // Render loading, error, or table
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{`Local Transport Overview`}</h1>
      <div className="flex flex-col md:grid md:grid-cols-2 gap-4 mb-4">
        <div className="flex-1 flex justify-center">
          <DonoughtChart
            data={statusData}
            labels={statusLabels}
            title={`Truck Statuses`}
          />
        </div>
        <div className="flex-1 flex justify-center">
          <Barchart
            labels={topTruckLabels}
            data={topTruckData}
            title={`Top 5 Trucks by Number of Trips`}
          />
        </div>
      </div>
      {/* Table for trips */}
      <div className="relative bg-white rounded-xl shadow-sm mt-8">
        {/* Top Scrollbar - Sticky */}
        <div
          className="sticky top-0 z-10 bg-white"
          style={{
            padding: "8px 0",
            borderTopLeftRadius: "0.75rem",
            borderTopRightRadius: "0.75rem",
          }}
        >
          <div
            className="scrollbar-container-top"
            style={{ overflowX: "auto", overflowY: "hidden", height: "16px", backgroundColor: "#e2e8f0" }}
            onScroll={(e) => {
              const mainTable = document.querySelector(".main-table-local");
              if (mainTable) {
                mainTable.scrollLeft = e.target.scrollLeft;
              }
            }}
          >
            <div style={{ width: data && data.columns ? `${data.columns.length * 180}px` : "1200px", height: "8px" }}></div>
          </div>
        </div>
        {/* Table Container */}
        <div className="overflow-x-auto main-table-local">
          <style jsx>{`
            .scrollbar-container-top {
              overflow-x: auto;
              overflow-y: hidden;
              height: 16px;
              background-color: #e2e8f0;
              margin-bottom: -8px;
              border-radius: 4px;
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
            .main-table-local {
              overflow-x: auto;
              overflow-y: visible;
              margin-bottom: 4px;
            }
            .main-table-local::-webkit-scrollbar {
              height: 8px;
              background-color: #e2e8f0;
              border-radius: 4px;
            }
            .main-table-local::-webkit-scrollbar-thumb {
              background-color: #4a5568;
              border-radius: 4px;
              transition: background-color 0.2s ease;
            }
            .main-table-local::-webkit-scrollbar-thumb:hover {
              background-color: #2d3748;
            }
            .main-table-local::-webkit-scrollbar-track {
              background-color: #edf2f7;
              border-radius: 4px;
            }
          `}</style>
          {loading ? (
            <div className="p-8 text-center text-gray-500">{`Loading...`}</div>
          ) : error ? (
            <div className="p-8 text-center text-red-500">{`Error: ${error}`}</div>
          ) : data && data.columns && data.rows ? (
            <table className="w-full min-w-max">
              <thead className="bg-gray-50">
                <tr>
                  {data.columns.map((col) => (
                    <th
                      key={col.id}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {`${col.title}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50 cursor-pointer transition-colors duration-150">
                    {data.columns.map((col) => (
                      <td
                        key={col.id}
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                      >
                        {`${getCellValue(row.cells, col.id)}`}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-gray-500">{`No data available.`}</div>
          )}
        </div>
      </div>
    </div>
  );
}