
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  History,
  Award,
  Settings,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  Smartphone,
  ChevronRight,
  Shield
} from 'lucide-react';
import { Haptics, NotificationType } from '@capacitor/haptics';
import { useDeviceOrientation } from './hooks/useDeviceOrientation';
import { useWakeLock } from './hooks/useWakeLock';
import { useDeepLink } from './hooks/useDeepLink';
import { Sandglass } from './components/flip/Sandglass';
import { IntentionFlow } from './components/flip/IntentionFlow';
import { OnboardingFlow } from './components/flip/OnboardingFlow';
import { ShortcutsSetup } from './components/flip/ShortcutsSetup';
import { ActiveTimerOverlay } from './components/flip/ActiveTimerOverlay';
import { ExpiredOverlay } from './components/flip/ExpiredOverlay';
import { SessionStatus, Session } from './types';
import { endSession } from './convex/sessions';
import { calculateWaitTime } from './utils/calculateWaitTime';
import { isOnboardingComplete } from './utils/onboarding';
import { getTrackedApps } from './utils/trackedApps';

const triggerSuccessVibration = async () => {
  try { await Haptics.notification({ type: NotificationType.Success }); } catch (e) {}
};

const triggerImpactVibration = async () => {
  try { await Haptics.impact({ style: 'heavy' }); } catch (e) {}
};

const gentle = { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const };

const StatCard = ({ icon: Icon, label, value }: { icon: any, label: string, value: string | number }) => (
  <div className="bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800/50 flex flex-col items-center gap-1.5">
    <Icon className="w-4 h-4 text-[#EAB308]/60" />
    <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-medium">{label}</span>
    <span className="text-xl font-semibold text-white/90">{value}</span>
  </div>
);

