import React from 'react';
import Card from './Card';
import Spinner from './Spinner';
import { ICONS } from '../constants';

interface CoachingCornerProps {
  tip: string;
  isLoading: boolean;
}

const CoachingCorner: React.FC<CoachingCornerProps> = ({ tip, isLoading }) => {
  return (
    <Card title="AI Leadership Coach" icon={ICONS.magic}>
      <div className="min-h-[150px] flex flex-col justify-center">
        {isLoading ? (
          <Spinner />
        ) : tip ? (
          <div className="prose prose-sm max-w-none text-gray-700">
            <p dangerouslySetInnerHTML={{ __html: tip.replace(/\n/g, '<br />') }} />
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <div className="flex justify-center mb-2">
              {React.cloneElement(ICONS.magic, { className: 'h-8 w-8 text-blue-400' })}
            </div>
            <p>
              Click the <span className="font-bold text-blue-500">magic wand icon</span> to get
              AI-powered guidance!
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default React.memo(CoachingCorner);
