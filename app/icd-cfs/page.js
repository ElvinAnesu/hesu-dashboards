'use client';

import { useState } from 'react';
import exportData from '../data/export';
import receivingData from '../data/receiving';

export default function ICDCFSDashboard() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Process data and calculate KPIs
    const processData = (data) => {
        if (!data || !data.JAN) return { averageTime: 0, onTimePercentage: 0, totalOperations: 0 };
        
        const operations = data.JAN.filter(item => item && item.Column12 && typeof item.Column12 === 'number');
        const totalTime = operations.reduce((sum, item) => sum + item.Column12, 0);
        const averageTime = operations.length > 0 ? totalTime / operations.length : 0;
        const onTimeOperations = operations.filter(item => item.Column12 <= 30).length;
        const onTimePercentage = operations.length > 0 ? (onTimeOperations / operations.length) * 100 : 0;

        return {
            averageTime,
            onTimePercentage,
            totalOperations: operations.length,
            operations
        };
    };

    const exportStats = processData(exportData);
    const receivingStats = processData(receivingData);

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-red-500 text-center">
                    <p className="text-xl font-bold">Error loading data</p>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">CFS Operations KPIs Dashboard</h1>
                
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Export Summary */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Export Operations</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">Average Processing Time</p>
                                <p className="text-2xl font-bold text-blue-600">{exportStats.averageTime.toFixed(2)} mins</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">On-Time Performance</p>
                                <p className="text-2xl font-bold text-green-600">{exportStats.onTimePercentage.toFixed(1)}%</p>
                            </div>
                        </div>
                    </div>

                    {/* Receiving Summary */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Receiving Operations</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">Average Processing Time</p>
                                <p className="text-2xl font-bold text-blue-600">{receivingStats.averageTime.toFixed(2)} mins</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">On-Time Performance</p>
                                <p className="text-2xl font-bold text-green-600">{receivingStats.onTimePercentage.toFixed(1)}%</p>
                            </div>
                        </div>
                    </div>

                    {/* Total Operations */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Total Operations</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">Total Export Operations</p>
                                <p className="text-2xl font-bold text-purple-600">{exportStats.totalOperations}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Receiving Operations</p>
                                <p className="text-2xl font-bold text-purple-600">{receivingStats.totalOperations}</p>
                            </div>
                        </div>
                    </div>

                    {/* Performance Metrics */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Performance Metrics</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">Overall On-Time Rate</p>
                                <p className="text-2xl font-bold text-green-600">
                                    {((exportStats.onTimePercentage + receivingStats.onTimePercentage) / 2).toFixed(1)}%
                                </p>
                            </div>
        <div>
                                <p className="text-sm text-gray-500">Total Processing Time</p>
                                <p className="text-2xl font-bold text-blue-600">
                                    {(exportStats.averageTime + receivingStats.averageTime).toFixed(2)} mins
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detailed Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Export Operations Table */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="p-6">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4">Export Operations Details</h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Truck No</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Container No</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Processing Time</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {exportStats.operations.map((item, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column2}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column3}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column4}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column12} mins</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                        item.Column12 <= 30 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {item.Column12 <= 30 ? 'On Time' : 'Delayed'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Receiving Operations Table */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="p-6">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4">Receiving Operations Details</h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Truck No</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Container No</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Processing Time</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {receivingStats.operations.map((item, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column2}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column3}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column4}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Column12} mins</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                        item.Column12 <= 30 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {item.Column12 <= 30 ? 'On Time' : 'Delayed'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
