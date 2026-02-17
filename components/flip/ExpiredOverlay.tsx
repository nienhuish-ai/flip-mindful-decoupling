
import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Smartphone, Power } from 'lucide-react';

interface ExpiredOverlayProps {
  onContinue: () => void;
  onClose: () => void;
}

export const ExpiredOverlay: React.FC<ExpiredOverlayProps> = ({ onContinue, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[100] bg-[#0c0a09] flex flex-col items-center justify-center p-8"
    >
      {/* Subtle pulsing border */}
      <motion.div
        animate={{
          boxShadow: [
            "0 0 0 1px rgba(234, 179, 8, 0)",
            "0 0 0 1px rgba(234, 179, 8, 0.15)",
            "0 0 0 1px rgba(234, 179, 8, 0)"
          ]
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-5 rounded-[2rem] pointer-events-none"
      />

      <div className="text-center space-y-12 max-w-xs relative">
        <div className="flex justify-center">
          <motion.div
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="w-20 h-20 bg-[#EAB308]/10 rounded-full flex items-center justify-center"
          >
            <Clock className="w-9 h-9 text-[#EAB308]/70" />
          </motion.div>
        </div>

        <div className="space-y-4">
          <h2 className="text-3xl font-serif font-bold text-white">Tijd is om</h2>
          <p className="text-zinc-500 text-[15px] leading-relaxed">
            Je bewuste moment is voorbij. Wil je nog even doorgaan?
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={onContinue}
            className="w-full bg-[#EAB308] text-black font-semibold py-4 rounded-2xl text-[16px] flex items-center justify-center gap-3 active:scale-[0.98] transition-all duration-300"
          >
            <Smartphone className="w-5 h-5" />
            Flip om door te gaan
          </button>

          <button
            onClick={onClose}
            className="w-full bg-zinc-900/60 text-zinc-400 font-medium py-3.5 rounded-2xl text-[15px] flex items-center justify-center gap-3 active:scale-[0.98] transition-all duration-300 border border-zinc-800/60 hover:bg-zinc-800/40"
          >
            <Power className="w-4 h-4" />
            Afsluiten
          </button>
        </div>
      </div>

      <p className="absolute bottom-12 text-[10px] uppercase tracking-[0.2em] text-zinc-700 font-medium">
        Bewustzijn is een keuze
      </p>
    </motion.div>
  );
};
