import React, { useState, useEffect, useCallback } from 'react';
import Card from './Card';
import { useGamification } from '../context/GamificationContext';

type Behavior = 'decisiveness' | 'engaging' | 'reliability' | 'adapting';

const assessmentData = {
  decisiveness: {
    title: 'Decisiveness',
    question:
      'How quickly and effectively do you make decisions, even with incomplete information?',
    advice:
      "To improve in Uganda, build a small, trusted council of advisors. Practice making smaller decisions faster to build confidence. Clearly communicate the 'why' behind your decisions to your team.",
  },
  engaging: {
    title: 'Engaging for Impact',
    question: 'How effectively do you manage stakeholders and communicate to inspire action?',
    advice:
      "In our context, this means active listening in meetings and showing visible appreciation. Master the art of storytelling to connect your company's vision to our local culture and aspirations.",
  },
  reliability: {
    title: 'Relentless Reliability',
    question:
      'Do you consistently deliver on your promises and set a high standard for accountability?',
    advice:
      'Build systems and processes to ensure consistency, especially given potential infrastructure challenges. Be transparent about setbacks and proactive in finding solutions. Your word must be your bond.',
  },
  adapting: {
    title: 'Adapting Boldly',
    question: 'How well do you adapt to changing market conditions and pivot when necessary?',
    advice:
      "The Ugandan market is dynamic. Stay close to your customers. Encourage experimentation within your team and learn from 'smart failures'. Be prepared to adjust your strategy based on on-the-ground realities.",
  },
};

const getRatingColor = (score: number) => {
  if (score <= 2) return 'bg-red-500/10';
  if (score === 3) return 'bg-yellow-500/10';
  return 'bg-green-500/10';
};

const getRatingTextColor = (score: number) => {
  if (score <= 2) return 'text-red-800';
  if (score === 3) return 'text-yellow-800';
  return 'text-green-800';
};

const getThumbColor = (score: number) => {
  if (score <= 2) return '#ef4444'; // red-500
  if (score === 3) return '#f59e0b'; // amber-500
  return '#22c55e'; // green-500
};

const CEOSelfAssessment: React.FC = () => {
  const { addPoints, achievements } = useGamification();

  const [scores, setScores] = useState<Record<Behavior, number>>(() => {
    try {
      const saved = localStorage.getItem('assessmentScores');
      return saved
        ? JSON.parse(saved)
        : {
            decisiveness: 3,
            engaging: 3,
            reliability: 3,
            adapting: 3,
          };
    } catch (e) {
      console.error('Failed to parse assessment scores from localStorage', e);
      return { decisiveness: 3, engaging: 3, reliability: 3, adapting: 3 };
    }
  });

  const [interacted, setInteracted] = useState<Record<Behavior, boolean>>({
    decisiveness: false,
    engaging: false,
    reliability: false,
    adapting: false,
  });

  useEffect(() => {
    localStorage.setItem('assessmentScores', JSON.stringify(scores));
  }, [scores]);

  const handleScoreChange = useCallback(
    (behavior: Behavior, value: number) => {
      setScores((prev) => ({ ...prev, [behavior]: value }));

      if (!interacted[behavior]) {
        addPoints(25);
        setInteracted((prev) => ({ ...prev, [behavior]: true }));
      }
    },
    [addPoints, interacted]
  );

  useEffect(() => {
    const allInteracted = Object.values(interacted).every(Boolean);
    if (allInteracted && !achievements.insightful.unlocked) {
      addPoints(0, 'insightful');
    }
  }, [interacted, achievements, addPoints]);

  return (
    <div className="space-y-8">
      <h2 className="text-3xl md:text-4xl font-bold text-gray-900">CEO Self-Assessment</h2>
      <p className="text-base md:text-lg text-gray-600">
        Based on research from "The CEO Next Door", successful leaders master four key behaviors.
        Rate yourself honestly to identify your strengths and areas for growth.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {(Object.keys(assessmentData) as Behavior[]).map((key) => {
          const item = assessmentData[key];
          const score = scores[key];
          return (
            <Card title={item.title} key={key}>
              <p className="text-gray-600 italic">"{item.question}"</p>
              <div className="mt-4">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-medium text-gray-700">Your Rating</label>
                  <span className={`font-bold text-lg ${getRatingTextColor(score)}`}>
                    {score}/5
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={score}
                  onChange={(e) => handleScoreChange(key, parseInt(e.target.value))}
                  className="w-full h-3 bg-gradient-to-r from-red-200 via-yellow-200 to-green-200 rounded-lg appearance-none cursor-pointer slider-thumb"
                  style={{ '--thumb-color': getThumbColor(score) } as React.CSSProperties}
                />
                <div className="w-full flex justify-between text-xs px-1 mt-1 text-gray-500">
                  <span>Needs Focus</span>
                  <span>Core Strength</span>
                </div>
              </div>
              <div className={`mt-6 p-4 rounded-xl ${getRatingColor(score)}`}>
                <h4 className="font-semibold text-gray-800">Growth Advice for Uganda:</h4>
                <p className="text-sm text-gray-700 mt-1">{item.advice}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CEOSelfAssessment;
