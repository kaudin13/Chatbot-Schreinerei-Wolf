import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { ChatbotHeader } from './ChatbotHeader';
import { ChatbotMessage } from './ChatbotMessage';
import { ChatbotOptions } from './ChatbotOptions';
import { ChatbotInput } from './ChatbotInput';
import { ProgressBar } from './ProgressBar';
import { ChatbotContact } from './ChatbotContact';
import { ChatbotUpload } from './ChatbotUpload';
import { TechnicalAdvice } from './TechnicalAdvice';
import { ConfirmationMessage } from './ConfirmationMessage';
import { TechnicalAdviceScreen } from './TechnicalAdviceScreen';
import type {
  ChatbotState,
  Message,
  ConversationFlow,
  ConversationStep,
  Language,
  FormData,
  StepOption,
  UploadedFile,
} from '../../types/chatbot';
import { translations, windowsFlow, doorsFlow, technicalAdviceContent } from '../../data/conversations';
import { windowsAdviceData, doorsAdviceData } from '../../data/technicalAdviceData';

export function ChatbotWidget() {
  const [state, setState] = useState<ChatbotState>({
    isOpen: false,
    currentFlow: null,
    currentStep: 0,
    // language moved to dedicated state below
    ttsEnabled: false,
    isSpeaking: false,
    messages: [],
    formData: {},
    uploadedFiles: [],
  });
  const [language, setLanguage] = useState<Language>('DE');
  // Canonical uploaded files state lifted from ChatbotUpload
  const [selectedFiles, setSelectedFiles] = useState<UploadedFile[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [showDimensionsInput, setShowDimensionsInput] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages]);

  const addMessage = (content: string, type: 'bot' | 'user', subtext?: string) => {
    const message: Message = {
      id: Math.random().toString(36).substring(7),
      type,
      content,
      subtext,
      timestamp: new Date(),
    };
    setState((prev) => ({ ...prev, messages: [...prev.messages, message] }));
  };

  const handleOpen = () => {
    setState((prev) => ({ ...prev, isOpen: true }));
    if (state.messages.length === 0) {
      setTimeout(() => {
        addMessage(
          translations[language].greeting,
          'bot',
          translations[language].greetingSubtext
        );
      }, 300);
    }
  };

  const handleClose = () => {
    setState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleLanguageToggle = () => {
    setLanguage((l) => (l === 'DE' ? 'EN' : 'DE'));
    // When language changes, re-render current step by re-displaying current question
    const currentSteps = getCurrentFlow();
    const currentStepData = currentSteps[state.currentStep];
    if (currentStepData) {
      // Add the (same) question so UI updates and TTS can re-speak in new language
      setTimeout(() => {
        const { question, subtext } = resolveStepText(currentStepData);
        addMessage(question, 'bot', subtext);
      }, 200);
    }
  };

  const handleTtsToggle = () => {
    setState((prev) => ({ ...prev, ttsEnabled: !prev.ttsEnabled }));
  };

  const handleFlowSelection = (flow: ConversationFlow) => {
    setState((prev) => ({
      ...prev,
      currentFlow: flow,
      currentStep: 0,
    }));

    // Add user message
    const flowLabels = {
      windows: translations[language].windowsLabel || (translations[language] as any).windows,
      doors: translations[language].doorsLabel || (translations[language] as any).doors,
      'technical-advice': translations[language].technicalAdvice,
    };
    
    if (flow) {
      addMessage(flowLabels[flow], 'user');
    }

    // For technical advice, show info content
    if (flow === 'technical-advice') {
      // Will be handled by rendering logic
      return;
    }

    // Start the conversation flow
    setTimeout(() => {
      const steps = flow === 'windows' ? windowsFlow : doorsFlow;
      if (steps[0]) {
        const { question, subtext } = resolveStepText(steps[0]);
        addMessage(question, 'bot', subtext);
      }
    }, 500);
  };

  const getCurrentFlow = (): ConversationStep[] => {
    if (state.currentFlow === 'windows') return windowsFlow;
    if (state.currentFlow === 'doors') return doorsFlow;
    return [];
  };

  const handleOptionSelect = (option: StepOption) => {
    const currentSteps = getCurrentFlow();
    const currentStepData = currentSteps[state.currentStep];

    // Add user message
    addMessage(option.label, 'user');

    // Update form data
    const fieldName = option.fieldName || currentStepData.fieldName;
    if (fieldName) {
      setState((prev) => ({
        ...prev,
        formData: { ...prev.formData, [fieldName]: option.value },
      }));
    }

    // Handle dimensions known logic
    if (currentStepData.id.includes('dimensions') && currentStepData.id.includes('known')) {
      if (option.value === 'Yes') {
        setShowDimensionsInput(true);
      } else {
        setShowDimensionsInput(false);
        moveToNextStep();
        return;
      }
    }

    moveToNextStep();
  };

  const handleInputSubmit = (value: string) => {
    const currentSteps = getCurrentFlow();
    const currentStepData = currentSteps[state.currentStep];

    // Add user message
    addMessage(value || translations[language].optional, 'user');

    // Update form data
    if (currentStepData.fieldName && value) {
      setState((prev) => ({
        ...prev,
        formData: { ...prev.formData, [currentStepData.fieldName!]: value },
      }));
    }

    // If this was dimensions input, reset flag
    if (currentStepData.id.includes('dimensions-input')) {
      setShowDimensionsInput(false);
    }

    moveToNextStep();
  };

  // Text-to-speech helpers
  const lastSpokenId = useRef<string | null>(null);

  function speak(text: string, lang: Language) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // ignore
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const selectedVoice =
      lang === 'DE'
        ? voices.find((v) => v.lang.includes('de'))
        : voices.find((v) => v.lang.includes('en'));

    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.lang = lang === 'DE' ? 'de-DE' : 'en-US';

    utterance.onstart = () => {
      setState((prev) => ({ ...prev, isSpeaking: true }));
    };
    utterance.onend = () => {
      setState((prev) => ({ ...prev, isSpeaking: false }));
    };

    window.speechSynthesis.speak(utterance);
  }

  // Initialize voices so getVoices() populates
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }, []);

  // Speak last bot message when it changes
  useEffect(() => {
    if (!state.ttsEnabled) return;
    const msgs = state.messages || [];
    const lastBot = [...msgs].reverse().find((m) => m.type === 'bot');
    if (lastBot && lastBot.id !== lastSpokenId.current && lastBot.content) {
      lastSpokenId.current = lastBot.id;
      speak(lastBot.content, language);
    }
  }, [state.messages, state.ttsEnabled, language]);

  const handleContactSubmit = (data: Partial<FormData>) => {
    // Add user message
    addMessage(translations[language].contactSubmitted, 'user');

    // Update form data
    setState((prev) => ({
      ...prev,
      formData: { ...prev.formData, ...data },
    }));

    moveToNextStep();
  };

  const handleUploadSubmit = (files?: UploadedFile[]) => {
    const filesToUse = files ?? [];

    // Add user message
    const message = filesToUse.length > 0
      ? `${filesToUse.length} ${filesToUse.length === 1 ? translations[language].file : translations[language].files} ${translations[language].continueButton}`
      : (translations[language].noFilesUploaded ?? 'No files uploaded');
    addMessage(message, 'user');

    // Keep canonical selected files in parent state
    setSelectedFiles(filesToUse);

    // Submit to backend email endpoint. Pass files explicitly to avoid race on setState.
    sendInquiry(filesToUse);
  };

  const moveToNextStep = () => {
    const currentSteps = getCurrentFlow();
    const nextStep = state.currentStep + 1;

    // Skip dimensions input if not needed
    if (currentSteps[nextStep]?.id.includes('dimensions-input') && !showDimensionsInput) {
      const skipStep = nextStep + 1;
      if (skipStep < currentSteps.length) {
        setState((prev) => ({ ...prev, currentStep: skipStep }));
        setTimeout(() => {
          const { question, subtext } = resolveStepText(currentSteps[skipStep]);
          addMessage(question, 'bot', subtext);
        }, 500);
      }
      return;
    }

    if (nextStep < currentSteps.length) {
      setState((prev) => ({ ...prev, currentStep: nextStep }));
      setTimeout(() => {
        const { question, subtext } = resolveStepText(currentSteps[nextStep]);
        addMessage(question, 'bot', subtext);
      }, 500);
    }
  };

  // Helper: resolve translation keys on a step and return localized question/subtext
  function resolveTranslationKey(key?: string) {
    if (!key) return undefined;
    const parts = key.split('.');
    if (parts.length < 2) return undefined;
    const [group, k] = parts;
    try {
      // @ts-ignore dynamic access
      const val = translations[language]?.[group]?.[k];
      if (typeof val === 'string') return val;
    } catch (e) {
      // ignore
    }
    return undefined;
  }

  function resolveStepText(step: ConversationStep) {
    // @ts-ignore check for questionKey/subtextKey
    const q = (step as any).questionKey ? resolveTranslationKey((step as any).questionKey) : undefined;
    const s = (step as any).subtextKey ? resolveTranslationKey((step as any).subtextKey) : undefined;
    return {
      question: q ?? step.question ?? '',
      subtext: s ?? step.subtext ?? undefined,
    };
  }

  const handleBack = () => {
    if (state.currentFlow && state.currentStep > 0) {
      setState((prev) => ({ ...prev, currentStep: prev.currentStep - 1 }));
    } else if (state.currentFlow) {
      setState((prev) => ({
        ...prev,
        currentFlow: null,
        currentStep: 0,
      }));
    }
  };

  const handleStartInquiryFromAdvice = () => {
    // Determine which flow based on current advice topic
    // For simplicity, default to windows
    handleFlowSelection('windows');
  };

  // Send inquiry to email backend
  const sendInquiry = async (filesParam?: UploadedFile[]) => {
    if (isSending) return; // prevent double submission
    setSendError(null);
    setIsSending(true);
    addMessage(translations[language].sendingInquiry, 'bot');

    try {
      const form = new FormData();

      // Append all form fields
      Object.entries(state.formData || {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          form.append(key, String(value));
        }
      });

      // Preferred language (UI language source)
      form.append('custom_preferred_language', language);

      // Append files (selectedFiles[].file is a File)
      const filesToAppend = filesParam ?? selectedFiles ?? [];
      for (const f of filesToAppend) {
        try {
          form.append('files', f.file as any);
        } catch (e) {
          console.warn('Failed to append file', e);
        }
      }

      // 7) Console logging before fetch: URL, form keys and file info
      // Also log uploaded files state for end-to-end tracing
      console.log('FILES BEFORE SEND:', filesParam ?? selectedFiles ?? state.uploadedFiles);
      const API_BASE = import.meta.env.VITE_API_URL;

      const url = `${API_BASE}/api/send-inquiry`;
      try {
        const entries: Array<[string, any]> = [];
        for (const pair of (form as any).entries()) {
          entries.push(pair);
        }
        const filesInfo = entries
          .filter(([k]) => k === 'files')
          .map(([, v]) => ({ name: v.name || (v.filename || 'unknown'), size: v.size || null }));

        console.log('Submitting inquiry to', url);
        console.log('Form entries:', entries.filter(([k]) => k !== 'files').map(([k, v]) => [k, String(v)]));
        console.log('Files:', filesInfo);
      } catch (e) {
        console.warn('Failed to introspect FormData for logging', e);
      }

      // Use absolute backend URL to avoid dev-proxy issues
      const resp = await fetch(url, {
        method: 'POST',
        // IMPORTANT: do NOT set 'Content-Type' header when sending FormData.
        body: form,
      });

      // Read response text for logging / diagnostics
      const respText = await resp.text().catch(() => null);

      if (!resp.ok) {
        console.error('Backend responded with error:', resp.status, respText);
        // Attempt to parse JSON error
        let errMsg = `Server responded with ${resp.status}`;
        try {
          const json = respText ? JSON.parse(respText) : null;
          if (json?.error) errMsg = json.error;
          else if (json?.message) errMsg = json.message;
        } catch (e) {
          // ignore JSON parse errors
        }
        throw new Error(errMsg);
      }

      setIsSubmitted(true);
      setTimeout(() => {
        addMessage(translations[language].thankYou, 'bot', translations[language].thankYouSubtext);
      }, 300);
    } catch (error: any) {
      console.error('Error sending inquiry:', error);
      // If the error is a Response-like object, try to log more
      setSendError(error?.message || 'Something went wrong. Please try again.');
      addMessage('Something went wrong. Please try again.', 'bot');
    } finally {
      setIsSending(false);
    }
  };

  const renderCurrentStep = () => {
    if (isSubmitted) {
      return <ConfirmationMessage language={language} />;
    }

    // Welcome screen - show flow selection
    if (!state.currentFlow) {
      return (
          <ChatbotOptions
          options={[
            { label: translations[language].windowsLabel || (translations[language] as any).windows, value: 'windows' },
            { label: translations[language].doorsLabel || (translations[language] as any).doors, value: 'doors' },
            { label: translations[language].technicalAdvice, value: 'technical-advice' },
          ]}
          onSelect={(option) => handleFlowSelection(option.value as ConversationFlow)}
          columns={1}
          language={language}
        />
      );
    }

    // Technical Advice content
    if (state.currentFlow === 'technical-advice') {
      return (
        <TechnicalAdviceScreen
          windowsData={windowsAdviceData[language]}
          doorsData={doorsAdviceData[language]}
          onStartInquiry={(type) => handleFlowSelection(type)}
          ttsEnabled={state.ttsEnabled}
          language={language}
        />
      );
    }

    // Regular conversation flow
    const currentSteps = getCurrentFlow();
    const currentStepData = currentSteps[state.currentStep];

    if (!currentStepData) return null;

    switch (currentStepData.type) {
      case 'options':
        // Localize option labels if a `labelKey` exists on the option
        const localizedOptions = (currentStepData.options || []).map((opt) => {
          // @ts-ignore labelKey may exist
          const labelFromKey = (opt as any).labelKey ? resolveTranslationKey((opt as any).labelKey) : undefined;
          return { ...opt, label: labelFromKey ?? opt.label };
        });

        return (
          <ChatbotOptions
            options={localizedOptions}
            onSelect={handleOptionSelect}
            language={language}
          />
        );

      case 'input':
        return (
          <ChatbotInput
            type={currentStepData.inputType || 'text'}
            placeholder={currentStepData.inputPlaceholder || ''}
            onSubmit={handleInputSubmit}
            required={false}
            language={language}
          />
        );

      case 'contact':
        return (
          <ChatbotContact
            fields={currentStepData.multipleFields || []}
            onSubmit={handleContactSubmit}
            language={language}
          />
        );

      case 'upload':
        return (
          <ChatbotUpload
              onSubmit={handleUploadSubmit}
              onSkip={() => handleUploadSubmit([])}
              files={selectedFiles}
              onFilesChange={setSelectedFiles}
              language={language}
          />
        );

      default:
        return null;
    }
  };

  const getCurrentProgress = () => {
    if (!state.currentFlow || state.currentFlow === 'technical-advice') return { current: 0, total: 0 };
    const steps = getCurrentFlow();
    return { current: state.currentStep + 1, total: steps.length };
  };

  const progress = getCurrentProgress();

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!state.isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleOpen}
            className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-[#d4a645] to-[#b8922f] text-white rounded-full shadow-2xl flex items-center justify-center z-50 hover:shadow-3xl transition-shadow"
          >
            <MessageCircle className="w-7 h-7" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {state.isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 w-full max-w-md h-[600px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden max-sm:bottom-0 max-sm:right-0 max-sm:left-0 max-sm:h-screen max-sm:rounded-none max-sm:max-w-full"
            style={{
              backdropFilter: 'blur(10px)',
              backgroundColor: 'rgba(255, 255, 255, 0.98)',
            }}
          >
            {/* Header */}
            <ChatbotHeader
              language={language}
              ttsEnabled={state.ttsEnabled}
              onLanguageToggle={handleLanguageToggle}
              onTtsToggle={handleTtsToggle}
              onBack={handleBack}
              onClose={handleClose}
              showBack={state.currentFlow !== null && !isSubmitted}
            />

            {/* Progress Bar */}
            {progress.total > 0 && !isSubmitted && (
              <ProgressBar current={progress.current} total={progress.total} language={language} />
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-6 py-4 bg-gradient-to-b from-gray-50 to-white">
              {state.messages.map((message) => (
                <ChatbotMessage
                  key={message.id}
                  message={message}
                  isSpeaking={state.ttsEnabled && state.isSpeaking && message.type === 'bot'}
                  language={language}
                />
              ))}

              {/* Current Step Input */}
              {renderCurrentStep()}

              <div ref={messagesEndRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Fullscreen Overlay */}
      <style>{`
        @media (max-width: 640px) {
          .chatbot-panel {
            position: fixed;
            inset: 0;
            max-width: 100%;
            height: 100vh;
            border-radius: 0;
            bottom: 0;
            right: 0;
          }
        }
      `}</style>
    </>
  );
}
