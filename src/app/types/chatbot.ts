// Chatbot types and interfaces

export type Language = 'DE' | 'EN';

export type ConversationFlow = 'windows' | 'doors' | 'technical-advice' | null;

export interface Message {
  id: string;
  type: 'bot' | 'user';
  // For localization: store translation keys instead of raw visible text
  key?: string;
  subtextKey?: string;
  // For user-typed content (free text) we still keep content
  content?: string;
  subtext?: string;
  timestamp: Date;
}

export interface ChatbotState {
  isOpen: boolean;
  currentFlow: ConversationFlow;
  currentStep: number;
  language?: Language;
  ttsEnabled: boolean;
  isSpeaking: boolean;
  messages: Message[];
  formData: FormData;
  uploadedFiles: UploadedFile[];
}

export interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  type: string;
}

export interface FormData {
  // Basic Contact Fields
  first_name?: string;
  last_name?: string;
  email_id?: string;
  mobile_no?: string;
  whatsapp_no?: string;
  country?: string;
  city?: string;
  custom_preferred_language?: string;
  custom_zip_code?: string;
  
  // Product/Project Info
  custom_customer_type?: string;
  custom_product_interest?: string;
  custom_project_type?: string;
  custom_property_type?: string;
  custom_quantity?: string;
  custom_material_preference?: string;
  custom_budget?: string;
  custom_timeline?: string;
  
  // Windows specific
  custom_glazing_type?: string;
  custom_roller_shutters?: string;
  custom_security_level?: string;
  custom_dimensions_known?: string;
  custom_dimensions?: string;
  
  // Doors specific
  custom_configurator_seen?: string;
  custom_side_panel?: string;
  custom_lock_type?: string;
}

export interface ConversationStep {
  id: string;
  question?: string;
  // Optional translation keys (e.g. 'windows.projectType')
  questionKey?: string;
  subtext?: string;
  subtextKey?: string;
  type: 'options' | 'input' | 'upload' | 'info' | 'contact';
  options?: StepOption[];
  inputType?: 'text' | 'number' | 'email' | 'tel';
  inputPlaceholder?: string;
  fieldName?: keyof FormData;
  multipleFields?: Array<{
    name: keyof FormData;
    label: string;
    labelKey?: string;
    type: 'text' | 'number' | 'email' | 'tel';
    placeholder: string;
    placeholderKey?: string;
    required: boolean;
  }>;
  infoContent?: {
    headline: string;
    sections: Array<{
      title: string;
      points: string[];
    }>;
  };
}

export interface StepOption {
  label: string;
  value: string;
  fieldName?: keyof FormData;
  // Optional translation key for the label (e.g. 'windows.newBuild')
  labelKey?: string;
}
