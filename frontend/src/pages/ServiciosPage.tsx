import { useState } from "react";
import LiquidButton from "../components/LiquidButton";
import BookingModal, { type BookingTarget } from "../components/BookingModal";
import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import sproutImg from "../assets/images/sprout.jpg";
import mossImg from "../assets/images/moss.jpg";
import mushroomImg from "../assets/images/mushroom.jpg";

function ServiciosPage() {
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${myceliumBg})`,
      }}
      className="bg-cover bg-center"
    >
      <section className="split-section">
        <div className="order-2 flex flex-col items-center justify-between gap-6 bg-black px-6 py-10 md:order-1 md:px-10 md:py-12 lg:px-14 lg:py-14">
          <p className="w-full max-w-[660px] text-left text-[14px] leading-8 md:text-[16px] md:leading-[2.1] lg:text-[20px] lg:leading-[2.6]">
            Estrategia de marca para dejar de tomar decisiones a ciegas y
            empieces a construir tu negocio con dirección. Define tu esencia,
            encuentra tu posicionamiento y descubre qué hace única tu propuesta
            para construir una marca coherente, con propósito y una visión clara
            de hacia dónde quieres llegar.
          </p>
          <LiquidButton
            variant="green"
            size="service"
            onClick={() =>
              setBookingTarget({
                kind: "servicio",
                slug: "kosmo-architecture",
                title: "Kosmo Architecture",
                subtitle: "Estrategia y arquitectura de marca",
              })
            }
          >
            Exploremos tu proyecto
          </LiquidButton>
        </div>
        <div className="relative order-1 h-[250px] overflow-hidden md:order-2 md:h-auto">
          <img
            src={myceliumBg}
            alt="Kosmo Architecture"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex items-center justify-end px-6 text-right text-[28px] font-bold uppercase leading-[1.25] [text-shadow:0_4px_8px_rgba(0,0,0,0.5)] md:px-8 md:text-[32px] lg:px-16 lg:text-[48px]">
            Kosmo architecture
          </h2>
        </div>
      </section>

      <section className="split-section">
        <div className="relative h-[250px] overflow-hidden md:h-auto">
          <img
            src={sproutImg}
            alt="Digitalización de negocio"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex items-start justify-start px-6 pt-10 text-left text-[28px] font-bold uppercase leading-[1.25] [text-shadow:0_4px_8px_rgba(0,0,0,0.5)] md:px-8 md:pt-14 md:text-[32px] lg:px-16 lg:pt-16 lg:text-[48px]">
            Digitalización de negocio
          </h2>
        </div>
        <div className="flex flex-col items-center justify-between gap-6 bg-black px-6 py-10 md:px-10 md:py-12 lg:px-14 lg:py-14">
          <p className="w-full max-w-[650px] text-right text-[14px] leading-8 md:text-[16px] md:leading-[2.1] lg:text-[20px] lg:leading-[2.6]">
            Transformamos tu negocio en una experiencia digital. Diseñamos tu
            web, conectamos tus canales digitales y redes sociales para que tu
            marca gane presencia. Cada proyecto es diferente. Por eso, definimos
            el presupuesto tras una llamada de diagnóstico y entender qué
            necesitas
          </p>
          <LiquidButton
            variant="green"
            size="service"
            onClick={() =>
              setBookingTarget({
                kind: "servicio",
                slug: "digitalizacion-de-negocio",
                title: "Digitalización de Negocio",
                subtitle: "Web, e-commerce, canales digitales y automatización",
              })
            }
          >
            Impulsa tu negocio
          </LiquidButton>
        </div>
      </section>

      <section className="split-section">
        <div className="order-2 flex flex-col items-center justify-between gap-6 bg-black px-6 py-10 md:order-1 md:px-10 md:py-12 lg:px-14 lg:py-14">
          <p className="w-full max-w-[660px] text-left text-[14px] leading-7 md:text-[16px] md:leading-[1.9] lg:text-[20px] lg:leading-[2.2]">
            Diseñamos una estrategia de comunicación para que tus redes sociales
            trabajen a favor de tu negocio. Definimos tu mensaje, contenido y
            dirección creativa para fortalecer tu marca y transformar tu
            presencia digital en oportunidades de crecimiento. Cada proyecto es
            diferente. Por eso, definimos el presupuesto tras una llamada de
            diagnóstico y entender qué necesitas
          </p>
          <LiquidButton
            variant="green"
            size="service"
            onClick={() =>
              setBookingTarget({
                kind: "servicio",
                slug: "estrategia-redes-sociales",
                title: "Estrategia Redes Sociales",
                subtitle: "Comunicación, contenido y dirección creativa",
              })
            }
          >
            Demos voz a tu marca
          </LiquidButton>
        </div>
        <div className="relative order-1 h-[250px] overflow-hidden md:order-2 md:h-auto">
          <img
            src={mossImg}
            alt="Estrategia redes sociales"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex items-center justify-end px-6 text-right text-[28px] font-bold uppercase leading-[1.25] [text-shadow:0_4px_8px_rgba(0,0,0,0.5)] md:px-8 md:text-[32px] lg:px-16 lg:text-[48px]">
            Estrategia redes sociales
          </h2>
        </div>
      </section>

      <section className="split-section">
        <div className="relative h-[250px] overflow-hidden md:h-auto">
          <img
            src={mushroomImg}
            alt="Consultoría personalizada"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex items-start justify-start px-6 pt-10 text-left text-[28px] font-bold uppercase leading-[1.25] [text-shadow:0_4px_8px_rgba(0,0,0,0.5)] md:px-8 md:pt-14 md:text-[32px] lg:px-16 lg:pt-16 lg:text-[48px]">
            Consultoría personalizada
          </h2>
        </div>
        <div className="flex flex-col items-center justify-between gap-6 bg-black px-6 py-10 md:px-10 md:py-12 lg:px-14 lg:py-14">
          <div className="flex w-full max-w-[650px] flex-col gap-6 text-right text-[14px] leading-7 md:text-[16px] md:leading-[1.9] lg:text-[20px] lg:leading-[2.2]">
            <p>
              Sesiones individuales de asesoramiento para resolver dudas,
              explorar oportunidades y encontrar soluciones a los retos de tu
              negocio. Claridad, orientación y acciones concretas para avanzar
              con confianza.
            </p>
            <div>
              <p>Duración: 80 minutos</p>
              <p>Precio: 75€</p>
            </div>
          </div>
          <LiquidButton
            variant="green"
            size="service"
            onClick={() =>
              setBookingTarget({
                kind: "servicio",
                slug: "consultoria-personalizada",
                title: "Consultoría Personalizada",
                subtitle: "Sesión individual de asesoramiento estratégico",
                durationLabel: "80 minutos",
                priceEur: 75,
              })
            }
          >
            Agenda tu consultoría
          </LiquidButton>
        </div>
      </section>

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
