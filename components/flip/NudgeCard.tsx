
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { ProductiveAlternative } from '../../types';

interface NudgeCardProps {
  alternative: ProductiveAlternative;
  onSelect: (id: string) => void;
  index: number;
}

export const NudgeCard: React.FC<NudgeCardProps> = ({ alternative, onSelect, index }) => {
  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.12, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={() => onSelect(alternative.id)}
      className="w-full bg-[#EAB308]/[0.07] border border-[#EAB308]/20 rounded-2xl p-5 flex items-center gap-4 hover:bg-[#EAB308]/[0.12] hover:border-[#EAB308]/35 transition-all duration-300 active:scale-[0.98] group"
    >
      <div className="w-13 h-13 bg-[#EAB308]/10 rounded-2xl flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform duration-300">
        <span className="p-2.5">{alternative.emoji}</span>
      </div>
      <div className="text-left flex-1 min-w-0">
        <span className="text-[15px] font-semibold text-white block leading-snug">{alternative.label}</span>
        <span className="text-[13px] text-zinc-500 leading-snug">{alternative.description}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-[#EAB308]/40 shrink-0 group-hover:text-[#EAB308]/70 transition-colors duration-300" />
    </motion.button>
  );
};
