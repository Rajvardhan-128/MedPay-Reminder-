import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import nodemailer from 'nodemailer';
// Twilio is CommonJS; require within route to avoid ESM/CJS mismatch

dotenv.config();

/**
 * Backend API Server (Future Online Sync)
 * 
 * This is a skeleton server ready for expansion to support:
 * - User authentication and JWT tokens
 * - Cloud data synchronization
 * - Remote access to customer data
 * - Multi-device support
 * - Backup and restore
 */

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: express.NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Medical Store Reminder API'
  });
});

// API Routes (To be implemented)
/**
 * Real messaging endpoints
 */
app.post('/api/sms', async (req: Request, res: Response) => {
  try {
    const { to, message } = req.body as { to?: string; message?: string };
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;

    if (!to || !message) {
      return res.status(400).json({ success: false, error: 'Missing "to" or "message"' });
    }
    if (!sid || !token || !from) {
      return res.status(400).json({ success: false, error: 'SMS not configured' });
    }

    // Twilio client (CJS)
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const twilio = require('twilio')(sid, token);
    const resp = await twilio.messages.create({ from, to, body: message });
    return res.json({ success: true, messageId: resp.sid, deliveryStatus: 'sent' });
  } catch (err: any) {
    console.error('SMS endpoint error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'SMS send failed' });
  }
});

app.post('/api/whatsapp', async (req: Request, res: Response) => {
  try {
    const { to, message } = req.body as { to?: string; message?: string };
    const token = process.env.META_WA_TOKEN;
    const phoneNumberId = process.env.META_WA_PHONE_NUMBER_ID;

    if (!to || !message) {
      return res.status(400).json({ success: false, error: 'Missing "to" or "message"' });
    }
    if (!token || !phoneNumberId) {
      return res.status(400).json({ success: false, error: 'WhatsApp not configured' });
    }

    const url = `https://graph.facebook.com/v17.0/${phoneNumberId}/messages`;
    const response = await axios.post(
      url,
      {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message }
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const messageId = response.data?.messages?.[0]?.id || `WA-${Date.now()}`;
    return res.json({ success: true, messageId, deliveryStatus: 'sent' });
  } catch (err: any) {
    console.error('WhatsApp endpoint error:', err?.response?.data || err);
    return res.status(500).json({ success: false, error: err?.message || 'WhatsApp send failed' });
  }
});

app.post('/api/email', async (req: Request, res: Response) => {
  try {
    const { to, subject, message } = req.body as { to?: string; subject?: string; message?: string };
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;

    if (!to || !message) {
      return res.status(400).json({ success: false, error: 'Missing "to" or "message"' });
    }
    if (!host || !user || !pass) {
      return res.status(400).json({ success: false, error: 'Email not configured' });
    }

    const transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
    const info = await transporter.sendMail({ from: user, to, subject: subject || 'Medical Store Reminder', text: message });
    return res.json({ success: true, messageId: info.messageId, deliveryStatus: 'sent' });
  } catch (err: any) {
    console.error('Email endpoint error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Email send failed' });
  }
});

// Report configured channels
app.get('/api/channels', (req: Request, res: Response) => {
  const smsConfigured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
  const waConfigured = !!(process.env.META_WA_TOKEN && process.env.META_WA_PHONE_NUMBER_ID);
  const emailConfigured = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
  res.json({ sms: smsConfigured, whatsapp: waConfigured, email: emailConfigured });
});

/**
 * Authentication Routes
 */
app.post('/api/auth/login', async (req: Request, res: Response) => {
  // TODO: Implement JWT-based authentication
  res.status(501).json({
    message: 'Authentication endpoint - To be implemented'
  });
});

app.post('/api/auth/register', async (req: Request, res: Response) => {
  // TODO: Implement user registration
  res.status(501).json({
    message: 'Registration endpoint - To be implemented'
  });
});

/**
 * Sync Routes
 */
app.post('/api/sync/push', async (req: Request, res: Response) => {
  // TODO: Receive data from client for cloud sync
  res.status(501).json({
    message: 'Data push endpoint - To be implemented'
  });
});

app.get('/api/sync/pull', async (req: Request, res: Response) => {
  // TODO: Send data to client for sync
  res.status(501).json({
    message: 'Data pull endpoint - To be implemented'
  });
});

/**
 * Customer Routes (Future)
 */
app.get('/api/customers', async (req: Request, res: Response) => {
  res.status(501).json({
    message: 'Customer list endpoint - To be implemented'
  });
});

app.post('/api/customers', async (req: Request, res: Response) => {
  res.status(501).json({
    message: 'Create customer endpoint - To be implemented'
  });
});

/**
 * Message Routes (Future)
 */
app.post('/api/messages/send', async (req: Request, res: Response) => {
  res.status(501).json({
    message: 'Send message endpoint - To be implemented'
  });
});

app.get('/api/messages/logs', async (req: Request, res: Response) => {
  res.status(501).json({
    message: 'Message logs endpoint - To be implemented'
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Medical Store Reminder API Server`);
  console.log(`📡 Listening on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⏰ Started at: ${new Date().toISOString()}`);
  console.log(`\n💡 This is a skeleton server ready for expansion`);
  console.log(`   Add your authentication, database, and sync logic here\n`);
});

export default app;
