import { ArrowLeft, Volume2, VolumeX, X } from 'lucide-react';
import type { Language } from '../../types/chatbot';
import { motion } from 'motion/react';
import { translations } from '../../data/conversations';

interface ChatbotHeaderProps {
  language: Language;
  ttsEnabled: boolean;
  onLanguageToggle: () => void;
  onTtsToggle: () => void;
  onBack?: () => void;
  onClose: () => void;
  showBack?: boolean;
}

export function ChatbotHeader({
  language,
  ttsEnabled,
  onLanguageToggle,
  onTtsToggle,
  onBack,
  onClose,
  showBack = false,
}: ChatbotHeaderProps) {
  return (
    <div className="flex items-center justify-between px-6 py-4 bg-[#2d2d2d] text-white border-b border-[#3d3d3d]">
      <div className="flex items-center gap-3">
        {showBack && onBack && (
          <button
            onClick={onBack}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        
        {/* Wolf Avatar */}
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#d4a645] to-[#b8922f] flex items-center justify-center text-xl font-bold shadow-lg">
            🐺
          </div>
        </div>
        
        <div>
          <h2 className="text-lg font-semibold">{translations[language].headerTitle}</h2>
          <p className="text-xs text-gray-300">{translations[language].headerSubtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* TTS Toggle */}
          <button
            onClick={onTtsToggle}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            aria-label={ttsEnabled ? (translations[language].disableTts ?? 'Disable TTS') : (translations[language].enableTts ?? 'Enable TTS')}
          >
          {ttsEnabled ? (
            <Volume2 className="w-5 h-5 text-[#d4a645]" />
          ) : (
            <VolumeX className="w-5 h-5" />
          )}
        </button>

        {/* Language Toggle */}
        <button
          onClick={onLanguageToggle}
          className="px-3 py-1.5 hover:bg-white/10 rounded-lg transition-colors text-sm font-medium"
        >
          <span className={language === 'DE' ? 'text-[#d4a645]' : 'text-gray-400'}>
            DE
          </span>
          <span className="mx-1 text-gray-500">|</span>
          <span className={language === 'EN' ? 'text-[#d4a645]' : 'text-gray-400'}>
            EN
          </span>
        </button>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors ml-1"
          aria-label={translations[language].close ?? 'Close'}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
