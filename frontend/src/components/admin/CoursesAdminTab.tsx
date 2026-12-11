import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Columns2,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  Film,
  HelpCircle,
  ListChecks,
  Pencil,
  Plus,
  Save,
  Search,
  Settings2,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import ImageField from "./ImageField";
import MarkdownContent from "../lms/MarkdownContent";
import { COURSES_ADMIN_TEXT, type UiLang } from "../../i18n/uiLang";
import type {
  EnrollmentWithProgress,
  LmsCourse,
  LmsLesson,
  LmsModule,
} from "../../types/lms";

interface CoursesAdminTabProps {
  token: string;
  lang: UiLang;
  onNotify: (type: "ok" | "err", msg: string) => void;
}

type LessonEditorTab = "video" | "text" | "checklist" | "quiz";
type CourseWorkspaceTab = "curriculum" | "students" | "settings";
type MarkdownViewMode = "edit" | "split" | "preview";

const inputCls =
  "w-full rounded-xl border border-white/12 bg-black/90 px-3.5 py-2.5 text-[13px] text-white outline-none transition placeholder:text-white/35 focus:border-(--accent-green) focus:ring-2 focus:ring-(--accent-green)/15";
const textareaCls =
  "w-full rounded-xl border border-white/12 bg-black/90 px-3.5 py-2.5 text-[13px] leading-relaxed text-white outline-none transition placeholder:text-white/35 focus:border-(--accent-green) focus:ring-2 focus:ring-(--accent-green)/15";
const labelCls =
  "font-redhat text-[11px] font-bold uppercase tracking-wider text-white/60";
