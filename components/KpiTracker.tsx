import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Card from './Card';
import { KPI, FinancialHealthReview, FinancialData, SuggestedKPI } from '../types';
import { useGamification } from '../context/GamificationContext';
import { ICONS } from '../constants';
import { getFinancialHealthInsights, suggestKpis } from '../services/geminiService';
import Spinner from './Spinner';
import { StyledInput, PrimaryButton } from './common';

const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num);

const KpiCard: React.FC<{
  kpi: KPI & { isCalculated?: boolean };
  onUpdateValue: (id: number, value: string) => void;
  onUpdateTarget: (id: number, value: string) => void;
  onRemove?: (id: number) => void;
}> = React.memo(({ kpi, onUpdateValue, onUpdateTarget, onRemove }) => {
  const isCore = kpi.id < 0;
  const progress = kpi.targetValue > 0 ? (kpi.currentValue / kpi.targetValue) * 100 : 0;
  const progressPercentage = Math.min(100, Math.max(0, progress));
  const isInverseKpi =
    kpi.name.toLowerCase().includes('cost') ||
    kpi.name.toLowerCase().includes('expense') ||
    kpi.name.toLowerCase().includes('overhead');

  let progressBarColor = 'from-blue-400 to-teal-400';
  if (isInverseKpi) {
    if (kpi.currentValue > kpi.targetValue) progressBarColor = 'from-yellow-400 to-orange-500';
    else progressBarColor = 'from-green-400 to-emerald-500';
  } else {
    if (kpi.currentValue >= kpi.targetValue) progressBarColor = 'from-green-400 to-emerald-500';
  }

  return (
    <Card title={kpi.name} className="p-0 overflow-hidden">
      <div className="p-6">
        {isCore && (
          <span className="absolute top-6 right-6 text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
            CORE
          </span>
        )}
        <div className="text-center">
          <span className="text-4xl font-bold text-gray-900">{formatNumber(kpi.currentValue)}</span>
          <span className="text-gray-500 ml-1">{kpi.unit}</span>
        </div>
        <div className="w-full bg-black/5 rounded-full h-2 my-4">
          <div
            className={`bg-gradient-to-r ${progressBarColor} h-2 rounded-full transition-all duration-500`}
            style={{ width: `${isInverseKpi ? 100 : progressPercentage}%` }}
          ></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 block text-center mb-1">Current</label>
            <StyledInput
              type="number"
              value={kpi.currentValue}
              disabled={kpi.isCalculated}
              onChange={(e) => onUpdateValue(kpi.id, e.target.value)}
              aria-label={`Update value for ${kpi.name}`}
              className="disabled:bg-gray-200/50 disabled:cursor-not-allowed text-center px-3 py-2"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block text-center mb-1">Target</label>
            <StyledInput
              type="number"
              value={kpi.targetValue}
              onChange={(e) => onUpdateTarget(kpi.id, e.target.value)}
              aria-label={`Update target for ${kpi.name}`}
              className="text-center px-3 py-2"
            />
          </div>
        </div>
      </div>
      {!isCore && onRemove && (
        <button
          onClick={() => onRemove(kpi.id)}
          className="w-full text-center text-xs text-red-500 hover:text-red-700 py-2 bg-black/5"
        >
          Remove KPI
        </button>
      )}
    </Card>
  );
});

interface KpiTrackerProps {
  financialData: FinancialData;
  setFinancialData: React.Dispatch<React.SetStateAction<FinancialData>>;
  calculatedMetrics: {
    grossProfit: number;
  };
}

