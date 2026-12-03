import { useState } from "react";
import LiquidButton from "../components/LiquidButton";
import BookingModal, { type BookingTarget } from "../components/BookingModal";
import { useCms } from "../context/CmsContext";
import { resolveCmsImage } from "../data/cmsDefaults";
import type { CmsTherapyItem } from "../types/cms";
import { Scroll } from "../components/Scroll";

function TerapiasPage() {
  const { content } = useCms();
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(
    null,
  );
  const bgUrl = resolveCmsImage(
    content.terapias.backgroundImage,
    "bg-mycelium",
  );

  function renderReservarButton(therapy: CmsTherapyItem) {
    if (therapy.calendlyUrl && therapy.calendlyUrl.trim()) {
      return (
        <LiquidButton
          className="mx-auto"
          variant="green"
          size="therapy"
          href={therapy.calendlyUrl.trim()}
          target="_blank"
        >
          {therapy.ctaLabel || "Reservar"}
        </LiquidButton>
      );
    }

    return (
      <LiquidButton
        className="mx-auto"
        variant="green"
        size="therapy"
        onClick={() =>
          setBookingTarget({
            kind: "terapia",
            slug: therapy.slug,
            title: therapy.title,
            durationLabel: therapy.durationLabel,
            priceEur: therapy.priceEur,
          })
        }
      >
        {therapy.ctaLabel || "Reservar"}
      </LiquidButton>
    );
  }

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${bgUrl})`,
      }}
      className="min-h-screen bg-cover bg-center"
    >
      <div className="mx-auto flex w-full max-w-[1247px] flex-col gap-6 px-5 py-10 md:gap-10 lg:gap-15 lg:py-15">
        {content.terapias.items.map((therapy) => {
          const imgSrc = resolveCmsImage(
            therapy.image,
            therapy.defaultImageKey,
          );
          const titleClass =
            therapy.titleClass ||
            "justify-center text-center text-[22px] md:text-[26px] lg:text-[32px]";

          return therapy.layout === "text-left" ? (
            <Scroll key={therapy.id}>
              <section className="therapy-card">
                <div className="therapy-text-box order-2 text-right md:order-1">
                  <div className="therapy-info">
                    <p className="therapy-text">{therapy.description}</p>
                    <div className="therapy-text">
                      <p>{therapy.durationLine}</p>
                      <p>{therapy.priceLine}</p>
                    </div>
                  </div>
                  {renderReservarButton(therapy)}
                </div>
                <div className="therapy-image order-1 md:order-2">
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={therapy.title}
                      className="therapy-img"
                    />
                  )}
                  {therapy.overlayClass && (
                    <div
                      className={`absolute inset-0 z-[1] ${therapy.overlayClass}`}
                    />
                  )}
                  <h2 className={`therapy-title z-[2] ${titleClass}`}>
                    {therapy.title}
                  </h2>
                </div>
              </section>
            </Scroll>
          ) : (
            <Scroll key={therapy.id}>
              <section className="therapy-card md:grid-cols-[280px_1fr] lg:grid-cols-[424px_1fr]">
                <div className="therapy-image">
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={therapy.title}
                      className="therapy-img"
                    />
                  )}
                  {therapy.overlayClass && (
                    <div
                      className={`absolute inset-0 z-[1] ${therapy.overlayClass}`}
                    />
                  )}
                  <h2 className={`therapy-title z-[2] ${titleClass}`}>
                    {therapy.title}
                  </h2>
                </div>
                <div className="therapy-text-box">
                  <div className="therapy-info">
                    <p className="therapy-text">{therapy.description}</p>
                    <div className="therapy-text">
                      <p>{therapy.durationLine}</p>
                      <p>{therapy.priceLine}</p>
                    </div>
                  </div>
                  {renderReservarButton(therapy)}
                </div>
              </section>
            </Scroll>
          );
        })}
      </div>

      {bookingTarget && (
        <BookingModal
          target={bookingTarget}
          onClose={() => setBookingTarget(null)}
        />
      )}
    </main>
  );
}

export default TerapiasPage;
