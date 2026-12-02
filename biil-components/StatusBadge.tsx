import React from 'react';
import { StatusColor } from '../biil-types';

interface StatusBadgeProps {
  status: StatusColor;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md', showLabel = true }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const statusConfig = {
    green: {
      label: 'On Track',
      classes: 'bg-green-100 text-green-800 border border-green-300',
      icon: '●',
    },
    yellow: {
      label: 'Needs Attention',
      classes: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
      icon: '●',
    },
    red: {
      label: 'Critical',
      classes: 'bg-red-100 text-red-800 border border-red-300',
      icon: '●',
    },
  };

  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${sizeClasses[size]} ${config.classes}`}
    >
      <span className="text-current">{config.icon}</span>
      {showLabel && <span>{config.label}</span>}
    </span>
  );
};

export default StatusBadge;
