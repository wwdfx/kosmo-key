import 'dotenv/config';
import path from 'node:path';

export const env = {
  PORT: Number(process.env.PORT) || 4000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',

  // Persistent storage directory for CMS JSON, submissions, and uploaded images
  DATA_DIR:
    process.env.DATA_DIR || path.resolve(process.cwd(), 'storage'),

  // Stripe credentials
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY || '',
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',

  // Hostinger Mail API SDK (preferred) + SMTP fallback
  HOSTINGER_MAIL_API_KEY: process.env.HOSTINGER_MAIL_API_KEY || '',
  HOSTINGER_MAILBOX_ID: process.env.HOSTINGER_MAILBOX_ID || '',
  HOSTINGER_MAIL_DISPLAY_NAME:
    process.env.HOSTINGER_MAIL_DISPLAY_NAME || 'Kosmo Key',

  // SMTP Email (fallback)
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.hostinger.com',
  SMTP_PORT: Number(process.env.SMTP_PORT) || 465,
  SMTP_SECURE:
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : (Number(process.env.SMTP_PORT) || 465) === 465,
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'Kosmo Key <info@kosmokey.es>',
  ADMIN_NOTIFY_EMAIL: process.env.ADMIN_NOTIFY_EMAIL || 'info@kosmokey.es',

  // Admin CMS Panel Auth
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'info@kosmokey.es',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || process.env.SMTP_PASS || '',
  ADMIN_JWT_SECRET:
    process.env.ADMIN_JWT_SECRET || 'kosmo-key-change-me-in-production',

  // Calendly booking URLs
  CALENDLY_BASE_URL:
    process.env.CALENDLY_BASE_URL || 'https://calendly.com/kosmokey',
  CALENDLY_SERVICES_URL:
    process.env.CALENDLY_SERVICES_URL ||
    'https://calendly.com/onadistefano/tomemos-un-cafe',
  CALENDLY_CONSULTING_URL:
    process.env.CALENDLY_CONSULTING_URL ||
    'https://calendly.com/onadistefano/consultoria',
  CALENDLY_THERAPY_DEFAULT_URL:
    process.env.CALENDLY_THERAPY_DEFAULT_URL ||
    'https://calendly.com/deliasteegmann/biodescodificacion',
  CALENDLY_BIODESCODIFICACION_URL:
    process.env.CALENDLY_BIODESCODIFICACION_URL ||
    'https://calendly.com/deliasteegmann/biodescodificacion',
  CALENDLY_CONSTELACIONES_URL:
    process.env.CALENDLY_CONSTELACIONES_URL ||
    'https://calendly.com/onadistefano/constelacion',
  CALENDLY_RESPIRACION_URL:
    process.env.CALENDLY_RESPIRACION_URL ||
    'https://calendly.com/onadistefano/respiracion-conectada',
  CALENDLY_MEDITACION_URL:
    process.env.CALENDLY_MEDITACION_URL ||
    'https://calendly.com/janatransition/60min',
};

export const isStripeConfigured = Boolean(
  env.STRIPE_SECRET_KEY && env.STRIPE_SECRET_KEY.startsWith('sk_')
);

export const isHostingerMailApiConfigured = Boolean(
  env.HOSTINGER_MAIL_API_KEY
);

export const isSmtpConfigured = Boolean(
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
);

export const isMailConfigured =
  isHostingerMailApiConfigured || isSmtpConfigured;
