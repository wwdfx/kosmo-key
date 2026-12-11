import type { Request, Response } from 'express';
import {
  AGREEMENT_TEXTS,
  acceptCourseAgreement,
  authenticateStudentAccount,
  deleteCourseBySlug,
  enrollStudentInCourse,
  exportCourseToMarkdown,
  findStudentAccount,
  getCourseBySlug,
  getOrCreateProgress,
  getOrderedLessons,
  gradeAndSaveLessonQuiz,
  isLessonUnlocked,
  isStudentEnrolled,
  listAllCourses,
  listEnrolledCourseSlugs,
  listEnrollmentsWithProgress,
  normalizeImportedCourseJson,
  registerStudentAccount,
  revokeStudentEnrollment,
  toggleChecklistItem,
  upsertCourse,
} from '../services/lms.service.js';
import {
  createStudentToken,
  type LmsAuthRequest,
} from '../services/student-auth.service.js';
import { sendCourseEnrollmentEmail } from '../services/email.service.js';
import type { LmsCourse } from '../models/lms.types.js';

// ============================================================================
// PUBLIC COURSE CATALOG & SYLLABUS (Never exposes paid lesson text/video/answers)
// ============================================================================

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function listPublicCoursesHandler(_req: Request, res: Response): void {
  const courses = listAllCourses()
    .filter((c) => c.published)
    .map((c) => {
      const ordered = getOrderedLessons(c);
      const totalMinutes = ordered.reduce(
        (sum, x) => sum + (x.lesson.videoMinutes || 0),
        0
      );
      const totalChecklist = ordered.reduce(
        (sum, x) =>
          sum +
          x.lesson.checklistGroups.reduce((gSum, g) => gSum + g.items.length, 0),
        0
      );
      const totalQuiz = ordered.reduce(
        (sum, x) => sum + x.lesson.quiz.length,
        0
      );
      return {
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        instructorName: c.instructorName,
        language: c.language,
        priceEur: c.priceEur,
        priceDisplay: c.priceDisplay,
        coverImage: c.coverImage,
        modulesCount: c.modules.length,
        lessonsCount: ordered.length,
        totalMinutes,
        totalChecklist,
        totalQuiz,
      };
    });

  res.json({ courses });
}

export function getPublicCourseSyllabusHandler(
  req: Request,
  res: Response
): void {
  const course = getCourseBySlug(String(req.params.slug || ''));
  if (!course || !course.published) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }

  const authReq = req as LmsAuthRequest;
  const enrolled = Boolean(
    authReq.isAdminPreview ||
      (authReq.studentEmail &&
        isStudentEnrolled(authReq.studentEmail, course.slug))
  );

  const progress =
    enrolled && authReq.studentEmail
      ? getOrCreateProgress(authReq.studentEmail, course.slug)
      : null;

  const modules = course.modules.map((m) => ({
    id: m.id,
    number: m.number,
    slug: m.slug,
    title: m.title,
    goalMarkdown: m.goalMarkdown,
    lessons: m.lessons
      .filter((l) => l.published)
      .map((l) => ({
        id: l.id,
        order: l.order,
        title: l.title,
        slug: l.slug,
        summary: l.summary,
        videoMinutes: l.videoMinutes,
        requiresAgreement: l.requiresAgreement,
        checklistCount: l.checklistGroups.reduce(
          (s, g) => s + g.items.length,
          0
        ),
        quizCount: l.quiz.length,
        completed: progress
          ? progress.completedLessonIds.includes(l.id)
          : false,
        unlocked:
          enrolled && progress
            ? isLessonUnlocked(course, progress, l.id, authReq.isAdminPreview)
            : false,
      })),
  }));

  res.json({
    course: {
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle,
      instructorName: course.instructorName,
      language: course.language,
      priceEur: course.priceEur,
      priceDisplay: course.priceDisplay,
      passMarkPercent: course.passMarkPercent,
      coverImage: course.coverImage,
      overviewMarkdown: course.overviewMarkdown,
      modules,
    },
    enrolled,
    isAdminPreview: Boolean(authReq.isAdminPreview),
    progress,
  });
}