const KpiTracker: React.FC<KpiTrackerProps> = ({
  financialData,
  setFinancialData,
  calculatedMetrics,
}) => {
  const { addPoints, achievements } = useGamification();

  const [customKpis, setCustomKpis] = useState<KPI[]>(() => {
    try {
      const saved = localStorage.getItem('customKpis');
      return saved ? JSON.parse(saved) : [];
    } catch (_e) {
      return [];
    }
  });

  const [coreKpiTargets, setCoreKpiTargets] = useState(() => {
    try {
      const saved = localStorage.getItem('coreKpiTargets');
      return saved
        ? JSON.parse(saved)
        : {
            revenue: 800000,
            grossProfit: 300000,
            directLabor: 75000,
            cashBalance: 120000,
            overhead: 38000,
          };
    } catch (_e) {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('customKpis', JSON.stringify(customKpis));
  }, [customKpis]);

  useEffect(() => {
    localStorage.setItem('coreKpiTargets', JSON.stringify(coreKpiTargets));
  }, [coreKpiTargets]);

  const coreKpis = useMemo(
    (): (KPI & { isCalculated?: boolean; dataKey?: keyof FinancialData })[] => [
      {
        id: -1,
        name: 'Total Revenue',
        currentValue: financialData.revenue,
        targetValue: coreKpiTargets.revenue || 0,
        unit: 'USD',
        dataKey: 'revenue',
      },
      {
        id: -2,
        name: 'Gross Profit',
        currentValue: calculatedMetrics.grossProfit,
        targetValue: coreKpiTargets.grossProfit || 0,
        unit: 'USD',
        isCalculated: true,
      },
      {
        id: -3,
        name: 'Direct Labor Costs',
        currentValue: financialData.directLabor,
        targetValue: coreKpiTargets.directLabor || 0,
        unit: 'USD',
        dataKey: 'directLabor',
      },
      {
        id: -4,
        name: 'Cash Balance',
        currentValue: financialData.cashBalance,
        targetValue: coreKpiTargets.cashBalance || 0,
        unit: 'USD',
        dataKey: 'cashBalance',
      },
      {
        id: -5,
        name: 'Overhead',
        currentValue: financialData.overhead,
        targetValue: coreKpiTargets.overhead || 0,
        unit: 'USD',
        dataKey: 'overhead',
      },
    ],
    [financialData, calculatedMetrics, coreKpiTargets]
  );

  const allKpis = useMemo(() => [...coreKpis, ...customKpis], [coreKpis, customKpis]);

  const [financialReview, setFinancialReview] = useState<FinancialHealthReview | null>(null);
  const [isReviewLoading, setIsReviewLoading] = useState(false);
  const [suggestedKpis, setSuggestedKpis] = useState<SuggestedKPI[]>([]);
  const [isSuggestionLoading, setIsSuggestionLoading] = useState(false);

  const [newKpi, setNewKpi] = useState({ name: '', currentValue: '', targetValue: '', unit: '' });

  const handleGetFinancialReview = async () => {
    setIsReviewLoading(true);
    setFinancialReview(null);
    const review = await getFinancialHealthInsights(allKpis);
    setFinancialReview(review);
    addPoints(20);
    setIsReviewLoading(false);
  };

  const handleSuggestKpis = useCallback(async () => {
    setIsSuggestionLoading(true);
    setSuggestedKpis([]);
    const suggestions = await suggestKpis(financialData, allKpis);
    setSuggestedKpis(suggestions);
    setIsSuggestionLoading(false);
    addPoints(10);
  }, [financialData, allKpis, addPoints]);

  const handleAddSuggestedKpi = useCallback(
    (suggestion: SuggestedKPI) => {
      if (allKpis.some((kpi) => kpi.name.toLowerCase() === suggestion.name.toLowerCase())) {
        setSuggestedKpis((prev) => prev.filter((s) => s.name !== suggestion.name));
        return;
      }
      const newEntry: KPI = {
        id: Date.now(),
        name: suggestion.name,
        currentValue: 0,
        targetValue: suggestion.targetValue,
        unit: suggestion.unit,
      };
      setCustomKpis((prev) => [...prev, newEntry]);
      setSuggestedKpis((prev) => prev.filter((s) => s.name !== suggestion.name));
    },
    [allKpis]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewKpi((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddKpi = () => {
    const { name, currentValue, targetValue, unit } = newKpi;
    if (!name || !currentValue || !targetValue) {
      alert('Please fill out all fields for the new KPI.');
      return;
    }
    const newEntry: KPI = {
      id: Date.now(),
      name,
      currentValue: parseFloat(currentValue),
      targetValue: parseFloat(targetValue),
      unit,
    };
    setCustomKpis((prev) => [...prev, newEntry]);
    setNewKpi({ name: '', currentValue: '', targetValue: '', unit: '' });

    if (!achievements.dataDriven.unlocked) {
      addPoints(40, 'dataDriven');
    }
  };

  const handleUpdateKpi = useCallback(
    (id: number, newCurrentValue: string) => {
      const value = parseFloat(newCurrentValue);
      if (isNaN(value)) return;

      if (id < 0) {
        // Core KPI
        const kpi = coreKpis.find((k) => k.id === id);
        if (kpi?.dataKey) {
          setFinancialData((prev) => ({ ...prev, [kpi.dataKey!]: value }));
        }
      } else {
        // Custom KPI
        setCustomKpis((kpis) =>
          kpis.map((kpi) => (kpi.id === id ? { ...kpi, currentValue: value } : kpi))
        );
      }
    },
    [coreKpis, setFinancialData]
  );

  const handleUpdateKpiTarget = useCallback(
    (id: number, newTargetValue: string) => {
      const value = parseFloat(newTargetValue);
      if (isNaN(value)) return;

      if (id < 0) {
        // Core KPI
        const kpi = coreKpis.find((k) => k.id === id);
        if (kpi) {
          const key = kpi.name.split(' ')[0]?.toLowerCase() || 'unknown';
          setCoreKpiTargets((prev: Record<string, number>) => ({ ...prev, [key]: value }));
        }
      } else {
        // Custom KPI
        setCustomKpis((kpis) =>
          kpis.map((kpi) => (kpi.id === id ? { ...kpi, targetValue: value } : kpi))
        );
      }
    },
    [coreKpis]
  );

  const handleRemoveKpi = useCallback((id: number) => {
    setCustomKpis((kpis) => kpis.filter((kpi) => kpi.id !== id));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
          {allKpis.map((kpi: KPI) => (
            <KpiCard
              key={kpi.id}
              kpi={kpi}
              onUpdateValue={handleUpdateKpi}
              onUpdateTarget={handleUpdateKpiTarget}
              onRemove={kpi.id > 0 ? handleRemoveKpi : undefined}
            />
          ))}
        </div>

        <div className="lg:col-span-1 sticky top-8 space-y-8">
          <Card title="AI Financial Health Check" icon={ICONS.magic}>
            <div className="min-h-[150px]">
              {isReviewLoading ? (
                <Spinner />
              ) : financialReview ? (
                <div className="space-y-4 text-left">
                  <div>
                    <h4 className="font-semibold text-gray-800">Labor Efficiency</h4>
                    <p className="prose prose-sm max-w-none text-gray-600 mt-1">
                      {financialReview.laborEfficiencyFeedback}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Profitability</h4>
                    <p className="prose prose-sm max-w-none text-gray-600 mt-1">
                      {financialReview.profitabilityFeedback}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Cash Flow</h4>
                    <p className="prose prose-sm max-w-none text-gray-600 mt-1">
                      {financialReview.cashFlowFeedback}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full">
                  <p className="mb-4">
                    Get AI insights on your financial health based on the "Simple Numbers"
                    principles.
                  </p>
                  <PrimaryButton onClick={handleGetFinancialReview} disabled={isReviewLoading}>
                    Get AI Insights
                  </PrimaryButton>
                </div>
              )}
            </div>
          </Card>
          <Card title="AI KPI Suggestions" icon={ICONS.magic}>
            <div className="min-h-[150px]">
              {isSuggestionLoading ? (
                <Spinner />
              ) : suggestedKpis.length > 0 ? (
                <div className="space-y-3">
                  {suggestedKpis.map((suggestion, index) => (
                    <div key={index} className="p-3 bg-black/5 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <h5 className="font-semibold text-sm text-gray-800">{suggestion.name}</h5>
                          <p className="text-xs text-gray-500 mt-1">{suggestion.rationale}</p>
                        </div>
                        <button
                          onClick={() => handleAddSuggestedKpi(suggestion)}
                          className="ml-2 text-xs font-bold text-blue-600 bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded-md transition-colors flex-shrink-0"
                        >
                          + Add
                        </button>
                      </div>
                      <p className="text-xs text-gray-700 mt-2">
                        Suggested Target:{' '}
                        <span className="font-bold">
                          {formatNumber(suggestion.targetValue)} {suggestion.unit}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full">
                  <p className="mb-4">
                    Get AI suggestions for relevant KPIs you should be tracking.
                  </p>
                  <PrimaryButton onClick={handleSuggestKpis} disabled={isSuggestionLoading}>
                    Suggest KPIs
                  </PrimaryButton>
                </div>
              )}
            </div>
          </Card>
          <Card title="Add Custom KPI">
            <div className="space-y-4">
              <StyledInput
                type="text"
                name="name"
                value={newKpi.name}
                onChange={handleInputChange}
                placeholder="KPI Name, e.g., CAC"
                className="text-center px-3 py-2"
              />
              <StyledInput
                type="text"
                name="unit"
                value={newKpi.unit}
                onChange={handleInputChange}
                placeholder="Unit, e.g., USD, %, Users"
                className="text-center px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-4">
                <StyledInput
                  type="number"
                  name="currentValue"
                  value={newKpi.currentValue}
                  onChange={handleInputChange}
                  placeholder="Current"
                  className="text-center px-3 py-2"
                />
                <StyledInput
                  type="number"
                  name="targetValue"
                  value={newKpi.targetValue}
                  onChange={handleInputChange}
                  placeholder="Target"
                  className="text-center px-3 py-2"
                />
              </div>
              <PrimaryButton onClick={handleAddKpi}>Add KPI</PrimaryButton>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default KpiTracker;
