import LiquidButton from "../components/LiquidButton";
import { useCart } from "../context/CartContext";
import { useCms } from "../context/CmsContext";
import { resolveCmsImage } from "../data/cmsDefaults";
import type { CmsProgramItem } from "../types/cms";
import { Scroll } from "../components/Scroll";

function ProgramasPage() {
  const { addItem } = useCart();
  const { content } = useCms();
  const bgUrl = resolveCmsImage(
    content.programas.backgroundImage,
    "bg-mycelium",
  );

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

      {regularPrograms.length > 0 && (
        <div className="flex flex-col gap-10 px-5 py-10 md:px-12 lg:gap-15 lg:px-25 lg:py-23">
          {regularPrograms.map((p) => renderProgramCard(p, false))}
        </div>
      )}
    </main>
  );
}

export default ProgramasPage;
