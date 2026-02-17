
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SandglassProps {
  isFaceDown: boolean;
  onComplete: () => void;
  durationInSeconds?: number;
}

export const Sandglass: React.FC<SandglassProps> = ({ 
  isFaceDown, 
  onComplete, 
  durationInSeconds = 20 
}) => {
  const [progress, setProgress] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const requestRef = useRef<number | null>(null);

  const animate = (time: number) => {
    if (startTimeRef.current === null) {
      startTimeRef.current = time;
    }
    
    const elapsed = (time - startTimeRef.current) / 1000;
    const currentProgress = Math.min((elapsed / durationInSeconds) * 100, 100);
    
    setProgress(currentProgress);

    if (currentProgress < 100) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    if (isFaceDown) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      // Reset if not face down
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      startTimeRef.current = null;
      setProgress(0);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isFaceDown]);

  return (
    <div className="flex flex-col items-center justify-center w-64 h-80 relative">
      {/* Container SVG */}
      <svg width="160" height="240" viewBox="0 0 160 240" className="drop-shadow-2xl">
        {/* Frame / Glass */}
        <path 
          d="M10 10 L150 10 L150 20 L80 120 L150 220 L150 230 L10 230 L10 220 L80 120 L10 20 Z" 
          fill="none" 
          stroke="#3f3f46" 
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Top Sand (Empties) */}
        <mask id="topMask">
          <path d="M20 20 L140 20 L80 120 Z" fill="white" />
        </mask>
        <motion.rect 
          mask="url(#topMask)"
          x="20" 
          y="20" 
          width="120" 
          height="100" 
          fill="#EAB308" 
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 1 - progress / 100 }}
          style={{ originY: 1 }}
          className="opacity-80"
        />

        {/* Bottom Sand (Fills) */}
        <mask id="bottomMask">
          <path d="M80 120 L140 220 L20 220 Z" fill="white" />
        </mask>
        <motion.rect 
          mask="url(#bottomMask)"
          x="20" 
          y="120" 
          width="120" 
          height="100" 
          fill="#EAB308" 
          initial={{ scaleY: 0 }}
          animate={{ scaleY: progress / 100 }}
          style={{ originY: 1 }}
          className="opacity-80 gold-glow"
        />

        {/* Falling Sand Stream */}
        <AnimatePresence>
          {isFaceDown && progress < 100 && (
            <motion.rect 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              x="79" 
              y="110" 
              width="2" 
              height="110" 
              fill="#EAB308" 
              className="gold-glow"
            />
          )}
        </AnimatePresence>
      </svg>
      
      <div className="mt-8 text-center">
        <div className="text-zinc-600 text-[11px] uppercase tracking-widest font-medium mb-2">Even geduld</div>
        <div className="text-2xl font-mono font-medium text-white/80">
          {Math.ceil(durationInSeconds * (1 - progress / 100))}s
        </div>
      </div>
    </div>
  );
};
