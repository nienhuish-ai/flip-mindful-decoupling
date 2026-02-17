
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Target, MessageCircle, ScrollText, Sparkles, ChevronRight } from 'lucide-react';
import { IntentionGoal } from '../../types';
import { createSession } from '../../convex/sessions';
import { getRandomAlternatives } from '../../utils/alternatives';
import { getSelectedAlternativeIds } from '../../utils/onboarding';
import { NudgeCard } from './NudgeCard';
import { getAppByTriggerName } from '../../utils/trackedApps';

interface IntentionFlowProps {
  onSessionStart: (sessionId: string, durationMinutes: number) => void;
  onProductiveChoice: (alternativeId: string) => void;
  anonymousId: string;
  suggestedDurations?: number[];
  triggerApp?: string | null;
}

type FlowStep = 'goal' | 'timer' | 'nudge' | 'short-timer' | 'confirmation';

const gentle = { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const };

const goals = [
  {
    id: 'posten' as IntentionGoal,
    icon: Target,
    label: 'Iets posten of delen',
    description: 'Je hebt een duidelijk doel',
    purposeful: true,
  },
  {
    id: 'bericht' as IntentionGoal,
    icon: MessageCircle,
    label: 'Een bericht sturen',
    description: 'Je wilt iemand bereiken',
    purposeful: true,
  },
  {
    id: 'scrollen' as IntentionGoal,
    icon: ScrollText,
    label: 'Doelloos scrollen',
    description: 'Gewoon even kijken...',
    purposeful: false,
  },
];

const shortDurations = [3, 5, 10];

