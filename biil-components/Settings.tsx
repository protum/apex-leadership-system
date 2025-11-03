import React from 'react';
import { Settings as SettingsIcon, User, Bell, Lock, Database } from 'lucide-react';

const Settings: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">System configuration and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SettingCard
          icon={User}
          title="User Management"
          description="Manage users, roles, and permissions"
          color="blue"
        />
        <SettingCard
          icon={Bell}
          title="Notifications"
          description="Configure email and SMS notifications"
          color="green"
        />
        <SettingCard
          icon={Lock}
          title="Security"
          description="Password policies and authentication"
          color="red"
        />
        <SettingCard
          icon={Database}
          title="Data & Backup"
          description="Database backup and export options"
          color="purple"
        />
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">About BIIL Property Management</h3>
        <p className="text-sm text-blue-800 mb-2">
          Built with the Working Together principles by Allan Mulally
        </p>
        <p className="text-xs text-gray-600">
          Business Initiatives International Ltd (BIIL) - Uganda
        </p>
      </div>
    </div>
  );
};

interface SettingCardProps {
  icon: any;
  title: string;
  description: string;
  color: 'blue' | 'green' | 'red' | 'purple';
}

const SettingCard: React.FC<SettingCardProps> = ({ icon: Icon, title, description, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6 cursor-pointer">
      <div className={`inline-flex p-3 rounded-lg mb-4 ${colorClasses[color]}`}>
        <Icon size={24} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
};

export default Settings;
