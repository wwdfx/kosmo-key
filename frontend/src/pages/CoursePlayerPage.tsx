import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Download,
  Lock,
  LogOut,
  Menu,
  PlayCircle,
  ShieldAlert,
  X,
} from "lucide-react";
import LiquidButton from "../components/LiquidButton";
import LanguageToggle from "../components/LanguageToggle";
import MarkdownContent from "../components/lms/MarkdownContent";
import { useCart } from "../context/CartContext";
import {
  COURSE_TEXT,
  getInitialCourseLang,
  normalizeLang,
  saveCourseLang,
  type UiLang,
} from "../i18n/uiLang";
import type {
  LmsChecklistGroup,
  LmsDownloadItem,
  LmsQuizQuestion,
  QuizAttemptRecord,
  StudentCourseProgress,
  SyllabusCourse,
} from "../types/lms";

const STUDENT_TOKEN_KEY = "kosmokey_student_token";
const ADMIN_TOKEN_KEY = "kosmokey_admin_token";

interface ActiveLessonPayload {
  lockedByAgreement: boolean;
  agreementKey?: string;
  agreement?: { title: string; rule: string; description: string };
  lessonMeta?: {
    id: string;
    title: string;
    moduleNumber: number;
    moduleTitle: string;
  };
  module?: {
    id: string;
    number: number;
    slug: string;
    title: string;
    goalMarkdown: string;
    lessonsCount: number;
  };
  lesson?: {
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
    lessonMarkdown: string;
    checklistGroups: LmsChecklistGroup[];
    quiz: LmsQuizQuestion[];
  };
  navigation?: {
    prev: { id: string; title: string } | null;
    next: { id: string; title: string; unlocked: boolean } | null;
  };
  passMarkPercent?: number;
  progress: StudentCourseProgress;
  isAdminPreview?: boolean;
}

interface QuizResultItem {
  questionId: string;
  chosen: string | null;
  correctAnswer: string;
  isCorrect: boolean;
}

function shuffleItems<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderVideoEmbed(
  videoUrl: string | null,
  minutes: number,
  placeholderTitle: string,
  placeholderBody: string
) {
  if (!videoUrl) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-gradient-to-br from-[#0e1a08] via-[#070707] to-[#0a0a0a] p-6 text-center">
        <PlayCircle size={48} className="text-(--accent-green)/75" />
        <p className="text-[14px] font-bold uppercase text-white">
          {placeholderTitle}
        </p>
        <p className="font-redhat max-w-[440px] text-[13px] text-white/60">
          {placeholderBody}
        </p>
      </div>
    );
  }

  const ytMatch = videoUrl.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${ytMatch[1]}`}
          title={`Lesson video (${minutes} min)`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );
  }

  const vimeoMatch = videoUrl.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black">
        <iframe
          src={`https://player.vimeo.com/video/${vimeoMatch[1]}`}
          title={`Lesson video (${minutes} min)`}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );
  }

  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black">
      <video src={videoUrl} controls className="h-full w-full" />
    </div>
  );
}

