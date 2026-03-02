# Schreinerei Wolf - Conversational Chatbot Documentation

## Overview

This is a premium conversational chatbot UI for Schreinerei Wolf, a German windows & doors company. The chatbot is designed to guide customers through a structured technical consultation flow with file uploads and multilingual support.

## Features

### 🎨 Design
- **Premium German craftsmanship aesthetic**
- **Brand colors**: Anthracite (#2d2d2d), Warm yellow (#d4a645), White background
- **Floating chatbot** in bottom-right corner
- **Smooth animations** using Framer Motion
- **Responsive design** (Desktop, Tablet, Mobile)
- **Glass effect** with soft shadows

### 🔄 Conversation Flows

#### 1. Windows Flow
1. Project type selection (Windows/Balcony doors/Combination)
2. New build vs. Replacement
3. Quantity of elements
4. Dimensions (optional input)
5. Glazing type (Double/Triple/Unsure)
6. Roller shutters (Yes/No)
7. Security level (Standard/RC2/Increased)
8. Material preference (uPVC/Wood/Wood-Alu/Aluminium)
9. Zip code
10. Timeline
11. Contact details
12. File upload (optional)

#### 2. Doors Flow
1. Door type (Front door/Other)
2. New build vs. Replacement
3. Configurator seen (Yes/No)
4. Quantity
5. Dimensions (optional input)
6. Security level
7. Side panel/Glass section
8. Lock type (Motorized/Fingerprint/Classic)
9. Material preference
10. Zip code
11. Timeline
12. Contact details
13. File upload (optional)

#### 3. Technical Advice
- Information-rich content screens
- Sections for different topics (Glazing, Materials, Security, etc.)
- CTA to start inquiry after reading

### 🌍 Multilingual Support
- **German (DE)**: Default language
- **English (EN)**: Toggle option
- Language switcher in header

### 🔊 Text-to-Speech (TTS)
- Toggle TTS in header
- Visual sound wave animation when bot is speaking
- Subtle pulse effect near wolf avatar

### 📤 File Upload
- Drag & drop interface
- Multiple files supported (Images: JPG, PNG | Documents: PDF)
- File preview with thumbnails
- Remove file option
- Optional step (can be skipped)

### 📊 Progress Tracking
- Thin progress bar at top
- Yellow accent color
- Shows current step / total steps
- Smooth animations

## Components Structure

```
/src/app/
├── components/
│   └── chatbot/
│       ├── ChatbotWidget.tsx         # Main widget component
│       ├── ChatbotHeader.tsx         # Header with controls
│       ├── ChatbotMessage.tsx        # Message bubbles
│       ├── ChatbotOptions.tsx        # Button options grid
│       ├── ChatbotInput.tsx          # Text input field
│       ├── ChatbotContact.tsx        # Contact form
│       ├── ChatbotUpload.tsx         # File upload interface
│       ├── TechnicalAdvice.tsx       # Info content display
│       ├── ProgressBar.tsx           # Progress indicator
│       └── ConfirmationMessage.tsx   # Success screen
├── data/
│   └── conversations.ts              # Flow definitions & translations
├── types/
│   └── chatbot.ts                    # TypeScript interfaces
└── utils/
    └── frappeApi.ts                  # Frappe CRM integration
```

## Frappe CRM Integration

### API Endpoint
- Base URL: `https://neoerp.frappe.cloud`
- Resource: `/api/resource/Lead`

### Field Mapping

#### Basic Contact Fields
- `first_name` - First Name
- `last_name` - Last Name
- `email_id` - Email
- `mobile_no` / `phone` - Phone Number
- `whatsapp_no` - WhatsApp Number
- `country` - Country
- `city` - City
- `custom_preferred_language` - Language (DE/EN)
- `custom_zip_code` - Postal Code

#### Product & Project Info
- `custom_customer_type` - Customer Type
- `custom_product_interest` - Product (Windows/Doors/etc.)
- `custom_project_type` - Project Type
- `custom_property_type` - New Build/Replacement
- `custom_quantity` - Number of elements
- `custom_material_preference` - Material
- `custom_budget` - Budget
- `custom_timeline` - Timeline

#### Windows Specific
- `custom_glazing_type` - Glazing (Double/Triple/Unsure)
- `custom_roller_shutters` - Roller Shutters (Yes/No)
- `custom_security_level` - Security Level
- `custom_dimensions_known` - Dimensions Known (Yes/No)
- `custom_dimensions` - Dimensions (text)

#### Doors Specific
- `custom_configurator_seen` - Configurator Seen (Yes/No)
- `custom_side_panel` - Side Panel (Yes/No)
- `custom_lock_type` - Lock Type (Motorized/Fingerprint/Classic)
- `custom_security_level` - Security Level

### API Setup

1. **Update API Credentials** in `/src/app/utils/frappeApi.ts`:
```typescript
const API_KEY = 'YOUR_API_KEY_HERE';
const API_SECRET = 'YOUR_API_SECRET_HERE';
```

2. **Get API Keys** from Frappe:
   - Navigate to: User Menu → My Settings → API Access
   - Generate new API Key and Secret

3. **Enable CORS** (if needed):
   - Add your domain to allowed origins in Frappe settings

### API Methods

```typescript
// Create a new lead
createLead(formData: FormData): Promise<any>

// Upload files to a lead
uploadFiles(leadName: string, files: UploadedFile[]): Promise<void>

// Get all leads (for testing)
getLeads(): Promise<any[]>

// Complete submission (lead + files)
submitChatbotData(formData: FormData, files: UploadedFile[]): Promise<result>
```

## Usage

### Basic Implementation

```tsx
import { ChatbotWidget } from './components/chatbot/ChatbotWidget';

function App() {
  return (
    <div>
      {/* Your page content */}
      <ChatbotWidget />
    </div>
  );
}
```

### Customization

#### Modify Conversation Flow
Edit `/src/app/data/conversations.ts`:
```typescript
export const windowsFlow: ConversationStep[] = [
  {
    id: 'step-id',
    question: 'Your question?',
    subtext: 'Optional subtext',
    type: 'options', // or 'input', 'contact', 'upload'
    fieldName: 'custom_field_name',
    options: [
      { label: 'Option 1', value: 'value1' },
      { label: 'Option 2', value: 'value2' },
    ],
  },
  // Add more steps...
];
```

#### Add New Languages
1. Add language to type in `chatbot.ts`:
```typescript
export type Language = 'DE' | 'EN' | 'FR'; // Add FR
```

2. Add translations in `conversations.ts`:
```typescript
export const translations = {
  DE: { /* ... */ },
  EN: { /* ... */ },
  FR: { /* ... */ }, // Add French
};
```

#### Modify Brand Colors
Update colors in component files:
- **Primary**: `#2d2d2d` (Anthracite)
- **Accent**: `#d4a645` (Warm Yellow)
- **Secondary Accent**: `#b8922f` (Darker Yellow)

## Mobile Responsiveness

The chatbot automatically adapts:
- **Desktop/Tablet**: Fixed position, medium width panel (max-w-md)
- **Mobile**: Full screen overlay

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Dependencies

- **React 18.3.1**
- **motion (Framer Motion)**: Animations
- **lucide-react**: Icons
- **TypeScript**: Type safety

## Testing

### Mock Mode
By default, the chatbot uses mock submission (console.log). 

### Enable Real API
Uncomment the actual API call in `ChatbotWidget.tsx`:
```typescript
// In submitToFrappe() method
const result = await submitChatbotData(leadData, state.uploadedFiles);
```

## Performance

- **Initial load**: Lazy component loading
- **Animations**: GPU-accelerated with Framer Motion
- **File handling**: Client-side preview generation
- **State management**: React hooks (no external library needed)

## Accessibility

- ARIA labels on all interactive elements
- Keyboard navigation support
- Focus management
- Screen reader friendly
- Color contrast compliance (WCAG AA)

## Future Enhancements

- [ ] Voice input support
- [ ] Multi-language TTS
- [ ] Chat history persistence
- [ ] Live chat handoff to human agent
- [ ] WhatsApp integration
- [ ] Calendar booking integration
- [ ] PDF quote generation

## Support

For questions or issues:
- Review this documentation
- Check console logs for API errors
- Verify Frappe field names match exactly
- Ensure API credentials are correct

---

**Built with ❤️ for Schreinerei Wolf**
