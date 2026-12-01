import { useState } from "react";
import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import LiquidButton from "../components/LiquidButton";
import BookingModal, { type BookingTarget } from "../components/BookingModal";
import { terapias, type KosmoTherapy } from "../data/terapias";

function TerapiasPage() {
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);

  function renderReservarButton(therapy: KosmoTherapy) {
    if (therapy.calendlyUrl) {
      return (
        <LiquidButton
          className="mx-auto"
          variant="green"
          size="therapy"
          href={therapy.calendlyUrl}
          target="_blank"
        >
          Reservar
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
        Reservar
      </LiquidButton>
    );
  }

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${myceliumBg})`,
      }}
      className="min-h-screen bg-cover bg-center"
    >
      <div className="mx-auto flex w-full max-w-[1247px] flex-col gap-6 px-5 py-10 md:gap-10 lg:gap-15 lg:py-15">
        {terapias.map((therapy) =>
          therapy.layout === "text-left" ? (
            <section key={therapy.slug} className="therapy-card">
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
                <img
                  src={therapy.image}
                  alt={therapy.title}
                  className="therapy-img"
                />
                {therapy.overlayClass && (
                  <div
                    className={`absolute inset-0 z-[1] ${therapy.overlayClass}`}
                  />
                )}
                <h2 className={`therapy-title z-[2] ${therapy.titleClass}`}>
                  {therapy.title}
                </h2>
              </div>
            </section>
          ) : (
            <section
              key={therapy.slug}
              className="therapy-card md:grid-cols-[280px_1fr] lg:grid-cols-[424px_1fr]"
            >
              <div className="therapy-image">
                <img
                  src={therapy.image}
                  alt={therapy.title}
                  className="therapy-img"
                />
                {therapy.overlayClass && (
                  <div
                    className={`absolute inset-0 z-[1] ${therapy.overlayClass}`}
                  />
                )}
                <h2 className={`therapy-title z-[2] ${therapy.titleClass}`}>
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
          )
        )}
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
