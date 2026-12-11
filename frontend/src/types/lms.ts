export interface LmsVideoScene {
  id: string;
  number: number;
  name: string;
  show: string;
  say: string;
}

export interface LmsChecklistItem {
  id: string;
  text: string;
}

export interface LmsChecklistGroup {
  id: string;
  title: string | null;
  items: LmsChecklistItem[];
}

export interface LmsQuizOption {
  id: string;
  text: string;
}

export interface LmsQuizQuestion {
  id: string;
  number: number;
  prompt: string;
  options: LmsQuizOption[];
  answer?: string; // Present in admin editor; stripped in student API
}

export interface LmsDownloadItem {
  id: string;
  title: string;
  url: string;
  filename?: string;
}

export interface LmsLesson {
  id: string;
  order: number;
  title: string;
  slug: string;
  summary: string;
  videoMinutes: number;
  videoUrl: string | null;
  downloads: LmsDownloadItem[];
  requiresAgreement: string | null;
  introMarkdown: string | null;
  videoScenes: LmsVideoScene[];
  lessonMarkdown: string;
  checklistGroups: LmsChecklistGroup[];
  quiz: LmsQuizQuestion[];
  published: boolean;
}

export interface LmsModule {
  id: string;
  number: number;
  slug: string;
  title: string;
  goalMarkdown: string;
  lessons: LmsLesson[];
}

export interface LmsCourse {
  slug: string;
  title: string;
  subtitle: string;
  instructorName: string;
  language: string;
  priceEur: number;
  priceDisplay: string;
  passMarkPercent: number;
  coverImage: string;
  overviewMarkdown: string;
  published: boolean;
  modules: LmsModule[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicCourseSummary {
  slug: string;
  title: string;
  subtitle: string;
  instructorName: string;
  language: string;
  priceEur: number;
  priceDisplay: string;
  coverImage: string;
  modulesCount: number;
  lessonsCount: number;
  totalMinutes: number;
  totalChecklist: number;
  totalQuiz: number;
}

export interface SyllabusLesson {
  id: string;
  order: number;
  title: string;
  slug: string;
  summary: string;
  videoMinutes: number;
  requiresAgreement: string | null;
  checklistCount: number;
  quizCount: number;
  completed: boolean;
  unlocked: boolean;
}

export interface SyllabusModule {
  id: string;
  number: number;
  slug: string;
  title: string;
  goalMarkdown: string;
  lessons: SyllabusLesson[];
}

export interface SyllabusCourse {
  slug: string;
  title: string;
  subtitle: string;
  instructorName: string;
  language: string;
  priceEur: number;
  priceDisplay: string;
  passMarkPercent: number;
  coverImage: string;
  overviewMarkdown: string;
  modules: SyllabusModule[];
}

export interface QuizAttemptRecord {
  lessonId: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  answers: Record<string, string>;
  submittedAt: string;
}

export interface StudentCourseProgress {
  email: string;
  courseSlug: string;
  checkedItemIds: string[];
  completedLessonIds: string[];
  quizAttempts: Record<string, QuizAttemptRecord>;
  agreementsAccepted: Record<string, string>;
  updatedAt: string;
}

export interface EnrollmentWithProgress {
  id: string;
  email: string;
  courseSlug: string;
  source: "stripe" | "admin";
  orderId?: string;
  enrolledAt: string;
  name: string | null;
  hasAccount: boolean;
  completedLessonsCount: number;
  totalLessons: number;
  agreementsAccepted: Record<string, string>;
}
