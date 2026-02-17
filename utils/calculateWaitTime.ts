/**
 * Calculates the variable wait time based on user behavior patterns.
 *
 * Factors:
 * 1. Usage frequency today - more sessions = longer wait
 * 2. Time of day - later in day = longer wait
 * 3. Recent session durations - more time spent = longer wait
 */

interface Session {
  id: string;
  timestamp: number;
  intendedMinutes: number;
  actualMinutes: number;
  completed: boolean;
}

interface WaitTimeResult {
  baseWaitSeconds: number;
  suggestedDurations: number[];
  factors: {
    sessionsToday: number;
    hourOfDay: number;
    recentMinutesSpent: number;
  };
}

const BASE_WAIT_SECONDS = 10;
const MAX_WAIT_SECONDS = 60;

export function calculateWaitTime(): WaitTimeResult {
  const sessions: Session[] = JSON.parse(localStorage.getItem('flip_sessions') || '[]');
  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const hourOfDay = new Date().getHours();

  // Factor 1: Sessions today
  const sessionsToday = sessions.filter(s => s.timestamp >= todayStart).length;

  // Factor 2: Time of day (0-23 hours)
  // Morning (6-12): low multiplier
  // Afternoon (12-18): medium multiplier
  // Evening (18-24): high multiplier
  // Night (0-6): highest multiplier
  let timeOfDayMultiplier = 1;
  if (hourOfDay >= 6 && hourOfDay < 12) {
    timeOfDayMultiplier = 1;
  } else if (hourOfDay >= 12 && hourOfDay < 18) {
    timeOfDayMultiplier = 1.25;
  } else if (hourOfDay >= 18 && hourOfDay < 22) {
    timeOfDayMultiplier = 1.5;
  } else {
    // Late night (22-6) - discourage usage most
    timeOfDayMultiplier = 2;
  }

  // Factor 3: Minutes spent on social media in last 24 hours
  const last24Hours = now - (24 * 60 * 60 * 1000);
  const recentSessions = sessions.filter(s => s.timestamp >= last24Hours);
  const recentMinutesSpent = recentSessions.reduce((sum, s) => sum + s.actualMinutes, 0);

  // Calculate wait time
  // Base: 10 seconds
  // +2 seconds per session today
  // +1 second per 10 minutes spent in last 24h
  // Multiply by time of day factor
  let waitSeconds = BASE_WAIT_SECONDS;
  waitSeconds += sessionsToday * 2;
  waitSeconds += Math.floor(recentMinutesSpent / 10);
  waitSeconds = Math.round(waitSeconds * timeOfDayMultiplier);
  waitSeconds = Math.min(waitSeconds, MAX_WAIT_SECONDS);

  // Calculate suggested durations based on patterns
  // If user frequently fails short sessions, suggest longer ones
  // If user has high completion rate, offer more options
  const completedSessions = sessions.filter(s => s.completed);
  const avgIntendedMinutes = completedSessions.length > 0
    ? completedSessions.reduce((sum, s) => sum + s.intendedMinutes, 0) / completedSessions.length
    : 10;

  // Generate 3 duration options around the user's average
  let suggestedDurations: number[];
  if (avgIntendedMinutes <= 5) {
    suggestedDurations = [5, 10, 15];
  } else if (avgIntendedMinutes <= 10) {
    suggestedDurations = [5, 10, 20];
  } else if (avgIntendedMinutes <= 15) {
    suggestedDurations = [10, 15, 25];
  } else {
    suggestedDurations = [10, 20, 30];
  }

  return {
    baseWaitSeconds: waitSeconds,
    suggestedDurations,
    factors: {
      sessionsToday,
      hourOfDay,
      recentMinutesSpent
    }
  };
}

/**
 * Returns a human-readable explanation of why the wait time is what it is.
 */
export function getWaitTimeExplanation(result: WaitTimeResult): string {
  const { factors, baseWaitSeconds } = result;
  const parts: string[] = [];

  if (factors.sessionsToday > 0) {
    parts.push(`${factors.sessionsToday} sessie${factors.sessionsToday > 1 ? 's' : ''} vandaag`);
  }

  if (factors.hourOfDay >= 22 || factors.hourOfDay < 6) {
    parts.push('laat op de avond');
  } else if (factors.hourOfDay >= 18) {
    parts.push('avond');
  }

  if (factors.recentMinutesSpent > 30) {
    parts.push(`${factors.recentMinutesSpent} min recent gebruik`);
  }

  if (parts.length === 0) {
    return `${baseWaitSeconds}s`;
  }

  return `${baseWaitSeconds}s (${parts.join(', ')})`;
}