// ============================================================================
// STUDENT AUTH (/api/lms/auth/*)
// ============================================================================

export function studentRegisterHandler(req: Request, res: Response): void {
  const { email, name, password } = req.body as {
    email?: string;
    name?: string;
    password?: string;
  };

  const { account, error } = registerStudentAccount(
    email || '',
    name || '',
    password || ''
  );
  if (error || !account) {
    res.status(400).json({ error: error || 'No se pudo crear la cuenta.' });
    return;
  }

  const token = createStudentToken(account.email);
  res.status(201).json({
    token,
    student: {
      email: account.email,
      name: account.name,
      enrolledCourses: listEnrolledCourseSlugs(account.email),
    },
  });
}

export function studentLoginHandler(req: Request, res: Response): void {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };
  if (!email || !password) {
    res.status(400).json({ error: 'Introduce tu email y contraseña.' });
    return;
  }

  const account = authenticateStudentAccount(email, password);
  if (!account) {
    res.status(401).json({ error: 'Email o contraseña incorrectos.' });
    return;
  }

  const token = createStudentToken(account.email);
  res.json({
    token,
    student: {
      email: account.email,
      name: account.name,
      enrolledCourses: listEnrolledCourseSlugs(account.email),
    },
  });
}

export function studentMeHandler(req: Request, res: Response): void {
  const authReq = req as LmsAuthRequest;
  const email = authReq.studentEmail || '';
  const account = findStudentAccount(email);

  res.json({
    authenticated: true,
    isAdminPreview: Boolean(authReq.isAdminPreview),
    student: {
      email,
      name: account?.name || (authReq.isAdminPreview ? 'Admin Preview' : email),
      enrolledCourses: authReq.isAdminPreview
        ? listAllCourses().map((c) => c.slug)
        : listEnrolledCourseSlugs(email),
    },
  });
}

// ============================================================================
// ENROLLED STUDENT LESSON PLAYER ENDPOINTS (Strictly gated on server!)
// ============================================================================

