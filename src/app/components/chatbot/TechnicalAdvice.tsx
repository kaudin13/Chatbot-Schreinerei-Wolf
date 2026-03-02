import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface TechnicalAdviceProps {
  content: {
    headline: string;
    sections: Array<{
      title: string;
      points: string[];
    }>;
  };
  onStartInquiry: () => void;
}

export function TechnicalAdvice({ content, onStartInquiry }: TechnicalAdviceProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mt-4 mb-6"
    >
      {/* Headline */}
      <div className="bg-gradient-to-r from-[#2d2d2d] to-[#3d3d3d] text-white rounded-xl px-6 py-4 mb-6">
        <h3 className="text-xl font-bold">{content.headline}</h3>
      </div>

      {/* Content Sections */}
      <div className="space-y-6">
        {content.sections.map((section, index) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 + index * 0.1 }}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="bg-gradient-to-r from-[#d4a645]/10 to-transparent px-6 py-3 border-b border-gray-100">
              <h4 className="font-bold text-[#2d2d2d]">{section.title}</h4>
            </div>
            <div className="px-6 py-4">
              <ul className="space-y-3">
                {section.points.map((point, idx) => (
                  <li key={idx} className="flex gap-3 text-gray-700">
                    <span className="text-[#d4a645] font-bold mt-0.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>

      {/* CTA Button */}
      <motion.button
        onClick={onStartInquiry}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 + content.sections.length * 0.1 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-8 px-6 py-5 bg-gradient-to-r from-[#d4a645] to-[#b8922f] text-white font-bold text-lg rounded-xl hover:shadow-2xl transition-all duration-200 flex items-center justify-center gap-3"
      >
        Anfrage starten
        <ArrowRight className="w-6 h-6" />
      </motion.button>
    </motion.div>
  );
}
