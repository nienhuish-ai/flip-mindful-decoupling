
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Plus,
  X,
  Smartphone,
  Link,
  Zap,
  Copy,
  ExternalLink
} from 'lucide-react';
import { TrackedApp } from '../../types';
import {
  presetApps,
  getTrackedApps,
  addTrackedApp,
  removeTrackedApp,
  markAppSetupComplete,
  getDeepLinkUrl
} from '../../utils/trackedApps';

interface ShortcutsSetupProps {
  onClose: () => void;
}

type SetupStep = 'select-apps' | 'instructions' | 'done';

const gentle = { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const };

export const ShortcutsSetup: React.FC<ShortcutsSetupProps> = ({ onClose }) => {
  const [step, setStep] = useState<SetupStep>('select-apps');
  const [trackedApps, setTrackedApps] = useState<TrackedApp[]>(getTrackedApps);
  const [currentAppIndex, setCurrentAppIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const toggleApp = (appId: string) => {
    const isTracked = trackedApps.some(a => a.id === appId);
    if (isTracked) {
      setTrackedApps(removeTrackedApp(appId));
    } else {
      setTrackedApps(addTrackedApp(appId));
    }
  };

  const currentApp = trackedApps[currentAppIndex];
  const deepLink = currentApp ? getDeepLinkUrl(currentApp.id) : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(deepLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const input = document.createElement('input');
      input.value = deepLink;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleMarkDone = () => {
    if (currentApp) {
      const updated = markAppSetupComplete(currentApp.id);
      setTrackedApps(updated);
    }

    if (currentAppIndex < trackedApps.length - 1) {
      setCurrentAppIndex(currentAppIndex + 1);
      setCopied(false);
    } else {
      setStep('done');
    }
  };

  const handleSkipApp = () => {
    if (currentAppIndex < trackedApps.length - 1) {
      setCurrentAppIndex(currentAppIndex + 1);
      setCopied(false);
    } else {
      setStep('done');
    }
  };

  const setupSteps = [
    {
      num: 1,
      title: 'Open de Opdrachten-app',
      description: 'Ga naar het tabblad "Automatisering" onderaan',
      icon: Smartphone,
    },
    {
      num: 2,
      title: `Nieuwe automatisering`,
      description: `Tik op "+" → kies "App" → selecteer "${currentApp?.name ?? 'de app'}" → "Wordt geopend"`,
      icon: Plus,
    },
    {
      num: 3,
      title: 'Kopieer de link',
      description: 'Tik hieronder op "Kopieer link" om de Flip-link te kopiëren',
      icon: Link,
    },
    {
      num: 4,
      title: 'Voeg acties toe',
      description: 'Kies "Nieuwe lege automatisering" → voeg "URL" toe (plak de link) → voeg "Open URL\'s" toe',
      icon: ExternalLink,
    },
    {
      num: 5,
      title: 'Stel in op direct uitvoeren',
      description: 'Zet "Voer direct uit" AAN en "Meld bij uitvoering" UIT → tik "Gereed"',
      icon: Zap,
    },
  ];

  return (
    <div className="fixed inset-0 z-[80] bg-[#0c0a09] flex items-center justify-center p-6">
      <div className="w-full max-w-sm mx-auto">

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-zinc-600 hover:text-zinc-400 transition-colors duration-300"
        >
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">

          {/* Step 1: Select apps to track */}
          {step === 'select-apps' && (
            <motion.div
              key="select-apps"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={gentle}
              className="space-y-6"
            >
              <div className="text-center space-y-3">
                <div className="w-16 h-16 bg-[#EAB308]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-7 h-7 text-[#EAB308]/70" />
                </div>
                <h2 className="text-2xl font-serif font-bold text-white">App-bescherming</h2>
                <p className="text-zinc-500 text-[13px] leading-relaxed">
                  Kies welke apps je wilt beschermen. Flip opent automatisch wanneer je ze probeert te openen.
                </p>
              </div>

              <div className="space-y-2 max-h-[45vh] overflow-y-auto scroll-subtle pr-1">
                {presetApps.map(app => {
                  const isTracked = trackedApps.some(a => a.id === app.id);
                  return (
                    <button
                      key={app.id}
                      onClick={() => toggleApp(app.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-300 active:scale-[0.98] ${
                        isTracked
                          ? 'border-[#EAB308]/30 bg-[#EAB308]/[0.07]'
                          : 'border-zinc-800/60 bg-zinc-900/30 hover:bg-zinc-800/30'
                      }`}
                    >
                      <span className="text-xl w-8 text-center">{app.icon}</span>
                      <span className={`font-medium flex-1 text-left text-[14px] ${isTracked ? 'text-[#EAB308]/90' : 'text-zinc-300'}`}>
                        {app.name}
                      </span>
                      {isTracked && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.2 }}>
                          <Check className="w-4 h-4 text-[#EAB308]/70" />
                        </motion.div>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  if (trackedApps.length > 0) {
                    setCurrentAppIndex(0);
                    setStep('instructions');
                  }
                }}
                disabled={trackedApps.length === 0}
                className="w-full bg-[#EAB308] text-black font-semibold py-4 rounded-full text-[16px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98] disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Instellen ({trackedApps.length} apps) <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* Step 2: Per-app instructions */}
          {step === 'instructions' && currentApp && (
            <motion.div
              key={`instructions-${currentApp.id}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={gentle}
              className="space-y-5"
            >
              {/* Header */}
              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <span className="text-3xl">{currentApp.icon}</span>
                  <h2 className="text-xl font-serif font-bold text-white">{currentApp.name}</h2>
                </div>
                <p className="text-zinc-600 text-[12px]">
                  App {currentAppIndex + 1} van {trackedApps.length}
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-3">
                {setupSteps.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.num} className="flex gap-3 items-start">
                      <div className="w-7 h-7 rounded-full bg-zinc-800/60 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[11px] font-semibold text-zinc-400">{s.num}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-white leading-snug">{s.title}</p>
                        <p className="text-[12px] text-zinc-500 leading-snug mt-0.5">{s.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Copy link button */}
              <button
                onClick={handleCopyLink}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border transition-all duration-300 active:scale-[0.98] ${
                  copied
                    ? 'border-[#EAB308]/30 bg-[#EAB308]/[0.07] text-[#EAB308]/90'
                    : 'border-zinc-800/60 bg-zinc-900/30 text-zinc-300 hover:bg-zinc-800/30'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span className="text-[13px] font-medium">Gekopieerd!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-[13px] font-medium">Kopieer link voor {currentApp.name}</span>
                  </>
                )}
              </button>

              {/* Deep link preview */}
              <div className="bg-zinc-900/40 rounded-lg px-3 py-2 border border-zinc-800/40">
                <code className="text-[11px] text-zinc-500 break-all">{deepLink}</code>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleSkipApp}
                  className="flex-1 py-3 rounded-full text-zinc-500 text-[14px] font-medium hover:text-zinc-300 transition-colors duration-300"
                >
                  Overslaan
                </button>
                <button
                  onClick={handleMarkDone}
                  className="flex-1 bg-[#EAB308] text-black font-semibold py-3 rounded-full text-[14px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Klaar
                </button>
              </div>

              {/* Back */}
              {currentAppIndex === 0 && (
                <button
                  onClick={() => setStep('select-apps')}
                  className="w-full text-center text-zinc-600 text-[13px] hover:text-zinc-400 transition-colors duration-300 flex items-center justify-center gap-1"
                >
                  <ChevronLeft className="w-3 h-3" />
                  Terug naar app-selectie
                </button>
              )}
            </motion.div>
          )}

          {/* Step 3: Done */}
          {step === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-center space-y-8"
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
                <h2 className="text-2xl font-serif font-bold text-white">Bescherming actief</h2>
                <p className="text-zinc-400 text-[14px] leading-relaxed max-w-[280px] mx-auto">
                  {trackedApps.filter(a => a.setupComplete).length} van {trackedApps.length} apps zijn ingesteld.
                  Wanneer je ze opent, verschijnt Flip eerst.
                </p>
              </div>

              {/* Summary */}
              <div className="flex flex-wrap justify-center gap-2">
                {trackedApps.map(app => (
                  <div
                    key={app.id}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] ${
                      app.setupComplete
                        ? 'border-[#EAB308]/20 bg-[#EAB308]/[0.05] text-[#EAB308]/80'
                        : 'border-zinc-800/40 bg-zinc-900/30 text-zinc-500'
                    }`}
                  >
                    <span>{app.icon}</span>
                    <span>{app.name}</span>
                    {app.setupComplete && <Check className="w-3 h-3" />}
                  </div>
                ))}
              </div>

              <button
                onClick={onClose}
                className="w-full bg-[#EAB308] text-black font-semibold py-4 rounded-full text-[16px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98]"
              >
                Sluiten
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
