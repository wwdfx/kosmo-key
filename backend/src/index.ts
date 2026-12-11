import express from 'express';
import cors from 'cors';
import {
  env,
  isHostingerMailApiConfigured,
  isSmtpConfigured,
  isStripeConfigured,
} from './config/env.js';
import healthRouter from './routes/health.routes.js';
import apiRouter from './routes/courses.routes.js';
import adminRouter from './routes/admin.routes.js';
import lmsRouter from './routes/lms.routes.js';
import { stripeWebhookHandler } from './controllers/checkout.controller.js';
import { getCmsContent, UPLOADS_DIR } from './services/cms.service.js';
import { listAllCourses } from './services/lms.service.js';

// Ensure storage directories, CMS cache & seed courses are initialized on startup
getCmsContent();
listAllCourses();

const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN,
  })
);

// Stripe webhook requires the raw request body for signature verification
app.post(
  '/api/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  stripeWebhookHandler
);

app.use(express.json({ limit: '5mb' }));

// Serve CMS uploaded images under /api/uploads so both Vite dev proxy and Caddy forward them automatically
app.use(
  '/api/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '7d',
    immutable: false,
  })
);

app.use('/api/health', healthRouter);
app.use('/api', adminRouter);
app.use('/api', lmsRouter);
app.use('/api', apiRouter);

app.listen(env.PORT, '0.0.0.0', () => {
  const mailMode = isHostingerMailApiConfigured
    ? 'Hostinger Mail API'
    : isSmtpConfigured
      ? `SMTP (${env.SMTP_USER})`
      : 'Disabled';
  console.log(
    `[kosmo-key-backend] API listening on http://localhost:${env.PORT} (Stripe: ${
      isStripeConfigured ? 'Live/Configured' : 'Mock'
    } | Mail: ${mailMode})`
  );
});
