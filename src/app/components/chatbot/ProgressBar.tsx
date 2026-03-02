import { motion } from 'motion/react';
import type { Language } from '../../types/chatbot';

interface ProgressBarProps {
  current: number;
  total: number;
  language?: Language;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const progress = (current / total) * 100;

  return (
    <div className="h-1 bg-gray-200 relative overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-[#d4a645] to-[#e8b84f]"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />
    </div>
  );
}
