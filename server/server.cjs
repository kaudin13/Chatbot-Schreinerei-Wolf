const path = require('path');

// 1) Load dotenv as early as possible, before other modules
require('dotenv').config({
  path: path.resolve(__dirname, '.env'),
});

// 2) Runtime environment verification
console.log('ENV CHECK:');
console.log('HOST:', process.env.EMAIL_HOST);
console.log('USER:', process.env.EMAIL_USER);

if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER) {
  throw new Error('Missing required EMAIL_HOST or EMAIL_USER in environment');
}

if (process.env.EMAIL_HOST === 'smtp.example.com' || process.env.EMAIL_USER === 'smtp.example.com') {
  throw new Error('Environment contains placeholder smtp.example.com - update .env');
}

if (!process.env.EMAIL_PORT) {
  throw new Error('Missing required EMAIL_PORT in environment');
}

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

app.use(cors());

// Use memory storage so files are available as buffers for nodemailer attachments
const storage = multer.memoryStorage();
// Add reasonable limits to prevent excessive upload sizes
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per file
});

// 5) Create transporter AFTER dotenv load and validation. Do NOT use fallback defaults.
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// 6) SMTP connection test at startup — fail fast if SMTP can't be reached
transporter.verify((err) => {
  if (err) {
    console.error('SMTP FAILED:', err);
    process.exit(1);
  }
  console.log('SMTP READY ✅');
});

app.post('/api/send-inquiry', upload.array('files'), async (req, res) => {
  try {
    const fields = req.body || {};

    // Debug logging
    console.log('FILES RECEIVED:', req.files ? req.files.length : 0);
    console.log('BODY RECEIVED:', fields);

    // ==========================================
    // QUESTION TEXT MAPPING (for PROJEKTANFRAGE)
    // ==========================================
    const questionLabels = {
      custom_product_interest: 'Welche Art von Tür benötigen Sie?',
      custom_project_type: 'Welche Art von Projekt haben Sie?',
      custom_property_type: 'Handelt es sich um einen Neubau oder Austausch?',
      custom_quantity: 'Wie viele Elemente benötigen Sie?',
      custom_dimensions_known: 'Kennen Sie bereits die Maße?',
      custom_dimensions: 'Bitte geben Sie die Maße ein',
      custom_glazing_type: 'Welche Verglasung bevorzugen Sie?',
      custom_roller_shutters: 'Benötigen Sie Rollläden?',
      custom_security_level: 'Welches Sicherheitsniveau wünschen Sie?',
      custom_material_preference: 'Welches Material bevorzugen Sie?',
      custom_zip_code: 'In welcher Region ist Ihr Projekt?',
      custom_timeline: 'Wann möchten Sie das Projekt realisieren?',
      custom_configurator_seen: 'Haben Sie unseren Konfigurator bereits gesehen?',
      custom_side_panel: 'Seitenteil oder Glasausschnitt gewünscht?',
      custom_lock_type: 'Welche Schließanlage bevorzugen Sie?',
    };

    // ==========================================
    // VALUE TRANSLATION MAP (answers → German)
    // ==========================================
    const valueTranslations = {
      'Windows': 'Fenster',
      'Balcony Doors': 'Balkontüren',
      'Combination': 'Kombination',
      'Front Door': 'Haustür',
      'Other Doors': 'Andere Türen',
      'New Build': 'Neubau',
      'Replacement': 'Austausch',
      'Yes': 'Ja',
      'No': 'Nein',
      'Unsure': 'Nicht sicher',
      'Short term': 'Kurzfristig',
      '3-6 months': '3-6 Monate',
      'Later': 'Später',
      'Double': 'Doppelverglasung',
      'Triple': 'Dreifachverglasung',
      'uPVC': 'Kunststoff',
      'Wood': 'Holz',
      'Wood-Alu': 'Holz-Aluminium',
      'Aluminium': 'Aluminium',
      'Standard': 'Standard',
      'RC2': 'RC2',
      'Increased': 'Erhöht',
      'Motorized': 'Motorschloss',
      'Fingerprint': 'Fingerprint',
      'Classic': 'Klassisch',
    };

    // Helper: translate answer values to German
    const translate = (v) => {
      try {
        const s = String(v).trim();
        return valueTranslations[s] || s;
      } catch (e) {
        return v;
      }
    };

    // ==========================================
    // BUILD EMAIL BODY
    // ==========================================
    const lines = [];

    // SECTION 1: KONTAKTDATEN
    lines.push('KONTAKTDATEN');
    lines.push('');
    
    const firstName = fields.first_name ? String(fields.first_name).trim() : '';
    const lastName = fields.last_name ? String(fields.last_name).trim() : '';
    const email = fields.email_id ? String(fields.email_id).trim() : '';
    const phone = fields.mobile_no ? String(fields.mobile_no).trim() : '';
    const zipCode = fields.custom_zip_code ? String(fields.custom_zip_code).trim() : '';
    const language = fields.custom_preferred_language ? String(fields.custom_preferred_language).trim() : 'DE';

    if (firstName && lastName) {
      lines.push(`Name: ${firstName} ${lastName}`);
    }
    if (email) {
      lines.push(`E-Mail: ${email}`);
    }
    if (phone) {
      lines.push(`Telefon: ${phone}`);
    }
    if (zipCode) {
      lines.push(`Ort / PLZ: ${zipCode}`);
    }
    lines.push(`Sprache: ${language === 'EN' ? 'Englisch' : 'Deutsch'}`);

    lines.push('');
    lines.push('---');
    lines.push('');

    // SECTION 2: PROJEKTANFRAGE
    lines.push('PROJEKTANFRAGE');
    lines.push('');

    // Build questions and answers (skip contact and non-project fields)
    const skippedFields = [
      'first_name',
      'last_name',
      'email_id',
      'mobile_no',
      'whatsapp_no',
      'country',
      'city',
      'custom_preferred_language',
      'files',
    ];

    Object.entries(fields).forEach(([key, value]) => {
      // Skip empty, null, or contact fields
      if (!value || String(value).trim() === '' || skippedFields.includes(key)) {
        return;
      }

      const question = questionLabels[key];
      if (question) {
        const answer = translate(value);
        lines.push(question);
        lines.push(`→ ${answer}`);
        lines.push('');
      }
    });

    lines.push('---');
    lines.push('');

    // ATTACHMENTS LINE
    if (req.files && req.files.length > 0) {
      const count = req.files.length;
      lines.push(`Anhänge: ${count} ${count === 1 ? 'Datei' : 'Dateien'}`);
    }

    const emailBody = lines.join('\n');

    // Build attachments array
    console.log('REQ.FILES OBJECT:', req.files);
    console.log('REQ FILES:', req.files);
    const attachments = (req.files || []).map((file) => ({
      filename: file.originalname || file.filename || 'attachment',
      content: file.buffer,
      contentType: file.mimetype,
    }));

    console.log('ATTACHMENTS BUILT:', attachments.length, attachments.map(a => a.filename));
    console.log('ATTACHMENTS:', attachments.length);

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.COMPANY_RECEIVER_EMAIL,
      subject: 'Neue Website-Anfrage – Schreinerei Wolf',
      text: emailBody,
      attachments,
    };

    await transporter.sendMail(mailOptions);

    return res.json({ success: true });
  } catch (err) {
    console.error('Error sending inquiry email:', err);
    return res.status(500).json({
      success: false,
      error: err && err.message ? err.message : 'Server error',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Email server running on port ${PORT}`);
  console.log('Note: restart the server after changing .env (use nodemon for auto-restart)');
});
