import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import theSourceImg from "../assets/images/backgrounds/hero-bg.jpg";
import origenImg from "../assets/images/programas/origen.jpg";
import theSanctuaryImg from "../assets/images/programas/the-sanctuary.jpg";
import metamorfosisImg from "../assets/images/programas/metamorfosis.jpg";
import innerSpaceImg from "../assets/images/programas/inner-space.jpg";
import LiquidButton from "../components/LiquidButton";
import { useCart } from "../context/CartContext";

function ProgramasPage() {
  const { addItem } = useCart();

  function reserveProgram(
    slug: string,
    title: string,
    subtitle: string,
    priceEur: number,
    image: string
  ) {
    addItem({
      itemType: "programa",
      itemId: slug,
      title,
      subtitle,
      priceEur,
      image,
    });
  }

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${myceliumBg})`,
      }}
      className="bg-cover bg-center"
    >
      <section className="program-card !max-w-none">
        <div className="program-banner md:h-[217px]">
          <img src={theSourceImg} alt="The Source" className="program-img" />
          <h2 className="program-title">The Source</h2>
          <p className="program-subtitle">
            Con Ona di Stefano, Sylvia Gon y Ani Basualdo
          </p>
        </div>
        <div className="program-body mx-auto max-w-[1440px]">
          <div className="program-text">
            <h3 className="program-heading">La persona detrás del proyecto</h3>
            <p>
              Una experiencia de 30 días que integra el desarrollo personal con
              el crecimiento empresarial.
            </p>
            <p>
              Comprende qué está frenando realmente tu proyecto, identifica los
              bloqueos que condicionan tu relación con el dinero, la visibilidad
              y las ventas, y adquiere herramientas concretas para desarrollar
              tu marca e impulsar tu negocio.
            </p>
            <div>
              <p>Modalidad: Online, grupo reducido</p>
              <p>Duración: 30 días, 6 sesiones</p>
              <p>
                Precio: <span className="font-bold">197€</span>
              </p>
            </div>
          </div>
          <div>
            <h3 className="program-includes-title">¿Qué sesiones incluye?</h3>
            <ul className="program-list">
              <li>
                - Apertura: identifica tu situación actual, tus necesidades y
                los objetivos de tu proyecto.
              </li>
              <li>
                - Biodescodificación: comprende los patrones emocionales y
                familiares que pueden estar limitando tu crecimiento
                profesional.
              </li>
              <li>
                - Constelaciones cuánticas: haz visibles las dinámicas que
                interfieren en tu manera de emprender.
              </li>
              <li>
                - Estrategia empresarial: define tu propuesta de valor,
                estructura tu oferta y establece una dirección clara para tu
                negocio.
              </li>
              <li>
                - Desarrollo de marca: trabaja tu identidad, posicionamiento y
                comunicación. Adquiere recursos prácticos para dar visibilidad a
                tu proyecto.
              </li>
              <li>
                - Cierre e integración: integra lo trabajado y define tus
                próximos pasos.
              </li>
            </ul>
          </div>
          <p className="text-[13px] md:col-span-2 md:text-center md:text-[14px] lg:text-[16px]">
            <span className="font-bold uppercase text-(--accent-green)">
              Contenido extra:
            </span>{" "}
            Recursos y herramientas de trabajo, grabaciones de las sesiones,
            networking entre participantes.
          </p>
        </div>
        <div className="program-button-box">
          <LiquidButton
            variant="green"
            size="program"
            onClick={() =>
              reserveProgram(
                "the-source",
                "THE SOURCE",
                "Con Ona di Stefano, Sylvia Gon y Ani Basualdo",
                197,
                theSourceImg
              )
            }
          >
            Reservar
          </LiquidButton>
        </div>
      </section>

      <div className="flex flex-col gap-10 px-5 py-10 md:px-12 lg:gap-15 lg:px-25 lg:py-23">
        <section className="program-card">
          <div className="program-banner">
            <img src={origenImg} alt="Origen" className="program-img" />
            <div className="absolute inset-0 z-[1] bg-black/30" />
            <h2 className="program-title z-[2]">Origen</h2>
            <p className="program-subtitle z-[2]">Con Lluís Espinosa</p>
          </div>
          <div className="program-body">
            <div className="program-text">
              <h3 className="program-heading">
                Formación en biodescodificación
              </h3>
              <p>
                Comprende tu historia personal y familiar, explora la dimensión
                emocional de tus síntomas y enfermedades e identifica los
                patrones inconscientes que condicionan tu vida. Adquiere
                herramientas para aplicar este conocimiento tanto en el ámbito
                personal como profesional.
              </p>
              <div>
                <p>Modalidad: Online, grupo reducido</p>
                <p>Duración: 6 meses</p>
                <p>
                  Precio: <span className="font-bold">799 €</span>
                </p>
              </div>
            </div>
            <div>
              <h3 className="program-includes-title">¿Qué incluye?</h3>
              <ul className="program-list">
                <li>- 8 encuentros online en directo.</li>
                <li>- Formación teórica y práctica.</li>
                <li>- Exploración del árbol genealógico.</li>
                <li>- Prácticas entre compañeros.</li>
                <li>- Sesiones terapéuticas reales grabadas.</li>
                <li>- Resolución de dudas en grupo.</li>
                <li>- E-books y material didáctico.</li>
                <li>- Acompañamiento durante la formación.</li>
                <li>- Acceso a la plataforma durante 3 años.</li>
                <li>- Diploma de finalización.</li>
              </ul>
            </div>
          </div>
          <div className="program-button-box">
            <LiquidButton
              variant="green"
              size="program"
              onClick={() =>
                reserveProgram(
                  "programa-origen",
                  "ORIGEN",
                  "Con Lluís Espinosa",
                  799,
                  origenImg
                )
              }
            >
              Reservar
            </LiquidButton>
          </div>
        </section>

        <section className="program-card">
          <div className="program-banner">
            <img
              src={theSanctuaryImg}
              alt="The Sanctuary"
              className="program-img"
            />
            <h2 className="program-title">The Sanctuary</h2>
            <p className="program-subtitle">Con Jana Transition</p>
          </div>
          <div className="program-body">
            <div className="program-text">
              <p>
                Una experiencia inmersiva de recalibración emocional a través
                del sonido, las frecuencias y la meditación cuántica. Explora tu
                espacio interno, amplía tu percepción y reconecta con la
                totalidad de lo que eres.
              </p>
              <div>
                <p>Modalidad: Online</p>
                <p>Duración: 21 días</p>
                <p>
                  Precio: <span className="font-bold">340 €</span>
                </p>
              </div>
            </div>
            <div>
              <h3 className="program-includes-title">¿Qué incluye?</h3>
              <ul className="program-list">
                <li>- Sesión de bienvenida.</li>
                <li>- 21 días de exploración interior.</li>
                <li>- Meditaciones cuánticas guiadas.</li>
                <li>- Experiencias sonoras y frecuencias inmersivas.</li>
                <li>- Chat de apoyo.</li>
                <li>- Sesión de cierre e integración.</li>
                <li>- Acceso ilimitado al contenido.</li>
              </ul>
            </div>
          </div>
          <div className="program-button-box">
            <LiquidButton
              variant="green"
              size="program"
              onClick={() =>
                reserveProgram(
                  "the-sanctuary",
                  "THE SANCTUARY",
                  "Con Jana Transition",
                  340,
                  theSanctuaryImg
                )
              }
            >
              Comprar
            </LiquidButton>
          </div>
        </section>

        <section className="program-card">
          <div className="program-banner">
            <img
              src={metamorfosisImg}
              alt="Metamorfosis"
              className="program-img"
            />
            <h2 className="program-title">Metamorfosis</h2>
            <p className="program-subtitle">Con Laura Kattar</p>
          </div>
          <div className="program-body">
            <div className="program-text">
              <h3 className="program-heading">Los 7 portales</h3>
              <p>
                Una experiencia de transformación física y emocional a través
                del ayuno consciente, la respiración y el movimiento. Comprende
                tu relación con la alimentación, conecta con tu cuerpo y
                adquiere herramientas para transformar tus hábitos y cuidar tu
                bienestar.
              </p>
              <div>
                <p>Modalidad: Online</p>
                <p>Duración: 7 días</p>
                <p>
                  Precio: <span className="font-bold">180 €</span>
                </p>
              </div>
            </div>
            <div>
              <h3 className="program-includes-title">¿Qué incluye?</h3>
              <ul className="program-list">
                <li>- 7 días de ayuno líquido guiado.</li>
                <li>- 7 prácticas de respiración y pranayama.</li>
                <li>- 7 vídeos de movimiento consciente.</li>
                <li>- Guía de alimentación líquida, plantas e infusiones.</li>
                <li>- Workbook y rituales de integración.</li>
                <li>- Acompañamiento diario.</li>
                <li>- Grupo privado de WhatsApp.</li>
                <li>- Regalos: Decreto del Agua y belleza ancestral.</li>
              </ul>
            </div>
          </div>
          <div className="program-button-box">
            <LiquidButton
              variant="green"
              size="program"
              onClick={() =>
                reserveProgram(
                  "metamorfosis",
                  "METAMORFOSIS",
                  "Con Laura Kattar",
                  180,
                  metamorfosisImg
                )
              }
            >
              Reservar
            </LiquidButton>
          </div>
        </section>

        <section className="program-card">
          <div className="program-banner">
            <img
              src={innerSpaceImg}
              alt="Inner Space"
              className="program-img"
            />
            <h2 className="program-title">Inner Space</h2>
            <p className="program-subtitle">Con Fernando Respira</p>
          </div>
          <div className="program-body">
            <div className="program-text">
              <p>
                Un programa que integra la biodescodificación emocional y la
                respiración conectada para explorar tu espacio interno,
                comprender los conflictos y patrones que te condicionan, liberar
                tensiones e integrar lo vivido desde una nueva comprensión de
                ti.
              </p>
              <div>
                <p>Modalidad: Online.</p>
                <p>Duración: 4 sesiones</p>
                <p>
                  Precio: <span className="font-bold">370 €</span>
                </p>
              </div>
            </div>
            <div>
              <h3 className="program-includes-title">¿Qué incluye?</h3>
              <ul className="program-list">
                <li>- 1 sesión individual de biodescodificación emocional.</li>
                <li>- 2 sesiones grupales de respiración conectada.</li>
                <li>
                  - 1 sesión individual de biodescodificación, cierre e
                  integración.
                </li>
                <li>
                  - Herramientas para integrar lo experimentado en tu vida
                  cotidiana.
                </li>
              </ul>
            </div>
          </div>
          <div className="program-button-box">
            <LiquidButton
              variant="green"
              size="program"
              onClick={() =>
                reserveProgram(
                  "inner-space",
                  "INNER SPACE",
                  "Con Fernando Respira",
                  370,
                  innerSpaceImg
                )
              }
            >
              Reservar
            </LiquidButton>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ProgramasPage;
