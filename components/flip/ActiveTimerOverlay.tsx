
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Timer } from 'lucide-react';

interface ActiveTimerOverlayProps {
  intendedMinutes: number;
  onExpire: () => void;
}

export const ActiveTimerOverlay: React.FC<ActiveTimerOverlayProps> = ({ intendedMinutes, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState(intendedMinutes * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      onExpire();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onExpire]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 20, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      className="fixed top-0 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="bg-black/70 backdrop-blur-xl border border-zinc-800/60 px-6 py-2.5 rounded-full flex items-center gap-3 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <Timer className="w-3.5 h-3.5 text-[#EAB308]/70" />
        </motion.div>
        <span className="text-white/90 font-mono font-medium tracking-wider text-sm">
          {formatTime(timeLeft)}
        </span>
      </div>
    </motion.div>
  );
};
