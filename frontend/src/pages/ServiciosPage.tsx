import LiquidButton from "../components/LiquidButton";
import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import sproutImg from "../assets/images/sprout.jpg";
import mossImg from "../assets/images/moss.jpg";
import mushroomImg from "../assets/images/mushroom.jpg";

function ServiciosPage() {
  return (
    <main>
      <section className="split-section">
        <div className="order-2 flex flex-col items-center justify-center gap-6 px-6 py-10 md:order-1 md:justify-end md:gap-10 lg:gap-33">
          <p className="max-w-[660px] text-[14px] md:text-[16px] lg:text-[20px] leading-8 md:leading-[2.2] lg:leading-[3]">
            Estrategia de marca para dejar de tomar decisiones a ciegas y
            empieces a construir tu negocio con dirección. Define tu esencia,
            encuentra tu posicionamiento y descubre qué hace única tu propuesta
            para construir una marca coherente, con propósito y una visión clara
            de hacia dónde quieres llegar.
          </p>
          <LiquidButton variant="green" size="service">
            Exploremos tu proyecto
          </LiquidButton>
        </div>
        <div className="relative order-1 h-[250px] overflow-hidden md:order-2 md:h-auto">
          <img
            src={myceliumBg}
            alt="Mycelium"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex items-center justify-center px-6 text-right font-bold uppercase leading-[1.25] md:px-8 lg:px-16 text-[28px] md:text-[32px] lg:text-[48px]">
            Kosmo architecture
          </h2>
        </div>
      </section>
      <section className="split-section">
        <div className="relative h-[250px] overflow-hidden md:h-auto">
          <img
            src={sproutImg}
            alt="Sprout"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex justify-center items-center px-6 font-bold uppercase leading-[1.25] md:pb-[80px] lg:pb-[260px] md:px-8 lg:px-16 text-[28px] md:text-[32px] lg:text-[48px]">
            Digitalización de negocio
          </h2>
        </div>
        <div className="flex flex-col items-center justify-center gap-6 px-6 py-10 md:gap-10 lg:gap-33">
          <p className="max-w-[650px] text-[14px] text-right md:text-[16px] lg:text-[20px] leading-8 md:leading-[2.2] lg:leading-[3]">
            Transformamos tu negocio en una experiencia digital. Diseñamos tu
            web, conectamos tus canales digitales y redes sociales para que tu
            marca gane presencia. Cada proyecto es diferente. Por eso, definimos
            el presupuesto tras una llamada de diagnóstico y entender qué
            necesitas
          </p>
          <LiquidButton variant="green" size="service">
            Impulsa tu negocio
          </LiquidButton>
        </div>
      </section>
      <section className="split-section">
        <div className="order-2 flex flex-col items-center justify-center gap-6 px-6 py-10 md:order-1 md:gap-10 lg:gap-33">
          <p className="max-w-[660px] text-[14px] text-right md:text-[16px] lg:text-[20px] leading-6 md:leading-[1.8] lg:leading-[2]">
            Diseñamos una estrategia de comunicación para que tus redes sociales
            trabajen a favor de tu negocio. Definimos tu mensaje, contenido y
            dirección creativa para fortalecer tu marca y transformar tu
            presencia digital en oportunidades de crecimiento. Cada proyecto es
            diferente. Por eso, definimos el presupuesto tras una llamada de
            diagnóstico y entender qué necesitas
          </p>
          <LiquidButton variant="green" size="service">
            Demos voz a tu marca
          </LiquidButton>
        </div>
        <div className="relative order-1 h-[250px] overflow-hidden md:order-2 md:h-auto">
          <img
            src={mossImg}
            alt="Moss"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex items-center justify-center px-6 font-bold uppercase leading-[1.25] text-right md:px-8 lg:px-16 text-[28px] md:text-[32px] lg:text-[48px]">
            Estrategia redes sociales
          </h2>
        </div>
      </section>
      <section className="split-section">
        <div className="relative h-[250px] overflow-hidden md:h-auto">
          <img
            src={mushroomImg}
            alt="Mushroom"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <h2 className="absolute inset-0 flex justify-center items-center px-6 font-bold uppercase leading-[1.25] md:pb-[80px] lg:pb-[260px] md:px-8 lg:px-16 text-[28px] md:text-[32px] lg:text-[48px]">
            Consultoría personalizada
          </h2>
        </div>
        <div className="flex flex-col items-center justify-center gap-6 px-6 py-10 md:gap-10 lg:gap-12.5">
          <div className="flex max-w-[650px] flex-col gap-6 text-right text-[14px] leading-6 md:text-[16px] md:leading-[1.8] lg:text-[20px] lg:leading-[2]">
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
          <LiquidButton variant="green" size="service">
            Agenda tu consultoría
          </LiquidButton>
        </div>
      </section>
    </main>
  );
}

export default ServiciosPage;
