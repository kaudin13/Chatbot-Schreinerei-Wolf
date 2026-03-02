import { motion } from 'motion/react';
import type { StepOption, Language } from '../../types/chatbot';

interface ChatbotOptionsProps {
  options: StepOption[];
  onSelect: (option: StepOption) => void;
  columns?: 1 | 2;
  language?: Language;
}

export function ChatbotOptions({ options, onSelect, columns = 2 }: ChatbotOptionsProps) {
  const gridClass = columns === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className={`grid ${gridClass} gap-3 mt-4 mb-6`}
    >
      {options.map((option, index) => (
        <motion.button
          key={option.value}
          onClick={() => onSelect(option)}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="group relative px-5 py-4 bg-white border-2 border-gray-200 rounded-xl text-left transition-all duration-200 hover:border-[#d4a645] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#d4a645] focus:ring-offset-2"
        >
          <span className="font-medium text-[#2d2d2d] group-hover:text-[#d4a645] transition-colors">
            {option.label}
          </span>
          
          {/* Hover accent */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#d4a645]/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </motion.button>
      ))}
    </motion.div>
  );
}
