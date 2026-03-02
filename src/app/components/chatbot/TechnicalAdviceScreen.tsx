import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { AdviceAccordion } from './AdviceAccordion';
import type { Language } from '../../types/chatbot';

interface AdviceSection {
  id: string;
  title: string;
  items: Array<{
    subtitle: string;
    content: string;
  }>;
}

interface TechnicalAdviceData {
  headline: string;
  sections: AdviceSection[];
}

interface TechnicalAdviceScreenProps {
  windowsData: TechnicalAdviceData;
  doorsData: TechnicalAdviceData;
  onStartInquiry: (type: 'windows' | 'doors') => void;
  ttsEnabled?: boolean;
  language: Language;
}

export function TechnicalAdviceScreen({ 
  windowsData, 
  doorsData, 
  onStartInquiry,
  ttsEnabled,
  language,
}: TechnicalAdviceScreenProps) {
  const [selectedType, setSelectedType] = useState<'windows' | 'doors' | null>(null);
  const [speakingSectionId, setSpeakingSectionId] = useState<string | null>(null);

  const handleSectionExpand = (sectionId: string) => {
    if (ttsEnabled) {
      setSpeakingSectionId(sectionId);
      // Simulate TTS - in real implementation, trigger actual TTS here
      setTimeout(() => {
        setSpeakingSectionId(null);
      }, 2000);
    }
  };

  const translations = {
    DE: {
      question: 'Wie können wir Ihnen helfen?',
      windowsButton: 'Fenster-Beratung',
      doorsButton: 'Türen-Beratung',
      startInquiry: 'Anfrage starten',
      backToSelection: 'Zurück zur Auswahl',
    },
    EN: {
      question: 'How can we help you?',
      windowsButton: 'Windows Advice',
      doorsButton: 'Doors Advice',
      startInquiry: 'Start Inquiry',
      backToSelection: 'Back to Selection',
    },
  };

  const t = translations[language];

  // Selection screen
  if (!selectedType) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="mt-4 mb-6"
      >
        {/* Selection Options */}
        <div className="grid grid-cols-1 gap-3">
          <motion.button
            onClick={() => setSelectedType('windows')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative px-6 py-5 bg-white border-2 border-gray-200 rounded-xl text-left transition-all duration-200 hover:border-[#d4a645] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#d4a645] focus:ring-offset-2"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🪟</span>
              <span className="font-semibold text-[#2d2d2d] group-hover:text-[#d4a645] transition-colors">
                {t.windowsButton}
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#d4a645]/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </motion.button>

          <motion.button
            onClick={() => setSelectedType('doors')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative px-6 py-5 bg-white border-2 border-gray-200 rounded-xl text-left transition-all duration-200 hover:border-[#d4a645] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#d4a645] focus:ring-offset-2"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🚪</span>
              <span className="font-semibold text-[#2d2d2d] group-hover:text-[#d4a645] transition-colors">
                {t.doorsButton}
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#d4a645]/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </motion.button>
        </div>
      </motion.div>
    );
  }

  // Advice content screen
  const currentData = selectedType === 'windows' ? windowsData : doorsData;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mt-4 mb-6"
    >
      {/* Headline */}
      <div className="bg-gradient-to-r from-[#2d2d2d] to-[#3d3d3d] text-white rounded-xl px-5 py-4 mb-6">
        <h3 className="text-lg font-bold">{currentData.headline}</h3>
      </div>

      {/* Accordion Sections */}
      <AdviceAccordion 
        sections={currentData.sections}
        onSectionExpand={handleSectionExpand}
        isSpeaking={ttsEnabled}
        speakingSectionId={speakingSectionId}
      />

      {/* CTA Button */}
      <motion.button
        onClick={() => {
          if (!selectedType) return;
          onStartInquiry(selectedType);
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-6 px-6 py-5 bg-gradient-to-r from-[#d4a645] to-[#b8922f] text-white font-bold text-lg rounded-xl hover:shadow-2xl transition-all duration-200 flex items-center justify-center gap-3"
      >
        {t.startInquiry}
        <ArrowRight className="w-6 h-6" />
      </motion.button>

      {/* Back to selection button */}
      <motion.button
        onClick={() => setSelectedType(null)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="w-full mt-3 px-6 py-3 text-gray-600 hover:text-[#2d2d2d] font-medium rounded-xl hover:bg-gray-50 transition-all duration-200"
      >
        ← {t.backToSelection}
      </motion.button>
    </motion.div>
  );
}
