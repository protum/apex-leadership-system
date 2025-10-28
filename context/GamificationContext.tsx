import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { GamificationContextType, GamificationState, AchievementId } from '../types';
import { LEVEL_THRESHOLDS, ACHIEVEMENTS_DATA } from '../constants';
import Toast from '../components/Toast';

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const initialAchievements = Object.keys(ACHIEVEMENTS_DATA).reduce(
  (acc, key) => {
    const id = key as AchievementId;
    acc[id] = { ...ACHIEVEMENTS_DATA[id], unlocked: false };
    return acc;
  },
  {} as GamificationState['achievements']
);

const initialState: GamificationState = {
  points: 0,
  level: 1,
  pointsForNextLevel: LEVEL_THRESHOLDS[1] || 100,
  achievements: initialAchievements,
};

const STORAGE_KEY = 'gamificationState';

const loadStateFromStorage = (): GamificationState => {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (!savedState) return initialState;

    const parsed = JSON.parse(savedState);
    // Validate the loaded state has the required structure
    if (
      typeof parsed.points === 'number' &&
      typeof parsed.level === 'number' &&
      typeof parsed.pointsForNextLevel === 'number' &&
      parsed.achievements
    ) {
      return parsed;
    }
    return initialState;
  } catch (error) {
    console.error('Could not load gamification state from localStorage', error);
    return initialState;
  }
};

const saveStateToStorage = (state: GamificationState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.error('LocalStorage quota exceeded. Could not save gamification state.');
      // Optionally clear old data or notify user
      try {
        localStorage.removeItem(STORAGE_KEY);
        console.log('Cleared gamification state to free up space.');
      } catch (clearError) {
        console.error('Could not clear localStorage:', clearError);
      }
    } else {
      console.error('Could not save gamification state to localStorage:', error);
    }
  }
};

export const GamificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GamificationState>(loadStateFromStorage);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const achievementTimeoutRef = useRef<number | null>(null);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    saveStateToStorage(state);
  }, [state]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
      if (achievementTimeoutRef.current) {
        clearTimeout(achievementTimeoutRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    // Clear any existing timeout
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }

    setToastMessage(message);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimeoutRef.current = null;
    }, 3000);
  }, []);

  const unlockAchievement = useCallback(
    (id: AchievementId) => {
      const achievement = state.achievements[id];
      if (achievement && !achievement.unlocked) {
        setState((prevState) => ({
          ...prevState,
          achievements: {
            ...prevState.achievements,
            [id]: {
              ...prevState.achievements[id]!,
              unlocked: true,
            },
          },
        }));
        showToast(`Achievement Unlocked: ${ACHIEVEMENTS_DATA[id]!.name}!`);
      }
    },
    [state.achievements, showToast]
  );

  const addPoints = useCallback(
    (amount: number, achievementIdToUnlock?: AchievementId) => {
      setState((prevState) => {
        let newPoints = prevState.points + amount;
        let newLevel = prevState.level;
        let pointsForNext = prevState.pointsForNextLevel;

        while (newLevel < LEVEL_THRESHOLDS.length - 1 && newPoints >= pointsForNext) {
          newPoints -= pointsForNext;
          newLevel++;
          pointsForNext = LEVEL_THRESHOLDS[newLevel] || pointsForNext;
          showToast(`Congratulations! You've reached Level ${newLevel}!`);
        }

        if (amount > 0) {
          showToast(`+${amount} XP`);
        }

        const newState = {
          ...prevState,
          points: newPoints,
          level: newLevel,
          pointsForNextLevel: pointsForNext,
        };

        if (achievementIdToUnlock && !prevState.achievements[achievementIdToUnlock]?.unlocked) {
          newState.achievements = {
            ...prevState.achievements,
            [achievementIdToUnlock]: {
              ...prevState.achievements[achievementIdToUnlock]!,
              unlocked: true,
            },
          };

          // Clear any existing achievement timeout
          if (achievementTimeoutRef.current) {
            clearTimeout(achievementTimeoutRef.current);
          }

          achievementTimeoutRef.current = window.setTimeout(() => {
            showToast(`Achievement Unlocked: ${ACHIEVEMENTS_DATA[achievementIdToUnlock]!.name}!`);
            achievementTimeoutRef.current = null;
          }, 500);
        }

        return newState;
      });
    },
    [showToast]
  );

  const contextValue = useMemo(
    () => ({
      ...state,
      addPoints,
      unlockAchievement,
    }),
    [state, addPoints, unlockAchievement]
  );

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