const App: React.FC = () => {
  const { isFaceDown, permissionStatus, requestPermission } = useDeviceOrientation();
  const { triggerApp, clearTrigger } = useDeepLink();
  const [status, setStatus] = useState<SessionStatus>(SessionStatus.IDLE);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [intendedMinutes, setIntendedMinutes] = useState<number>(0);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showIntentionFlow, setShowIntentionFlow] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showShortcutsSetup, setShowShortcutsSetup] = useState(false);
  const [currentTriggerApp, setCurrentTriggerApp] = useState<string | null>(null);
  const [peaceScore, setPeaceScore] = useState(0);
  const [waitTimeConfig, setWaitTimeConfig] = useState(() => calculateWaitTime());

  // Wake lock during all active mindful states
  useWakeLock([
    SessionStatus.WAITING,
    SessionStatus.FOCUSING,
    SessionStatus.ACTIVE,
    SessionStatus.EXPIRED
  ].includes(status));

  // Initialize data from local storage + check onboarding
  useEffect(() => {
    const savedSessions = localStorage.getItem('flip_sessions');
    if (savedSessions) setSessions(JSON.parse(savedSessions));

    const savedScore = localStorage.getItem('flip_peace_score');
    if (savedScore) setPeaceScore(parseInt(savedScore));

    if (!isOnboardingComplete()) {
      setShowOnboarding(true);
    }
  }, []);

  // Handle deep link triggers — when opened from iOS Shortcut
  useEffect(() => {
    if (triggerApp && !showOnboarding && status === SessionStatus.IDLE) {
      setCurrentTriggerApp(triggerApp);
      setWaitTimeConfig(calculateWaitTime());
      setShowIntentionFlow(true);
      clearTrigger();
    }
  }, [triggerApp, showOnboarding, status]);

  // Sync peace score on change
  useEffect(() => {
    const checkScore = () => {
      const savedScore = localStorage.getItem('flip_peace_score');
      if (savedScore) setPeaceScore(parseInt(savedScore));
    };
    window.addEventListener('storage', checkScore);
    return () => window.removeEventListener('storage', checkScore);
  }, []);

  // Sensor logic for physical flipping
  useEffect(() => {
    if (isFaceDown && status === SessionStatus.WAITING) {
      setStatus(SessionStatus.FOCUSING);
      triggerImpactVibration();
    } else if (!isFaceDown && status === SessionStatus.FOCUSING) {
      setStatus(SessionStatus.FAILED);
      const timer = setTimeout(() => setStatus(SessionStatus.IDLE), 3000);
      return () => clearTimeout(timer);
    }
  }, [isFaceDown, status]);

  // Handle Presence Completion -> Transition to Intention Flow
  useEffect(() => {
    if (status === SessionStatus.COMPLETED && !activeSessionId) {
      const timer = setTimeout(() => {
        setStatus(SessionStatus.IDLE);
        setShowIntentionFlow(true);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [status, activeSessionId]);

  const handleSessionStart = (sessionId: string, duration: number) => {
    setActiveSessionId(sessionId);
    setIntendedMinutes(duration);
    setStatus(SessionStatus.ACTIVE);
    setShowIntentionFlow(false);
    setCurrentTriggerApp(null);
    triggerSuccessVibration();
  };

  const handleProductiveChoice = (alternativeId: string) => {
    const currentScore = parseInt(localStorage.getItem('flip_peace_score') || '0');
    const newScore = currentScore + 5;
    localStorage.setItem('flip_peace_score', newScore.toString());
    setPeaceScore(newScore);

    setShowIntentionFlow(false);
    setCurrentTriggerApp(null);
    triggerSuccessVibration();
  };

  const handleTimerExpire = useCallback(() => {
    setStatus(SessionStatus.EXPIRED);
    triggerImpactVibration();
  }, []);

  const handleFinishTotal = async (wasCanceled: boolean = false) => {
    if (activeSessionId) {
      await endSession({
        sessionId: activeSessionId,
        actualMinutes: wasCanceled ? 0 : intendedMinutes
      });

      const savedSessions = localStorage.getItem('flip_sessions');
      if (savedSessions) setSessions(JSON.parse(savedSessions));

      const savedScore = localStorage.getItem('flip_peace_score');
      if (savedScore) setPeaceScore(parseInt(savedScore));
    }

    setActiveSessionId(null);
    setStatus(SessionStatus.IDLE);
  };

  const handleReFlip = () => {
    setWaitTimeConfig(calculateWaitTime());
    setStatus(SessionStatus.WAITING);
    triggerImpactVibration();
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    triggerSuccessVibration();
  };

  const trackedApps = getTrackedApps();
  const hasTrackedApps = trackedApps.length > 0;

  return (
    <div className="min-h-screen bg-[#0c0a09] text-zinc-100 flex flex-col p-6 max-w-md mx-auto relative overflow-hidden transition-colors duration-700">

      {/* Onboarding Flow */}
      <AnimatePresence>
        {showOnboarding && (
          <OnboardingFlow onComplete={handleOnboardingComplete} />
        )}
      </AnimatePresence>

      {/* Shortcuts Setup */}
      <AnimatePresence>
        {showShortcutsSetup && (
          <ShortcutsSetup onClose={() => setShowShortcutsSetup(false)} />
        )}
      </AnimatePresence>

      {/* Active Timer Pill Overlay */}
      <AnimatePresence>
        {status === SessionStatus.ACTIVE && (
          <ActiveTimerOverlay
            intendedMinutes={intendedMinutes}
            onExpire={handleTimerExpire}
          />
        )}
      </AnimatePresence>

      {/* Expired Blocking Screen */}
      <AnimatePresence>
        {status === SessionStatus.EXPIRED && (
          <ExpiredOverlay
            onContinue={handleReFlip}
            onClose={() => handleFinishTotal(false)}
          />
        )}
      </AnimatePresence>

      {/* App Header */}
      <AnimatePresence>
        {(status === SessionStatus.IDLE || status === SessionStatus.ACTIVE) && !showIntentionFlow && !showOnboarding && !showShortcutsSetup && (
          <motion.header
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={gentle}
            className="flex justify-between items-center mb-16 py-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-[#EAB308]/90 rounded-full flex items-center justify-center">
                <Zap className="w-4 h-4 text-black" fill="black" />
              </div>
              <h1 className="text-xl font-serif font-bold tracking-tight text-white/90">Flip</h1>
            </div>
            <button
              onClick={() => setShowShortcutsSetup(true)}
              className="p-2 rounded-full hover:bg-zinc-800/40 transition-colors duration-300"
            >
              <Settings className="w-5 h-5 text-zinc-600" />
            </button>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Main UI State Machine */}
      <main className="flex-1 flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">

          {/* Landing State */}
          {status === SessionStatus.IDLE && !showIntentionFlow && !showOnboarding && !showShortcutsSetup && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={gentle}
              className="w-full space-y-14"
            >
              <div className="text-center space-y-4">
                <h2 className="text-[32px] font-serif font-bold text-white leading-snug">Keer terug<br/>naar jezelf.</h2>
                <p className="text-zinc-500 text-[15px]">Draai je telefoon om voor een focus-cyclus.</p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <button
                  onClick={() => {
                    setWaitTimeConfig(calculateWaitTime());
                    if (permissionStatus !== 'granted') {
                      requestPermission().then(granted => {
                        if (granted) setStatus(SessionStatus.WAITING);
                      });
                    } else {
                      setStatus(SessionStatus.WAITING);
                    }
                  }}
                  className="w-full max-w-[260px] bg-[#EAB308] text-black font-semibold py-4 rounded-full text-[16px] hover:bg-[#d9a406] transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 gold-glow"
                >
                  Start Focus <ChevronRight className="w-4 h-4" />
                </button>

                {/* App protection button */}
                <button
                  onClick={() => setShowShortcutsSetup(true)}
                  className="flex items-center gap-2 text-zinc-600 text-[13px] hover:text-zinc-400 transition-colors duration-300"
                >
                  <Shield className="w-3.5 h-3.5" />
                  {hasTrackedApps
                    ? `${trackedApps.length} apps beschermd`
                    : 'Stel app-bescherming in'
                  }
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4">
                <StatCard icon={Award} label="Peace Score" value={peaceScore} />
                <StatCard icon={ShieldCheck} label="Sessies" value={sessions.length} />
              </div>
            </motion.div>
          )}

          {/* Waiting for physical flip */}
          {status === SessionStatus.WAITING && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={gentle}
              className="flex flex-col items-center gap-10 text-center"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotateY: [0, 180, 0], y: [0, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="w-20 h-40 border-2 border-[#EAB308]/60 rounded-3xl bg-zinc-900/30 flex items-center justify-center"
                >
                  <Smartphone className="w-10 h-10 text-[#EAB308]/60" />
                </motion.div>
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-serif font-bold text-white">Draai nu om</h2>
                <p className="text-[#EAB308]/60 font-medium text-[15px]">Leg hem met het scherm naar beneden</p>
              </div>
            </motion.div>
          )}

          {/* Sandglass Active (Face Down) */}
          {status === SessionStatus.FOCUSING && (
            <motion.div
              key="focusing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center gap-12"
            >
              <Sandglass
                isFaceDown={isFaceDown}
                onComplete={() => setStatus(SessionStatus.COMPLETED)}
                durationInSeconds={waitTimeConfig.baseWaitSeconds}
              />
            </motion.div>
          )}

          {/* Presence Success Message */}
          {status === SessionStatus.COMPLETED && !activeSessionId && (
             <motion.div
               key="bridge-presence"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ duration: 0.6 }}
               className="text-center space-y-8"
             >
                <motion.div
                  animate={{ scale: [1, 1.03, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="w-20 h-20 bg-[#EAB308]/10 rounded-full flex items-center justify-center mx-auto"
                >
                   <CheckCircle2 className="w-9 h-9 text-[#EAB308]/70" />
                </motion.div>
                <h2 className="text-2xl font-serif text-white">Aanwezigheid bevestigd</h2>
                <p className="text-zinc-500 text-[14px]">Pak je telefoon op om je intentie in te stellen.</p>
             </motion.div>
          )}

          {/* Active Decoupled Session UI */}
          {status === SessionStatus.ACTIVE && (
            <motion.div
              key="active-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="text-center space-y-14"
            >
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="w-36 h-36 border-2 border-[#EAB308]/15 rounded-full flex items-center justify-center"
                >
                  <motion.div
                    animate={{ opacity: [0.4, 0.7, 0.4] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Clock className="w-14 h-14 text-[#EAB308]/50" />
                  </motion.div>
                </motion.div>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-serif text-white">Bewust losgekoppeld</h2>
                <p className="text-zinc-600 max-w-[260px] mx-auto text-[15px] leading-relaxed italic">
                  "Geluk is niet kant-en-klaar. Het komt van je eigen acties."
                </p>
              </div>

              <button
                onClick={() => handleFinishTotal(true)}
                className="text-zinc-700 text-[12px] font-medium uppercase tracking-widest hover:text-red-400/70 transition-colors duration-300"
              >
                Sessie afbreken
              </button>
            </motion.div>
          )}

          {/* Failure Feedback */}
          {status === SessionStatus.FAILED && (
            <motion.div
              key="failed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center text-center gap-8"
            >
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center">
                <XCircle className="w-10 h-10 text-red-400/60" />
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-serif font-bold text-white">Onderbroken</h2>
                <p className="text-zinc-500 text-[14px]">Verbinding verbroken. Probeer opnieuw.</p>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {/* Modal-style Intention Flow */}
        <AnimatePresence>
          {showIntentionFlow && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 z-[60] bg-[#0c0a09] flex items-center justify-center"
            >
              <IntentionFlow
                anonymousId="guest-1"
                onSessionStart={handleSessionStart}
                onProductiveChoice={handleProductiveChoice}
                suggestedDurations={waitTimeConfig.suggestedDurations}
                triggerApp={currentTriggerApp}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <AnimatePresence>
        {(status === SessionStatus.IDLE || status === SessionStatus.ACTIVE) && !showIntentionFlow && !showOnboarding && !showShortcutsSetup && (
          <motion.nav
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={gentle}
            className="mt-auto border-t border-zinc-800/30 pt-6 pb-2"
          >
            <div className="flex justify-around items-center">
              <button
                onClick={() => setStatus(SessionStatus.IDLE)}
                className={`flex flex-col items-center gap-1.5 transition-colors duration-300 ${status === SessionStatus.IDLE ? 'text-[#EAB308]/80' : 'text-zinc-700'}`}
              >
                <Clock className="w-5 h-5" />
                <span className="text-[10px] font-medium">FOCUS</span>
              </button>
              <button
                onClick={() => setShowShortcutsSetup(true)}
                className="flex flex-col items-center gap-1.5 text-zinc-700 hover:text-zinc-500 transition-colors duration-300"
              >
                <Shield className="w-5 h-5" />
                <span className="text-[10px] font-medium">APPS</span>
              </button>
              <button className="flex flex-col items-center gap-1.5 text-zinc-700 hover:text-zinc-500 transition-colors duration-300">
                <Award className="w-5 h-5" />
                <span className="text-[10px] font-medium">STATS</span>
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
