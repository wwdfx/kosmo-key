import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  HelpCircle,
  ListChecks,
  Lock,
  Play,
  ShieldCheck,
} from "lucide-react";
import LiquidButton from "../components/LiquidButton";
import { Scroll } from "../components/Scroll";
import { useCart } from "../context/CartContext";
import { resolveCmsImage } from "../data/cmsDefaults";
import type { SyllabusCourse } from "../types/lms";

const STUDENT_TOKEN_KEY = "kosmokey_student_token";
const ADMIN_TOKEN_KEY = "kosmokey_admin_token";

export default function CourseLandingPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const targetSlug = slug || "build-secure-launch";
  const [course, setCourse] = useState<SyllabusCourse | null>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [isAdminPreview, setIsAdminPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const token =
      window.localStorage.getItem(STUDENT_TOKEN_KEY) ||
      window.localStorage.getItem(ADMIN_TOKEN_KEY) ||
      "";
    setLoading(true);
    setError(null);

    fetch(`/api/lms/courses/${encodeURIComponent(targetSlug)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Curso no encontrado.");
        setCourse(data.course);
        setEnrolled(Boolean(data.enrolled));
        setIsAdminPreview(Boolean(data.isAdminPreview));
        if (data.course?.modules?.[0]?.id) {
          setOpenModuleIds({ [data.course.modules[0].id]: true });
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Error al cargar el curso.")
      )
      .finally(() => setLoading(false));
  }, [targetSlug]);

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center px-5 py-16 text-white/70">
        Cargando curso...
      </main>
    );
  }

  if (error || !course) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-[680px] flex-col items-center justify-center gap-5 px-5 py-16 text-center">
        <h1 className="text-[24px] font-bold uppercase">Curso no disponible</h1>
        <p className="text-white/70">{error}</p>
        <LiquidButton variant="green" size="md" onClick={() => navigate("/programas")}>
          Ver programas
        </LiquidButton>
      </main>
    );
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const totalMinutes = allLessons.reduce((s, l) => s + (l.videoMinutes || 0), 0);
  const totalChecklist = allLessons.reduce((s, l) => s + l.checklistCount, 0);
  const totalQuiz = allLessons.reduce((s, l) => s + l.quizCount, 0);
  const heroBg = resolveCmsImage(course.coverImage, "bg-mycelium");
  const instructorImg = resolveCmsImage("", "team-viktor");

  function handleBuy() {
    if (!course) return;
    addItem({
      itemType: "course",
      itemId: course.slug,
      title: `CURSO: ${course.title}`,
      subtitle: course.subtitle,
      priceEur: course.priceEur,
      image: heroBg,
    });
  }

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.68), rgba(0,0,0,0.92)), url(${heroBg})`,
      }}
      className="min-h-screen bg-cover bg-fixed bg-center pb-20"
    >
      {/* Hero Banner */}
      <section className="mx-auto max-w-[1240px] px-5 pb-12 pt-10 md:px-8 lg:pt-16">
        <Scroll>
          <div className="rounded-3xl border border-white/15 bg-black/80 p-6 backdrop-blur-md md:p-12">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-(--accent-green)/45 bg-(--accent-green)/10 px-3.5 py-1 text-[11px] font-bold uppercase text-(--accent-green)">
                Curso Self-Paced · {course.language.toUpperCase()}
              </span>
              {enrolled && (
                <span className="rounded-full border border-(--accent-green) bg-(--accent-green)/20 px-3.5 py-1 text-[11px] font-bold uppercase text-(--accent-green)">
                  {isAdminPreview ? "Vista Admin Activa" : "Inscrito ✓"}
                </span>
              )}
            </div>

            <h1 className="mt-5 text-[28px] font-bold uppercase leading-[1.3] md:text-[40px] lg:text-[48px]">
              {course.title}
            </h1>
            <p className="mt-3 text-[15px] uppercase text-(--accent-green) md:text-[18px]">
              {course.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              {instructorImg && (
                <img
                  src={instructorImg}
                  alt={course.instructorName}
                  className="size-12 rounded-full border border-white/25 object-cover"
                />
              )}
              <div>
                <p className="text-[13px] font-bold uppercase">
                  Creado por {course.instructorName}
                </p>
                <p className="font-redhat text-[13px] text-white/65">
                  Desarrollo web, seguridad práctica y despliegue real con IA
                </p>
              </div>
            </div>

            {/* Key Stats */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-(--accent-green)">
                  <BookOpen size={16} />
                  <span className="text-[20px] font-bold">
                    {course.modules.length}
                  </span>
                </div>
                <p className="mt-1 text-[11px] uppercase text-white/65">
                  Módulos · {allLessons.length} lecciones
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-(--accent-green)">
                  <Clock size={16} />
                  <span className="text-[20px] font-bold">{totalMinutes}m</span>
                </div>
                <p className="mt-1 text-[11px] uppercase text-white/65">
                  Vídeos paso a paso
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-(--accent-green)">
                  <ListChecks size={16} />
                  <span className="text-[20px] font-bold">{totalChecklist}</span>
                </div>
                <p className="mt-1 text-[11px] uppercase text-white/65">
                  Checklist interactivos
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-(--accent-green)">
                  <HelpCircle size={16} />
                  <span className="text-[20px] font-bold">{totalQuiz}</span>
                </div>
                <p className="mt-1 text-[11px] uppercase text-white/65">
                  Preguntas de quiz
                </p>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              {enrolled ? (
                <LiquidButton
                  variant="green"
                  size="product"
                  onClick={() => navigate(`/cursos/${course.slug}/aprender`)}
                >
                  <Play size={16} /> Entrar al curso
                </LiquidButton>
              ) : (
                <>
                  <LiquidButton
                    variant="green"
                    size="product"
                    onClick={handleBuy}
                  >
                    {course.priceDisplay} — Comprar curso
                  </LiquidButton>
                  <LiquidButton
                    size="md"
                    onClick={() => navigate(`/cursos/${course.slug}/aprender`)}
                  >
                    Ya soy alumno · Acceder
                  </LiquidButton>
                </>
              )}
            </div>
          </div>
        </Scroll>
      </section>

      {/* Curriculum / Syllabus */}
      <section className="mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase text-(--accent-green)">
              Temario completo
            </p>
            <h2 className="mt-1 text-[22px] font-bold uppercase md:text-[30px]">
              {course.modules.length} módulos · {allLessons.length} lecciones
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              const allOpen = course.modules.every((m) => openModuleIds[m.id]);
              if (allOpen) {
                setOpenModuleIds({});
              } else {
                const next: Record<string, boolean> = {};
                course.modules.forEach((m) => (next[m.id] = true));
                setOpenModuleIds(next);
              }
            }}
            className="cursor-pointer text-[12px] uppercase text-(--accent-green) hover:underline"
          >
            {course.modules.every((m) => openModuleIds[m.id])
              ? "Contraer todos"
              : "Expandir todos"}
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {course.modules.map((mod) => {
            const isOpen = Boolean(openModuleIds[mod.id]);
            const modMinutes = mod.lessons.reduce(
              (s, l) => s + (l.videoMinutes || 0),
              0
            );
            return (
              <div
                key={mod.id}
                className="overflow-hidden rounded-2xl border border-white/12 bg-black/85"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenModuleIds((prev) => ({
                      ...prev,
                      [mod.id]: !prev[mod.id],
                    }))
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-white/[0.03] md:px-7"
                >
                  <div>
                    <p className="text-[11px] font-bold uppercase text-(--accent-green)">
                      Módulo {mod.number} · {mod.lessons.length}{" "}
                      {mod.lessons.length === 1 ? "lección" : "lecciones"} ·{" "}
                      {modMinutes} min
                    </p>
                    <h3 className="mt-1 text-[17px] font-bold uppercase md:text-[20px]">
                      {mod.title}
                    </h3>
                  </div>
                  {isOpen ? (
                    <ChevronUp size={20} className="shrink-0 text-white/70" />
                  ) : (
                    <ChevronDown size={20} className="shrink-0 text-white/70" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-white/10 px-5 pb-6 pt-4 md:px-7">
                    {mod.goalMarkdown && (
                      <p className="font-redhat mb-5 border-l-2 border-(--accent-green)/60 pl-4 text-[14px] leading-relaxed text-white/80">
                        {mod.goalMarkdown.replace(/\*\*/g, "")}
                      </p>
                    )}

                    <div className="flex flex-col gap-2.5">
                      {mod.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          onClick={() => {
                            if (enrolled && lesson.unlocked) {
                              navigate(
                                `/cursos/${course.slug}/leccion/${lesson.id}`
                              );
                            }
                          }}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3.5 ${
                            enrolled && lesson.unlocked
                              ? "cursor-pointer transition hover:border-(--accent-green)/50 hover:bg-white/[0.04]"
                              : ""
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <div className="mt-0.5 shrink-0">
                              {lesson.completed ? (
                                <CheckCircle2
                                  size={18}
                                  className="text-(--accent-green)"
                                />
                              ) : enrolled && lesson.unlocked ? (
                                <Play
                                  size={16}
                                  className="text-(--accent-green)"
                                />
                              ) : (
                                <Lock size={16} className="text-white/40" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[12px] font-bold text-(--accent-green)">
                                  {lesson.id}
                                </span>
                                <span className="text-[14px] font-bold text-white md:text-[15px]">
                                  {lesson.title}
                                </span>
                                {lesson.requiresAgreement && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/15 px-2 py-0.5 text-[10px] uppercase text-yellow-300">
                                    <ShieldCheck size={11} /> Regla de seguridad
                                  </span>
                                )}
                              </div>
                              {lesson.summary && (
                                <p className="font-redhat mt-1 text-[13px] text-white/65">
                                  {lesson.summary}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-3 text-[11px] text-white/55">
                            <span>{lesson.videoMinutes} min</span>
                            <span>· {lesson.checklistCount} checks</span>
                            <span>· {lesson.quizCount} quiz</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