export function getStudentLessonHandler(req: Request, res: Response): void {
  const authReq = req as LmsAuthRequest;
  const email = authReq.studentEmail!;
  const slug = String(req.params.slug || '');
  const lessonId = String(req.params.lessonId || '');

  const course = getCourseBySlug(slug);
  if (!course) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }

  if (!authReq.isAdminPreview && !isStudentEnrolled(email, course.slug)) {
    res.status(403).json({
      error: 'Necesitas estar inscrito en este curso para ver las lecciones.',
      code: 'NOT_ENROLLED',
    });
    return;
  }

  const ordered = getOrderedLessons(course);
  const idx = ordered.findIndex((item) => item.lesson.id === lessonId);
  if (idx < 0) {
    res.status(404).json({ error: 'Lección no encontrada.' });
    return;
  }

  const { module: mod, lesson } = ordered[idx];
  const progress = getOrCreateProgress(email, course.slug);

  if (!isLessonUnlocked(course, progress, lesson.id, authReq.isAdminPreview)) {
    const prev = ordered[idx - 1]?.lesson;
    res.status(403).json({
      error: `Completa el checklist y aprueba el quiz de la lección ${prev?.id || ''} para desbloquear esta lección.`,
      code: 'LESSON_LOCKED',
      requiredLessonId: prev?.id,
    });
    return;
  }

  // Enforce safety agreement (e.g., Lesson 6.1 `only-test-what-you-own`)
  if (
    lesson.requiresAgreement &&
    !progress.agreementsAccepted[lesson.requiresAgreement]
  ) {
    const agreementMeta = AGREEMENT_TEXTS[lesson.requiresAgreement] || {
      title: 'Acuerdo requerido',
      rule: lesson.introMarkdown || 'Debes aceptar las condiciones antes de continuar.',
      description: 'Acepta esta regla para acceder a la lección.',
    };
    res.json({
      lockedByAgreement: true,
      agreementKey: lesson.requiresAgreement,
      agreement: agreementMeta,
      lessonMeta: {
        id: lesson.id,
        title: lesson.title,
        moduleNumber: mod.number,
        moduleTitle: mod.title,
      },
      progress,
    });
    return;
  }

  const prevLesson = idx > 0 ? ordered[idx - 1].lesson : null;
  const nextLesson = idx < ordered.length - 1 ? ordered[idx + 1].lesson : null;

  // Strip admin-only `videoScenes` and strip quiz `answer` keys!
  res.json({
    lockedByAgreement: false,
    module: {
      id: mod.id,
      number: mod.number,
      slug: mod.slug,
      title: mod.title,
      goalMarkdown: mod.goalMarkdown,
      lessonsCount: mod.lessons.length,
    },
    lesson: {
      id: lesson.id,
      order: lesson.order,
      title: lesson.title,
      slug: lesson.slug,
      summary: lesson.summary,
      videoMinutes: lesson.videoMinutes,
      videoUrl: lesson.videoUrl,
      downloads: lesson.downloads,
      requiresAgreement: lesson.requiresAgreement,
      introMarkdown: lesson.introMarkdown,
      lessonMarkdown: lesson.lessonMarkdown,
      checklistGroups: lesson.checklistGroups,
      quiz: lesson.quiz.map((q) => ({
        id: q.id,
        number: q.number,
        prompt: q.prompt,
        options: shuffleArray(q.options),
      })),
    },
    navigation: {
      prev: prevLesson ? { id: prevLesson.id, title: prevLesson.title } : null,
      next: nextLesson
        ? {
            id: nextLesson.id,
            title: nextLesson.title,
            unlocked: isLessonUnlocked(
              course,
              progress,
              nextLesson.id,
              authReq.isAdminPreview
            ),
          }
        : null,
    },
    passMarkPercent: course.passMarkPercent,
    progress,
    isAdminPreview: Boolean(authReq.isAdminPreview),
  });
}

export function acceptAgreementHandler(req: Request, res: Response): void {
  const authReq = req as LmsAuthRequest;
  const email = authReq.studentEmail!;
  const slug = String(req.params.slug || '');
  const { agreementKey } = req.body as { agreementKey?: string };

  const course = getCourseBySlug(slug);
  if (!course) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }
  if (!authReq.isAdminPreview && !isStudentEnrolled(email, course.slug)) {
    res.status(403).json({ error: 'No estás inscrito en este curso.' });
    return;
  }
  if (!agreementKey) {
    res.status(400).json({ error: 'agreementKey requerido.' });
    return;
  }

  const progress = acceptCourseAgreement(email, course.slug, agreementKey);
  res.json({ accepted: true, agreementKey, progress });
}

export function toggleChecklistHandler(req: Request, res: Response): void {
  const authReq = req as LmsAuthRequest;
  const email = authReq.studentEmail!;
  const slug = String(req.params.slug || '');
  const lessonId = String(req.params.lessonId || '');
  const { itemId } = req.body as { itemId?: string };

  const course = getCourseBySlug(slug);
  if (!course) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }
  if (!authReq.isAdminPreview && !isStudentEnrolled(email, course.slug)) {
    res.status(403).json({ error: 'No estás inscrito en este curso.' });
    return;
  }
  if (!itemId) {
    res.status(400).json({ error: 'itemId requerido.' });
    return;
  }

  const result = toggleChecklistItem({ email, course, lessonId, itemId });
  res.json(result);
}

