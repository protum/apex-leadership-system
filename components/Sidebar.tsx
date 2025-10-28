import React from 'react';
import { Page } from '../types';
import { ICONS } from '../constants';
import { useGamification } from '../context/GamificationContext';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

// FIX: Replaced JSX.Element with React.ReactElement to avoid issues with the JSX namespace not being found.
const NavLink: React.FC<{
  page: Page;
  label: string;
  icon: React.ReactElement;
  activePage: Page;
  onClick: (page: Page) => void;
  isMobile?: boolean;
}> = React.memo(({ page, label, icon, activePage, onClick, isMobile = false }) => {
  const isActive = activePage === page;

  if (isMobile) {
    return (
      <button
        onClick={() => onClick(page)}
        className={`flex flex-col items-center justify-center flex-1 p-1 transition-all duration-300 transform-gpu rounded-lg ${
          isActive ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'
        }`}
      >
        {React.cloneElement(icon, { className: 'h-6 w-6' } as Record<string, unknown>)}
        <span className={`mt-1 text-[10px] font-medium tracking-tight`}>{label}</span>
      </button>
    );
  }

  return (
    <button
      onClick={() => onClick(page)}
      className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 transform-gpu ${
        isActive
          ? 'bg-blue-600 shadow-lg shadow-blue-500/20 text-white'
          : 'text-gray-600 hover:bg-blue-100/50 hover:text-blue-800'
      }`}
    >
      {React.cloneElement(icon, { className: 'h-5 w-5' } as Record<string, unknown>)}
      <span className="ml-3">{label}</span>
    </button>
  );
});

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  const { level, points, pointsForNextLevel } = useGamification();
  const progressPercentage = pointsForNextLevel > 0 ? (points / pointsForNextLevel) * 100 : 0;

  // FIX: Explicitly type `navItems` to ensure `item.page` is inferred as type `Page`, not a generic `string`.
  // FIX: Replaced JSX.Element with React.ReactElement to avoid issues with the JSX namespace not being found.
  const navItems: { page: Page; label: string; icon: React.ReactElement }[] = [
    { page: 'dashboard', label: 'Dashboard', icon: ICONS.dashboard },
    { page: 'hiring', label: 'Hiring', icon: ICONS.hiring },
    { page: 'priorities', label: 'Priorities', icon: ICONS.priorities },
    { page: 'financials', label: 'Financials', icon: ICONS.financials },
    { page: 'relationships', label: 'Relations', icon: ICONS.relationships },
    { page: 'assessment', label: 'Assess', icon: ICONS.assessment },
  ];

  const mobileNavItems = navItems.slice(0, 5); // Show 5 main items on mobile
  if (!mobileNavItems.find((item) => item.page === 'assessment')) {
    mobileNavItems.push({ page: 'assessment', label: 'Assess', icon: ICONS.assessment });
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-shrink-0 bg-white/50 backdrop-blur-3xl text-white flex-col p-4 m-4 rounded-3xl border border-white/30 shadow-2xl shadow-black/10">
        <div className="flex items-center mb-8 px-2">
          <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-gray-700 rounded-full flex items-center justify-center font-bold text-white text-lg mr-3 shadow-lg">
            A
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">Apex OS</h1>
        </div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.page}
              page={item.page}
              label={item.label}
              icon={item.icon}
              activePage={activePage}
              onClick={setActivePage}
            />
          ))}
        </nav>

        <div className="px-2 mt-auto">
          <div className="flex justify-between items-center mb-1 text-xs">
            <span className="font-bold text-blue-800 flex items-center">
              {React.cloneElement(ICONS.star, { className: 'h-4 w-4' })}{' '}
              <span className="ml-1">Level {level}</span>
            </span>
            <span className="text-gray-500">
              {points} / {pointsForNextLevel} XP
            </span>
          </div>
          <div className="w-full bg-black/5 rounded-full h-1.5">
            <div
              className="bg-gradient-to-r from-blue-400 to-teal-400 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
        <div className="mt-4 text-center text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} Apex Leadership Inc.</p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-black/10 shadow-t-lg z-50 flex justify-around p-2">
        {navItems.map((item) => (
          <NavLink
            key={item.page}
            page={item.page}
            label={item.label}
            icon={item.icon}
            activePage={activePage}
            onClick={setActivePage}
            isMobile
          />
        ))}
      </nav>
    </>
  );
};

export default Sidebar;
