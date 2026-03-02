import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface AdviceItem {
  subtitle: string;
  content: string;
}

interface AdviceSection {
  id: string;
  title: string;
  items: AdviceItem[];
}

interface AdviceAccordionProps {
  sections: AdviceSection[];
  onSectionExpand?: (sectionId: string) => void;
  isSpeaking?: boolean;
  speakingSectionId?: string | null;
}

export function AdviceAccordion({ 
  sections, 
  onSectionExpand,
  isSpeaking,
  speakingSectionId,
}: AdviceAccordionProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
      onSectionExpand?.(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <div className="space-y-3 mt-4 mb-6">
      {sections.map((section, index) => {
        const isExpanded = expandedSections.has(section.id);
        const isCurrentlySpeaking = isSpeaking && speakingSectionId === section.id;

        return (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#d4a645] transition-colors"
          >
            {/* Section Header */}
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left group"
            >
              <div className="flex items-center gap-3 flex-1">
                {/* Wolf Avatar - appears when expanded */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="relative flex-shrink-0"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#d4a645] to-[#b8922f] flex items-center justify-center text-sm shadow-md">
                        🐺
                      </div>
                      
                      {/* TTS Speaking Indicator */}
                      {isCurrentlySpeaking && (
                        <motion.div
                          className="absolute -right-0.5 -top-0.5 w-2.5 h-2.5 bg-[#d4a645] rounded-full"
                          animate={{
                            scale: [1, 1.3, 1],
                            opacity: [1, 0.7, 1],
                          }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <span className="font-semibold text-[#2d2d2d] group-hover:text-[#d4a645] transition-colors">
                  {section.title}
                </span>
              </div>

              {/* Arrow Icon */}
              <motion.div
                animate={{ rotate: isExpanded ? 90 : 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#d4a645] transition-colors" />
              </motion.div>
            </button>

            {/* Section Content */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 space-y-4 border-t border-gray-100 pt-4">
                    {section.items.map((item, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.05 }}
                        className="pl-4 border-l-2 border-[#d4a645]/30"
                      >
                        <h4 className="font-medium text-[#2d2d2d] mb-1.5 text-sm">
                          {item.subtitle}
                        </h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {item.content}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
