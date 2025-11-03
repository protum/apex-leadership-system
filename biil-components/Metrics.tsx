import React from 'react';
import { BarChart3 } from 'lucide-react';

const Metrics: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Performance Metrics</h1>
        <p className="text-gray-600">Data-driven insights for decision making</p>
      </div>

      <div className="bg-white rounded-lg shadow p-12 text-center">
        <BarChart3 size={48} className="mx-auto text-purple-600 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Advanced Metrics Coming Soon</h3>
        <p className="text-gray-600 mb-6">
          Track occupancy trends, revenue analysis, maintenance costs, and more with interactive charts and reports.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="font-semibold text-blue-900 mb-1">Occupancy Trends</p>
            <p className="text-sm text-gray-600">Track unit occupancy over time</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="font-semibold text-green-900 mb-1">Revenue Analysis</p>
            <p className="text-sm text-gray-600">Monitor rent collection rates</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="font-semibold text-purple-900 mb-1">Maintenance Costs</p>
            <p className="text-sm text-gray-600">Analyze expense patterns</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Metrics;
