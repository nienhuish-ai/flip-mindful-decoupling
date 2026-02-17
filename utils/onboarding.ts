
import { OnboardingProfile } from '../types';

const ONBOARDING_KEY = 'flip_onboarding_profile';

export function getOnboardingProfile(): OnboardingProfile | null {
  const stored = localStorage.getItem(ONBOARDING_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as OnboardingProfile;
  } catch {
    return null;
  }
}

export function saveOnboardingProfile(selectedAlternativeIds: string[]): OnboardingProfile {
  const profile: OnboardingProfile = {
    selectedAlternativeIds,
    completedAt: Date.now(),
  };
  localStorage.setItem(ONBOARDING_KEY, JSON.stringify(profile));
  return profile;
}

export function isOnboardingComplete(): boolean {
  return getOnboardingProfile() !== null;
}

export function getSelectedAlternativeIds(): string[] {
  const profile = getOnboardingProfile();
  return profile?.selectedAlternativeIds ?? [];
}
