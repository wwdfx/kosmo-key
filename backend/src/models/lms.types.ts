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
  id: string; // "a" | "b" | "c" | "d"
  text: string;
}

export interface LmsQuizQuestion {
  id: string;
  number: number;
  prompt: string;
  options: LmsQuizOption[];
  answer: string; // e.g. "b"
}

export interface LmsDownloadItem {
  id: string;
  title: string;
  url: string;
  filename?: string;
}

export interface LmsLesson {
  id: string; // stable key like "1.1", "4.2"
  order: number; // 1..N across the entire course
  title: string;
  slug: string;
  summary: string;
  videoMinutes: number;
  videoUrl: string | null;
  downloads: LmsDownloadItem[];
  requiresAgreement: string | null; // e.g. "only-test-what-you-own"
  introMarkdown: string | null;
  videoScenes: LmsVideoScene[]; // Admin only! Never sent to students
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
  language: string; // "en" | "es"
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

export interface StudentAccount {
  id: string;
  email: string;
  name: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface CourseEnrollment {
  id: string;
  email: string;
  courseSlug: string;
  source: 'stripe' | 'admin';
  orderId?: string;
  enrolledAt: string;
}

export interface QuizAttemptRecord {
  lessonId: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  answers: Record<string, string>; // questionId -> chosen option id
  submittedAt: string;
}

export interface StudentCourseProgress {
  email: string;
  courseSlug: string;
  checkedItemIds: string[];
  completedLessonIds: string[];
  quizAttempts: Record<string, QuizAttemptRecord>;
  agreementsAccepted: Record<string, string>; // agreementKey -> ISO timestamp
  updatedAt: string;
}

export interface LmsStudentsStore {
  accounts: StudentAccount[];
  enrollments: CourseEnrollment[];
  progress: Record<string, StudentCourseProgress>; // key: `${email}::${courseSlug}`
}