export default function CoursePlayerPage() {
  const { slug, lessonId } = useParams<{ slug?: string; lessonId?: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const courseSlug = slug || "build-secure-launch";
  const [lang, setLang] = useState<UiLang>(() => getInitialCourseLang("en"));
  const t = COURSE_TEXT[lang];

  function handleLangChange(next: UiLang) {
    setLang(next);
    saveCourseLang(next);
  }

  const [token, setToken] = useState<string>(
    () =>
      window.localStorage.getItem(STUDENT_TOKEN_KEY) ||
      window.localStorage.getItem(ADMIN_TOKEN_KEY) ||
      ""
  );
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [syllabus, setSyllabus] = useState<SyllabusCourse | null>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [isAdminPreview, setIsAdminPreview] = useState(false);
  const [progress, setProgress] = useState<StudentCourseProgress | null>(null);
  const [studentEmail, setStudentEmail] = useState("");

  const [activeLessonId, setActiveLessonId] = useState<string>(lessonId || "");
  const [lessonData, setLessonData] = useState<ActiveLessonPayload | null>(null);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Agreement checkbox state
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [submittingAgreement, setSubmittingAgreement] = useState(false);

  // Quiz interactive state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResults, setQuizResults] = useState<{
    attempt: QuizAttemptRecord;
    results: QuizResultItem[];
  } | null>(null);
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);

  const fetchSyllabus = useCallback(
    async (activeToken: string) => {
      const res = await fetch(
        `/api/lms/courses/${encodeURIComponent(courseSlug)}`,
        {
          headers: activeToken
            ? { Authorization: `Bearer ${activeToken}` }
            : undefined,
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      setSyllabus(data.course);
      setEnrolled(Boolean(data.enrolled));
      setIsAdminPreview(Boolean(data.isAdminPreview));
      setProgress(data.progress || null);
      if (!window.localStorage.getItem("kosmokey_course_lang")) {
        const courseLang = normalizeLang(data.course?.language);
        if (courseLang) setLang(courseLang);
      }

      if (!lessonId && data.course?.modules?.length) {
        const all = data.course.modules.flatMap(
          (m: SyllabusCourse["modules"][number]) => m.lessons
        );
        const firstIncomplete =
          all.find(
            (l: SyllabusCourse["modules"][number]["lessons"][number]) =>
              l.unlocked && !l.completed
          ) || all[0];
        if (firstIncomplete) {
          setActiveLessonId((prev) => prev || firstIncomplete.id);
        }
      }
    },
    [courseSlug, lessonId]
  );

  useEffect(() => {
    if (lessonId) setActiveLessonId(lessonId);
  }, [lessonId]);

  useEffect(() => {
    void fetchSyllabus(token);
    if (!token) return;
    fetch("/api/lms/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setStudentEmail(data.student?.email || "");
        } else {
          window.localStorage.removeItem(STUDENT_TOKEN_KEY);
          setToken("");
        }
      })
      .catch(() => {});
  }, [token, fetchSyllabus]);

  const fetchLesson = useCallback(
    async (targetLessonId: string, activeToken: string) => {
      if (!targetLessonId || !activeToken) return;
      setLoadingLesson(true);
      setLessonError(null);
      setQuizResults(null);
      setQuizAnswers({});
      setAgreementChecked(false);
      setUnlockNotice(null);

      try {
        const res = await fetch(
          `/api/lms/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(targetLessonId)}`,
          { headers: { Authorization: `Bearer ${activeToken}` } }
        );
        const data = await res.json();
        if (!res.ok) {
          setLessonData(null);
          setLessonError(data?.error || t.cannotOpenLesson);
          return;
        }
        const normalizedLessonData: ActiveLessonPayload = data.lesson?.quiz
          ? {
              ...data,
              lesson: {
                ...data.lesson,
                quiz: data.lesson.quiz.map((q: LmsQuizQuestion) => ({
                  ...q,
                  options: shuffleItems(q.options),
                })),
              },
            }
          : data;
        setLessonData(normalizedLessonData);
        setProgress(data.progress || null);
      } catch {
        setLessonError(t.connectionError);
      } finally {
        setLoadingLesson(false);
      }
    },
    [courseSlug, t.cannotOpenLesson, t.connectionError]
  );

  useEffect(() => {
    if (token && enrolled && activeLessonId) {
      void fetchLesson(activeLessonId, token);
    }
  }, [token, enrolled, activeLessonId, fetchLesson]);

  async function handleAuthSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const endpoint =
        authMode === "register"
          ? "/api/lms/auth/register"
          : "/api/lms/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Error de autenticación.");
      window.localStorage.setItem(STUDENT_TOKEN_KEY, data.token);
      setToken(data.token);
      setStudentEmail(data.student?.email || authEmail);
      setAuthPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Error de acceso.");
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(STUDENT_TOKEN_KEY);
    setToken("");
    setStudentEmail("");
    setEnrolled(false);
    setLessonData(null);
  }

  async function handleAcceptAgreement() {
    if (!lessonData?.agreementKey || !token) return;
    setSubmittingAgreement(true);
    try {
      const res = await fetch(
        `/api/lms/courses/${encodeURIComponent(courseSlug)}/agreements`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ agreementKey: lessonData.agreementKey }),
        }
      );
      if (res.ok) {
        await fetchLesson(activeLessonId, token);
        await fetchSyllabus(token);
      }
    } finally {
      setSubmittingAgreement(false);
    }
  }

  async function handleToggleCheck(itemId: string) {
    if (!token || !activeLessonId) return;
    const res = await fetch(
      `/api/lms/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(activeLessonId)}/checklist`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ itemId }),
      }
    );
    if (!res.ok) return;
    const data = await res.json();
    setProgress(data.progress);
    if (data.justCompleted) {
      setUnlockNotice(t.lessonUnlockedNotice);
      setLessonData((prev) =>
        prev?.navigation?.next
          ? {
              ...prev,
              progress: data.progress,
              navigation: {
                ...prev.navigation,
                next: { ...prev.navigation.next, unlocked: true },
              },
            }
          : prev
      );
      await fetchSyllabus(token);
    }
  }

  function handleRetryQuiz() {
    setQuizResults(null);
    setQuizAnswers({});
    setLessonData((prev) =>
      prev?.lesson?.quiz
        ? {
            ...prev,
            lesson: {
              ...prev.lesson,
              quiz: prev.lesson.quiz.map((q) => ({
                ...q,
                options: shuffleItems(q.options),
              })),
            },
          }
        : prev
    );
  }

  async function handleSubmitQuiz(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token || !activeLessonId) return;
    setQuizSubmitting(true);
    try {
      const res = await fetch(
        `/api/lms/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(activeLessonId)}/quiz`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ answers: quizAnswers }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        setQuizResults(data);
        if (data.progress) {
          setProgress(data.progress);
        }
        if (data.justCompleted) {
          setUnlockNotice(t.lessonUnlockedNotice);
          setLessonData((prev) =>
            prev?.navigation?.next
              ? {
                  ...prev,
                  progress: data.progress || prev.progress,
                  navigation: {
                    ...prev.navigation,
                    next: { ...prev.navigation.next, unlocked: true },
                  },
                }
              : prev
          );
        }
        await fetchSyllabus(token);
      }
    } finally {
      setQuizSubmitting(false);
    }
  }

  function goToLesson(id: string) {
    setActiveLessonId(id);
    setSidebarOpen(false);
    navigate(`/cursos/${courseSlug}/leccion/${id}`, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // 1. Not authenticated -> Student Login / Register Gate
  if (!token) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center px-4 py-14">
        <div className="w-full max-w-[460px] rounded-3xl border border-white/15 bg-[#0a0a0a] p-8 shadow-2xl">
          <div className="mb-4 flex justify-end">
            <LanguageToggle lang={lang} onChange={handleLangChange} />
          </div>
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-(--accent-green)">
            {t.campusBadge}
          </p>
          <h1 className="mt-2 text-center text-[22px] font-bold uppercase">
            {syllabus?.title || t.courseAccess}
          </h1>
          <p className="font-redhat mt-2 text-center text-[13px] text-white/65">
            {authMode === "login" ? t.loginHint : t.registerHint}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2 rounded-full border border-white/15 bg-black p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError(null);
              }}
              className={`cursor-pointer rounded-full py-2 text-[12px] font-bold uppercase transition ${
                authMode === "login"
                  ? "bg-(--accent-green) text-black"
                  : "text-white/70 hover:text-white"
              }`}
            >
              {t.tabLogin}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthError(null);
              }}
              className={`cursor-pointer rounded-full py-2 text-[12px] font-bold uppercase transition ${
                authMode === "register"
                  ? "bg-(--accent-green) text-black"
                  : "text-white/70 hover:text-white"
              }`}
            >
              {t.tabRegister}
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-5 flex flex-col gap-3.5">
            {authMode === "register" && (
              <input
                type="text"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                placeholder={t.namePh}
                required
                className="rounded-full border border-white/20 bg-black px-4 py-3 text-[12px] text-white outline-none placeholder:text-white/45 focus:border-(--accent-green)"
              />
            )}
            <input
              type="email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder={t.emailPh}
              required
              className="rounded-full border border-white/20 bg-black px-4 py-3 text-[12px] text-white outline-none placeholder:text-white/45 focus:border-(--accent-green)"
            />
            <input
              type="password"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder={t.passwordPh}
              required
              minLength={6}
              className="rounded-full border border-white/20 bg-black px-4 py-3 text-[12px] text-white outline-none placeholder:text-white/45 focus:border-(--accent-green)"
            />
            {authError && (
              <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-[12px] text-red-300">
                {authError}
              </p>
            )}
            <LiquidButton
              type="submit"
              variant="green"
              size="md"
              disabled={authLoading}
              className="mt-1 w-full justify-center uppercase"
            >
              {authLoading
                ? t.entering
                : authMode === "login"
                  ? t.enterBtn
                  : t.registerBtn}
            </LiquidButton>
          </form>

          <div className="mt-6 text-center">
            <Link
              to={`/cursos/${courseSlug}`}
              className="text-[12px] text-white/60 hover:text-(--accent-green)"
            >
              {t.backToCoursePage}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // 2. Authenticated but NOT enrolled
  if (syllabus && !enrolled) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-[680px] flex-col items-center justify-center gap-6 px-5 py-16 text-center">
        <LanguageToggle lang={lang} onChange={handleLangChange} />
        <Lock size={46} className="text-(--accent-green)" />
        <h1 className="text-[24px] font-bold uppercase md:text-[32px]">
          {t.studentsOnlyTitle}
        </h1>
        <p className="font-redhat text-[15px] leading-relaxed text-white/75">
          {t.signedInAs}{" "}
          <strong className="text-white">{studentEmail}</strong>,{" "}
          {t.notEnrolledYet}{" "}
          <strong className="text-white">{syllabus.title}</strong>.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <LiquidButton
            variant="green"
            size="product"
            onClick={() =>
              addItem({
                itemType: "course",
                itemId: syllabus.slug,
                title: `CURSO: ${syllabus.title}`,
                subtitle: syllabus.subtitle,
                priceEur: syllabus.priceEur,
              })
            }
          >
            {syllabus.priceDisplay} — {t.buyAccess}
          </LiquidButton>
          <LiquidButton size="md" onClick={handleLogout}>
            {t.switchAccount}
          </LiquidButton>
        </div>
      </main>
    );
  }

  const totalLessons =
    syllabus?.modules.reduce((s, m) => s + m.lessons.length, 0) || 0;
  const completedCount = progress?.completedLessonIds.length || 0;
  const progressPct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#040404] text-white">
      {/* Top Course Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/12 bg-black/95 px-4 py-3 backdrop-blur-md md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Abrir temario"
            className="cursor-pointer rounded-lg border border-white/15 p-2 lg:hidden"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <Link
            to={`/cursos/${courseSlug}`}
            className="truncate text-[13px] font-bold uppercase text-white hover:text-(--accent-green) md:text-[15px]"
          >
            {syllabus?.title || "Curso"}
          </Link>
          {isAdminPreview && (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="rounded-full bg-(--accent-green)/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-(--accent-green)">
                {t.adminPreview}
              </span>
              <Link
                to="/admin"
                className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white/70 transition hover:border-white/40 hover:text-white"
              >
                ← {t.adminConsoleLink}
              </Link>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-2 md:flex">
            <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-(--accent-green) transition-all"
              />
            </div>
            <span className="text-[11px] text-white/70">
              {completedCount}/{totalLessons} ({progressPct}%)
            </span>
          </div>
          <LanguageToggle lang={lang} onChange={handleLangChange} compact />
          {!isAdminPreview && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/70 hover:text-white"
            >
              <LogOut size={12} /> {t.signOut}
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[320px_1fr]">
        {/* Sidebar Syllabus */}
        <aside
          className={`${
            sidebarOpen ? "block" : "hidden"
          } border-b border-white/10 bg-[#080808] p-4 lg:sticky lg:top-[57px] lg:block lg:h-[calc(100vh-57px)] lg:overflow-y-auto lg:border-b-0 lg:border-r`}
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-(--accent-green)">
              {t.courseProgress}
            </span>
            <span className="text-[11px] text-white/60">{progressPct}%</span>
          </div>
          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-(--accent-green)"
            />
          </div>

          <div className="flex flex-col gap-4">
            {syllabus?.modules.map((mod) => (
              <div key={mod.id}>
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
                  {t.moduleWord} {mod.number} · {mod.title}
                </p>
                <div className="flex flex-col gap-1">
                  {mod.lessons.map((l) => {
                    const isCurrent = l.id === activeLessonId;
                    const canOpen = isAdminPreview || l.unlocked;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        disabled={!canOpen}
                        onClick={() => canOpen && goToLesson(l.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] transition ${
                          isCurrent
                            ? "bg-(--accent-green)/15 font-bold text-(--accent-green) ring-1 ring-(--accent-green)/40"
                            : canOpen
                              ? "cursor-pointer text-white/80 hover:bg-white/5 hover:text-white"
                              : "cursor-not-allowed text-white/35"
                        }`}
                      >
                        <span className="shrink-0">
                          {l.completed ? (
                            <CheckCircle2
                              size={14}
                              className="text-(--accent-green)"
                            />
                          ) : canOpen ? (
                            <PlayCircle size={14} />
                          ) : (
                            <Lock size={13} />
                          )}
                        </span>
                        <span className="truncate">
                          {l.id} {l.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Lesson View */}
        <main className="min-w-0 px-5 py-8 md:px-10 lg:px-14 lg:py-10">
          {loadingLesson ? (
            <div className="py-20 text-center text-white/60">
              {t.loadingLesson}
            </div>
          ) : lessonError ? (
            <div className="mx-auto max-w-[600px] rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-6 text-center">
              <Lock size={34} className="mx-auto mb-3 text-yellow-300" />
              <p className="text-[15px] text-yellow-100">{lessonError}</p>
            </div>
          ) : lessonData?.lockedByAgreement && lessonData.agreement ? (
            /* Mandatory Safety Agreement Gate (Lesson 6.1) */
            <div className="mx-auto max-w-[720px] rounded-3xl border border-yellow-400/35 bg-[#0e0c07] p-7 md:p-10">
              <div className="flex items-center gap-3 text-yellow-300">
                <ShieldAlert size={28} />
                <span className="text-[12px] font-bold uppercase tracking-widest">
                  {t.moduleWord} {lessonData.lessonMeta?.moduleNumber} ·{" "}
                  {t.mandatoryAgreement}
                </span>
              </div>
              <h1 className="mt-4 text-[22px] font-bold uppercase md:text-[28px]">
                {lessonData.agreementKey === "only-test-what-you-own"
                  ? t.agreementTitleDefault
                  : lessonData.agreement.title}
              </h1>
              <p className="font-redhat mt-3 text-[15px] leading-relaxed text-white/80">
                {lessonData.agreementKey === "only-test-what-you-own"
                  ? t.agreementDescDefault
                  : lessonData.agreement.description}
              </p>
              <blockquote className="my-6 rounded-xl border border-(--accent-green)/35 border-l-4 border-l-(--accent-green) bg-black/70 p-5 text-[16px] font-bold italic leading-relaxed text-white">
                “
                {lessonData.agreementKey === "only-test-what-you-own"
                  ? t.agreementRuleDefault
                  : lessonData.agreement.rule}
                ”
              </blockquote>

              <label className="flex cursor-pointer items-start gap-3 text-[14px] text-white/90">
                <input
                  type="checkbox"
                  checked={agreementChecked}
                  onChange={(e) => setAgreementChecked(e.target.checked)}
                  className="mt-1 size-4 accent-(--accent-green)"
                />
                <span className="font-redhat">{t.agreementCheckbox}</span>
              </label>

              <div className="mt-6">
                <LiquidButton
                  variant="green"
                  size="service"
                  disabled={!agreementChecked || submittingAgreement}
                  onClick={() => void handleAcceptAgreement()}
                >
                  {submittingAgreement
                    ? t.recordingAgreement
                    : t.acceptAgreementBtn}
                </LiquidButton>
              </div>
            </div>
          ) : lessonData?.lesson ? (
            <div className="mx-auto flex max-w-[860px] flex-col gap-8">
              {/* Lesson Header */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-(--accent-green)">
                  {t.moduleWord} {lessonData.module?.number} ·{" "}
                  {lessonData.module?.title} · {t.lessonWord}{" "}
                  {lessonData.lesson.id}
                </p>
                <h1 className="mt-2 text-[24px] font-bold uppercase leading-[1.3] md:text-[34px]">
                  {lessonData.lesson.title}
                </h1>
                {lessonData.lesson.summary && (
                  <p className="font-redhat mt-2 text-[15px] text-white/70">
                    {lessonData.lesson.summary}
                  </p>
                )}
              </div>

              {/* Optional Intro Paragraph (e.g., Lesson 6.1 testing rule reminder) */}
              {lessonData.lesson.introMarkdown && (
                <div className="rounded-2xl border border-yellow-400/25 bg-yellow-500/5 px-5 py-3">
                  <MarkdownContent
                    markdown={lessonData.lesson.introMarkdown}
                    lang={lang}
                  />
                </div>
              )}

              {/* Video Player */}
              {renderVideoEmbed(
                lessonData.lesson.videoUrl,
                lessonData.lesson.videoMinutes,
                t.videoPlaceholderTitle(lessonData.lesson.videoMinutes),
                t.videoPlaceholderBody
              )}

              {/* Downloads */}
              {lessonData.lesson.downloads.length > 0 && (
                <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-5">
                  <h2 className="mb-3 text-[13px] font-bold uppercase text-(--accent-green)">
                    {t.downloadsTitle}
                  </h2>
                  <div className="flex flex-wrap gap-2.5">
                    {lessonData.lesson.downloads.map((dl) => (
                      <a
                        key={dl.id}
                        href={dl.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={dl.filename}
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black px-4 py-2 text-[12px] text-white transition hover:border-(--accent-green) hover:text-(--accent-green)"
                      >
                        <Download size={14} /> {dl.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Written Lesson Text */}
              <article className="rounded-2xl border border-white/10 bg-[#090909] px-5 py-6 md:px-8 md:py-8">
                <MarkdownContent
                  markdown={lessonData.lesson.lessonMarkdown}
                  lang={lang}
                />
              </article>

              {/* Checklist ("Before the next lesson" / "Go-live checklist") */}
              <section className="rounded-2xl border border-white/15 bg-[#0a0a0a] p-6 md:p-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[16px] font-bold uppercase text-(--accent-green) md:text-[18px]">
                      {lessonData.lesson.id === "10.1"
                        ? t.checklistHeadingFinal
                        : t.checklistHeadingDefault}
                    </h2>
                    <p className="font-redhat mt-1 text-[13px] text-white/65">
                      {lessonData.lesson.quiz.length > 0
                        ? t.checklistHelpWithQuiz
                        : t.checklistHelpNoQuiz}
                    </p>
                  </div>
                  {progress?.completedLessonIds.includes(
                    lessonData.lesson.id
                  ) && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-(--accent-green)/15 px-3 py-1 text-[11px] font-bold uppercase text-(--accent-green)">
                      <CheckCircle2 size={14} /> {t.completedBadge}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-5">
                  {lessonData.lesson.checklistGroups.map((group) => (
                    <div key={group.id} className="flex flex-col gap-2.5">
                      {group.title && (
                        <h3 className="text-[13px] font-bold uppercase text-white">
                          {group.title}
                        </h3>
                      )}
                      {group.items.map((item) => {
                        const checked = Boolean(
                          progress?.checkedItemIds.includes(item.id)
                        );
                        return (
                          <label
                            key={item.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition ${
                              checked
                                ? "border-(--accent-green)/40 bg-(--accent-green)/5"
                                : "border-white/10 bg-black/60 hover:border-white/25"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => void handleToggleCheck(item.id)}
                              className="mt-1 size-4 shrink-0 accent-(--accent-green)"
                            />
                            <span
                              className={`font-redhat text-[14px] leading-relaxed md:text-[15px] ${
                                checked
                                  ? "text-white/60 line-through"
                                  : "text-white/95"
                              }`}
                            >
                              {item.text}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {unlockNotice && (
                  <p className="mt-4 rounded-xl border border-(--accent-green)/40 bg-(--accent-green)/10 px-4 py-2.5 text-[13px] text-(--accent-green)">
                    {unlockNotice}
                  </p>
                )}
              </section>

              {/* Quiz */}
              {lessonData.lesson.quiz.length > 0 && (
                <section className="rounded-2xl border border-white/15 bg-[#0a0a0a] p-6 md:p-8">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[16px] font-bold uppercase text-(--accent-green) md:text-[18px]">
                        {lessonData.lesson.id === "10.1"
                          ? t.finalQuizHeading
                          : t.quizHeading}
                      </h2>
                      <p className="font-redhat mt-1 text-[13px] text-white/65">
                        {t.passMarkLabel}: {lessonData.passMarkPercent || 70}%
                      </p>
                    </div>
                    {(quizResults?.attempt ||
                      progress?.quizAttempts?.[lessonData.lesson.id]) && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-(--accent-green)/40 bg-(--accent-green)/10 px-3.5 py-1 text-[12px] font-bold text-(--accent-green)">
                        <Award size={14} />
                        {
                          (
                            quizResults?.attempt ||
                            progress?.quizAttempts?.[lessonData.lesson.id]
                          )?.score
                        }
                        /
                        {
                          (
                            quizResults?.attempt ||
                            progress?.quizAttempts?.[lessonData.lesson.id]
                          )?.total
                        }{" "}
                        (
                        {
                          (
                            quizResults?.attempt ||
                            progress?.quizAttempts?.[lessonData.lesson.id]
                          )?.percent
                        }
                        %)
                      </span>
                    )}
                  </div>

                  <form
                    onSubmit={handleSubmitQuiz}
                    className="flex flex-col gap-6"
                  >
                    {lessonData.lesson.quiz.map((q) => {
                      const graded = quizResults?.results.find(
                        (r) => r.questionId === q.id
                      );
                      return (
                        <div
                          key={q.id}
                          className="rounded-xl border border-white/10 bg-black/50 p-4 md:p-5"
                        >
                          <p className="text-[14px] font-bold leading-snug text-white md:text-[15px]">
                            {q.number}. {q.prompt}
                          </p>
                          <div className="mt-3 flex flex-col gap-2">
                            {q.options.map((opt, optIdx) => {
                              const displayLetter = String.fromCharCode(
                                65 + optIdx
                              );
                              const selected = quizAnswers[q.id] === opt.id;
                              let borderCls = "border-white/10 bg-black/40";
                              if (graded) {
                                if (opt.id === graded.correctAnswer) {
                                  borderCls =
                                    "border-(--accent-green)/70 bg-(--accent-green)/10";
                                } else if (selected && !graded.isCorrect) {
                                  borderCls = "border-red-500/60 bg-red-500/10";
                                }
                              } else if (selected) {
                                borderCls =
                                  "border-(--accent-green)/50 bg-(--accent-green)/5";
                              }
                              return (
                                <label
                                  key={opt.id}
                                  className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 text-[14px] transition ${borderCls}`}
                                >
                                  <input
                                    type="radio"
                                    name={`quiz-${q.id}`}
                                    value={opt.id}
                                    checked={selected}
                                    onChange={() =>
                                      setQuizAnswers((prev) => ({
                                        ...prev,
                                        [q.id]: opt.id,
                                      }))
                                    }
                                    className="mt-1 accent-(--accent-green)"
                                  />
                                  <span className="font-redhat text-white/90">
                                    <strong className="uppercase text-(--accent-green)">
                                      {displayLetter})
                                    </strong>{" "}
                                    {opt.text}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    <div className="flex flex-wrap items-center gap-4">
                      <LiquidButton
                        type="submit"
                        variant="green"
                        size="service"
                        disabled={quizSubmitting}
                      >
                        {quizSubmitting ? t.grading : t.submitAnswers}
                      </LiquidButton>
                      {quizResults && (
                        <LiquidButton
                          type="button"
                          size="md"
                          onClick={handleRetryQuiz}
                        >
                          {t.retryQuiz}
                        </LiquidButton>
                      )}
                      {quizResults && (
                        <span
                          className={`text-[13px] font-bold ${
                            quizResults.attempt.passed
                              ? "text-(--accent-green)"
                              : "text-yellow-300"
                          }`}
                        >
                          {quizResults.attempt.passed
                            ? progress?.completedLessonIds.includes(
                                lessonData.lesson.id
                              )
                              ? t.quizPassedUnlocked(
                                  quizResults.attempt.score,
                                  quizResults.attempt.total
                                )
                              : t.quizPassedNeedChecklist(
                                  quizResults.attempt.score,
                                  quizResults.attempt.total
                                )
                            : t.quizFailed(
                                quizResults.attempt.score,
                                quizResults.attempt.total
                              )}
                        </span>
                      )}
                    </div>
                  </form>
                </section>
              )}

              {/* Prev / Next Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                {lessonData.navigation?.prev ? (
                  <LiquidButton
                    size="md"
                    onClick={() => goToLesson(lessonData.navigation!.prev!.id)}
                  >
                    <ArrowLeft size={15} /> {lessonData.navigation.prev.id}
                  </LiquidButton>
                ) : (
                  <div />
                )}

                {lessonData.navigation?.next && (
                  <LiquidButton
                    variant="green"
                    size="md"
                    disabled={!lessonData.navigation.next.unlocked}
                    onClick={() => goToLesson(lessonData.navigation!.next!.id)}
                  >
                    {lessonData.navigation.next.unlocked ? (
                      <>
                        {t.nextLesson} ({lessonData.navigation.next.id}){" "}
                        <ArrowRight size={15} />
                      </>
                    ) : (
                      <>
                        <Lock size={14} />{" "}
                        {lessonData.lesson.quiz.length > 0
                          ? t.lockedNeedBoth
                          : t.lockedNeedChecklist}
                      </>
                    )}
                  </LiquidButton>
                )}
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
