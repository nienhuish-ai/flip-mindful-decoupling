
export interface User {
  clerkId: string;
  peaceScore: number;
  anonymousId: string;
  currentStreak: number;
}

export type AlternativeCategory = 'fysiek' | 'cognitief' | 'educatief' | 'sociaal';

export interface ProductiveAlternative {
  id: string;
  category: AlternativeCategory;
  label: string;
  emoji: string;
  description: string;
}

export interface OnboardingProfile {
  selectedAlternativeIds: string[];
  completedAt: number;
}

export type IntentionGoal = 'posten' | 'bericht' | 'scrollen';

export interface IntentionChoice {
  goal: IntentionGoal;
  chosenAlternativeId?: string;
  wasMindless: boolean;
}

export interface Session {
  id: string;
  userId: string;
  intendedMinutes: number;
  actualMinutes: number;
  mood?: 'calm' | 'focused' | 'restless' | 'tired';
  completed: boolean;
  timestamp: number;
  intentionGoal?: IntentionGoal;
  chosenAlternativeId?: string;
  wasMindless?: boolean;
}

export enum SessionStatus {
  IDLE = 'IDLE',
  WAITING = 'WAITING',
  FOCUSING = 'FOCUSING',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED'
}

export interface OrientationState {
  isFaceDown: boolean;
  beta: number | null;
  gamma: number | null;
  permissionStatus: 'granted' | 'denied' | 'prompt' | 'unsupported';
}

export interface TrackedApp {
  id: string;
  name: string;
  urlScheme: string;
  icon: string;
  setupComplete: boolean;
}
