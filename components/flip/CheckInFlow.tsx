
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle2 } from 'lucide-react';
import { createSession } from '../../convex/sessions';

interface CheckInFlowProps {
  onSessionStart: (sessionId: string, durationMinutes: number) => void;
  anonymousId: string;
  suggestedDurations?: number[];
}

const moods = [
  { id: 'bored', emoji: '🥱', label: 'Bored' },
  { id: 'stressed', emoji: '😰', label: 'Stressed' },
  { id: 'focused', emoji: '😃', label: 'Focused' },
];

const defaultDurations = [5, 10, 20];

export const CheckInFlow: React.FC<CheckInFlowProps> = ({
  onSessionStart,
  anonymousId,
  suggestedDurations = defaultDurations
}) => {
  const durations = suggestedDurations.map(value => ({
    value,
    label: `${value}m`
  }));
  const [step, setStep] = useState<'mood' | 'intention'>('mood');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleMoodSelect = (moodId: string) => {
    setSelectedMood(moodId);
    setStep('intention');
  };

  const handleDurationSelect = async (minutes: number) => {
    if (!selectedMood) return;
    setLoading(true);
    try {
      const sessionId = await createSession({
        mood: selectedMood,
        intendedMinutes: minutes,
        anonymousId
      });
      onSessionStart(sessionId, minutes);
    } catch (err) {
      console.error("Failed to create session", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto p-6 flex flex-col items-center justify-center min-h-[400px]">
      <AnimatePresence mode="wait">
        {step === 'mood' ? (
          <motion.div
            key="mood-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center space-y-8"
          >
            <h2 className="text-3xl font-serif font-bold text-white">How are you feeling?</h2>
            <div className="flex gap-4 justify-center">
              {moods.map((mood) => (
                <button
                  key={mood.id}
                  onClick={() => handleMoodSelect(mood.id)}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-[#EAB308] transition-all group active:scale-95"
                >
                  <span className="text-5xl group-hover:scale-110 transition-transform">{mood.emoji}</span>
                  <span className="text-xs uppercase tracking-widest text-zinc-500 font-bold">{mood.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="intention-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center space-y-8 w-full"
          >
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-white">Set your intention</h2>
              <p className="text-zinc-500">How long will you remain decoupled?</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4 w-full">
              {durations.map((d) => (
                <button
                  key={d.value}
                  disabled={loading}
                  onClick={() => handleDurationSelect(d.value)}
                  className="w-full py-5 rounded-xl border-2 border-zinc-800 text-white font-bold text-xl hover:border-[#EAB308] hover:text-[#EAB308] transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                >
                  <Clock className="w-6 h-6" />
                  {d.label}
                </button>
              ))}
            </div>

            <button 
              onClick={() => setStep('mood')}
              className="text-zinc-500 text-sm underline underline-offset-4"
            >
              Back to mood
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
