import crypto from 'node:crypto';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import {
  acceptAgreementHandler,
  adminDeleteCourseHandler,
  adminEnrollStudentHandler,
  adminExportCourseMarkdownHandler,
  adminGetCourseHandler,
  adminImportCourseHandler,
  adminListCoursesHandler,
  adminRevokeStudentHandler,
  adminSaveCourseHandler,
  adminUploadCourseFileHandler,
  getPublicCourseSyllabusHandler,
  getStudentLessonHandler,
  listPublicCoursesHandler,
  studentLoginHandler,
  studentMeHandler,
  studentRegisterHandler,
  submitQuizHandler,
  toggleChecklistHandler,
} from '../controllers/lms.controller.js';
import { requireAdminAuth } from '../services/auth.service.js';
import { UPLOADS_DIR } from '../services/cms.service.js';
import {
  optionalStudentOrAdminAuth,
  requireStudentOrAdminAuth,
} from '../services/student-auth.service.js';

const fileStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    const safeExt = /^\.[a-z0-9]{2,6}$/.test(ext) ? ext : '.bin';
    cb(
      null,
      `course-${Date.now()}-${crypto.randomBytes(5).toString('hex')}${safeExt}`
    );
  },
});

const uploadCourseAsset = multer({
  storage: fileStorage,
  limits: { fileSize: 150 * 1024 * 1024 }, // Up to 150 MB for PDFs, templates, or short MP4s
});

const router = Router();

// Public course catalog & syllabus (no paid content leaked)
router.get('/lms/courses', listPublicCoursesHandler);
router.get(
  '/lms/courses/:slug',
  optionalStudentOrAdminAuth,
  getPublicCourseSyllabusHandler
);

// Student authentication
router.post('/lms/auth/register', studentRegisterHandler);
router.post('/lms/auth/login', studentLoginHandler);
router.get('/lms/auth/me', requireStudentOrAdminAuth, studentMeHandler);

// Enrolled student lesson access & progression
router.get(
  '/lms/courses/:slug/lessons/:lessonId',
  requireStudentOrAdminAuth,
  getStudentLessonHandler
);
router.post(
  '/lms/courses/:slug/agreements',
  requireStudentOrAdminAuth,
  acceptAgreementHandler
);
router.post(
  '/lms/courses/:slug/lessons/:lessonId/checklist',
  requireStudentOrAdminAuth,
  toggleChecklistHandler
);
router.post(
  '/lms/courses/:slug/lessons/:lessonId/quiz',
  requireStudentOrAdminAuth,
  submitQuizHandler
);

// Admin CMS Courses editor endpoints
router.get('/admin/lms/courses', requireAdminAuth, adminListCoursesHandler);
router.get('/admin/lms/courses/:slug', requireAdminAuth, adminGetCourseHandler);
router.put('/admin/lms/courses', requireAdminAuth, adminSaveCourseHandler);
router.delete(
  '/admin/lms/courses/:slug',
  requireAdminAuth,
  adminDeleteCourseHandler
);
router.post(
  '/admin/lms/courses/import',
  requireAdminAuth,
  adminImportCourseHandler
);
router.get(
  '/admin/lms/courses/:slug/export-md',
  requireAdminAuth,
  adminExportCourseMarkdownHandler
);
router.post(
  '/admin/lms/courses/:slug/enroll',
  requireAdminAuth,
  adminEnrollStudentHandler
);
router.post(
  '/admin/lms/courses/:slug/revoke',
  requireAdminAuth,
  adminRevokeStudentHandler
);
router.post(
  '/admin/lms/upload',
  requireAdminAuth,
  uploadCourseAsset.single('file'),
  adminUploadCourseFileHandler
);

export default router;
