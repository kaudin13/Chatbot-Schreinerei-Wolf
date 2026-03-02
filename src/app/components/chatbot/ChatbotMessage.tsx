import { motion } from 'motion/react';
import type { Message, Language } from '../../types/chatbot';
import { translations } from '../../data/conversations';

interface ChatbotMessageProps {
  message: Message;
  isSpeaking?: boolean;
  language: Language;
}

export function ChatbotMessage({ message, isSpeaking, language }: ChatbotMessageProps) {
  const getText = (msg: Message) => {
    if (msg.key) {
      // try nested keys (e.g. 'windows.projectType')
      const parts = msg.key.split('.');
      if (parts.length === 2) {
        const [group, key] = parts;
        // @ts-ignore
        return translations[language]?.[group]?.[key] ?? (translations[language] as any)[msg.key] ?? msg.content ?? '';
      }
      // top-level key
      // @ts-ignore
      return (translations[language] as any)[msg.key] ?? msg.content ?? '';
    }
    return msg.content ?? '';
  };

  const getSubtext = (msg: Message) => {
    if (msg.subtextKey) {
      // @ts-ignore
      return (translations[language] as any)[msg.subtextKey] ?? msg.subtext ?? undefined;
    }
    return msg.subtext ?? undefined;
  };

  if (message.type === 'bot') {
    const content = getText(message);
    const subtext = getSubtext(message);
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex gap-3 mb-4"
      >
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#d4a645] to-[#b8922f] flex items-center justify-center text-base shadow-md">🐺</div>
          {isSpeaking && (
            <motion.div
              className="absolute -right-1 -top-1 w-3 h-3 bg-[#d4a645] rounded-full"
              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </div>

        <div className="flex-1 max-w-[85%]">
          <div className="bg-white rounded-2xl rounded-tl-sm px-5 py-3.5 shadow-sm border border-gray-100">
            <p className="text-[#2d2d2d] font-medium leading-relaxed">{content}</p>
            {subtext && <p className="text-sm text-gray-500 mt-1.5">{subtext}</p>}
          </div>
        </div>
      </motion.div>
    );
  }

  // User message
  const userText = getText(message);
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="flex justify-end mb-4">
      <div className="bg-gradient-to-br from-[#2d2d2d] to-[#3d3d3d] text-white rounded-2xl rounded-tr-sm px-5 py-3.5 shadow-md max-w-[85%]">
        <p className="leading-relaxed">{userText}</p>
      </div>
    </motion.div>
  );
}
