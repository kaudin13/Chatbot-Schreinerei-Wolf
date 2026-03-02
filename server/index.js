import express from 'express';
import multer from 'multer';
import nodemailer from 'nodemailer';
import path from 'path';

const app = express();
const port = process.env.PORT || 3001;

// Simple CORS middleware to allow requests from the frontend dev server
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Use memory storage so we can attach files directly
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = [/\.jpg$/i, /\.jpeg$/i, /\.png$/i, /\.pdf$/i];
    const ok = allowed.some((re) => re.test(file.originalname));
    if (ok) cb(null, true);
    else cb(new Error('Only jpg, png and pdf files are allowed'));
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

// This file has been neutralized to avoid running a second backend instance.
// Use `server.js` in the same folder as the single canonical server entrypoint.
app.post('/api/send-inquiry', (req, res) => {
  res.status(503).json({ success: false, error: 'This endpoint is disabled in index.js. Use server/server.js' });
});

// index.js no longer starts its own server to avoid duplicate instances.
console.log('server/index.js: disabled automatic listen. Use server/server.js as the single backend entrypoint.');
