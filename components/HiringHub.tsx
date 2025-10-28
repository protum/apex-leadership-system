import React, { useState, useCallback, useEffect } from 'react';
import Card from './Card';
import { Scorecard, ScorecardReview } from '../types';
import {
  generateInterviewQuestions,
  getCoachingTip,
  generateHiringCriteria,
  reviewScorecard,
} from '../services/geminiService';
import Spinner from './Spinner';
import { ICONS } from '../constants';
import { useGamification } from '../context/GamificationContext';
import CoachingCorner from './CoachingCorner';
import { StyledInput, StyledTextarea, PrimaryButton } from './common';

const CoachButton: React.FC<{ onClick: () => void; disabled?: boolean }> = React.memo(
  ({ onClick, disabled }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className="ml-2 text-blue-500 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
      title="Get AI coaching tip"
    >
      {React.cloneElement(ICONS.magic, { className: 'h-4 w-4' })}
    </button>
  )
);

const HiringHub: React.FC = () => {
  const { addPoints, achievements } = useGamification();

  const [scorecard, setScorecard] = useState<Scorecard>(() => {
    try {
      const saved = localStorage.getItem('hiringScorecard');
      return saved
        ? JSON.parse(saved)
        : {
            mission:
              'e.g., To lead our sales team to become the #1 provider in the region within 3 years.',
            outcomes: [
              'e.g., Increase annual revenue by 40% in Year 1.',
              'e.g., Build a repeatable sales process.',
              'e.g., Hire and train 3 new account executives.',
            ],
            competencies: [
              'e.g., Integrity',
              'e.g., Proactive',
              'e.g., Resourcefulness in the Ugandan market',
              'e.g., Strong network in Kampala business community',
            ],
          };
    } catch (e) {
      console.error('Failed to parse hiring scorecard from localStorage', e);
      return { mission: '', outcomes: [], competencies: [] };
    }
  });

  const [roleTitle, setRoleTitle] = useState<string>(
    () => localStorage.getItem('hiringRoleTitle') || 'Sales Manager'
  );
  const [generatedQuestions, setGeneratedQuestions] = useState<string>(
    () => localStorage.getItem('hiringGeneratedQuestions') || ''
  );

  const [isLoading, setIsLoading] = useState(false);
  const [coachTip, setCoachTip] = useState('');
  const [isCoachLoading, setIsCoachLoading] = useState(false);
  const [refinementFeedback, setRefinementFeedback] = useState('');
  const [suggestedCompetencies, setSuggestedCompetencies] = useState<string[]>([]);
  const [isCriteriaLoading, setIsCriteriaLoading] = useState(false);
  const [scorecardReview, setScorecardReview] = useState<ScorecardReview | null>(null);
  const [isReviewLoading, setIsReviewLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('hiringScorecard', JSON.stringify(scorecard));
  }, [scorecard]);

  useEffect(() => {
    localStorage.setItem('hiringRoleTitle', roleTitle);
  }, [roleTitle]);

  useEffect(() => {
    localStorage.setItem('hiringGeneratedQuestions', generatedQuestions);
  }, [generatedQuestions]);

  const handleQuestionGeneration = useCallback(
    async (feedback?: string) => {
      setIsLoading(true);
      const questions = await generateInterviewQuestions(
        roleTitle,
        scorecard.competencies,
        feedback
      );
      setGeneratedQuestions(questions);
      setIsLoading(false);

      if (!achievements.architect.unlocked) {
        addPoints(50, 'architect');
      }
    },
    [roleTitle, scorecard.competencies, addPoints, achievements]
  );

  const handleGetCoachingTip = useCallback(
    async (section: 'mission' | 'outcomes' | 'competencies') => {
      setIsCoachLoading(true);
      setCoachTip('');
      const context = section === 'competencies' ? scorecard.competencies : [];
      const tip = await getCoachingTip(section, roleTitle, context);
      setCoachTip(tip);
      setIsCoachLoading(false);
    },
    [roleTitle, scorecard.competencies]
  );

  const handleSuggestCriteria = useCallback(async () => {
    if (!roleTitle) return;
    setIsCriteriaLoading(true);
    setSuggestedCompetencies([]);
    const suggestions = await generateHiringCriteria(roleTitle);
    setSuggestedCompetencies(suggestions);
    setIsCriteriaLoading(false);
  }, [roleTitle]);

  const handleReviewScorecard = useCallback(async () => {
    setIsReviewLoading(true);
    setScorecardReview(null);
    const review = await reviewScorecard(roleTitle, scorecard);
    setScorecardReview(review);
    addPoints(15);
    setIsReviewLoading(false);
  }, [roleTitle, scorecard, addPoints]);

  const handleAddSuggestedCompetency = (competency: string) => {
    if (scorecard.competencies.some((c) => c.trim().toLowerCase() === competency.toLowerCase()))
      return;

    const firstEmptyIndex = scorecard.competencies.findIndex((c) => c.trim() === '');
    if (firstEmptyIndex !== -1) {
      handleItemChange(setScorecard, 'competencies', firstEmptyIndex, competency);
    } else {
      setScorecard((prev) => ({
        ...prev,
        competencies: [...prev.competencies, competency],
      }));
    }
    setSuggestedCompetencies((prev) => prev.filter((c) => c !== competency));
  };

  type StringArrayKeys<T> = { [P in keyof T]: T[P] extends string[] ? P : never }[keyof T];

  const handleItemChange = <T, K extends StringArrayKeys<T>>(
    setter: React.Dispatch<React.SetStateAction<T>>,
    listKey: K,
    index: number,
    value: string
  ) => {
    setter((prev) => {
      const newList = [...(prev[listKey] as string[])];
      newList[index] = value;
      return { ...prev, [listKey]: newList };
    });
  };

  const handleAddItem = <T, K extends StringArrayKeys<T>>(
    setter: React.Dispatch<React.SetStateAction<T>>,
    listKey: K
  ) => {
    setter((prev) => ({
      ...prev,
      [listKey]: [...(prev[listKey] as string[]), ''],
    }));
  };

  const handleRemoveItem = <T, K extends StringArrayKeys<T>>(
    setter: React.Dispatch<React.SetStateAction<T>>,
    listKey: K,
    index: number
  ) => {
    setter((prev) => ({
      ...prev,
      [listKey]: (prev[listKey] as string[]).filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Hiring Hub</h2>
      <p className="text-base md:text-lg text-gray-600">
        Define what you need before you start looking. A Scorecard is a blueprint for success in a
        role.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-3 space-y-8">
          <Card title="Step 1: Create Your Scorecard">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Role Title</label>
                <StyledInput
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700">
                  <span>Mission</span>
                  <CoachButton
                    onClick={() => handleGetCoachingTip('mission')}
                    disabled={isCoachLoading}
                  />
                </label>
                <StyledTextarea
                  value={scorecard.mission}
                  onChange={(e) => setScorecard({ ...scorecard, mission: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700">
                  <span>Outcomes</span>
                  <CoachButton
                    onClick={() => handleGetCoachingTip('outcomes')}
                    disabled={isCoachLoading}
                  />
                </label>
                <div className="space-y-2 mt-1">
                  {scorecard.outcomes.map((outcome, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <StyledInput
                        type="text"
                        value={outcome}
                        onChange={(e) =>
                          handleItemChange(setScorecard, 'outcomes', index, e.target.value)
                        }
                      />
                      <button
                        onClick={() => handleRemoveItem(setScorecard, 'outcomes', index)}
                        className="text-red-400 hover:text-red-600 font-bold text-xl leading-none flex-shrink-0 w-6 h-6"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => handleAddItem(setScorecard, 'outcomes')}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    + Add Outcome
                  </button>
                </div>
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700">
                  <span>Competencies</span>
                  <CoachButton
                    onClick={() => handleGetCoachingTip('competencies')}
                    disabled={isCoachLoading}
                  />
                </label>
                <div className="space-y-2 mt-1">
                  {scorecard.competencies.map((competency, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <StyledInput
                        type="text"
                        value={competency}
                        onChange={(e) =>
                          handleItemChange(setScorecard, 'competencies', index, e.target.value)
                        }
                      />
                      <button
                        onClick={() => handleRemoveItem(setScorecard, 'competencies', index)}
                        className="text-red-400 hover:text-red-600 font-bold text-xl leading-none flex-shrink-0 w-6 h-6"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => handleAddItem(setScorecard, 'competencies')}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    + Add Competency
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  <PrimaryButton
                    onClick={handleSuggestCriteria}
                    disabled={isCriteriaLoading || !roleTitle}
                  >
                    {isCriteriaLoading ? (
                      <Spinner />
                    ) : (
                      React.cloneElement(ICONS.magic, { className: 'h-5 w-5 mr-2' })
                    )}
                    {isCriteriaLoading ? 'Thinking...' : 'AI-Suggest Competencies'}
                  </PrimaryButton>
                  {suggestedCompetencies.length > 0 && (
                    <div className="p-3 bg-blue-500/10 rounded-lg">
                      <h4 className="text-sm font-semibold text-blue-800">
                        Suggestions for "{roleTitle}":
                      </h4>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {suggestedCompetencies.map((c, i) => (
                          <button
                            key={i}
                            onClick={() => handleAddSuggestedCompetency(c)}
                            className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded-md hover:bg-blue-300 transition-colors"
                          >
                            + {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>

          <Card title="Step 2: Generate Interview Questions">
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Generate behavioral questions based on your scorecard to identify A-Players.
              </p>
              <PrimaryButton
                onClick={() => handleQuestionGeneration()}
                disabled={isLoading || scorecard.competencies.length === 0}
              >
                {isLoading ? (
                  <Spinner />
                ) : (
                  React.cloneElement(ICONS.magic, { className: 'h-5 w-5 mr-2' })
                )}
                {isLoading ? 'Generating...' : 'Generate Questions'}
              </PrimaryButton>
              {generatedQuestions && (
                <div className="mt-4 pt-4 border-t border-white/30">
                  <h4 className="font-semibold text-gray-800">Generated Questions:</h4>
                  <pre className="prose prose-sm max-w-none mt-2 text-gray-700 bg-black/5 p-4 rounded-lg whitespace-pre-wrap font-sans">
                    {generatedQuestions}
                  </pre>
                  <label className="text-sm font-medium text-gray-700 mt-4 block">
                    Refine Questions (Optional)
                  </label>
                  <StyledTextarea
                    value={refinementFeedback}
                    onChange={(e) => setRefinementFeedback(e.target.value)}
                    placeholder="e.g., Make the questions more focused on remote work scenarios."
                  />
                  <PrimaryButton
                    onClick={() => handleQuestionGeneration(refinementFeedback)}
                    disabled={isLoading}
                    className="mt-2"
                  >
                    {isLoading ? 'Refining...' : 'Refine & Regenerate'}
                  </PrimaryButton>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 lg:sticky top-8 space-y-8">
          <CoachingCorner tip={coachTip} isLoading={isCoachLoading} />
          <Card title="Scorecard AI Review">
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Get instant feedback from our AI coach on the quality of your scorecard.
              </p>
              <PrimaryButton onClick={handleReviewScorecard} disabled={isReviewLoading}>
                {isReviewLoading && <Spinner />}
                <span className="ml-2">
                  {isReviewLoading ? 'Reviewing...' : 'Review Scorecard with AI'}
                </span>
              </PrimaryButton>
              {scorecardReview && (
                <div className="mt-4 space-y-3 p-4 bg-green-500/10 rounded-lg text-sm">
                  <div>
                    <strong className="text-green-800">Mission:</strong>{' '}
                    {scorecardReview.missionFeedback}
                  </div>
                  <div>
                    <strong className="text-green-800">Outcomes:</strong>{' '}
                    {scorecardReview.outcomesFeedback}
                  </div>
                  <div>
                    <strong className="text-green-800">Competencies:</strong>{' '}
                    {scorecardReview.competenciesFeedback}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HiringHub;
