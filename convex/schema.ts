
/**
 * Flip Backend Architecture (Convex Schema)
 * This file defines the structure for the cloud database.
 */

// Note: In this SPA environment, we simulate this with local storage, 
// but this structure mirrors the requested Convex schema.

export const schema = {
  users: {
    clerkId: "string", // Unique identifier from Clerk Auth (Indexed)
    peaceScore: "number", // Gamified mindfulness score
    anonymousId: "string", // For guests
    currentStreak: "number", // Days in a row
  },
  sessions: {
    userId: "string",
    intendedMinutes: "number",
    actualMinutes: "number",
    mood: "string", // calm, focused, restless, tired
    completed: "boolean",
    timestamp: "number",
    intentionGoal: "string?", // posten, bericht, scrollen
    chosenAlternativeId: "string?", // id van gekozen productief alternatief
    wasMindless: "boolean?", // true als gebruiker 'doelloos scrollen' koos
  }
};
