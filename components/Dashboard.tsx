import React from 'react';
import Card from './Card';
import { ICONS } from '../constants';
import { useGamification } from '../context/GamificationContext';
import { Achievement } from '../types';

// FIX: Replaced JSX.Element with React.ReactElement to avoid issues with the JSX namespace not being found.
const PillarCard: React.FC<{ icon: React.ReactElement; title: string; children: React.ReactNode }> =
  React.memo(({ icon, title, children }) => (
    <div className="bg-white/40 backdrop-blur-md rounded-3xl p-6 flex flex-col items-center text-center transform hover:-translate-y-1 transition-transform duration-300 border border-white/20 shadow-lg shadow-black/5 h-full">
      <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
        {React.cloneElement(icon, { className: 'h-8 w-8' } as Record<string, unknown>)}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">{children}</p>
    </div>
  ));

const AchievementBadge: React.FC<{ achievement: Achievement }> = React.memo(({ achievement }) => (
  <div
    className={`flex flex-col items-center text-center p-3 rounded-2xl transition-colors duration-300 ${achievement.unlocked ? 'bg-white/50' : 'bg-black/5'}`}
  >
    <div
      className={`w-16 h-16 rounded-xl flex items-center justify-center mb-2 transition-colors duration-300 ${achievement.unlocked ? 'bg-gradient-to-br from-amber-100 to-yellow-200 text-yellow-700' : 'bg-black/5 text-gray-400'}`}
    >
      {React.cloneElement(achievement.icon, { className: 'h-8 w-8' } as Record<string, unknown>)}
    </div>
    <h4 className={`font-bold text-sm ${achievement.unlocked ? 'text-gray-800' : 'text-gray-500'}`}>
      {achievement.name}
    </h4>
    <p className={`text-xs ${achievement.unlocked ? 'text-gray-600' : 'text-gray-400'}`}>
      {achievement.unlocked ? achievement.description : 'Locked'}
    </p>
  </div>
));

const FinancialPrinciple: React.FC<{ icon: string; title: string; children: React.ReactNode }> =
  React.memo(({ icon, title, children }) => (
    <div className="flex items-start space-x-4">
      <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-xl">
        {icon}
      </div>
      <div>
        <h4 className="font-semibold text-gray-800">{title}</h4>
        <p className="text-sm text-gray-500">{children}</p>
      </div>
    </div>
  ));

const Dashboard: React.FC = () => {
  const { achievements } = useGamification();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-left py-4 md:py-10">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
          Welcome, Leader.
        </h1>
        <p className="mt-4 text-base md:text-lg text-gray-600 max-w-3xl">
          Applying world-class principles to build A-Player teams and achieve extraordinary results
          in our unique Ugandan context.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core Pillars Section */}
        <div className="lg:col-span-3 space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">Your Core Leadership Pillars</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <PillarCard title="Build Your A-Team" icon={ICONS.hiring}>
              Master the 'Who' method to hire and retain top talent. The single most important
              decision is who you put on your team.
            </PillarCard>
            <PillarCard title="Maximize Your Impact" icon={ICONS.priorities}>
              Define clear Priorities and build strong Relationships. Your formula for success is:{' '}
              <span className="font-bold">P x W x R</span>.
            </PillarCard>
            <PillarCard title="Lead Like The Best" icon={ICONS.assessment}>
              Assess and develop the 4 key behaviors of top CEOs: Decisiveness, Engaging for Impact,
              Reliability, and Adapting Boldly.
            </PillarCard>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Achievements" icon={ICONS.trophy}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.values(achievements).map((ach) => (
              <AchievementBadge key={ach.id} achievement={ach} />
            ))}
          </div>
        </Card>

        <Card title="The 'Simple Numbers' Profit Formula" icon={ICONS.financials}>
          <p className="text-gray-600 mb-6 -mt-2">
            Profitability is a choice. Master these financial principles to build a resilient and
            scalable business.
          </p>
          <div className="space-y-5">
            <FinancialPrinciple icon="💰" title="Target 10-15% Pre-Tax Profit">
              This is the benchmark for a healthy, scalable business. Profit isn't a leftover, it's
              a goal.
            </FinancialPrinciple>
            <FinancialPrinciple icon="🧑‍💼" title="Owner's Salary is an Expense">
              Pay yourself a fair market wage. This is a business expense, not profit. Real profit
              is what's left after all costs, including yours.
            </FinancialPrinciple>
            <FinancialPrinciple icon="💧" title="The 4 Forces of Cash Flow">
              Your cash must serve four masters: Taxes, Debt, Capital Reserves, and Profit
              Distribution.
            </FinancialPrinciple>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
