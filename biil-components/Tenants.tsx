import React from 'react';
import { Users } from 'lucide-react';

const Tenants: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tenant Management</h1>
          <p className="text-gray-600">Manage tenant information, leases, and payments</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
          + Add Tenant
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-12 text-center">
        <Users size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Tenant Management</h3>
        <p className="text-gray-600 mb-6">
          Track tenant information, lease agreements, payment status, and communication history.
        </p>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
          Add Your First Tenant
        </button>
      </div>
    </div>
  );
};

export default Tenants;
