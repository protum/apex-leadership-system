import React, { useState, useCallback, lazy, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import { Page } from './types';
import { GamificationProvider } from './context/GamificationContext';
import Spinner from './components/Spinner';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy load page components for code-splitting
const Dashboard = lazy(() => import('./components/Dashboard'));
const HiringHub = lazy(() => import('./components/HiringHub'));
const PrioritiesPlanner = lazy(() => import('./components/PrioritiesPlanner'));
const RelationshipBuilder = lazy(() => import('./components/RelationshipBuilder'));
const CEOSelfAssessment = lazy(() => import('./components/CEOSelfAssessment'));
const FinancialsHub = lazy(() => import('./components/FinancialsHub'));

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('dashboard');

  const renderContent = useCallback(() => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'hiring':
        return <HiringHub />;
      case 'priorities':
        return <PrioritiesPlanner />;
      case 'financials':
        return <FinancialsHub />;
      case 'relationships':
        return <RelationshipBuilder />;
      case 'assessment':
        return <CEOSelfAssessment />;
      default:
        return <Dashboard />;
    }
  }, [activePage]);
  
  const suspenseFallback = (
    <div className="flex items-center justify-center h-full w-full">
      <Spinner />
    </div>
  );

  return (
    <ErrorBoundary>
      <GamificationProvider>
        <div className="flex h-screen font-sans text-gray-800">
          <Sidebar activePage={activePage} setActivePage={setActivePage} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-8 lg:p-12 pb-24 sm:pb-8 lg:pb-12">
            <div className="max-w-7xl mx-auto">
              <Suspense fallback={suspenseFallback}>
                {renderContent()}
              </Suspense>
            </div>
          </main>
        </div>
      </GamificationProvider>
    </ErrorBoundary>
  );
};

export default App;