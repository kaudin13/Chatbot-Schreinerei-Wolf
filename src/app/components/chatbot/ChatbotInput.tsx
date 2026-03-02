import { motion } from 'motion/react';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Language } from '../../types/chatbot';

interface ChatbotInputProps {
  type: 'text' | 'number' | 'email' | 'tel';
  placeholder: string;
  onSubmit: (value: string) => void;
  required?: boolean;
  language?: Language;
}

export function ChatbotInput({ type, placeholder, onSubmit, required = false }: ChatbotInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() || !required) {
      onSubmit(value.trim());
      setValue('');
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="mt-4 mb-6"
    >
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="w-full px-5 py-4 pr-14 bg-white border-2 border-gray-200 rounded-xl text-[#2d2d2d] placeholder:text-gray-400 focus:outline-none focus:border-[#d4a645] focus:ring-2 focus:ring-[#d4a645] focus:ring-offset-2 transition-all"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-gradient-to-br from-[#d4a645] to-[#b8922f] text-white rounded-lg hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          disabled={required && !value.trim()}
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </motion.form>
  );
}
