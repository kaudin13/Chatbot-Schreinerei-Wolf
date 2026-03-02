import { motion } from 'motion/react';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { FormData, Language } from '../../types/chatbot';
import { translations } from '../../data/conversations';

interface ContactField {
  name: keyof FormData;
  label: string;
  labelKey?: string;
  type: 'text' | 'number' | 'email' | 'tel';
  placeholder: string;
  placeholderKey?: string;
  required: boolean;
}

interface ChatbotContactProps {
  fields: ContactField[];
  onSubmit: (data: Partial<FormData>) => void;
  language?: Language;
}

export function ChatbotContact({ fields, onSubmit, language = 'DE' }: ChatbotContactProps) {
  const [formData, setFormData] = useState<Partial<FormData>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    const allRequiredFieldsFilled = fields
      .filter((f) => f.required)
      .every((f) => formData[f.name]?.trim());

    if (allRequiredFieldsFilled) {
      onSubmit(formData);
    }
  };

  const handleChange = (name: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isValid = fields
    .filter((f) => f.required)
    .every((f) => formData[f.name]?.trim());

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="mt-4 mb-6 space-y-4"
    >
      {fields.map((field, index) => (
        <motion.div
          key={field.name}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 + index * 0.05 }}
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {field.labelKey ? ((translations as any)[language]?.[field.labelKey as any] ?? field.label) : field.label}
            {field.required && <span className="text-[#d4a645] ml-1">*</span>}
          </label>
          <input
            type={field.type}
            value={formData[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            placeholder={field.placeholderKey ? ((translations as any)[language]?.[field.placeholderKey as any] ?? field.placeholder) : field.placeholder}
            required={field.required}
            className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-[#2d2d2d] placeholder:text-gray-400 focus:outline-none focus:border-[#d4a645] focus:ring-2 focus:ring-[#d4a645] focus:ring-offset-2 transition-all"
          />
        </motion.div>
      ))}

      <motion.button
        type="submit"
        disabled={!isValid}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 + fields.length * 0.05 }}
        whileHover={isValid ? { scale: 1.02 } : {}}
        whileTap={isValid ? { scale: 0.98 } : {}}
        className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-[#d4a645] to-[#b8922f] text-white font-semibold rounded-xl hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none flex items-center justify-center gap-2"
      >
        {translations[language].continueButton}
        <ArrowRight className="w-5 h-5" />
      </motion.button>
    </motion.form>
  );
}
