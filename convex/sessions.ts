
/**
 * Flip Backend Logic - Sessions
 */

export const createSession = async (args: {
  mood?: string;
  intendedMinutes: number;
  anonymousId: string;
  intentionGoal?: string;
  chosenAlternativeId?: string;
  wasMindless?: boolean;
}) => {
  const startTime = Date.now();
  const endTime = startTime + args.intendedMinutes * 60000;

  const session: Record<string, any> = {
    userId: args.anonymousId,
    mood: args.mood ?? null,
    intendedMinutes: args.intendedMinutes,
    actualMinutes: 0,
    completed: false,
    timestamp: startTime,
    endTime: endTime,
    intentionGoal: args.intentionGoal ?? null,
    chosenAlternativeId: args.chosenAlternativeId ?? null,
    wasMindless: args.wasMindless ?? false,
  };

  const sessions = JSON.parse(localStorage.getItem('flip_sessions') || '[]');
  const sessionId = Date.now().toString();
  localStorage.setItem('flip_sessions', JSON.stringify([{ id: sessionId, ...session }, ...sessions]));
  
  return sessionId;
};

export const endSession = async (args: {
  sessionId: string;
  actualMinutes: number;
}) => {
  const sessions = JSON.parse(localStorage.getItem('flip_sessions') || '[]');
  const sessionIndex = sessions.findIndex((s: any) => s.id === args.sessionId);
  
  if (sessionIndex === -1) return;

  const session = sessions[sessionIndex];
  const completed = args.actualMinutes >= session.intendedMinutes;
  
  sessions[sessionIndex] = {
    ...session,
    actualMinutes: args.actualMinutes,
    completed
  };

  localStorage.setItem('flip_sessions', JSON.stringify(sessions));

  // Update User Peace Score (Mock)
  if (completed) {
    const currentScore = parseInt(localStorage.getItem('flip_peace_score') || '0');
    localStorage.setItem('flip_peace_score', (currentScore + session.intendedMinutes).toString());
  }

  return { success: true, completed };
};
