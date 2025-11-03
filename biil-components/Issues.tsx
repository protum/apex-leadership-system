import React, { useEffect, useState } from 'react';
import { getIssues } from '../utils/api';
import { Issue } from '../biil-types';
import StatusBadge from './StatusBadge';
import { AlertCircle, Calendar, DollarSign, User } from 'lucide-react';

const Issues: React.FC = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'red' | 'yellow' | 'green'>('all');

  useEffect(() => {
    loadIssues();
  }, []);

  const loadIssues = async () => {
    try {
      const response = await getIssues();
      setIssues(response.data);
    } catch (error) {
      console.error('Failed to load issues:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredIssues = filter === 'all'
    ? issues
    : issues.filter((issue) => issue.status === filter);

  const statusCounts = {
    red: issues.filter((i) => i.status === 'red').length,
    yellow: issues.filter((i) => i.status === 'yellow').length,
    green: issues.filter((i) => i.status === 'green').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading issues...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Issue Tracking</h1>
          <p className="text-gray-600">Working Together - Transparency in problem-solving</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
          + Report Issue
        </button>
      </div>

      {/* Status Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({issues.length})
          </button>
          <button
            onClick={() => setFilter('red')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'red'
                ? 'bg-red-600 text-white'
                : 'bg-red-100 text-red-700 hover:bg-red-200'
            }`}
          >
            Critical ({statusCounts.red})
          </button>
          <button
            onClick={() => setFilter('yellow')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'yellow'
                ? 'bg-yellow-600 text-white'
                : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
            }`}
          >
            Needs Attention ({statusCounts.yellow})
          </button>
          <button
            onClick={() => setFilter('green')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'green'
                ? 'bg-green-600 text-white'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            Resolved ({statusCounts.green})
          </button>
        </div>
      </div>

      {/* Issues List */}
      {filteredIssues.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {filter === 'all' ? 'No Issues' : `No ${filter} Issues`}
          </h3>
          <p className="text-gray-600">
            {filter === 'all'
              ? 'Great job! No issues reported.'
              : `No issues with ${filter} status.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      )}
    </div>
  );
};

interface IssueCardProps {
  issue: Issue;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  const priorityColors = {
    low: 'text-gray-600',
    medium: 'text-blue-600',
    high: 'text-orange-600',
    critical: 'text-red-600',
  };

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{issue.title}</h3>
          <p className="text-sm text-gray-600 line-clamp-2">{issue.description}</p>
        </div>
        <StatusBadge status={issue.status} size="sm" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
        <div>
          <p className="text-xs text-gray-500 mb-1">Category</p>
          <p className="text-sm font-medium text-gray-900">{issue.category}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Priority</p>
          <p className={`text-sm font-medium ${priorityColors[issue.priority]}`}>
            {issue.priority.toUpperCase()}
          </p>
        </div>
        {issue.property_name && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Property</p>
            <p className="text-sm font-medium text-gray-900">{issue.property_name}</p>
          </div>
        )}
        {issue.unit_number && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Unit</p>
            <p className="text-sm font-medium text-gray-900">{issue.unit_number}</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-gray-600 pt-3 border-t">
        {issue.assignee_name && (
          <div className="flex items-center gap-1">
            <User size={14} />
            <span>{issue.assignee_name}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Calendar size={14} />
          <span>{new Date(issue.reported_date).toLocaleDateString()}</span>
        </div>
        {issue.cost > 0 && (
          <div className="flex items-center gap-1">
            <DollarSign size={14} />
            <span>UGX {issue.cost.toLocaleString()}</span>
          </div>
        )}
      </div>

      {issue.status !== 'green' && (
        <div className="mt-4 flex gap-2">
          <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Update Status
          </button>
          <button className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Resolve
          </button>
        </div>
      )}
    </div>
  );
};

export default Issues;
