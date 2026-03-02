import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';

interface ConfirmationMessageProps {
  language: 'DE' | 'EN';
}

export function ConfirmationMessage({ language }: ConfirmationMessageProps) {
  const content = {
    DE: {
      title: 'Thank you!',
      message: 'Your inquiry has been sent successfully.\nWe will contact you shortly.',
      subtext: '',
    },
    EN: {
      title: 'Thank you!',
      message: 'Your inquiry has been sent successfully.\nWe will contact you shortly.',
      subtext: '',
    },
  };

  const text = content[language];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-12 px-6 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="mb-6"
      >
        <div className="w-20 h-20 bg-gradient-to-br from-[#d4a645] to-[#b8922f] rounded-full flex items-center justify-center shadow-xl">
          <CheckCircle2 className="w-12 h-12 text-white" />
        </div>
      </motion.div>

      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-2xl font-bold text-[#2d2d2d] mb-3"
      >
        {text.title}
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-gray-700 leading-relaxed mb-2 max-w-md"
      >
        {text.message}
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-sm text-gray-500"
      >
        {text.subtext}
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-8 flex items-center gap-2 text-[#d4a645]"
      >
        <div className="w-2 h-2 bg-[#d4a645] rounded-full animate-pulse" />
        <div className="w-2 h-2 bg-[#d4a645] rounded-full animate-pulse delay-100" style={{ animationDelay: '0.1s' }} />
        <div className="w-2 h-2 bg-[#d4a645] rounded-full animate-pulse delay-200" style={{ animationDelay: '0.2s' }} />
      </motion.div>
    </motion.div>
  );
}
