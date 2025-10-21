import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Card from './Card';
import { FinancialData, ComprehensiveFinancialAnalysis } from '../types';
import { useGamification } from '../context/GamificationContext';
import { ICONS } from '../constants';
import { getComprehensiveFinancialAnalysis } from '../services/geminiService';
import Spinner from './Spinner';
import KpiTracker from './KpiTracker';
import { StyledInput, PrimaryButton } from './common';

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
};

const MetricDisplay: React.FC<{ label: string; value: string; tooltip: string;}> = React.memo(({ label, value, tooltip }) => (
    <div className="p-4 bg-black/5 rounded-xl text-center" title={tooltip}>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
));

const FinancialsHub: React.FC = () => {
    const { addPoints, achievements } = useGamification();
    const [activeTab, setActiveTab] = useState<'analysis' | 'kpi'>('analysis');
    
    const [data, setData] = useState<FinancialData>(() => {
        try {
            const savedData = localStorage.getItem('financialsData');
            return savedData ? JSON.parse(savedData) : {
                revenue: 50000,
                cogs: 15000,
                directLabor: 10000,
                overhead: 12000,
                ownerSalary: 5000,
                cashBalance: 40000,
                monthlyDebt: 1000,
            };
        } catch (error) {
            console.error("Failed to parse financials data from localStorage", error);
            return {
                revenue: 50000,
                cogs: 15000,
                directLabor: 10000,
                overhead: 12000,
                ownerSalary: 5000,
                cashBalance: 40000,
                monthlyDebt: 1000,
            };
        }
    });

    const [analysis, setAnalysis] = useState<ComprehensiveFinancialAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        localStorage.setItem('financialsData', JSON.stringify(data));
    }, [data]);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    }, []);

    const handleRunAnalysis = async () => {
        setIsLoading(true);
        setAnalysis(null);
        const result = await getComprehensiveFinancialAnalysis(data);
        setAnalysis(result);
        setIsLoading(false);

        if (!achievements.dataDriven.unlocked) {
            addPoints(50, 'dataDriven');
        } else {
            addPoints(10);
        }
    };

    const calculatedMetrics = useMemo(() => {
        const grossProfit = data.revenue - data.cogs;
        const totalOperatingExpenses = data.directLabor + data.overhead;
        const preTaxProfit = grossProfit - totalOperatingExpenses - data.ownerSalary;
        const profitMargin = data.revenue > 0 ? (preTaxProfit / data.revenue) * 100 : 0;
        const dler = data.directLabor > 0 ? grossProfit / data.directLabor : 0;
        const cashRunway = totalOperatingExpenses > 0 ? data.cashBalance / totalOperatingExpenses : 0;
        const grossProfitMargin = data.revenue > 0 ? (grossProfit / data.revenue) * 100 : 0;
        return { grossProfit, preTaxProfit, profitMargin, dler, cashRunway, grossProfitMargin };
    }, [data]);

    return (
        <div className="space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Financials Hub</h2>
            <p className="text-base md:text-lg text-gray-600">
                 {activeTab === 'analysis'
                    ? 'Get a real-time dashboard and AI analysis based on the "Simple Numbers" framework.'
                    : 'What gets measured gets managed. Core financial data automatically populates your KPIs here.'
                }
            </p>

            {/* Tab Navigation */}
            <div className="w-full sm:w-auto p-1.5 bg-black/5 rounded-xl flex sm:inline-flex space-x-2">
                <button
                    onClick={() => setActiveTab('analysis')}
                    className={`flex-1 sm:flex-auto px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                        activeTab === 'analysis' ? 'bg-white shadow-md' : 'text-gray-600 hover:bg-black/5'
                    }`}
                >
                    Profitability Analysis
                </button>
                <button
                    onClick={() => setActiveTab('kpi')}
                    className={`flex-1 sm:flex-auto px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                        activeTab === 'kpi' ? 'bg-white shadow-md' : 'text-gray-600 hover:bg-black/5'
                    }`}
                >
                    KPI Tracker
                </button>
            </div>

            <div className="mt-6">
                 {activeTab === 'analysis' && (
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                        <div className="lg:col-span-2 space-y-8">
                            <Card title="Monthly Financials" icon={ICONS.financials}>
                                <div className="space-y-4">
                                    {Object.entries({
                                        revenue: 'Revenue', cogs: 'Cost of Goods Sold (COGS)', directLabor: 'Direct Labor Costs',
                                        overhead: 'Overhead / Operating Expenses', ownerSalary: "Owner's Salary",
                                        cashBalance: 'Current Cash Balance', monthlyDebt: 'Monthly Debt Payments'
                                    }).map(([key, label]) => (
                                        <div key={key}>
                                            <label htmlFor={key} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                                                    <span className="text-gray-500 sm:text-sm">$</span>
                                                </div>
                                                <StyledInput
                                                    type="number"
                                                    name={key}
                                                    id={key}
                                                    value={data[key as keyof FinancialData]}
                                                    onChange={handleInputChange}
                                                    className="pl-7"
                                                    placeholder="0"
                                                    aria-label={label}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                            <Card title="Real-Time Dashboard">
                                <div className="grid grid-cols-2 gap-4">
                                    <MetricDisplay label="Gross Profit" value={formatCurrency(calculatedMetrics.grossProfit)} tooltip="Revenue minus Cost of Goods Sold (COGS). This is the cash engine of your business." />
                                    <MetricDisplay label="Gross Profit Margin" value={`${calculatedMetrics.grossProfitMargin.toFixed(1)}%`} tooltip="Gross Profit as a percentage of Revenue. This shows the efficiency of production." />
                                    <MetricDisplay label="Pre-Tax Profit" value={formatCurrency(calculatedMetrics.preTaxProfit)} tooltip="The profit left after all expenses, including owner's salary, are paid." />
                                    <MetricDisplay label="Profit Margin" value={`${calculatedMetrics.profitMargin.toFixed(1)}%`} tooltip="Pre-Tax Profit as a percentage of Revenue. Healthy businesses target 10-15%." />
                                    <MetricDisplay label="Labor Efficiency" value={calculatedMetrics.dler.toFixed(2)} tooltip="Gross Profit / Direct Labor Costs. Your primary driver of profitability. Aim for 3.0 or higher." />
                                </div>
                            </Card>
                        </div>

                        <div className="lg:col-span-3 lg:sticky top-8">
                            <Card title="Crabtree AI Analysis" icon={ICONS.magic}>
                                <div className="min-h-[400px]">
                                    {isLoading ? (
                                        <div className="flex flex-col items-center justify-center h-full">
                                            <Spinner />
                                            <p className="mt-4 text-gray-500">The Crabtree AI is analyzing your numbers...</p>
                                        </div>
                                    ) : analysis ? (
                                        <div className="space-y-6">
                                            <div>
                                                <h4 className="font-bold text-lg text-gray-800">Overall Summary</h4>
                                                <p className="mt-1 prose prose-sm max-w-none text-gray-600">{analysis.overallSummary}</p>
                                            </div>
                                            <div className="p-4 bg-purple-500/10 rounded-xl">
                                                <h4 className="font-bold text-lg text-purple-900">Actionable Recommendations</h4>
                                                <ul className="mt-2 list-disc list-inside space-y-1 prose prose-sm max-w-none text-purple-800">
                                                    {analysis.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                                                </ul>
                                            </div>
                                            <div className="space-y-4">
                                                <div>
                                                    <h4 className="font-semibold text-gray-800">Profitability Analysis</h4>
                                                    <p className="mt-1 prose prose-sm max-w-none text-gray-600">{analysis.profitabilityAnalysis}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-gray-800">Labor Efficiency Analysis</h4>
                                                    <p className="mt-1 prose prose-sm max-w-none text-gray-600">{analysis.laborEfficiencyAnalysis}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-gray-800">Cash Flow Analysis (4 Forces)</h4>
                                                    <p className="mt-1 prose prose-sm max-w-none text-gray-600">{analysis.cashFlowAnalysis}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full p-8">
                                            <p className="mb-4">Enter your financial data and click below to get a deep analysis and actionable recommendations from our AI financial expert.</p>
                                            <PrimaryButton onClick={handleRunAnalysis} disabled={isLoading}>
                                                Run Crabtree AI Analysis
                                            </PrimaryButton>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>
                    </div>
                 )}
                 {activeTab === 'kpi' && (
                    <KpiTracker financialData={data} setFinancialData={setData} calculatedMetrics={calculatedMetrics} />
                 )}
            </div>
        </div>
    );
};

export default FinancialsHub;