import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LiquidButton from "../components/LiquidButton";
import { useCart } from "../context/CartContext";
import { useCms } from "../context/CmsContext";
import { resolveCmsImage } from "../data/cmsDefaults";
import type { CmsProgramItem } from "../types/cms";
import type { PublicCourseSummary } from "../types/lms";
import { Scroll } from "../components/Scroll";

function ProgramasPage() {
  const { addItem } = useCart();
  const { content } = useCms();
  const navigate = useNavigate();
  const [lmsCourses, setLmsCourses] = useState<PublicCourseSummary[]>([]);
  const bgUrl = resolveCmsImage(
    content.programas.backgroundImage,
    "bg-mycelium",
  );

  useEffect(() => {
    fetch("/api/lms/courses")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.courses)) setLmsCourses(data.courses);
      })
      .catch(() => {});
  }, []);

  function reserveProgram(program: CmsProgramItem, imgSrc: string) {
    addItem({
      itemType: "programa",
      itemId: program.slug,
      title: program.title.toUpperCase(),
      subtitle: program.subtitle,
      priceEur: program.priceEur,
      image: imgSrc,
    });
  }

  const featuredPrograms = content.programas.items.filter((p) => p.featured);
  const regularPrograms = content.programas.items.filter((p) => !p.featured);

  function renderProgramCard(program: CmsProgramItem, isFullWidth: boolean) {
    const imgSrc = resolveCmsImage(program.image, program.defaultImageKey);
    return (
      <Scroll key={program.id}>
        <section className={`program-card ${isFullWidth ? "!max-w-none" : ""}`}>
          <div
            className={`program-banner ${isFullWidth ? "md:h-[217px]" : ""}`}
          >
            {imgSrc && (
              <img src={imgSrc} alt={program.title} className="program-img" />
            )}
            {program.darkOverlay && (
              <div className="absolute inset-0 z-[1] bg-black/30" />
            )}
            <h2 className="program-title z-[2]">{program.title}</h2>
            <p className="program-subtitle z-[2]">{program.subtitle}</p>
          </div>
          <div
            className={`program-body ${isFullWidth ? "mx-auto max-w-[1440px]" : ""}`}
          >
            <div className="program-text">
              {program.leftHeading && (
                <h3 className="program-heading">{program.leftHeading}</h3>
              )}
              {program.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              <div>
                {program.modality && <p>Modalidad: {program.modality}</p>}
                {program.duration && <p>Duración: {program.duration}</p>}
                <p>
                  Precio:{" "}
                  <span className="font-bold">
                    {program.priceDisplay || `${program.priceEur} €`}
                  </span>
                </p>
              </div>
            </div>
            <div>
              <h3 className="program-includes-title">
                {program.includesTitle}
              </h3>
              <ul className="program-list">
                {program.includes.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
            {program.extraContentText && (
              <p className="text-[13px] md:col-span-2 md:text-center md:text-[14px] lg:text-[16px]">
                {program.extraContentLabel && (
                  <span className="font-bold uppercase text-(--accent-green)">
                    {program.extraContentLabel}
                  </span>
                )}{" "}
                {program.extraContentText}
              </p>
            )}
          </div>
          <div className="program-button-box">
            <LiquidButton
              variant="green"
              size="program"
              onClick={() => reserveProgram(program, imgSrc)}
            >
              {program.ctaLabel || "Reservar"}
            </LiquidButton>
          </div>
        </section>
      </Scroll>
    );
  }

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${bgUrl})`,
      }}
      className="bg-cover bg-center"
    >
      {featuredPrograms.map((p) => renderProgramCard(p, true))}

      {(regularPrograms.length > 0 || lmsCourses.length > 0) && (
        <div className="flex flex-col gap-10 px-5 py-10 md:px-12 lg:gap-15 lg:px-25 lg:py-23">
          {lmsCourses.map((course) => {
            const coverSrc = resolveCmsImage(course.coverImage, "bg-mycelium");
            return (
              <Scroll key={course.slug}>
                <section className="program-card border border-(--accent-green)/25">
                  <div className="program-banner">
                    {coverSrc && (
                      <img
                        src={coverSrc}
                        alt={course.title}
                        className="program-img"
                      />
                    )}
                    <div className="absolute inset-0 z-[1] bg-black/55" />
                    <h2 className="program-title z-[2]">{course.title}</h2>
                    <p className="program-subtitle z-[2]">{course.subtitle}</p>
                  </div>
                  <div className="program-body">
                    <div className="program-text">
                      <h3 className="program-heading">
                        Curso online self-paced · Plataforma interactiva
                      </h3>
                      <p>
                        Construye, asegura y lanza tu propia aplicación web con
                        inteligencia artificial desde cero hasta tu propio
                        servidor en producción.
                      </p>
                      <div>
                        <p>Modalidad: Online, a tu ritmo</p>
                        <p>
                          Contenido: {course.modulesCount} módulos ·{" "}
                          {course.lessonsCount} lecciones ({course.totalMinutes}{" "}
                          min)
                        </p>
                        <p>
                          Precio:{" "}
                          <span className="font-bold">
                            {course.priceDisplay}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div>
                      <h3 className="program-includes-title">¿Qué incluye?</h3>
                      <ul className="program-list">
                        <li>
                          - {course.modulesCount} módulos y{" "}
                          {course.lessonsCount} lecciones paso a paso.
                        </li>
                        <li>
                          - {course.totalChecklist} tareas en checklists
                          interactivos de avance.
                        </li>
                        <li>
                          - {course.totalQuiz} preguntas de evaluación con
                          corrección inmediata.
                        </li>
                        <li>
                          - Comandos y prompts listos para copiar y aplicar a tu
                          propio proyecto.
                        </li>
                        <li>
                          - Despliegue real con Docker, VPS, dominio, HTTPS y
                          auditoría de seguridad.
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="program-button-box flex-wrap gap-4">
                    <LiquidButton
                      size="program"
                      onClick={() => navigate(`/cursos/${course.slug}`)}
                    >
                      Ver temario
                    </LiquidButton>
                    <LiquidButton
                      variant="green"
                      size="program"
                      onClick={() =>
                        addItem({
                          itemType: "course",
                          itemId: course.slug,
                          title: `CURSO: ${course.title}`,
                          subtitle: course.subtitle,
                          priceEur: course.priceEur,
                          image: coverSrc,
                        })
                      }
                    >
                      Comprar
                    </LiquidButton>
                  </div>
                </section>
              </Scroll>
            );
          })}
          {regularPrograms.map((p) => renderProgramCard(p, false))}
        </div>
      )}
    </main>
  );
}

export default ProgramasPage;
