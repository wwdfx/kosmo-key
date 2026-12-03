import { useState } from "react";
import LiquidButton from "../components/LiquidButton";
import BookingModal, { type BookingTarget } from "../components/BookingModal";
import { useCms } from "../context/CmsContext";
import { resolveCmsImage } from "../data/cmsDefaults";
import { Scroll } from "../components/Scroll";

function ServiciosPage() {
  const { content } = useCms();
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(
    null,
  );
  const bgUrl = resolveCmsImage(
    content.servicios.backgroundImage,
    "bg-mycelium",
  );

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${bgUrl})`,
      }}
      className="bg-cover bg-center"
    >
      {content.servicios.items.map((srv) => {
        const imgSrc = resolveCmsImage(srv.image, srv.defaultImageKey);
        const isTextLeft = srv.layout === "text-left";
        const ctaButton =
          srv.calendlyUrl && srv.calendlyUrl.trim() ? (
            <LiquidButton
              variant="green"
              size="service"
              href={srv.calendlyUrl.trim()}
              target="_blank"
            >
              {srv.ctaLabel}
            </LiquidButton>
          ) : (
            <LiquidButton
              variant="green"
              size="service"
              onClick={() =>
                setBookingTarget({
                  kind: "servicio",
                  slug: srv.slug,
                  title: srv.title,
                  subtitle: srv.subtitle,
                  durationLabel: srv.durationLabel,
                  priceEur: srv.priceEur,
                })
              }
            >
              {srv.ctaLabel}
            </LiquidButton>
          );
        if (isTextLeft) {
          return (
            <Scroll key={srv.id}>
              <section className="split-section">
                <div className="order-2 flex flex-col items-center justify-between gap-6 bg-black px-6 py-10 md:order-1 md:px-10 md:py-12 lg:px-14 lg:py-14">
                  <div className="flex w-full max-w-[660px] flex-col gap-5 text-left text-[14px] leading-8 md:text-[16px] md:leading-[2] lg:text-[20px] lg:leading-[2.3]">
                    <p>{srv.description}</p>
                    {(srv.durationLabel || srv.priceLine) && (
                      <div>
                        {srv.durationLabel && (
                          <p>Duración: {srv.durationLabel}</p>
                        )}
                        {srv.priceLine && <p>{srv.priceLine}</p>}
                      </div>
                    )}
                  </div>
                  {ctaButton}
                </div>
                <div className="relative order-1 h-[250px] overflow-hidden md:order-2 md:h-auto">
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={srv.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <h2 className="absolute inset-0 flex items-center justify-end px-6 text-right text-[28px] font-bold uppercase leading-[1.25] [text-shadow:0_4px_8px_rgba(0,0,0,0.5)] md:px-8 md:text-[32px] lg:px-16 lg:text-[48px]">
                    {srv.title}
                  </h2>
                </div>
              </section>
            </Scroll>
          );
        }

        return (
          <Scroll key={srv.id}>
            <section className="split-section">
              <div className="relative h-[250px] overflow-hidden md:h-auto">
                {imgSrc && (
                  <img
                    src={imgSrc}
                    alt={srv.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <h2 className="absolute inset-0 flex items-start justify-start px-6 pt-10 text-left text-[28px] font-bold uppercase leading-[1.25] [text-shadow:0_4px_8px_rgba(0,0,0,0.5)] md:px-8 md:pt-14 md:text-[32px] lg:px-16 lg:pt-16 lg:text-[48px]">
                  {srv.title}
                </h2>
              </div>
              <div className="flex flex-col items-center justify-between gap-6 bg-black px-6 py-10 md:px-10 md:py-12 lg:px-14 lg:py-14">
                <div className="flex w-full max-w-[650px] flex-col gap-6 text-right text-[14px] leading-8 md:text-[16px] md:leading-[2] lg:text-[20px] lg:leading-[2.3]">
                  <p>{srv.description}</p>
                  {(srv.durationLabel || srv.priceLine) && (
                    <div>
                      {srv.durationLabel && (
                        <p>Duración: {srv.durationLabel}</p>
                      )}
                      {srv.priceLine && <p>{srv.priceLine}</p>}
                    </div>
                  )}
                </div>
                {ctaButton}
              </div>
            </section>
          </Scroll>
        );
      })}

      {bookingTarget && (
        <BookingModal
          target={bookingTarget}
          onClose={() => setBookingTarget(null)}
        />
      )}
    </main>
  );
}

export default ServiciosPage;
