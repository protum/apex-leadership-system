import React, { useEffect, useState } from 'react';
import { getPortfolioMetrics, getBPRDashboard } from '../utils/api';
import { PortfolioMetrics } from '../biil-types';
import StatusBadge from './StatusBadge';
import { Building2, Users, AlertCircle, DollarSign, TrendingUp, Percent } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<PortfolioMetrics | null>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [metricsRes, dashboardRes] = await Promise.all([
        getPortfolioMetrics(),
        getBPRDashboard(),
      ]);
      setMetrics(metricsRes.data);
      setDashboard(dashboardRes.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  const overview = metrics?.overview;
  const financial = metrics?.financial;
  const issues = metrics?.issues;

  const occupancyRate = overview?.overall_occupancy || 0;
  const collectionRate = financial
    ? (financial.current_month_collected / financial.actual_monthly_revenue) * 100
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          BIIL Property Management Dashboard
        </h1>
        <p className="text-gray-600">Working Together - One Team, One Plan, One Goal</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          icon={Building2}
          title="Total Properties"
          value={overview?.total_properties || 0}
          subtitle={`${overview?.total_units || 0} units total`}
          color="blue"
        />
        <MetricCard
          icon={Users}
          title="Active Tenants"
          value={overview?.active_tenants || 0}
          subtitle={`${overview?.occupied_units || 0} occupied units`}
          color="green"
        />
        <MetricCard
          icon={Percent}
          title="Occupancy Rate"
          value={`${occupancyRate.toFixed(1)}%`}
          subtitle="Overall portfolio"
          color={occupancyRate >= 90 ? 'green' : occupancyRate >= 75 ? 'yellow' : 'red'}
        />
        <MetricCard
          icon={DollarSign}
          title="Monthly Revenue"
          value={`UGX ${(financial?.actual_monthly_revenue || 0).toLocaleString()}`}
          subtitle={`of ${(financial?.potential_monthly_revenue || 0).toLocaleString()} potential`}
          color="purple"
        />
      </div>

      {/* Status Overview - Working Together System */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Property Status */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Property Status</h2>
          {dashboard?.propertyStatus && dashboard.propertyStatus.length > 0 ? (
            <div className="space-y-3">
              {['green', 'yellow', 'red'].map((status) => {
                const data = dashboard.propertyStatus.find((s: any) => s.status === status);
                const count = data?.count || 0;
                return (
                  <div key={status} className="flex items-center justify-between">
                    <StatusBadge status={status as any} />
                    <span className="text-2xl font-bold">{count}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500">No properties yet</p>
          )}
        </div>

        {/* Issue Status */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <AlertCircle size={24} />
            Active Issues
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <StatusBadge status="red" />
              <span className="text-2xl font-bold text-red-600">{issues?.red_issues || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <StatusBadge status="yellow" />
              <span className="text-2xl font-bold text-yellow-600">{issues?.yellow_issues || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <StatusBadge status="green" />
              <span className="text-2xl font-bold text-green-600">{issues?.resolved_issues || 0}</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-600">
              Avg. resolution time: <span className="font-semibold">{issues?.avg_resolution_days.toFixed(1) || 0} days</span>
            </p>
          </div>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <TrendingUp size={24} />
          Financial Performance (Current Month)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-1">Expected Revenue</p>
            <p className="text-2xl font-bold text-gray-900">
              UGX {(financial?.actual_monthly_revenue || 0).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Collected</p>
            <p className="text-2xl font-bold text-green-600">
              UGX {(financial?.current_month_collected || 0).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Expenses</p>
            <p className="text-2xl font-bold text-red-600">
              UGX {(financial?.current_month_expenses || 0).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Collection Rate</span>
            <span className="text-sm font-semibold">{collectionRate.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-500 h-3 rounded-full transition-all"
              style={{ width: `${Math.min(collectionRate, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Working Together Principles */}
      <div className="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-3">Working Together Principles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
          <div>• Green = On track, meeting goals</div>
          <div>• Yellow = Needs attention, help requested</div>
          <div>• Red = Critical issue, immediate action needed</div>
          <div>• Transparency builds trust and accountability</div>
        </div>
      </div>
    </div>
  );
};

interface MetricCardProps {
  icon: any;
  title: string;
  value: string | number;
  subtitle: string;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
}

const MetricCard: React.FC<MetricCardProps> = ({ icon: Icon, title, value, subtitle, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
          <p className="text-xs text-gray-500">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
