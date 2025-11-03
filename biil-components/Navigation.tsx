import React from 'react';
import { Page, User } from '../biil-types';
import {
  Home,
  Building2,
  Users,
  AlertCircle,
  BarChart3,
  ClipboardCheck,
  Settings,
  LogOut,
} from 'lucide-react';

interface NavigationProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  user: User;
  onLogout: () => void;
}

const Navigation: React.FC<NavigationProps> = ({
  activePage,
  setActivePage,
  user,
  onLogout,
}) => {
  const menuItems = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: Home },
    { id: 'properties' as Page, label: 'Properties', icon: Building2 },
    { id: 'tenants' as Page, label: 'Tenants', icon: Users },
    { id: 'issues' as Page, label: 'Issues', icon: AlertCircle },
    { id: 'bpr' as Page, label: 'BPR Sessions', icon: ClipboardCheck },
    { id: 'metrics' as Page, label: 'Metrics', icon: BarChart3 },
    { id: 'settings' as Page, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="bg-blue-900 text-white w-64 min-h-screen flex flex-col">
      <div className="p-6 border-b border-blue-800">
        <h1 className="text-xl font-bold">BIIL Property</h1>
        <p className="text-sm text-blue-200">Management System</p>
      </div>

      <div className="flex-1 py-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-6 py-3 transition-colors ${
                isActive
                  ? 'bg-blue-800 border-l-4 border-yellow-400'
                  : 'hover:bg-blue-800/50'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="border-t border-blue-800 p-6">
        <div className="mb-4">
          <p className="font-medium">{user.full_name}</p>
          <p className="text-sm text-blue-200">{user.role}</p>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