const cardCls =
  "rounded-2xl border border-white/10 bg-gradient-to-b from-[#121212] to-[#0b0b0b] p-5 md:p-6 shadow-lg shadow-black/40 flex flex-col gap-4";

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export default function CoursesAdminTab({
  token,
  lang,
  onNotify,
}: CoursesAdminTabProps) {
  const t = COURSES_ADMIN_TEXT[lang];

  const [courses, setCourses] = useState<LmsCourse[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>("");
  const [courseDraft, setCourseDraft] = useState<LmsCourse | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [workspaceTab, setWorkspaceTab] =
    useState<CourseWorkspaceTab>("curriculum");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(
    {}
  );
  const [lessonFilter, setLessonFilter] = useState("");
  const [lessonTab, setLessonTab] = useState<LessonEditorTab>("video");
  const [markdownMode, setMarkdownMode] = useState<MarkdownViewMode>("edit");

  // Enrollments state
  const [enrollments, setEnrollments] = useState<EnrollmentWithProgress[]>([]);
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const jsonImportRef = useRef<HTMLInputElement | null>(null);
  const assetUploadRef = useRef<HTMLInputElement | null>(null);
  const [assetUploadKind, setAssetUploadKind] = useState<"video" | "download">(
    "download"
  );
  const [uploadingAsset, setUploadingAsset] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/lms/courses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(t.toasts.loadErr);
      const data = await res.json();
      const list: LmsCourse[] = data.courses || [];
      setCourses(list);
      if (list.length > 0 && !activeSlug) {
        const first = list[0];
        setActiveSlug(first.slug);
        setCourseDraft(first);
        const firstMod = first.modules[0];
        if (firstMod) {
          setSelectedModuleId(firstMod.id);
          setSelectedLessonId(firstMod.lessons[0]?.id || "");
          setExpandedModules({ [firstMod.id]: true });
        }
      }
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : t.toasts.loadErr);
    } finally {
      setLoading(false);
    }
  }, [token, activeSlug, onNotify, t.toasts.loadErr]);

  const loadCourseDetails = useCallback(
    async (slug: string) => {
      if (!slug) return;
      try {
        const res = await fetch(
          `/api/admin/lms/courses/${encodeURIComponent(slug)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!res.ok) return;
        const data = await res.json();
        setCourseDraft(data.course);
        setEnrollments(data.enrollments || []);
        setDirty(false);
        const firstMod = data.course?.modules?.[0];
        setSelectedModuleId(firstMod?.id || "");
        setSelectedLessonId(firstMod?.lessons?.[0]?.id || "");
        if (firstMod) {
          setExpandedModules({ [firstMod.id]: true });
        }
      } catch {
        // Ignore transient network errors
      }
    },
    [token]
  );

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    if (activeSlug) {
      void loadCourseDetails(activeSlug);
    }
  }, [activeSlug, loadCourseDetails]);

  function updateCourse(updater: (prev: LmsCourse) => LmsCourse) {
    setCourseDraft((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
  }

  function updateLesson(
    modId: string,
    lessonId: string,
    updater: (lesson: LmsLesson) => LmsLesson
  ) {
    updateCourse((prev) => ({
      ...prev,
      modules: prev.modules.map((m) =>
        m.id === modId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === lessonId ? updater(l) : l
              ),
            }
          : m
      ),
    }));
  }

  async function handleSaveCourse() {
    if (!courseDraft) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/lms/courses", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(courseDraft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || t.toasts.saveErr);
      setCourseDraft(data.course);
      setDirty(false);
      setCourses((prev) => {
        const idx = prev.findIndex((c) => c.slug === data.course.slug);
        return idx >= 0
          ? prev.map((c, i) => (i === idx ? data.course : c))
          : [...prev, data.course];
      });
      onNotify("ok", t.toasts.saveOk(data.course.title));
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : t.toasts.saveErr);
    } finally {
      setSaving(false);
    }
  }

  function handleCreateCourse() {
    const slug = `course-${Date.now().toString(36)}`;
    const now = new Date().toISOString();
    const isEn = lang === "en";
    const fresh: LmsCourse = {
      slug,
      title: isEn ? "New self-paced course" : "Nuevo curso self-paced",
      subtitle: isEn ? "By Viktor Ihnatiev" : "Con Viktor Ihnatiev",
      instructorName: "Viktor Ihnatiev",
      language: lang,
      priceEur: 149,
      priceDisplay: "149 €",
      passMarkPercent: 70,
      coverImage: "",
      overviewMarkdown: isEn
        ? "# New course\n\nWrite your course overview here."
        : "# Nuevo curso\n\nDescripción general del curso.",
      published: false,
      modules: [
        {
          id: `mod-${Date.now()}`,
          number: 1,
          slug: "module-1",
          title: isEn ? "First module" : "Primer módulo",
          goalMarkdown: isEn
            ? "Goal for the first module."
            : "Objetivo del primer módulo.",
          lessons: [
            {
              id: "1.1",
              order: 1,
              title: isEn ? "First lesson" : "Primera lección",
              slug: "first-lesson",
              summary: isEn
                ? "One-line summary of the first lesson."
                : "Resumen de la primera lección.",
              videoMinutes: 5,
              videoUrl: null,
              downloads: [],
              requiresAgreement: null,
              introMarkdown: null,
              videoScenes: [
                {
                  id: `sc-1.1-1`,
                  number: 1,
                  name: "Intro",
                  show: isEn ? "Instructor on camera" : "Instructor en cámara",
                  say: isEn
                    ? "Welcome to this first lesson."
                    : "Bienvenidos a esta primera lección.",
                },
              ],
              lessonMarkdown: isEn
                ? "Write your lesson content in Markdown here."
                : "Escribe aquí el contenido de la lección en Markdown.",
              checklistGroups: [
                {
                  id: `cg-1.1-0`,
                  title: null,
                  items: [
                    {
                      id: `chk-1.1-0-0`,
                      text: isEn
                        ? "Completed the first task."
                        : "He completado la primera tarea.",
                    },
                  ],
                },
              ],
              quiz: [],
              published: true,
            },
          ],
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    setCourses((prev) => [...prev, fresh]);
    setActiveSlug(slug);
    setCourseDraft(fresh);
    setSelectedModuleId(fresh.modules[0].id);
    setSelectedLessonId(fresh.modules[0].lessons[0].id);
    setExpandedModules({ [fresh.modules[0].id]: true });
    setDirty(true);
    onNotify("ok", t.toasts.draftCreated);
  }

  async function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/lms/courses/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || t.toasts.importErr);
      await loadCourses();
      setActiveSlug(data.course.slug);
      setCourseDraft(data.course);
      onNotify("ok", data.message);
    } catch (err) {
      onNotify(
        "err",
        err instanceof Error ? err.message : t.toasts.invalidJson
      );
    } finally {
      if (jsonImportRef.current) jsonImportRef.current.value = "";
    }
  }

  async function handleExportMarkdown() {
    if (!courseDraft) return;
    try {
      const res = await fetch(
        `/api/admin/lms/courses/${encodeURIComponent(courseDraft.slug)}/export-md`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error(t.toasts.exportErr);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${courseDraft.slug}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : t.toasts.exportErr);
    }
  }

  async function handleEnrollStudent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!courseDraft || !newStudentEmail.trim()) return;
    setEnrolling(true);
    try {
      const res = await fetch(
        `/api/admin/lms/courses/${encodeURIComponent(courseDraft.slug)}/enroll`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            email: newStudentEmail.trim(),
            sendEmail: sendWelcomeEmail,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || t.toasts.enrollErr);
      setEnrollments(data.enrollments || []);
      setNewStudentEmail("");
      onNotify("ok", t.toasts.enrollOk(data.enrollment.email));
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : t.toasts.enrollErr);
    } finally {
      setEnrolling(false);
    }
  }

  async function handleRevokeStudent(email: string) {
    if (!courseDraft) return;
    if (!window.confirm(t.revokeConfirm(email))) return;
    const res = await fetch(
      `/api/admin/lms/courses/${encodeURIComponent(courseDraft.slug)}/revoke`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email }),
      }
    );
    if (res.ok) {
      const data = await res.json();
      setEnrollments(data.enrollments || []);
      onNotify("ok", t.toasts.revokeOk(email));
    }
  }

  async function handleAssetFileSelected(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file || !selectedModuleId || !selectedLessonId) return;
    setUploadingAsset(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/lms/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || t.toasts.uploadErr);

      if (assetUploadKind === "video") {
        updateLesson(selectedModuleId, selectedLessonId, (l) => ({
          ...l,
          videoUrl: data.url,
        }));
        onNotify("ok", t.toasts.videoUploaded);
      } else {
        updateLesson(selectedModuleId, selectedLessonId, (l) => ({
          ...l,
          downloads: [
            ...l.downloads,
            {
              id: `dl-${Date.now()}`,
              title: data.filename || file.name,
              url: data.url,
              filename: data.filename || file.name,
            },
          ],
        }));
        onNotify("ok", t.toasts.fileUploaded);
      }
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : t.toasts.uploadErr);
    } finally {
      setUploadingAsset(false);
      if (assetUploadRef.current) assetUploadRef.current.value = "";
    }
  }

  if (loading && !courseDraft) {
    return <p className="py-10 text-white/60">{t.loading}</p>;
  }

  const allLessonsFlat =
    courseDraft?.modules.flatMap((m) => m.lessons) || [];
  const totalMinutes = allLessonsFlat.reduce(
    (s, l) => s + (l.videoMinutes || 0),
    0
  );
  const totalChecklist = allLessonsFlat.reduce(
    (s, l) =>
      s + l.checklistGroups.reduce((gs, g) => gs + g.items.length, 0),
    0
  );
  const totalQuiz = allLessonsFlat.reduce((s, l) => s + l.quiz.length, 0);

  const activeModule: LmsModule | undefined = courseDraft?.modules.find(
    (m) => m.id === selectedModuleId
  );
  const activeLesson: LmsLesson | undefined = activeModule?.lessons.find(
    (l) => l.id === selectedLessonId
  );

  const filterTerm = lessonFilter.trim().toLowerCase();

  return (
    <div className="flex flex-col gap-6">
      {/* Hidden file inputs */}
      <input
        ref={jsonImportRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportJson}
        className="hidden"
      />
      <input
        ref={assetUploadRef}
        type="file"
        onChange={handleAssetFileSelected}
        className="hidden"
      />

      {/* Course Overview Hero & Action Bar */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#131a0d] via-[#0e0e0e] to-[#0a0a0a] p-5 shadow-xl shadow-black/40 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-(--accent-green)">
                {t.title}
              </span>
              {courseDraft && (
                <>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      courseDraft.published
                        ? "bg-(--accent-green)/15 text-(--accent-green) ring-1 ring-(--accent-green)/40"
                        : "bg-yellow-500/15 text-yellow-300 ring-1 ring-yellow-400/40"
                    }`}
                  >
                    {courseDraft.published ? t.publishedBadge : t.draftBadge}
                  </span>
                  <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white/75">
                    {courseDraft.language.toUpperCase()}
                  </span>
                  <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {courseDraft.priceDisplay}
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-2 truncate text-[20px] font-bold uppercase md:text-[24px]">
              {courseDraft?.title || t.title}
            </h2>
            <p className="font-redhat mt-1 text-[13px] text-white/60">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeSlug}
              onChange={(e) => setActiveSlug(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/90 px-3.5 py-2 text-[12px] text-white outline-none focus:border-(--accent-green)"
            >
              {courses.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title} ({c.language.toUpperCase()})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleCreateCourse}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12px] text-white/90 transition hover:border-white/40 hover:bg-white/[0.08]"
            >
              <Plus size={14} /> {t.newBtn}
            </button>

            <button
              type="button"
              onClick={() => jsonImportRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12px] text-white/90 transition hover:border-white/40 hover:bg-white/[0.08]"
              title={t.importJsonTitle}
            >
              <Upload size={13} /> {t.importJson}
            </button>

            {courseDraft && (
              <>
                <button
                  type="button"
                  onClick={() => void handleExportMarkdown()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-[12px] text-white/90 transition hover:border-white/40 hover:bg-white/[0.08]"
                >
                  <Download size={13} /> {t.exportMd}
                </button>

                <a
                  href={`/cursos/${courseDraft.slug}/aprender`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-(--accent-green)/45 bg-(--accent-green)/10 px-3.5 py-2 text-[12px] font-semibold text-(--accent-green) transition hover:bg-(--accent-green)/20"
                >
                  {t.studentPreview} <ExternalLink size={12} />
                </a>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveCourse()}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-[12px] font-bold uppercase transition disabled:opacity-50 ${
                    dirty
                      ? "bg-(--accent-green) text-black shadow-md shadow-(--accent-green)/20 hover:opacity-95"
                      : "border border-(--accent-green)/40 bg-(--accent-green)/10 text-(--accent-green)"
                  }`}
                >
                  <Save size={13} />
                  {saving ? t.saving : dirty ? `${t.saveCourse} *` : t.saved}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quick Course Stats Strip */}
        {courseDraft && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4 text-[12px] text-white/75">
            <span className="rounded-lg bg-white/[0.05] px-2.5 py-1">
              <strong className="text-white">{courseDraft.modules.length}</strong>{" "}
              {t.statModules}
            </span>
            <span className="rounded-lg bg-white/[0.05] px-2.5 py-1">
              <strong className="text-white">{allLessonsFlat.length}</strong>{" "}
              {t.statLessons}
            </span>
            <span className="rounded-lg bg-white/[0.05] px-2.5 py-1">
              <strong className="text-white">{totalMinutes}</strong>{" "}
              {t.statMinutes}
            </span>
            <span className="rounded-lg bg-white/[0.05] px-2.5 py-1">
              <strong className="text-white">{totalChecklist}</strong>{" "}
              {t.statChecklist}
            </span>
            <span className="rounded-lg bg-white/[0.05] px-2.5 py-1">
              <strong className="text-white">{totalQuiz}</strong> {t.statQuiz}
            </span>
            <span className="rounded-lg bg-(--accent-green)/10 px-2.5 py-1 text-(--accent-green)">
              <strong>{enrollments.length}</strong> {t.statStudents}
            </span>
          </div>
        )}
      </div>

      {/* Sub-navigation */}
      {courseDraft && (
        <>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["curriculum", t.tabCurriculum, <BookOpen size={14} />],
                [
                  "students",
                  `${t.tabStudents} (${enrollments.length})`,
                  <Users size={14} />,
                ],
                ["settings", t.tabSettings, <Settings2 size={14} />],
              ] as const
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setWorkspaceTab(id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[12px] transition ${
                  workspaceTab === id
                    ? "bg-(--accent-green) font-bold text-black shadow-sm"
                    : "border border-white/12 bg-[#0e0e0e] text-white/75 hover:border-white/30 hover:text-white"
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>

          {/* 1. SETTINGS */}
          {workspaceTab === "settings" && (
            <div className={cardCls}>
              <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                {t.settingsTitle}
              </h3>
              <ImageField
                label={t.coverLabel}
                value={courseDraft.coverImage}
                defaultImageKey="bg-mycelium"
                token={token}
                onChange={(url) =>
                  updateCourse((p) => ({ ...p, coverImage: url }))
                }
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>{t.courseTitle}</label>
                  <input
                    className={inputCls}
                    value={courseDraft.title}
                    onChange={(e) =>
                      updateCourse((p) => ({ ...p, title: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>{t.courseSubtitle}</label>
                  <input
                    className={inputCls}
                    value={courseDraft.subtitle}
                    onChange={(e) =>
                      updateCourse((p) => ({ ...p, subtitle: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>{t.instructor}</label>
                  <input
                    className={inputCls}
                    value={courseDraft.instructorName}
                    onChange={(e) =>
                      updateCourse((p) => ({
                        ...p,
                        instructorName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>{t.language}</label>
                  <select
                    className={inputCls}
                    value={courseDraft.language}
                    onChange={(e) =>
                      updateCourse((p) => ({ ...p, language: e.target.value }))
                    }
                  >
                    <option value="en">{t.langEn}</option>
                    <option value="es">{t.langEs}</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>{t.priceEur}</label>
                  <input
                    type="number"
                    className={inputCls}
                    value={courseDraft.priceEur}
                    onChange={(e) => {
                      const num = Number(e.target.value) || 0;
                      updateCourse((p) => ({
                        ...p,
                        priceEur: num,
                        priceDisplay: `${num} €`,
                      }));
                    }}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>{t.passMark}</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={inputCls}
                    value={courseDraft.passMarkPercent}
                    onChange={(e) =>
                      updateCourse((p) => ({
                        ...p,
                        passMarkPercent: Number(e.target.value) || 70,
                      }))
                    }
                  />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-[13px]">
                <input
                  type="checkbox"
                  checked={courseDraft.published}
                  onChange={(e) =>
                    updateCourse((p) => ({ ...p, published: e.target.checked }))
                  }
                  className="size-4 accent-(--accent-green)"
                />
                <span className="font-redhat">
                  {t.publishedCheckbox(courseDraft.slug)}
                </span>
              </label>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>{t.overviewMd}</label>
                <textarea
                  rows={8}
                  className={textareaCls}
                  value={courseDraft.overviewMarkdown}
                  onChange={(e) =>
                    updateCourse((p) => ({
                      ...p,
                      overviewMarkdown: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* 2. STUDENTS & ENROLLMENTS */}
          {workspaceTab === "students" && (
            <div className="flex flex-col gap-5">
              <form onSubmit={handleEnrollStudent} className={cardCls}>
                <h3 className="flex items-center gap-2 text-[14px] font-bold uppercase text-(--accent-green)">
                  <UserPlus size={16} /> {t.enrollTitle}
                </h3>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={newStudentEmail}
                    onChange={(e) => setNewStudentEmail(e.target.value)}
                    placeholder={t.enrollPlaceholder}
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    disabled={enrolling}
                    className="shrink-0 cursor-pointer rounded-xl bg-(--accent-green) px-5 py-2.5 text-[12px] font-bold uppercase text-black transition hover:opacity-90 disabled:opacity-50"
                  >
                    {enrolling ? t.enrolling : t.enrollBtn}
                  </button>
                </div>
                <label className="font-redhat flex cursor-pointer items-center gap-2 text-[12px] text-white/75">
                  <input
                    type="checkbox"
                    checked={sendWelcomeEmail}
                    onChange={(e) => setSendWelcomeEmail(e.target.checked)}
                    className="accent-(--accent-green)"
                  />
                  {t.sendWelcomeEmail}
                </label>
              </form>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  {t.enrolledListTitle} ({enrollments.length})
                </h3>
                {enrollments.length === 0 ? (
                  <p className="font-redhat text-[13px] text-white/50">
                    {t.noStudents}
                  </p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {enrollments.map((enr) => {
                      const pct =
                        enr.totalLessons > 0
                          ? Math.round(
                              (enr.completedLessonsCount / enr.totalLessons) *
                                100
                            )
                          : 0;
                      return (
                        <div
                          key={enr.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/60 p-4 text-[13px]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-white">
                              {enr.email}{" "}
                              {enr.name ? (
                                <span className="font-normal text-white/60">
                                  ({enr.name})
                                </span>
                              ) : null}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-white/55">
                              <span className="rounded bg-white/10 px-2 py-0.5 uppercase">
                                {t.sourceLabel}: {enr.source}
                              </span>
                              <span className="text-(--accent-green)">
                                {t.progressLabel}: {enr.completedLessonsCount}/
                                {enr.totalLessons} {t.lessonsUnit} ({pct}%)
                              </span>
                              {enr.agreementsAccepted["only-test-what-you-own"] && (
                                <span className="inline-flex items-center gap-1 text-(--accent-green)">
                                  <CheckCircle2 size={12} />{" "}
                                  {t.agreementAccepted}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleRevokeStudent(enr.email)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-1.5 text-[12px] text-red-400 transition hover:bg-red-500/10"
                          >
                            <Trash2 size={13} /> {t.revoke}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. CURRICULUM & 4-TAB LESSON EDITOR */}
          {workspaceTab === "curriculum" && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_1fr]">
              {/* Left Column: Searchable Collapsible Modules & Lessons Tree */}
              <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0c0c0c] p-4 xl:sticky xl:top-[76px] xl:self-start">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-(--accent-green)">
                    {t.modulesHeader} ({courseDraft.modules.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextNum = courseDraft.modules.length + 1;
                      const newMod: LmsModule = {
                        id: `mod-${Date.now()}`,
                        number: nextNum,
                        slug: `module-${nextNum}`,
                        title:
                          lang === "en"
                            ? `New module ${nextNum}`
                            : `Nuevo módulo ${nextNum}`,
                        goalMarkdown: "",
                        lessons: [],
                      };
                      updateCourse((p) => ({
                        ...p,
                        modules: [...p.modules, newMod],
                      }));
                      setSelectedModuleId(newMod.id);
                      setSelectedLessonId("");
                      setExpandedModules((prev) => ({
                        ...prev,
                        [newMod.id]: true,
                      }));
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-white/20"
                  >
                    <Plus size={12} /> {t.addModule}
                  </button>
                </div>

                {/* Filter Input */}
                <div className="relative">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                  />
                  <input
                    type="text"
                    value={lessonFilter}
                    onChange={(e) => setLessonFilter(e.target.value)}
                    placeholder={t.searchLessons}
                    className="w-full rounded-xl border border-white/10 bg-black/80 py-2 pl-8 pr-3 text-[12px] text-white outline-none placeholder:text-white/35 focus:border-(--accent-green)"
                  />
                </div>

                <div className="flex max-h-[68vh] flex-col gap-2 overflow-y-auto pr-1">
                  {courseDraft.modules.map((mod, mIdx) => {
                    const matchingLessons = filterTerm
                      ? mod.lessons.filter(
                          (l) =>
                            l.id.toLowerCase().includes(filterTerm) ||
                            l.title.toLowerCase().includes(filterTerm)
                        )
                      : mod.lessons;

                    if (
                      filterTerm &&
                      matchingLessons.length === 0 &&
                      !mod.title.toLowerCase().includes(filterTerm)
                    ) {
                      return null;
                    }

                    const isExpanded =
                      Boolean(filterTerm) ||
                      Boolean(expandedModules[mod.id]) ||
                      mod.id === selectedModuleId;

                    return (
                      <div
                        key={mod.id}
                        className={`rounded-xl border p-2.5 transition ${
                          mod.id === selectedModuleId
                            ? "border-(--accent-green)/45 bg-(--accent-green)/[0.06]"
                            : "border-white/10 bg-black/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedModules((prev) => ({
                                ...prev,
                                [mod.id]: !isExpanded,
                              }));
                              if (mod.id !== selectedModuleId) {
                                setSelectedModuleId(mod.id);
                                if (mod.lessons[0]) {
                                  setSelectedLessonId(mod.lessons[0].id);
                                }
                              }
                            }}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-[12px] font-bold text-white"
                          >
                            {isExpanded ? (
                              <ChevronDown
                                size={13}
                                className="shrink-0 text-(--accent-green)"
                              />
                            ) : (
                              <ChevronRight
                                size={13}
                                className="shrink-0 text-white/45"
                              />
                            )}
                            <span className="truncate">
                              {mIdx + 1}. {mod.title}
                            </span>
                          </button>
                          <div className="flex shrink-0 items-center">
                            <span className="mr-1 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/55">
                              {mod.lessons.length}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCourse((p) => ({
                                  ...p,
                                  modules: moveItem(p.modules, mIdx, -1),
                                }))
                              }
                              className="cursor-pointer p-1 text-white/45 hover:text-white"
                            >
                              <ArrowUp size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCourse((p) => ({
                                  ...p,
                                  modules: moveItem(p.modules, mIdx, 1),
                                }))
                              }
                              className="cursor-pointer p-1 text-white/45 hover:text-white"
                            >
                              <ArrowDown size={11} />
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-2 flex flex-col gap-1 border-t border-white/8 pt-2 pl-1">
                            {matchingLessons.map((l, lIdx) => (
                              <div
                                key={l.id}
                                className="flex items-center gap-1"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedModuleId(mod.id);
                                    setSelectedLessonId(l.id);
                                  }}
                                  className={`flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] transition ${
                                    l.id === selectedLessonId
                                      ? "bg-(--accent-green) font-bold text-black"
                                      : "text-white/75 hover:bg-white/10 hover:text-white"
                                  }`}
                                >
                                  <span className="truncate">
                                    {l.id} · {l.title}
                                  </span>
                                  <span className="flex shrink-0 items-center gap-1 opacity-75">
                                    {l.videoUrl && <Film size={11} />}
                                  </span>
                                </button>
                                {!filterTerm && mod.lessons.length > 1 && (
                                  <div className="flex flex-col">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateCourse((p) => ({
                                          ...p,
                                          modules: p.modules.map((mm) =>
                                            mm.id === mod.id
                                              ? {
                                                  ...mm,
                                                  lessons: moveItem(
                                                    mm.lessons,
                                                    lIdx,
                                                    -1
                                                  ),
                                                }
                                              : mm
                                          ),
                                        }))
                                      }
                                      className="cursor-pointer text-white/30 hover:text-white"
                                    >
                                      <ArrowUp size={9} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateCourse((p) => ({
                                          ...p,
                                          modules: p.modules.map((mm) =>
                                            mm.id === mod.id
                                              ? {
                                                  ...mm,
                                                  lessons: moveItem(
                                                    mm.lessons,
                                                    lIdx,
                                                    1
                                                  ),
                                                }
                                              : mm
                                          ),
                                        }))
                                      }
                                      className="cursor-pointer text-white/30 hover:text-white"
                                    >
                                      <ArrowDown size={9} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const nextId = `${mIdx + 1}.${mod.lessons.length + 1}`;
                                const newLesson: LmsLesson = {
                                  id: nextId,
                                  order: 999,
                                  title:
                                    lang === "en"
                                      ? `New lesson ${nextId}`
                                      : `Nueva lección ${nextId}`,
                                  slug: `lesson-${nextId.replace(".", "-")}`,
                                  summary: "",
                                  videoMinutes: 5,
                                  videoUrl: null,
                                  downloads: [],
                                  requiresAgreement: null,
                                  introMarkdown: null,
                                  videoScenes: [],
                                  lessonMarkdown: "",
                                  checklistGroups: [
                                    {
                                      id: `cg-${nextId}-0`,
                                      title: null,
                                      items: [],
                                    },
                                  ],
                                  quiz: [],
                                  published: true,
                                };
                                updateCourse((p) => ({
                                  ...p,
                                  modules: p.modules.map((m) =>
                                    m.id === mod.id
                                      ? { ...m, lessons: [...m.lessons, newLesson] }
                                      : m
                                  ),
                                }));
                                setSelectedModuleId(mod.id);
                                setSelectedLessonId(nextId);
                              }}
                              className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-(--accent-green)/85 transition hover:bg-white/5 hover:text-(--accent-green)"
                            >
                              <Plus size={11} /> {t.addLesson}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Module Header + Selected Lesson 4-Tab Editor */}
              <div className="flex min-w-0 flex-col gap-5">
                {activeModule && (
                  <div className={cardCls}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] font-bold uppercase tracking-wider text-(--accent-green)">
                        {t.moduleLabel} {activeModule.number}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            !window.confirm(
                              t.deleteModuleConfirm(activeModule.title)
                            )
                          )
                            return;
                          updateCourse((p) => ({
                            ...p,
                            modules: p.modules.filter(
                              (m) => m.id !== activeModule.id
                            ),
                          }));
                          setSelectedModuleId("");
                          setSelectedLessonId("");
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-red-400 transition hover:bg-red-500/10"
                      >
                        <Trash2 size={12} /> {t.deleteModule}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label className={labelCls}>{t.moduleTitle}</label>
                        <input
                          className={inputCls}
                          value={activeModule.title}
                          onChange={(e) =>
                            updateCourse((p) => ({
                              ...p,
                              modules: p.modules.map((m) =>
                                m.id === activeModule.id
                                  ? { ...m, title: e.target.value }
                                  : m
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className={labelCls}>{t.moduleGoal}</label>
                        <input
                          className={inputCls}
                          value={activeModule.goalMarkdown}
                          onChange={(e) =>
                            updateCourse((p) => ({
                              ...p,
                              modules: p.modules.map((m) =>
                                m.id === activeModule.id
                                  ? { ...m, goalMarkdown: e.target.value }
                                  : m
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeModule && activeLesson ? (
                  <div className={cardCls}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="shrink-0 rounded-lg bg-(--accent-green)/15 px-2.5 py-1 text-[12px] font-bold text-(--accent-green)">
                          {activeLesson.id}
                        </span>
                        <h3 className="truncate text-[16px] font-bold uppercase text-white">
                          {activeLesson.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={`/cursos/${courseDraft.slug}/leccion/${activeLesson.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white/80 transition hover:border-(--accent-green) hover:text-(--accent-green)"
                        >
                          {t.previewLesson} <ExternalLink size={11} />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              !window.confirm(
                                t.deleteLessonConfirm(activeLesson.id)
                              )
                            )
                              return;
                            updateCourse((p) => ({
                              ...p,
                              modules: p.modules.map((m) =>
                                m.id === activeModule.id
                                  ? {
                                      ...m,
                                      lessons: m.lessons.filter(
                                        (l) => l.id !== activeLesson.id
                                      ),
                                    }
                                  : m
                              ),
                            }));
                            setSelectedLessonId("");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-red-400 transition hover:bg-red-500/10"
                        >
                          <Trash2 size={12} /> {t.deleteLesson}
                        </button>
                      </div>
                    </div>

                    {/* Lesson Basic Fields */}
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label className={labelCls}>{t.lessonTitle}</label>
                        <input
                          className={inputCls}
                          value={activeLesson.title}
                          onChange={(e) =>
                            updateLesson(
                              activeModule.id,
                              activeLesson.id,
                              (l) => ({ ...l, title: e.target.value })
                            )
                          }
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className={labelCls}>{t.lessonSummary}</label>
                        <input
                          className={inputCls}
                          value={activeLesson.summary}
                          onChange={(e) =>
                            updateLesson(
                              activeModule.id,
                              activeLesson.id,
                              (l) => ({ ...l, summary: e.target.value })
                            )
                          }
                        />
                      </div>
                    </div>

                    {/* 4 Lesson Editor Tabs */}
                    <div className="flex flex-wrap gap-2 border-y border-white/10 py-3">
                      {(
                        [
                          [
                            "video",
                            `${t.tabVideo} (${activeLesson.videoScenes.length})`,
                            <Film size={13} />,
                          ],
                          ["text", t.tabText, <FileCode2 size={13} />],
                          [
                            "checklist",
                            `${t.tabChecklist} (${activeLesson.checklistGroups.reduce((s, g) => s + g.items.length, 0)})`,
                            <ListChecks size={13} />,
                          ],
                          [
                            "quiz",
                            `${t.tabQuiz} (${activeLesson.quiz.length})`,
                            <HelpCircle size={13} />,
                          ],
                        ] as const
                      ).map(([tabId, label, icon]) => (
                        <button
                          key={tabId}
                          type="button"
                          onClick={() => setLessonTab(tabId)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] transition ${
                            lessonTab === tabId
                              ? "bg-(--accent-green) font-bold text-black"
                              : "border border-white/12 bg-black/50 text-white/75 hover:border-white/30 hover:text-white"
                          }`}
                        >
                          {icon} {label}
                        </button>
                      ))}
                    </div>

                    {/* TAB 1: VIDEO URL, DOWNLOADS & ADMIN SCENES TABLE */}
                    {lessonTab === "video" && (
                      <div className="flex flex-col gap-5">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className={labelCls}>
                              {t.videoUrlLabel}
                            </label>
                            <div className="flex gap-2">
                              <input
                                className={inputCls}
                                value={activeLesson.videoUrl || ""}
                                placeholder={t.videoPlaceholder}
                                onChange={(e) =>
                                  updateLesson(
                                    activeModule.id,
                                    activeLesson.id,
                                    (l) => ({
                                      ...l,
                                      videoUrl: e.target.value || null,
                                    })
                                  )
                                }
                              />
                              <button
                                type="button"
                                disabled={uploadingAsset}
                                onClick={() => {
                                  setAssetUploadKind("video");
                                  assetUploadRef.current?.click();
                                }}
                                className="shrink-0 cursor-pointer rounded-xl border border-(--accent-green)/50 bg-(--accent-green)/10 px-3.5 py-2 text-[11px] font-bold uppercase text-(--accent-green) transition hover:bg-(--accent-green)/20"
                              >
                                {uploadingAsset && assetUploadKind === "video"
                                  ? "..."
                                  : t.uploadMp4}
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className={labelCls}>{t.durationMin}</label>
                            <input
                              type="number"
                              className={inputCls}
                              value={activeLesson.videoMinutes}
                              onChange={(e) =>
                                updateLesson(
                                  activeModule.id,
                                  activeLesson.id,
                                  (l) => ({
                                    ...l,
                                    videoMinutes: Number(e.target.value) || 0,
                                  })
                                )
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div className="flex flex-col gap-1.5">
                            <label className={labelCls}>
                              {t.agreementLabel}
                            </label>
                            <select
                              className={inputCls}
                              value={activeLesson.requiresAgreement || ""}
                              onChange={(e) =>
                                updateLesson(
                                  activeModule.id,
                                  activeLesson.id,
                                  (l) => ({
                                    ...l,
                                    requiresAgreement: e.target.value || null,
                                  })
                                )
                              }
                            >
                              <option value="">{t.agreementNone}</option>
                              <option value="only-test-what-you-own">
                                {t.agreementMod6}
                              </option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                              <label className={labelCls}>
                                {t.downloadsLabel} (
                                {activeLesson.downloads.length})
                              </label>
                              <button
                                type="button"
                                disabled={uploadingAsset}
                                onClick={() => {
                                  setAssetUploadKind("download");
                                  assetUploadRef.current?.click();
                                }}
                                className="cursor-pointer text-[11px] font-semibold text-(--accent-green) hover:underline"
                              >
                                {t.uploadFile}
                              </button>
                            </div>
                            {activeLesson.downloads.length === 0 ? (
                              <p className="font-redhat rounded-xl border border-dashed border-white/10 px-3.5 py-2.5 text-[12px] text-white/45">
                                {t.noDownloads}
                              </p>
                            ) : (
                              <div className="flex flex-col gap-1.5">
                                {activeLesson.downloads.map((dl) => (
                                  <div
                                    key={dl.id}
                                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black px-3 py-2 text-[12px]"
                                  >
                                    <a
                                      href={dl.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="truncate text-(--accent-green) hover:underline"
                                    >
                                      {dl.title}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateLesson(
                                          activeModule.id,
                                          activeLesson.id,
                                          (l) => ({
                                            ...l,
                                            downloads: l.downloads.filter(
                                              (d) => d.id !== dl.id
                                            ),
                                          })
                                        )
                                      }
                                      className="cursor-pointer text-red-400"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Video Scenes Production Table (Admin Only) */}
                        <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h4 className="text-[12px] font-bold uppercase tracking-wider text-(--accent-green)">
                                {t.scenesTitle}
                              </h4>
                              <p className="font-redhat mt-0.5 text-[12px] text-white/50">
                                {t.scenesSubtitle}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateLesson(
                                  activeModule.id,
                                  activeLesson.id,
                                  (l) => ({
                                    ...l,
                                    videoScenes: [
                                      ...l.videoScenes,
                                      {
                                        id: `sc-${l.id}-${Date.now()}`,
                                        number: l.videoScenes.length + 1,
                                        name:
                                          lang === "en"
                                            ? "New scene"
                                            : "Nueva escena",
                                        show: "",
                                        say: "",
                                      },
                                    ],
                                  })
                                )
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-semibold transition hover:bg-white/20"
                            >
                              <Plus size={12} /> {t.addScene}
                            </button>
                          </div>

                          {activeLesson.videoScenes.map((scene, sIdx) => (
                            <div
                              key={scene.id}
                              className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-black/60 p-4"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded bg-(--accent-green)/15 px-2 py-0.5 text-[11px] font-bold text-(--accent-green)">
                                  {t.sceneLabel} {sIdx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateLesson(
                                      activeModule.id,
                                      activeLesson.id,
                                      (l) => ({
                                        ...l,
                                        videoScenes: l.videoScenes
                                          .filter((_, i) => i !== sIdx)
                                          .map((sc, i) => ({
                                            ...sc,
                                            number: i + 1,
                                          })),
                                      })
                                    )
                                  }
                                  className="cursor-pointer rounded p-1 text-red-400 hover:bg-red-500/10"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                              <div className="grid grid-cols-1 gap-2 md:grid-cols-[190px_1fr]">
                                <input
                                  className={inputCls}
                                  value={scene.name}
                                  placeholder={t.sceneNamePh}
                                  onChange={(e) =>
                                    updateLesson(
                                      activeModule.id,
                                      activeLesson.id,
                                      (l) => ({
                                        ...l,
                                        videoScenes: l.videoScenes.map(
                                          (sc, i) =>
                                            i === sIdx
                                              ? { ...sc, name: e.target.value }
                                              : sc
                                        ),
                                      })
                                    )
                                  }
                                />
                                <input
                                  className={inputCls}
                                  value={scene.show}
                                  placeholder={t.sceneShowPh}
                                  onChange={(e) =>
                                    updateLesson(
                                      activeModule.id,
                                      activeLesson.id,
                                      (l) => ({
                                        ...l,
                                        videoScenes: l.videoScenes.map(
                                          (sc, i) =>
                                            i === sIdx
                                              ? { ...sc, show: e.target.value }
                                              : sc
                                        ),
                                      })
                                    )
                                  }
                                />
                              </div>
                              <textarea
                                rows={3}
                                className={textareaCls}
                                value={scene.say}
                                placeholder={t.sceneSayPh}
                                onChange={(e) =>
                                  updateLesson(
                                    activeModule.id,
                                    activeLesson.id,
                                    (l) => ({
                                      ...l,
                                      videoScenes: l.videoScenes.map((sc, i) =>
                                        i === sIdx
                                          ? { ...sc, say: e.target.value }
                                          : sc
                                      ),
                                    })
                                  )
                                }
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* TAB 2: LESSON MARKDOWN + EDIT / SPLIT / PREVIEW */}
                    {lessonTab === "text" && (
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className={labelCls}>{t.markdownLabel}</label>
                          <div className="inline-flex rounded-xl border border-white/12 bg-black p-0.5 text-[11px]">
                            {(
                              [
                                ["edit", t.modeEdit, <Pencil size={11} />],
                                ["split", t.modeSplit, <Columns2 size={11} />],
                                ["preview", t.modePreview, <Eye size={11} />],
                              ] as const
                            ).map(([mode, lbl, ic]) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => setMarkdownMode(mode)}
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                                  markdownMode === mode
                                    ? "bg-(--accent-green) font-bold text-black"
                                    : "text-white/65 hover:text-white"
                                }`}
                              >
                                {ic} {lbl}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div
                          className={
                            markdownMode === "split"
                              ? "grid grid-cols-1 gap-4 lg:grid-cols-2"
                              : ""
                          }
                        >
                          {markdownMode !== "preview" && (
                            <textarea
                              rows={20}
                              className={`${textareaCls} font-mono text-[12px]`}
                              value={activeLesson.lessonMarkdown}
                              onChange={(e) =>
                                updateLesson(
                                  activeModule.id,
                                  activeLesson.id,
                                  (l) => ({
                                    ...l,
                                    lessonMarkdown: e.target.value,
                                  })
                                )
                              }
                            />
                          )}
                          {markdownMode !== "edit" && (
                            <div className="max-h-[540px] overflow-y-auto rounded-xl border border-white/12 bg-black/75 p-5">
                              <MarkdownContent
                                markdown={activeLesson.lessonMarkdown}
                                lang={lang}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* TAB 3: CHECKLIST */}
                    {lessonTab === "checklist" && (
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-redhat text-[12px] text-white/60">
                            {t.checklistNote}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              updateLesson(
                                activeModule.id,
                                activeLesson.id,
                                (l) => ({
                                  ...l,
                                  checklistGroups: [
                                    ...l.checklistGroups,
                                    {
                                      id: `cg-${l.id}-${Date.now()}`,
                                      title:
                                        lang === "en"
                                          ? "New group"
                                          : "Nuevo grupo",
                                      items: [],
                                    },
                                  ],
                                })
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-semibold hover:bg-white/20"
                          >
                            <Plus size={12} /> {t.addGroup}
                          </button>
                        </div>

                        {activeLesson.checklistGroups.map((grp, gIdx) => (
                          <div
                            key={grp.id}
                            className="flex flex-col gap-2.5 rounded-xl border border-white/12 bg-black/60 p-4"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                className={inputCls}
                                value={grp.title || ""}
                                placeholder={t.groupTitlePh}
                                onChange={(e) =>
                                  updateLesson(
                                    activeModule.id,
                                    activeLesson.id,
                                    (l) => ({
                                      ...l,
                                      checklistGroups: l.checklistGroups.map(
                                        (g, gi) =>
                                          gi === gIdx
                                            ? {
                                                ...g,
                                                title: e.target.value || null,
                                              }
                                            : g
                                      ),
                                    })
                                  )
                                }
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateLesson(
                                    activeModule.id,
                                    activeLesson.id,
                                    (l) => ({
                                      ...l,
                                      checklistGroups: l.checklistGroups.filter(
                                        (_, gi) => gi !== gIdx
                                      ),
                                    })
                                  )
                                }
                                className="cursor-pointer rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>

                            {grp.items.map((item, iIdx) => (
                              <div
                                key={item.id}
                                className="flex items-center gap-2"
                              >
                                <input
                                  className={inputCls}
                                  value={item.text}
                                  onChange={(e) =>
                                    updateLesson(
                                      activeModule.id,
                                      activeLesson.id,
                                      (l) => ({
                                        ...l,
                                        checklistGroups: l.checklistGroups.map(
                                          (g, gi) =>
                                            gi === gIdx
                                              ? {
                                                  ...g,
                                                  items: g.items.map(
                                                    (it, ii) =>
                                                      ii === iIdx
                                                        ? {
                                                            ...it,
                                                            text: e.target.value,
                                                          }
                                                        : it
                                                  ),
                                                }
                                              : g
                                        ),
                                      })
                                    )
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateLesson(
                                      activeModule.id,
                                      activeLesson.id,
                                      (l) => ({
                                        ...l,
                                        checklistGroups: l.checklistGroups.map(
                                          (g, gi) =>
                                            gi === gIdx
                                              ? {
                                                  ...g,
                                                  items: g.items.filter(
                                                    (_, ii) => ii !== iIdx
                                                  ),
                                                }
                                              : g
                                        ),
                                      })
                                    )
                                  }
                                  className="cursor-pointer rounded-lg p-1.5 text-red-400 hover:bg-red-500/10"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={() =>
                                updateLesson(
                                  activeModule.id,
                                  activeLesson.id,
                                  (l) => ({
                                    ...l,
                                    checklistGroups: l.checklistGroups.map(
                                      (g, gi) =>
                                        gi === gIdx
                                          ? {
                                              ...g,
                                              items: [
                                                ...g.items,
                                                {
                                                  id: `chk-${l.id}-${Date.now()}`,
                                                  text: "",
                                                },
                                              ],
                                            }
                                          : g
                                    ),
                                  })
                                )
                              }
                              className="inline-flex w-fit cursor-pointer items-center gap-1 text-[11px] font-semibold text-(--accent-green) hover:underline"
                            >
                              <Plus size={12} /> {t.addTask}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* TAB 4: QUIZ */}
                    {lessonTab === "quiz" && (
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-redhat text-[12px] text-white/60">
                            {t.quizNote}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              updateLesson(
                                activeModule.id,
                                activeLesson.id,
                                (l) => ({
                                  ...l,
                                  quiz: [
                                    ...l.quiz,
                                    {
                                      id: `qz-${l.id}-${Date.now()}`,
                                      number: l.quiz.length + 1,
                                      prompt:
                                        lang === "en"
                                          ? "New question"
                                          : "Nueva pregunta",
                                      options: [
                                        { id: "a", text: "Option A" },
                                        { id: "b", text: "Option B" },
                                        { id: "c", text: "Option C" },
                                        { id: "d", text: "Option D" },
                                      ],
                                      answer: "a",
                                    },
                                  ],
                                })
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-semibold hover:bg-white/20"
                          >
                            <Plus size={12} /> {t.addQuestion}
                          </button>
                        </div>

                        {activeLesson.quiz.map((q, qIdx) => (
                          <div
                            key={q.id}
                            className="flex flex-col gap-3 rounded-xl border border-white/12 bg-black/60 p-4"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded bg-(--accent-green)/15 px-2 py-0.5 text-[11px] font-bold text-(--accent-green)">
                                {t.questionLabel} {qIdx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateLesson(
                                    activeModule.id,
                                    activeLesson.id,
                                    (l) => ({
                                      ...l,
                                      quiz: l.quiz
                                        .filter((_, qi) => qi !== qIdx)
                                        .map((qq, idx) => ({
                                          ...qq,
                                          number: idx + 1,
                                        })),
                                    })
                                  )
                                }
                                className="cursor-pointer rounded p-1 text-red-400 hover:bg-red-500/10"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                            <input
                              className={inputCls}
                              value={q.prompt}
                              onChange={(e) =>
                                updateLesson(
                                  activeModule.id,
                                  activeLesson.id,
                                  (l) => ({
                                    ...l,
                                    quiz: l.quiz.map((qq, qi) =>
                                      qi === qIdx
                                        ? { ...qq, prompt: e.target.value }
                                        : qq
                                    ),
                                  })
                                )
                              }
                            />
                            <div className="flex flex-col gap-2">
                              {q.options.map((opt, oIdx) => {
                                const isCorrect = q.answer === opt.id;
                                return (
                                  <div
                                    key={opt.id}
                                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition ${
                                      isCorrect
                                        ? "border-(--accent-green)/40 bg-(--accent-green)/[0.06]"
                                        : "border-transparent"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`correct-${q.id}`}
                                      checked={isCorrect}
                                      onChange={() =>
                                        updateLesson(
                                          activeModule.id,
                                          activeLesson.id,
                                          (l) => ({
                                            ...l,
                                            quiz: l.quiz.map((qq, qi) =>
                                              qi === qIdx
                                                ? { ...qq, answer: opt.id }
                                                : qq
                                            ),
                                          })
                                        )
                                      }
                                      title={t.markCorrectTitle}
                                      className="accent-(--accent-green)"
                                    />
                                    <span className="w-5 text-[12px] font-bold uppercase text-(--accent-green)">
                                      {opt.id})
                                    </span>
                                    <input
                                      className={inputCls}
                                      value={opt.text}
                                      onChange={(e) =>
                                        updateLesson(
                                          activeModule.id,
                                          activeLesson.id,
                                          (l) => ({
                                            ...l,
                                            quiz: l.quiz.map((qq, qi) =>
                                              qi === qIdx
                                                ? {
                                                    ...qq,
                                                    options: qq.options.map(
                                                      (oo, oi) =>
                                                        oi === oIdx
                                                          ? {
                                                              ...oo,
                                                              text: e.target
                                                                .value,
                                                            }
                                                          : oo
                                                    ),
                                                  }
                                                : qq
                                            ),
                                          })
                                        )
                                      }
                                    />
                                    {isCorrect && (
                                      <span className="hidden shrink-0 rounded-full bg-(--accent-green)/20 px-2 py-0.5 text-[10px] font-bold uppercase text-(--accent-green) sm:inline-block">
                                        {t.correctBadge}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={cardCls}>
                    <p className="font-redhat text-[13px] text-white/55">
                      {t.selectLessonEmpty}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