export const IntentionFlow: React.FC<IntentionFlowProps> = ({
  onSessionStart,
  onProductiveChoice,
  anonymousId,
  suggestedDurations = [5, 10, 20],
  triggerApp,
}) => {
  const matchedApp = triggerApp ? getAppByTriggerName(triggerApp) : null;
  const [step, setStep] = useState<FlowStep>('goal');
  const [selectedGoal, setSelectedGoal] = useState<IntentionGoal | null>(null);
  const [loading, setLoading] = useState(false);
  const [chosenAlternativeId, setChosenAlternativeId] = useState<string | null>(null);

  const nudgeAlternatives = getRandomAlternatives(getSelectedAlternativeIds(), 3);

  const handleGoalSelect = (goalId: IntentionGoal) => {
    setSelectedGoal(goalId);
    if (goalId === 'scrollen') {
      setStep('nudge');
    } else {
      setStep('timer');
    }
  };

  const handleTimerSelect = async (minutes: number) => {
    if (!selectedGoal) return;
    setLoading(true);
    try {
      const sessionId = await createSession({
        intendedMinutes: minutes,
        anonymousId,
        intentionGoal: selectedGoal,
        wasMindless: false,
      });
      onSessionStart(sessionId, minutes);
    } catch (err) {
      console.error('Sessie aanmaken mislukt', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNudgeSelect = (alternativeId: string) => {
    setChosenAlternativeId(alternativeId);
    setStep('confirmation');
  };

  const handleTochScrollen = () => {
    setStep('short-timer');
  };

  const handleShortTimerSelect = async (minutes: number) => {
    setLoading(true);
    try {
      const sessionId = await createSession({
        intendedMinutes: minutes,
        anonymousId,
        intentionGoal: 'scrollen',
        wasMindless: true,
      });
      onSessionStart(sessionId, minutes);
    } catch (err) {
      console.error('Sessie aanmaken mislukt', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmProductive = () => {
    if (chosenAlternativeId) {
      onProductiveChoice(chosenAlternativeId);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto px-6 py-8 flex flex-col items-center justify-center min-h-[420px]">
      <AnimatePresence mode="wait">

        {/* Step 1: Wat is je doel? */}
        {step === 'goal' && (
          <motion.div
            key="goal-step"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={gentle}
            className="text-center space-y-10 w-full"
          >
            <div className="space-y-3">
              {matchedApp && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="inline-flex items-center gap-2 bg-zinc-900/50 border border-zinc-800/50 rounded-full px-4 py-1.5 mb-2"
                >
                  <span className="text-base">{matchedApp.icon}</span>
                  <span className="text-[12px] text-zinc-400">{matchedApp.name}</span>
                </motion.div>
              )}
              <h2 className="text-3xl font-serif font-bold text-white">
                {matchedApp ? `Je opent ${matchedApp.name}` : 'Wat is je doel?'}
              </h2>
              <p className="text-zinc-500 text-[15px]">
                {matchedApp ? 'Wat wil je daar doen?' : 'Wees eerlijk tegen jezelf'}
              </p>
            </div>

            <div className="space-y-3 w-full">
              {goals.map((goal) => {
                const Icon = goal.icon;
                return (
                  <button
                    key={goal.id}
                    onClick={() => handleGoalSelect(goal.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 active:scale-[0.98] ${
                      goal.purposeful
                        ? 'border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-800/50 hover:border-zinc-700'
                        : 'border-zinc-800/40 bg-zinc-900/20 hover:bg-zinc-800/30 hover:border-zinc-700/50'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      goal.purposeful ? 'bg-[#EAB308]/10' : 'bg-zinc-800/60'
                    }`}>
                      <Icon className={`w-5 h-5 ${goal.purposeful ? 'text-[#EAB308]/80' : 'text-zinc-500'}`} />
                    </div>
                    <div className="text-left">
                      <span className="text-white font-medium block text-[15px]">{goal.label}</span>
                      <span className="text-zinc-500 text-[13px]">{goal.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Step 2a: Timer selectie (doelgericht) */}
        {step === 'timer' && (
          <motion.div
            key="timer-step"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={gentle}
            className="text-center space-y-10 w-full"
          >
            <div className="space-y-3">
              <h2 className="text-3xl font-serif font-bold text-white">Prima!</h2>
              <p className="text-zinc-500 text-[15px]">Stel een tijdslimiet in</p>
            </div>

            <div className="grid grid-cols-1 gap-3 w-full">
              {suggestedDurations.map((minutes) => (
                <button
                  key={minutes}
                  disabled={loading}
                  onClick={() => handleTimerSelect(minutes)}
                  className="w-full py-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 text-white font-semibold text-lg hover:bg-zinc-800/50 hover:border-zinc-700 transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-40"
                >
                  <Clock className="w-5 h-5 text-zinc-400" />
                  {minutes} min
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep('goal')}
              className="text-zinc-600 text-sm hover:text-zinc-400 transition-colors duration-300"
            >
              Terug
            </button>
          </motion.div>
        )}

        {/* Step 2b: Nudge scherm (doelloos scrollen) */}
        {step === 'nudge' && (
          <motion.div
            key="nudge-step"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={gentle}
            className="text-center space-y-8 w-full"
          >
            <div className="space-y-3">
              <h2 className="text-[22px] font-serif font-bold text-white leading-relaxed">
                Het is oké om even een pauze te willen
              </h2>
              <p className="text-zinc-500 text-[14px] leading-relaxed">
                Misschien is dit een goed moment voor iets dat je energie geeft?
              </p>
            </div>

            <div className="space-y-3 w-full">
              {nudgeAlternatives.map((alt, index) => (
                <NudgeCard
                  key={alt.id}
                  alternative={alt}
                  onSelect={handleNudgeSelect}
                  index={index}
                />
              ))}
            </div>

            {/* Social proof — verschijnt zacht */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="text-zinc-600 text-xs"
            >
              90% van gebruikers koos voor een alternatief
            </motion.p>

            {/* Toch scrollen — klein, zacht, geen druk */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 1.2, duration: 0.8 }}
              whileHover={{ opacity: 0.6 }}
              onClick={handleTochScrollen}
              className="text-zinc-600 text-xs transition-opacity duration-300"
            >
              Toch doorgaan met scrollen
            </motion.button>
          </motion.div>
        )}

        {/* Step 3a: Bevestiging productieve keuze */}
        {step === 'confirmation' && (
          <motion.div
            key="confirmation-step"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center space-y-10"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
              className="w-24 h-24 bg-[#EAB308]/10 rounded-full flex items-center justify-center mx-auto"
            >
              <Sparkles className="w-10 h-10 text-[#EAB308]/80" />
            </motion.div>

            <div className="space-y-4">
              <h2 className="text-3xl font-serif font-bold text-white">Goede keuze</h2>
              <p className="text-zinc-400 text-[15px]">Je hebt +5 peace punten verdiend</p>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-[#EAB308]/[0.07] border border-[#EAB308]/20 rounded-full px-5 py-2.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#EAB308]/70" />
                <span className="text-[#EAB308]/90 font-semibold text-sm">+5 Peace Score</span>
              </motion.div>
            </div>

            <button
              onClick={handleConfirmProductive}
              className="w-full bg-[#EAB308] text-black font-semibold py-4 rounded-full text-[16px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              Sluiten <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Step 3b: Korte timer (toch scrollen) */}
        {step === 'short-timer' && (
          <motion.div
            key="short-timer-step"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={gentle}
            className="text-center space-y-10 w-full"
          >
            <div className="space-y-3">
              <h2 className="text-[22px] font-serif font-bold text-white leading-relaxed">Oké, stel dan een korte timer in</h2>
              <p className="text-zinc-500 text-[14px]">Zo blijf je bewust van je tijd</p>
            </div>

            <div className="grid grid-cols-1 gap-3 w-full">
              {shortDurations.map((minutes) => (
                <button
                  key={minutes}
                  disabled={loading}
                  onClick={() => handleShortTimerSelect(minutes)}
                  className="w-full py-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 text-white font-semibold text-lg hover:bg-zinc-800/50 hover:border-zinc-700 transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-40"
                >
                  <Clock className="w-5 h-5 text-zinc-400" />
                  {minutes} min
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep('nudge')}
              className="text-zinc-600 text-sm hover:text-zinc-400 transition-colors duration-300"
            >
              Terug naar alternatieven
            </button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
