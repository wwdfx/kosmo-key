import crypto from 'node:crypto';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import {
  adminLoginHandler,
  adminMeHandler,
  getAdminOverviewHandler,
  getAdminRevenueHandler,
  getPublicCmsHandler,
  resetCmsHandler,
  sendTestEmailHandler,
  updateCmsHandler,
  uploadImageHandler,
} from '../controllers/admin.controller.js';
import { requireAdminAuth } from '../services/auth.service.js';
import { UPLOADS_DIR } from '../services/cms.service.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeExt = /^\.[a-z0-9]{2,5}$/.test(ext) ? ext : '.jpg';
    const random = crypto.randomBytes(6).toString('hex');
    cb(null, `kosmo-${Date.now()}-${random}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen (JPG, PNG, WEBP, GIF, AVIF, SVG).'));
    }
  },
});

const router = Router();

// Public CMS read endpoint
router.get('/cms', getPublicCmsHandler);

// Admin authentication
router.post('/admin/login', adminLoginHandler);
router.get('/admin/me', requireAdminAuth, adminMeHandler);

// Authenticated CMS management
router.put('/admin/cms', requireAdminAuth, updateCmsHandler);
router.post('/admin/cms/reset', requireAdminAuth, resetCmsHandler);
router.post(
  '/admin/upload',
  requireAdminAuth,
  upload.single('image'),
  uploadImageHandler
);
router.get('/admin/submissions', requireAdminAuth, getAdminOverviewHandler);
router.get('/admin/revenue', requireAdminAuth, getAdminRevenueHandler);
router.post('/admin/test-email', requireAdminAuth, sendTestEmailHandler);

export default router;
