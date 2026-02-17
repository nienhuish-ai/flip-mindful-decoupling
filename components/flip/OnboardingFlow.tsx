
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronRight, Check } from 'lucide-react';
import { AlternativeCategory } from '../../types';
import { allAlternatives, categoryLabels, categoryEmojis } from '../../utils/alternatives';
import { saveOnboardingProfile } from '../../utils/onboarding';

interface OnboardingFlowProps {
  onComplete: () => void;
}

type OnboardingStep = 'welcome' | 'selection' | 'confirmation';

const gentle = { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const };

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleAlternative = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 6) return prev;
        next.add(id);
      }
      return next;
    });
  };

  const handleConfirm = () => {
    saveOnboardingProfile(Array.from(selectedIds));
    setStep('confirmation');
  };

  const categories: AlternativeCategory[] = ['fysiek', 'cognitief', 'educatief', 'sociaal'];

  return (
    <div className="fixed inset-0 z-[70] bg-[#0c0a09] flex items-center justify-center p-6">
      <div className="w-full max-w-sm mx-auto">
        <AnimatePresence mode="wait">

          {step === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={gentle}
              className="text-center space-y-10"
            >
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 bg-[#EAB308]/10 rounded-full flex items-center justify-center mx-auto"
              >
                <Sparkles className="w-9 h-9 text-[#EAB308]/70" />
              </motion.div>

              <div className="space-y-4">
                <h1 className="text-3xl font-serif font-bold text-white">Welkom bij Flip</h1>
                <p className="text-zinc-400 text-[15px] leading-relaxed max-w-[280px] mx-auto">
                  We helpen je bewuster om te gaan met je telefoon. Kies straks activiteiten die je kunt doen in plaats van scrollen.
                </p>
              </div>

              <button
                onClick={() => setStep('selection')}
                className="w-full bg-[#EAB308] text-black font-semibold py-4 rounded-full text-[16px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                Aan de slag <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 'selection' && (
            <motion.div
              key="selection"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={gentle}
              className="space-y-6"
            >
              <div className="text-center space-y-3">
                <h2 className="text-2xl font-serif font-bold text-white">Kies je alternatieven</h2>
                <p className="text-zinc-500 text-[13px] leading-relaxed">
                  Selecteer 2-6 activiteiten die we je kunnen voorstellen in plaats van scrollen.
                </p>
                <p className="text-[#EAB308]/80 text-[13px] font-medium">
                  {selectedIds.size} / 6 gekozen {selectedIds.size < 2 && '(minimaal 2)'}
                </p>
              </div>

              <div className="space-y-5 max-h-[50vh] overflow-y-auto pr-1 scroll-subtle">
                {categories.map(category => (
                  <div key={category}>
                    <h3 className="text-[11px] uppercase tracking-widest text-zinc-600 font-semibold mb-2.5 flex items-center gap-2 px-1">
                      <span>{categoryEmojis[category]}</span>
                      {categoryLabels[category]}
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                      {allAlternatives
                        .filter(a => a.category === category)
                        .map(alt => {
                          const isSelected = selectedIds.has(alt.id);
                          return (
                            <button
                              key={alt.id}
                              onClick={() => toggleAlternative(alt.id)}
                              className={`w-full flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-300 active:scale-[0.98] ${
                                isSelected
                                  ? 'border-[#EAB308]/30 bg-[#EAB308]/[0.07]'
                                  : 'border-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-800/30'
                              }`}
                            >
                              <span className="text-xl">{alt.emoji}</span>
                              <span className={`font-medium flex-1 text-left text-[14px] ${isSelected ? 'text-[#EAB308]/90' : 'text-zinc-300'}`}>
                                {alt.label}
                              </span>
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <Check className="w-4 h-4 text-[#EAB308]/70" />
                                </motion.div>
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleConfirm}
                disabled={selectedIds.size < 2}
                className="w-full bg-[#EAB308] text-black font-semibold py-4 rounded-full text-[16px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98] disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Bevestigen <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 'confirmation' && (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-center space-y-10"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
                className="w-20 h-20 bg-[#EAB308]/10 rounded-full flex items-center justify-center mx-auto"
              >
                <Check className="w-9 h-9 text-[#EAB308]/70" />
              </motion.div>

              <div className="space-y-4">
                <h2 className="text-3xl font-serif font-bold text-white">Je bent klaar</h2>
                <p className="text-zinc-400 text-[15px] leading-relaxed max-w-[280px] mx-auto">
                  De volgende keer dat je doelloos wilt scrollen, stellen we een van je gekozen activiteiten voor.
                </p>
              </div>

              <button
                onClick={onComplete}
                className="w-full bg-[#EAB308] text-black font-semibold py-4 rounded-full text-[16px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                Start met Flip <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
