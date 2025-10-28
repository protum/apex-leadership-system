import React from 'react';

interface CardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  // FIX: Replaced JSX.Element with React.ReactElement to avoid issues with the JSX namespace not being found.
  icon?: React.ReactElement;
  titleClassName?: string;
  headerChildren?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({
  title,
  children,
  className = '',
  icon,
  titleClassName,
  headerChildren,
}) => {
  return (
    <div
      className={`bg-white/50 backdrop-blur-2xl rounded-3xl border border-white/20 shadow-lg shadow-black/5 ${className}`}
    >
      <div className="p-6 md:p-8 border-b border-white/30 flex justify-between items-center">
        <div className="flex items-center">
          {icon && (
            <div className="mr-3 text-gray-500">
              {React.cloneElement(icon, { className: 'h-6 w-6' } as Record<string, unknown>)}
            </div>
          )}
          <h3 className={`text-xl font-bold text-gray-900 ${titleClassName}`}>{title}</h3>
        </div>
        {headerChildren}
      </div>
      <div className="p-6 md:p-8">{children}</div>
    </div>
  );
};

export default React.memo(Card);
