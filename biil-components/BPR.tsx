import React from 'react';
import { ClipboardCheck } from 'lucide-react';

const BPR: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Plan Review (BPR)</h1>
        <p className="text-gray-600">Weekly performance review sessions - Working Together methodology</p>
      </div>

      <div className="bg-white rounded-lg shadow p-8">
        <ClipboardCheck size={48} className="mx-auto text-blue-600 mb-4" />
        <h2 className="text-xl font-semibold text-center mb-4">BPR Sessions Coming Soon</h2>
        <div className="max-w-2xl mx-auto text-gray-600 space-y-3">
          <p>
            BPR sessions are weekly meetings where teams review performance metrics using the
            color-coded status system (Green/Yellow/Red).
          </p>
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">BPR Principles:</h3>
            <ul className="text-sm space-y-1">
              <li>• <strong>Green</strong>: On track, meeting goals</li>
              <li>• <strong>Yellow</strong>: Needs attention, requesting help</li>
              <li>• <strong>Red</strong>: Critical issue, immediate action needed</li>
              <li>• Focus on facts and data, not blame</li>
              <li>• Propose a plan to move red/yellow to green</li>
              <li>• Team helps solve problems together</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BPR;
