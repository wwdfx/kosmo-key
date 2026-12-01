import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import biodescodificacionImg from "../assets/images/terapias/biodescodificacion.jpg";
import constelacionesImg from "../assets/images/terapias/constelaciones-cuanticas.jpg";
import respiracionImg from "../assets/images/terapias/respiracion-conectada.jpg";
import meditacionImg from "../assets/images/terapias/meditacion-cuantica.jpg";
import LiquidButton from "../components/LiquidButton";

function TerapiasPage() {
  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${myceliumBg})`,
      }}
      className="min-h-screen bg-cover bg-center"
    >
      <div className="mx-auto flex w-full max-w-[1247px] flex-col gap-6 px-5 py-10 md:gap-10 lg:gap-15 lg:py-15">
        <section className="therapy-card">
          <div className="therapy-text-box order-2 text-right md:order-1">
            <div className="therapy-info">
              <p className="therapy-text">
                Comprende tu historia personal y familiar, explora la dimensión
                emocional de tus síntomas y enfermedades e identifica los
                patrones inconscientes que condicionan tu vida.
              </p>
              <div className="therapy-text">
                <p>Duración: 80 minutos.</p>
                <p>Precio: 70 €.</p>
              </div>
            </div>
            <LiquidButton className="mx-auto" variant="green" size="therapy">
              Reservar
            </LiquidButton>
          </div>
          <div className="therapy-image order-1 md:order-2">
            <img
              src={biodescodificacionImg}
              alt="Biodescodificación"
              className="therapy-img"
            />
            <div className="absolute inset-0 bg-black/10 z-[1]" />
            <h2 className="therapy-title justify-center z-[2]">
              Biodescodificación
            </h2>
          </div>
        </section>
        <section className="therapy-card md:grid-cols-[260px_1fr] lg:grid-cols-[34%_1fr]">
          <div className="therapy-image">
            <img
              src={constelacionesImg}
              alt="Constelaciones cuánticas"
              className="therapy-img"
            />
            <div className="absolute inset-0 bg-black/30 z-[1]" />
            <h2 className="therapy-title z-[2]">Constelaciones cuánticas</h2>
          </div>
          <div className="therapy-text-box">
            <div className="therapy-info">
              <p className="therapy-text">
                Haz visible lo que está detrás de tus conflictos. A través de
                ejercicios sistémicos, observa desde una nueva perspectiva las
                dinámicas familiares, las cargas emocionales y los vínculos que
                pueden estar condicionando tu vida, para encontrar nuevas formas
                de resolverlos.
              </p>
              <div className="therapy-text">
                <p>Duración: 60 minutos</p>
                <p>Precio: 77€</p>
              </div>
            </div>
            <LiquidButton className="mx-auto" variant="green" size="therapy">
              Reservar
            </LiquidButton>
          </div>
        </section>
        <section className="therapy-card">
          <div className="therapy-text-box order-2 text-right md:order-1">
            <div className="therapy-info">
              <p className="therapy-text">
                Descubre qué sucede en tu espacio interno a través de la
                respiración. Explora tus emociones, libera tensiones y
                desarrolla una mayor conexión con tu cuerpo.
              </p>
              <div className="therapy-text">
                <p>Duración: 80 minutos.</p>
                <p>Precio: 80 €.</p>
              </div>
            </div>
            <LiquidButton className="mx-auto" variant="green" size="therapy">
              Reservar
            </LiquidButton>
          </div>
          <div className="therapy-image order-1 md:order-2">
            <img
              src={respiracionImg}
              alt="Respiración conectada"
              className="therapy-img"
            />
            <div className="absolute inset-0 bg-black/30 z-[1]" />
            <h2 className="therapy-title justify-center z-[2]">
              Respiración conectada
            </h2>
          </div>
        </section>
        <section className="therapy-card md:grid-cols-[260px_1fr] lg:grid-cols-[34%_1fr]">
          <div className="therapy-image">
            <img
              src={meditacionImg}
              alt="Meditación cuántica"
              className="therapy-img"
            />
            <h2 className="therapy-title">Meditación cuántica</h2>
          </div>
          <div className="therapy-text-box">
            <div className="therapy-info">
              <p className="therapy-text">
                Explora tu conciencia a través del sonido, las frecuencias y la
                visualización. Una experiencia inmersiva para ampliar tu
                percepción y trascender los condicionamientos mentales.
              </p>
              <div className="therapy-text">
                <p>Duración: 80 minutos.</p>
                <p>Precio: 70 €.</p>
              </div>
            </div>
            <LiquidButton className="mx-auto" variant="green" size="therapy">
              Reservar
            </LiquidButton>
          </div>
        </section>
      </div>
    </main>
  );
}

export default TerapiasPage;
