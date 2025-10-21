import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { GamificationContextType, GamificationState, AchievementId } from '../types';
import { LEVEL_THRESHOLDS, ACHIEVEMENTS_DATA, ICONS } from '../constants';
import Toast from '../components/Toast';

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const initialAchievements = Object.keys(ACHIEVEMENTS_DATA).reduce((acc, key) => {
  const id = key as AchievementId;
  acc[id] = { ...ACHIEVEMENTS_DATA[id], unlocked: false };
  return acc;
}, {} as GamificationState['achievements']);

const initialState: GamificationState = {
  points: 0,
  level: 1,
  pointsForNextLevel: LEVEL_THRESHOLDS[1],
  achievements: initialAchievements,
};

export const GamificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GamificationState>(() => {
    try {
      const savedState = localStorage.getItem('gamificationState');
      return savedState ? JSON.parse(savedState) : initialState;
    } catch (error) {
      console.error("Could not load gamification state from localStorage", error);
      return initialState;
    }
  });
  
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('gamificationState', JSON.stringify(state));
  }, [state]);
  
  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => {
        setToastMessage(null);
    }, 3000);
  }, []);

  const unlockAchievement = useCallback((id: AchievementId) => {
      if (state.achievements[id] && !state.achievements[id].unlocked) {
        setState(prevState => ({
            ...prevState,
            achievements: {
                ...prevState.achievements,
                [id]: {
                    ...prevState.achievements[id],
                    unlocked: true,
                }
            }
        }));
        showToast(`Achievement Unlocked: ${ACHIEVEMENTS_DATA[id].name}!`);
      }
  }, [state.achievements, showToast]);

  const addPoints = useCallback((amount: number, achievementIdToUnlock?: AchievementId) => {
    setState(prevState => {
      let newPoints = prevState.points + amount;
      let newLevel = prevState.level;
      let pointsForNext = prevState.pointsForNextLevel;

      while (newLevel < LEVEL_THRESHOLDS.length - 1 && newPoints >= pointsForNext) {
        newPoints -= pointsForNext;
        newLevel++;
        pointsForNext = LEVEL_THRESHOLDS[newLevel];
        showToast(`Congratulations! You've reached Level ${newLevel}!`);
      }
      
      if (amount > 0) {
        showToast(`+${amount} XP`);
      }
      
      const newState = { ...prevState, points: newPoints, level: newLevel, pointsForNextLevel: pointsForNext };

      if (achievementIdToUnlock && !prevState.achievements[achievementIdToUnlock]?.unlocked) {
          newState.achievements = {
              ...prevState.achievements,
              [achievementIdToUnlock]: { ...prevState.achievements[achievementIdToUnlock], unlocked: true }
          };
          setTimeout(() => showToast(`Achievement Unlocked: ${ACHIEVEMENTS_DATA[achievementIdToUnlock].name}!`), 500);
      }
      
      return newState;
    });
  }, [showToast]);

  const contextValue = useMemo(() => ({
    ...state,
    addPoints,
    unlockAchievement,
  }), [state, addPoints, unlockAchievement]);

  return (
    <GamificationContext.Provider value={contextValue}>
      {children}
      {toastMessage && <Toast message={toastMessage} />}
    </GamificationContext.Provider>
  );
};

export const useGamification = (): GamificationContextType => {
  const context = useContext(GamificationContext);
  if (!context) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
};