import { Achievement, AchievementId } from './types';

// Dual-tone, illustrative icons inspired by Leo Natsume
export const ICONS = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M11 3.5C11 3.22386 10.7761 3 10.5 3H4.5C4.22386 3 4 3.22386 4 3.5V9.5C4 9.77614 4.22386 10 4.5 10H10.5C10.7761 10 11 9.77614 11 9.5V3.5Z"
        fill="#a5b4fc"
      />
      <path
        d="M20 13.5C20 13.2239 19.7761 13 19.5 13H13.5C13.2239 13 13 13.2239 13 13.5V19.5C13 19.7761 13.2239 20 13.5 20H19.5C19.7761 20 20 19.7761 20 19.5V13.5Z"
        fill="#a5b4fc"
      />
      <path
        d="M11 13.5C11 13.2239 10.7761 13 10.5 13H4.5C4.22386 13 4 13.2239 4 13.5V19.5C4 19.7761 4.22386 20 4.5 20H10.5C10.7761 20 11 19.7761 11 19.5V13.5Z"
        fill="#3b82f6"
      />
      <path
        d="M20 3.5C20 3.22386 19.7761 3 19.5 3H13.5C13.2239 3 13 3.22386 13 3.5V9.5C13 9.77614 13.2239 10 13.5 10H19.5C19.7761 10 20 9.77614 20 9.5V3.5Z"
        fill="#3b82f6"
      />
    </svg>
  ),
  hiring: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M15 14C17.7614 14 20 11.7614 20 9C20 6.23858 17.7614 4 15 4C12.2386 4 10 6.23858 10 9C10 11.7614 12.2386 14 15 14Z"
        fill="#a5b4fc"
      />
      <path
        d="M17 16H13C9.68629 16 7 18.6863 7 22H23C23 18.6863 20.3137 16 17 16Z"
        fill="#3b82f6"
      />
      <path
        d="M8 12H4M6 10V14"
        stroke="#3b82f6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  priorities: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="5" width="16" height="14" rx="3" fill="#3b82f6" />
      <path
        d="M8 10.5L10.5 13L16 8.5"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="5" y="6" width="14" height="12" rx="2" fill="url(#grad)" opacity="0.4" />
      <defs>
        <linearGradient id="grad" x1="5" y1="6" x2="19" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" stopOpacity="0.3" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  ),
  relationships: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8.28571 1C4.24571 1 1 4.24571 1 8.28571C1 11.4514 2.82857 14.1829 5.82857 15.2457C6.51429 15.5 7.08571 16.0971 7.14286 16.8286L7.54286 21.4C7.6 22.1829 8.62857 22.5829 9.2 22L12.1429 19.5829C12.5143 19.2857 13 19.2 13.4857 19.2857H15.7143C19.7543 19.2857 23 16.04 23 12.0000C23 7.96 19.7543 4.71429 15.7143 4.71429C14.2286 4.71429 12.8286 5.15429 11.6571 5.9C10.4857 3.07429 8.28571 1 8.28571 1Z"
        fill="#a5b4fc"
      />
      <path
        d="M15.7143 6.14286C17.9714 6.14286 19.8571 8.02857 19.8571 10.2857C19.8571 12.5429 17.9714 14.4286 15.7143 14.4286H13.4857C12.0571 14.4286 10.7143 15.1286 9.88571 16.2L8.28571 18.1429V14.6C8.28571 12.8 6.85714 11.2857 5.14286 11.2857C4.11429 11.2857 3.14286 10.8429 2.42857 10.1286C3.45714 7.87143 5.71429 6.14286 8.28571 6.14286H15.7143Z"
        fill="#3b82f6"
      />
    </svg>
  ),
  assessment: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="#3b82f6" />
      <path
        d="M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2Z"
        fill="url(#grad2)"
        opacity="0.4"
      />
      <circle cx="12" cy="12" r="6" fill="#a5b4fc" />
      <circle cx="12" cy="12" r="2" fill="white" />
      <defs>
        <linearGradient id="grad2" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" stopOpacity="0.3" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  ),
  financials: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="12" width="5" height="8" rx="1.5" fill="#3b82f6" />
      <rect x="10" y="8" width="5" height="12" rx="1.5" fill="#a5b4fc" />
      <rect x="16" y="4" width="5" height="16" rx="1.5" fill="#3b82f6" />
    </svg>
  ),
  magic: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        d="M17.293 2.293a1 1 0 0 0-1.414 0L13 5.172V3a1 1 0 1 0-2 0v2.172L8.121 2.293a1 1 0 0 0-1.414 1.414L9.586 6.5H7a1 1 0 1 0 0 2h2.586l-2.879 2.879a1 1 0 0 0 1.414 1.414L11 9.828V12a1 1 0 1 0 2 0V9.828l2.879 2.879a1 1 0 0 0 1.414-1.414L14.414 8.5H17a1 1 0 1 0 0-2h-2.586l2.879-2.879a1 1 0 0 0 0-1.414Z"
        fill="#fbbf24"
      />
      <path
        d="M2.5 6a.5.5 0 0 1 .5-.5h.09a.5.5 0 0 1 .45.68l-.32 1a.5.5 0 0 1-.9.04L2.5 6Zm2.4-3.91a.5.5 0 0 1 .68.45l-1 3.2a.5.5 0 0 1-.9-.28L2.09 3a.5.5 0 0 1 .45-.68Zm6.91 14.32a.5.5 0 0 1-.68-.45l1-3.2a.5.5 0 0 1 .9.28l-1.09 3.5a.5.5 0 0 1-.45.68Z"
        fill="#3b82f6"
      />
    </svg>
  ),
  trophy: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M18 10V4A2 2 0 0 0 16 2H8A2 2 0 0 0 6 4V10C6 11.1046 6.89543 12 8 12H9V14.5C9 15.3284 8.32843 16 7.5 16C6.67157 16 6 16.6716 6 17.5C6 18.3284 6.67157 19 7.5 19H16.5C17.3284 19 18 18.3284 18 17.5C18 16.6716 17.3284 16 16.5 16C15.6716 16 15 15.3284 15 14.5V12H16C17.1046 12 18 11.1046 18 10Z"
        fill="#fbbf24"
      />
      <path d="M12 22C13.6569 22 15 20.6569 15 19H9C9 20.6569 10.3431 22 12 22Z" fill="#f59e0b" />
    </svg>
  ),
  star: (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
        fill="#fcd34d"
      />
    </svg>
  ),
};

export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000, 2000]; // XP needed for levels 1, 2, 3, etc.

export const ACHIEVEMENTS_DATA: Record<AchievementId, Omit<Achievement, 'unlocked'>> = {
  architect: {
    id: 'architect',
    name: 'Team Architect',
    description: 'Generated your first set of interview questions.',
    icon: ICONS.hiring,
  },
  strategist: {
    id: 'strategist',
    name: 'Focused Strategist',
    description: 'Used the AI to brainstorm guiding priorities.',
    icon: ICONS.priorities,
  },
  connector: {
    id: 'connector',
    name: 'Master Connector',
    description: 'Mapped your first key stakeholder.',
    icon: ICONS.relationships,
  },
  insightful: {
    id: 'insightful',
    name: 'Insightful Leader',
    description: 'Completed your first full self-assessment.',
    icon: ICONS.assessment,
  },
  dataDriven: {
    id: 'dataDriven',
    name: 'Data-Driven Leader',
    description: 'Completed your first AI-powered financial analysis.',
    icon: ICONS.financials,
  },
};