export function submitQuizHandler(req: Request, res: Response): void {
  const authReq = req as LmsAuthRequest;
  const email = authReq.studentEmail!;
  const slug = String(req.params.slug || '');
  const lessonId = String(req.params.lessonId || '');
  const { answers } = req.body as { answers?: Record<string, string> };

  const course = getCourseBySlug(slug);
  if (!course) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }
  if (!authReq.isAdminPreview && !isStudentEnrolled(email, course.slug)) {
    res.status(403).json({ error: 'No estás inscrito en este curso.' });
    return;
  }

  const entry = getOrderedLessons(course).find((x) => x.lesson.id === lessonId);
  if (!entry) {
    res.status(404).json({ error: 'Lección no encontrada.' });
    return;
  }

  const graded = gradeAndSaveLessonQuiz({
    email,
    course,
    lesson: entry.lesson,
    answers: answers || {},
  });

  res.json(graded);
}

// ============================================================================
// ADMIN LMS COURSE EDITOR ENDPOINTS (/api/admin/lms/*)
// ============================================================================

export function adminListCoursesHandler(_req: Request, res: Response): void {
  res.json({ courses: listAllCourses() });
}

export function adminGetCourseHandler(req: Request, res: Response): void {
  const course = getCourseBySlug(String(req.params.slug || ''));
  if (!course) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }
  res.json({
    course,
    enrollments: listEnrollmentsWithProgress(course.slug),
  });
}

export function adminSaveCourseHandler(req: Request, res: Response): void {
  const payload = req.body as LmsCourse;
  if (!payload || !payload.slug || !payload.title) {
    res.status(400).json({ error: 'slug y title son obligatorios.' });
    return;
  }
  const saved = upsertCourse(payload);
  res.json({ message: 'Curso guardado correctamente.', course: saved });
}

export function adminDeleteCourseHandler(req: Request, res: Response): void {
  const slug = String(req.params.slug || '');
  const deleted = deleteCourseBySlug(slug);
  if (!deleted) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }
  res.json({ message: 'Curso eliminado.' });
}

export function adminImportCourseHandler(req: Request, res: Response): void {
  try {
    const normalized = normalizeImportedCourseJson(req.body);
    const saved = upsertCourse(normalized);
    res.status(201).json({
      message: `Curso "${saved.title}" importado correctamente.`,
      course: saved,
    });
  } catch (err) {
    res.status(400).json({
      error:
        err instanceof Error ? err.message : 'Formato JSON de curso inválido.',
    });
  }
}

export function adminExportCourseMarkdownHandler(
  req: Request,
  res: Response
): void {
  const course = getCourseBySlug(String(req.params.slug || ''));
  if (!course) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }
  const md = exportCourseToMarkdown(course);
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${course.slug}.md"`
  );
  res.send(md);
}

export function adminEnrollStudentHandler(req: Request, res: Response): void {
  const slug = String(req.params.slug || '');
  const { email, sendEmail } = req.body as {
    email?: string;
    sendEmail?: boolean;
  };
  const course = getCourseBySlug(slug);
  if (!course) {
    res.status(404).json({ error: 'Curso no encontrado.' });
    return;
  }
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Introduce un email válido.' });
    return;
  }

  const enrollment = enrollStudentInCourse({
    email,
    courseSlug: course.slug,
    source: 'admin',
  });

  if (sendEmail !== false) {
    void sendCourseEnrollmentEmail({
      toEmail: enrollment.email,
      courseTitle: course.title,
      courseSlug: course.slug,
      instructorName: course.instructorName,
    });
  }

  res.status(201).json({
    enrollment,
    enrollments: listEnrollmentsWithProgress(course.slug),
  });
}

export function adminRevokeStudentHandler(req: Request, res: Response): void {
  const slug = String(req.params.slug || '');
  const { email } = req.body as { email?: string };
  if (!email) {
    res.status(400).json({ error: 'Email requerido.' });
    return;
  }
  revokeStudentEnrollment(email, slug);
  res.json({
    revoked: true,
    enrollments: listEnrollmentsWithProgress(slug),
  });
}

export function adminUploadCourseFileHandler(
  req: Request,
  res: Response
): void {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'No se recibió ningún archivo.' });
    return;
  }
  res.status(201).json({
    url: `/api/uploads/${file.filename}`,
    filename: file.originalname || file.filename,
    size: file.size,
    mimetype: file.mimetype,
  });
}
