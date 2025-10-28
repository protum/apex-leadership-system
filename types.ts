// FIX: Import React to provide the JSX namespace for the JSX.Element type.
import React from 'react';

export type Page =
  | 'dashboard'
  | 'hiring'
  | 'priorities'
  | 'relationships'
  | 'assessment'
  | 'financials';

export interface Scorecard {
  mission: string;
  outcomes: string[];
  competencies: string[];
}

export interface ScorecardReview {
  missionFeedback: string;
  outcomesFeedback: string;
  competenciesFeedback: string;
}

export interface Stakeholder {
  id: number;
  name: string;
  role: string;
  notes: string;
}

// --- Priorities Planner Types ---
export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export interface Task {
  id: number;
  description: string;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD format for input[type=date]
}

export interface Priority {
  id: number;
  description: string;
  tasks: Task[];
}

// --- Financials Hub Types ---
export interface FinancialData {
  revenue: number;
  cogs: number;
  directLabor: number;
  overhead: number;
  ownerSalary: number;
  cashBalance: number;
  monthlyDebt: number;
}

export interface ComprehensiveFinancialAnalysis {
  profitabilityAnalysis: string;
  laborEfficiencyAnalysis: string;
  cashFlowAnalysis: string;
  overallSummary: string;
  recommendations: string[];
}

// --- KPI Tracker Types ---
export interface KPI {
  id: number;
  name: string;
  currentValue: number;
  targetValue: number;
  unit: string;
}

export interface SuggestedKPI {
  name: string;
  targetValue: number;
  unit: string;
  rationale: string;
}

export interface FinancialHealthReview {
  laborEfficiencyFeedback: string;
  profitabilityFeedback: string;
  cashFlowFeedback: string;
}

// --- Gamification Types ---
export type AchievementId = 'architect' | 'strategist' | 'connector' | 'insightful' | 'dataDriven';

export interface Achievement {
  id: AchievementId;
  name: string;
  description: string;
  unlocked: boolean;
  // FIX: Replaced JSX.Element with React.ReactElement to avoid issues with the JSX namespace not being found.
  icon: React.ReactElement;
}

export interface GamificationState {
  points: number;
  level: number;
  pointsForNextLevel: number;
  achievements: Record<AchievementId, Achievement>;
}

export interface GamificationContextType extends GamificationState {
  addPoints: (amount: number, achievementId?: AchievementId) => void;
  unlockAchievement: (id: AchievementId) => void;
}

// --- Hiring Hub Interview Types ---
export interface InterviewTurn {
  question: string;
  answer: string;
  feedback: string;
}
