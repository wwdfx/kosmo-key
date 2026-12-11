import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  Film,
  HelpCircle,
  ListChecks,
  Plus,
  Save,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import ImageField from "./ImageField";
import MarkdownContent from "../lms/MarkdownContent";
import type {
  EnrollmentWithProgress,
  LmsCourse,
  LmsLesson,
  LmsModule,
} from "../../types/lms";

interface CoursesAdminTabProps {
  token: string;
  onNotify: (type: "ok" | "err", msg: string) => void;
}

type LessonEditorTab = "video" | "text" | "checklist" | "quiz";
type CourseWorkspaceTab = "curriculum" | "students" | "settings";

const inputCls =
  "w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-[13px] text-white outline-none placeholder:text-white/35 focus:border-(--accent-green)";
const textareaCls =
  "w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-[13px] leading-relaxed text-white outline-none placeholder:text-white/35 focus:border-(--accent-green)";
const labelCls = "text-[11px] font-bold uppercase text-white/65";
const cardCls =
  "rounded-2xl border border-white/12 bg-[#0d0d0d] p-5 flex flex-col gap-4";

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
  onNotify,
}: CoursesAdminTabProps) {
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
  const [lessonTab, setLessonTab] = useState<LessonEditorTab>("video");
  const [previewMarkdown, setPreviewMarkdown] = useState(false);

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
      if (!res.ok) throw new Error("No se pudieron cargar los cursos.");
      const data = await res.json();
      const list: LmsCourse[] = data.courses || [];
      setCourses(list);
      if (list.length > 0 && !activeSlug) {
        const first = list[0];
        setActiveSlug(first.slug);
        setCourseDraft(first);
        setSelectedModuleId(first.modules[0]?.id || "");
        setSelectedLessonId(first.modules[0]?.lessons[0]?.id || "");
      }
    } catch (err) {
      onNotify(
        "err",
        err instanceof Error ? err.message : "Error cargando cursos."
      );
    } finally {
      setLoading(false);
    }
  }, [token, activeSlug, onNotify]);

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
      if (!res.ok) throw new Error(data?.error || "Error al guardar el curso.");
      setCourseDraft(data.course);
      setDirty(false);
      setCourses((prev) => {
        const idx = prev.findIndex((c) => c.slug === data.course.slug);
        return idx >= 0
          ? prev.map((c, i) => (i === idx ? data.course : c))
          : [...prev, data.course];
      });
      onNotify("ok", `Curso "${data.course.title}" guardado y publicado.`);
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  }

  function handleCreateCourse() {
    const slug = `nuevo-curso-${Date.now().toString(36)}`;
    const now = new Date().toISOString();
    const fresh: LmsCourse = {
      slug,
      title: "Nuevo curso self-paced",
      subtitle: "Con Viktor Ihnatiev",
      instructorName: "Viktor Ihnatiev",
      language: "es",
      priceEur: 149,
      priceDisplay: "149 €",
      passMarkPercent: 70,
      coverImage: "",
      overviewMarkdown: "# Nuevo curso\n\nDescripción general del curso.",
      published: false,
      modules: [
        {
          id: `mod-${Date.now()}`,
          number: 1,
          slug: "modulo-1",
          title: "Primer módulo",
          goalMarkdown: "Objetivo del primer módulo.",
          lessons: [
            {
              id: "1.1",
              order: 1,
              title: "Primera lección",
              slug: "primera-leccion",
              summary: "Resumen de la primera lección.",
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
                  show: "Instructor en cámara",
                  say: "Bienvenidos a esta primera lección.",
                },
              ],
              lessonMarkdown: "Escribe aquí el contenido de la lección en Markdown.",
              checklistGroups: [
                {
                  id: `cg-1.1-0`,
                  title: null,
                  items: [{ id: `chk-1.1-0-0`, text: "He completado la primera tarea." }],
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
    setDirty(true);
    onNotify("ok", "Borrador creado. Pulsa Guardar curso para publicarlo.");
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
      if (!res.ok) throw new Error(data?.error || "Error al importar JSON.");
      await loadCourses();
      setActiveSlug(data.course.slug);
      setCourseDraft(data.course);
      onNotify("ok", data.message);
    } catch (err) {
      onNotify(
        "err",
        err instanceof Error ? err.message : "Archivo JSON inválido."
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
      if (!res.ok) throw new Error("Error al exportar Markdown.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${courseDraft.slug}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : "Error al exportar.");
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
      if (!res.ok) throw new Error(data?.error || "No se pudo matricular.");
      setEnrollments(data.enrollments || []);
      setNewStudentEmail("");
      onNotify("ok", `Acceso concedido a ${data.enrollment.email}.`);
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : "Error.");
    } finally {
      setEnrolling(false);
    }
  }

  async function handleRevokeStudent(email: string) {
    if (!courseDraft) return;
    if (!window.confirm(`¿Revocar acceso al curso para ${email}?`)) return;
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
      onNotify("ok", `Acceso revocado para ${email}.`);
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
      if (!res.ok) throw new Error(data?.error || "Error al subir archivo.");

      if (assetUploadKind === "video") {
        updateLesson(selectedModuleId, selectedLessonId, (l) => ({
          ...l,
          videoUrl: data.url,
        }));
        onNotify("ok", "Vídeo subido y enlazado a la lección.");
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
        onNotify("ok", "Archivo descargable añadido a la lección.");
      }
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : "Error de subida.");
    } finally {
      setUploadingAsset(false);
      if (assetUploadRef.current) assetUploadRef.current.value = "";
    }
  }

  if (loading && !courseDraft) {
    return <p className="py-10 text-white/60">Cargando cursos LMS...</p>;
  }

  const activeModule: LmsModule | undefined = courseDraft?.modules.find(
    (m) => m.id === selectedModuleId
  );
  const activeLesson: LmsLesson | undefined = activeModule?.lessons.find(
    (l) => l.id === selectedLessonId
  );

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

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-bold uppercase">
            Editor de Cursos (LMS)
          </h2>
          <p className="text-[12px] text-white/55">
            Gestiona módulos, escenas de vídeo, Markdown, checklists, quizzes y
            alumnos inscritos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeSlug}
            onChange={(e) => setActiveSlug(e.target.value)}
            className="rounded-full border border-white/20 bg-black px-3.5 py-2 text-[12px] text-white outline-none focus:border-(--accent-green)"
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
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 px-3 py-2 text-[12px] hover:border-white/50"
          >
            <Plus size={14} /> Nuevo
          </button>

          <button
            type="button"
            onClick={() => jsonImportRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 px-3 py-2 text-[12px] hover:border-white/50"
            title="Importar course.json generado por parse_course.py"
          >
            <Upload size={13} /> Importar JSON
          </button>

          {courseDraft && (
            <>
              <button
                type="button"
                onClick={() => void handleExportMarkdown()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 px-3 py-2 text-[12px] hover:border-white/50"
              >
                <Download size={13} /> Exportar .md
              </button>

              <a
                href={`/cursos/${courseDraft.slug}/aprender`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-(--accent-green)/50 bg-(--accent-green)/10 px-3.5 py-2 text-[12px] text-(--accent-green) hover:bg-(--accent-green)/20"
              >
                Vista alumno <ExternalLink size={12} />
              </a>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveCourse()}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold uppercase transition disabled:opacity-50 ${
                  dirty
                    ? "bg-(--accent-green) text-black"
                    : "border border-(--accent-green)/50 bg-(--accent-green)/15 text-(--accent-green)"
                }`}
              >
                <Save size={13} />
                {saving
                  ? "Guardando..."
                  : dirty
                    ? "Guardar curso *"
                    : "Guardado"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sub-navigation */}
      {courseDraft && (
        <>
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
            {(
              [
                ["curriculum", "Módulos y Lecciones", <BookOpen size={14} />],
                [
                  "students",
                  `Alumnos y Accesos (${enrollments.length})`,
                  <Users size={14} />,
                ],
                ["settings", "Ajustes del Curso", <FileCode2 size={14} />],
              ] as const
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setWorkspaceTab(id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-[12px] transition ${
                  workspaceTab === id
                    ? "bg-(--accent-green) font-bold text-black"
                    : "border border-white/15 text-white/75 hover:text-white"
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
                Configuración y Precio (conectado a Stripe Checkout)
              </h3>
              <ImageField
                label="Imagen de portada del curso"
                value={courseDraft.coverImage}
                defaultImageKey="bg-mycelium"
                token={token}
                onChange={(url) =>
                  updateCourse((p) => ({ ...p, coverImage: url }))
                }
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Título del curso</label>
                  <input
                    className={inputCls}
                    value={courseDraft.title}
                    onChange={(e) =>
                      updateCourse((p) => ({ ...p, title: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Subtítulo</label>
                  <input
                    className={inputCls}
                    value={courseDraft.subtitle}
                    onChange={(e) =>
                      updateCourse((p) => ({ ...p, subtitle: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Instructor</label>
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
                  <label className={labelCls}>Idioma (en / es)</label>
                  <input
                    className={inputCls}
                    value={courseDraft.language}
                    onChange={(e) =>
                      updateCourse((p) => ({ ...p, language: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Precio € (Stripe Checkout)</label>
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
                  <label className={labelCls}>
                    Nota mínima de Quiz (%)
                  </label>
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
              <label className="flex cursor-pointer items-center gap-2.5 text-[13px]">
                <input
                  type="checkbox"
                  checked={courseDraft.published}
                  onChange={(e) =>
                    updateCourse((p) => ({ ...p, published: e.target.checked }))
                  }
                  className="size-4 accent-(--accent-green)"
                />
                <span>Curso publicado y visible en la web (/programas y /cursos/{courseDraft.slug})</span>
              </label>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Overview Markdown</label>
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
                  <UserPlus size={16} /> Conceder acceso manual a un alumno
                </h3>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={newStudentEmail}
                    onChange={(e) => setNewStudentEmail(e.target.value)}
                    placeholder="alumno@email.com"
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    disabled={enrolling}
                    className="shrink-0 cursor-pointer rounded-lg bg-(--accent-green) px-5 py-2 text-[12px] font-bold uppercase text-black disabled:opacity-50"
                  >
                    {enrolling ? "Matriculando..." : "Dar acceso"}
                  </button>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-[12px] text-white/75">
                  <input
                    type="checkbox"
                    checked={sendWelcomeEmail}
                    onChange={(e) => setSendWelcomeEmail(e.target.checked)}
                    className="accent-(--accent-green)"
                  />
                  Enviar email de bienvenida con enlace al curso (Hostinger Mail API)
                </label>
              </form>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Alumnos Matriculados ({enrollments.length})
                </h3>
                {enrollments.length === 0 ? (
                  <p className="text-[13px] text-white/50">
                    Todavía no hay alumnos matriculados. Quienes compren vía
                    Stripe aparecerán aquí automáticamente.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {enrollments.map((enr) => (
                      <div
                        key={enr.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/60 p-3.5 text-[13px]"
                      >
                        <div>
                          <p className="font-bold text-white">
                            {enr.email}{" "}
                            {enr.name ? (
                              <span className="font-normal text-white/60">
                                ({enr.name})
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/55">
                            Origen: {enr.source.toUpperCase()} · Progreso:{" "}
                            <span className="text-(--accent-green)">
                              {enr.completedLessonsCount}/{enr.totalLessons} lecciones
                            </span>
                            {enr.agreementsAccepted["only-test-what-you-own"]
                              ? " · Acuerdo 6.1 aceptado ✓"
                              : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRevokeStudent(enr.email)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={13} /> Revocar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. CURRICULUM & 4-TAB LESSON EDITOR */}
          {workspaceTab === "curriculum" && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[310px_1fr]">
              {/* Left Column: Modules & Lessons Tree */}
              <div className="flex flex-col gap-3 rounded-2xl border border-white/12 bg-[#0b0b0b] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold uppercase text-(--accent-green)">
                    Módulos ({courseDraft.modules.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextNum = courseDraft.modules.length + 1;
                      const newMod: LmsModule = {
                        id: `mod-${Date.now()}`,
                        number: nextNum,
                        slug: `module-${nextNum}`,
                        title: `Nuevo módulo ${nextNum}`,
                        goalMarkdown: "",
                        lessons: [],
                      };
                      updateCourse((p) => ({
                        ...p,
                        modules: [...p.modules, newMod],
                      }));
                      setSelectedModuleId(newMod.id);
                      setSelectedLessonId("");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] hover:bg-white/20"
                  >
                    <Plus size={12} /> Módulo
                  </button>
                </div>

                <div className="flex max-h-[75vh] flex-col gap-3 overflow-y-auto pr-1">
                  {courseDraft.modules.map((mod, mIdx) => (
                    <div
                      key={mod.id}
                      className={`rounded-xl border p-2.5 ${
                        mod.id === selectedModuleId
                          ? "border-(--accent-green)/45 bg-(--accent-green)/5"
                          : "border-white/10 bg-black/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedModuleId(mod.id);
                            setSelectedLessonId(mod.lessons[0]?.id || "");
                          }}
                          className="min-w-0 flex-1 cursor-pointer truncate text-left text-[12px] font-bold text-white"
                        >
                          {mIdx + 1}. {mod.title}
                        </button>
                        <div className="flex shrink-0 items-center">
                          <button
                            type="button"
                            onClick={() =>
                              updateCourse((p) => ({
                                ...p,
                                modules: moveItem(p.modules, mIdx, -1),
                              }))
                            }
                            className="cursor-pointer p-1 text-white/50 hover:text-white"
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateCourse((p) => ({
                                ...p,
                                modules: moveItem(p.modules, mIdx, 1),
                              }))
                            }
                            className="cursor-pointer p-1 text-white/50 hover:text-white"
                          >
                            <ArrowDown size={12} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-col gap-1 pl-1">
                        {mod.lessons.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => {
                              setSelectedModuleId(mod.id);
                              setSelectedLessonId(l.id);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition ${
                              l.id === selectedLessonId
                                ? "bg-(--accent-green) font-bold text-black"
                                : "text-white/75 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            <span className="truncate">
                              {l.id} · {l.title}
                            </span>
                            {l.videoUrl && (
                              <Film size={11} className="shrink-0 opacity-75" />
                            )}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const nextId = `${mIdx + 1}.${mod.lessons.length + 1}`;
                            const newLesson: LmsLesson = {
                              id: nextId,
                              order: 999,
                              title: `Nueva lección ${nextId}`,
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
                          className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] text-(--accent-green)/80 hover:bg-white/5 hover:text-(--accent-green)"
                        >
                          <Plus size={11} /> Añadir lección
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Module Header + Selected Lesson 4-Tab Editor */}
              <div className="flex min-w-0 flex-col gap-5">
                {activeModule && (
                  <div className={cardCls}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] font-bold uppercase text-(--accent-green)">
                        Módulo {activeModule.number}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            !window.confirm(
                              `¿Eliminar módulo "${activeModule.title}" y todas sus lecciones?`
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
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-red-400 hover:underline"
                      >
                        <Trash2 size={12} /> Eliminar módulo
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="flex flex-col gap-1">
                        <label className={labelCls}>Título del módulo</label>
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
                      <div className="flex flex-col gap-1">
                        <label className={labelCls}>Objetivo del módulo</label>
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[16px] font-bold uppercase text-white">
                        Lección {activeLesson.id} — {activeLesson.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            !window.confirm(
                              `¿Eliminar lección ${activeLesson.id}?`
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
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-red-400 hover:underline"
                      >
                        <Trash2 size={12} /> Eliminar lección
                      </button>
                    </div>

                    {/* Lesson Basic Fields */}
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="flex flex-col gap-1">
                        <label className={labelCls}>Título de la lección</label>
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
                      <div className="flex flex-col gap-1">
                        <label className={labelCls}>Resumen (1 frase)</label>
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

                    {/* 4 Lesson Editor Tabs (matching README.md) */}
                    <div className="flex flex-wrap gap-2 border-y border-white/10 py-3">
                      {(
                        [
                          [
                            "video",
                            `Vídeo & Escenas (${activeLesson.videoScenes.length})`,
                            <Film size={13} />,
                          ],
                          ["text", "Texto Markdown", <FileCode2 size={13} />],
                          [
                            "checklist",
                            `Checklist (${activeLesson.checklistGroups.reduce((s, g) => s + g.items.length, 0)})`,
                            <ListChecks size={13} />,
                          ],
                          [
                            "quiz",
                            `Quiz (${activeLesson.quiz.length})`,
                            <HelpCircle size={13} />,
                          ],
                        ] as const
                      ).map(([tabId, label, icon]) => (
                        <button
                          key={tabId}
                          type="button"
                          onClick={() => setLessonTab(tabId)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] transition ${
                            lessonTab === tabId
                              ? "bg-(--accent-green) font-bold text-black"
                              : "border border-white/15 text-white/75 hover:text-white"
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
                              URL del Vídeo (YouTube, Vimeo o MP4 subido)
                            </label>
                            <div className="flex gap-2">
                              <input
                                className={inputCls}
                                value={activeLesson.videoUrl || ""}
                                placeholder="https://youtu.be/... o https://vimeo.com/..."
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
                                className="shrink-0 cursor-pointer rounded-lg border border-(--accent-green)/50 bg-(--accent-green)/10 px-3 py-2 text-[11px] font-bold uppercase text-(--accent-green)"
                              >
                                {uploadingAsset && assetUploadKind === "video"
                                  ? "..."
                                  : "Subir MP4"}
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className={labelCls}>Duración (min)</label>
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
                              Acuerdo obligatorio antes de abrir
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
                              <option value="">Ninguno</option>
                              <option value="only-test-what-you-own">
                                only-test-what-you-own (Regla Módulo 6)
                              </option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                              <label className={labelCls}>
                                Archivos descargables ({activeLesson.downloads.length})
                              </label>
                              <button
                                type="button"
                                disabled={uploadingAsset}
                                onClick={() => {
                                  setAssetUploadKind("download");
                                  assetUploadRef.current?.click();
                                }}
                                className="cursor-pointer text-[11px] text-(--accent-green) hover:underline"
                              >
                                + Subir archivo
                              </button>
                            </div>
                            {activeLesson.downloads.length === 0 ? (
                              <p className="text-[12px] text-white/45">
                                Sin archivos adjuntos en esta lección.
                              </p>
                            ) : (
                              <div className="flex flex-col gap-1.5">
                                {activeLesson.downloads.map((dl) => (
                                  <div
                                    key={dl.id}
                                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black px-3 py-1.5 text-[12px]"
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
                        <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-[12px] font-bold uppercase text-(--accent-green)">
                                Guión de Escenas / Teleprompter (Solo Admin)
                              </h4>
                              <p className="text-[11px] text-white/50">
                                Este guión es material de producción y nunca se
                                muestra a los alumnos.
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
                                        name: "Nueva escena",
                                        show: "",
                                        say: "",
                                      },
                                    ],
                                  })
                                )
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] hover:bg-white/20"
                            >
                              <Plus size={12} /> Escena
                            </button>
                          </div>

                          {activeLesson.videoScenes.map((scene, sIdx) => (
                            <div
                              key={scene.id}
                              className="flex flex-col gap-2 rounded-xl border border-white/10 bg-black/60 p-3.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-(--accent-green)">
                                  Escena {sIdx + 1}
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
                                  className="cursor-pointer text-red-400"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                              <div className="grid grid-cols-1 gap-2 md:grid-cols-[180px_1fr]">
                                <input
                                  className={inputCls}
                                  value={scene.name}
                                  placeholder="Nombre (Hook, Demo...)"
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
                                  placeholder="Qué mostrar en pantalla"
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
                                placeholder="Guión de voz (Say)"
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

                    {/* TAB 2: LESSON MARKDOWN + LIVE PREVIEW */}
                    {lessonTab === "text" && (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <label className={labelCls}>
                            Contenido escrito de la lección (Markdown)
                          </label>
                          <button
                            type="button"
                            onClick={() => setPreviewMarkdown((v) => !v)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-[11px] hover:border-(--accent-green) hover:text-(--accent-green)"
                          >
                            <Eye size={12} />
                            {previewMarkdown ? "Volver al editor" : "Vista previa"}
                          </button>
                        </div>
                        {previewMarkdown ? (
                          <div className="rounded-xl border border-white/15 bg-black/70 p-5">
                            <MarkdownContent
                              markdown={activeLesson.lessonMarkdown}
                            />
                          </div>
                        ) : (
                          <textarea
                            rows={18}
                            className={`${textareaCls} font-mono text-[12px]`}
                            value={activeLesson.lessonMarkdown}
                            onChange={(e) =>
                              updateLesson(
                                activeModule.id,
                                activeLesson.id,
                                (l) => ({ ...l, lessonMarkdown: e.target.value })
                              )
                            }
                          />
                        )}
                      </div>
                    )}

                    {/* TAB 3: CHECKLIST */}
                    {lessonTab === "checklist" && (
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <p className="text-[12px] text-white/60">
                            Los IDs estables protegen el progreso de los alumnos
                            al editar o reordenar.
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
                                      title: "Nuevo grupo",
                                      items: [],
                                    },
                                  ],
                                })
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] hover:bg-white/20"
                          >
                            <Plus size={12} /> Grupo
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
                                placeholder="Título de grupo opcional (ej. Secrets, Server — dejar vacío si no usa grupos)"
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
                                className="cursor-pointer p-2 text-red-400"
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
                                  className="cursor-pointer p-1.5 text-red-400"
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
                              className="inline-flex w-fit cursor-pointer items-center gap-1 text-[11px] text-(--accent-green) hover:underline"
                            >
                              <Plus size={12} /> Añadir tarea
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* TAB 4: QUIZ */}
                    {lessonTab === "quiz" && (
                      <div className="flex flex-col gap-4">
                        <div className="flex justify-end">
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
                                      prompt: "Nueva pregunta",
                                      options: [
                                        { id: "a", text: "Opción A" },
                                        { id: "b", text: "Opción B" },
                                        { id: "c", text: "Opción C" },
                                        { id: "d", text: "Opción D" },
                                      ],
                                      answer: "a",
                                    },
                                  ],
                                })
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] hover:bg-white/20"
                          >
                            <Plus size={12} /> Añadir pregunta
                          </button>
                        </div>

                        {activeLesson.quiz.map((q, qIdx) => (
                          <div
                            key={q.id}
                            className="flex flex-col gap-3 rounded-xl border border-white/12 bg-black/60 p-4"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] font-bold text-(--accent-green)">
                                Pregunta {qIdx + 1}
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
                                className="cursor-pointer text-red-400"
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
                              {q.options.map((opt, oIdx) => (
                                <div
                                  key={opt.id}
                                  className="flex items-center gap-2"
                                >
                                  <input
                                    type="radio"
                                    name={`correct-${q.id}`}
                                    checked={q.answer === opt.id}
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
                                    title="Marcar como respuesta correcta"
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
                                                            text: e.target.value,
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
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={cardCls}>
                    <p className="text-[13px] text-white/55">
                      Selecciona una lección en el árbol de la izquierda para
                      editar sus escenas de vídeo, texto Markdown, checklist y
                      quiz.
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
