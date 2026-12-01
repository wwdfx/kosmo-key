import { useState } from "react";
import { Link } from "react-router-dom";
import heroBg from "../assets/images/backgrounds/hero-bg.jpg";
import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import reviewsBg from "../assets/images/backgrounds/reviews-bg.png";
import Slider from "../components/Slider";
import LiquidButton from "../components/LiquidButton";

function HomePage() {
  const [email, setEmail] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // Prevents the browser from reloading the page

    await fetch("/api/experiencias/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "Waitlist User", email }),
    });
  }

  return (
    <main>
      <section
        style={{ backgroundImage: `url(${heroBg})` }}
        className="flex flex-col lg:min-h-screen bg-cover bg-center bg-no-repeat px-5 py-10 md:px-8 md:py-16 lg:px-[50px] lg:py-23"
      >
        <h1 className="text-[36px] font-bold uppercase leading-[1.41] md:text-[48px] lg:text-[64px]">
          The <br /> Source
        </h1>
        <p className="max-w-[260px] self-end text-right text-[18px] uppercase leading-[1.67] md:max-w-sm md:text-[28px] lg:max-w-md lg:text-[36px]">
          Vuelve al lugar donde todo comienza
        </p>
        <LiquidButton size="lg" className="mx-auto mt-10 md:mt-16 lg:mt-27.5">
          Conoce el programa
        </LiquidButton>
      </section>
      <div
        className="bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(
          to bottom,
          rgba(0, 0, 0, 1) 0%,
          rgba(0, 0, 0, 0.88) 50%,
          rgba(0, 0, 0, 0.88) 92%,
          rgba(0, 0, 0, 1) 100%
        ), url(${myceliumBg})`,
        }}
      >
        <section className="flex flex-col gap-6 mx-auto px-5 py-14 text-center text-[18px] max-w-[1300px] md:gap-10 md:px-8 md:py-20 md:text-[24px] lg:gap-14 lg:px-10 lg:py-28 lg:text-[32px]">
          <h2 className="uppercase">Kosmokey</h2>
          <p>Un ecosistema de desarrollo humano</p>
          <p>
            Que reúne profesionales, experiencias, conocimientos, productos y
            espacios para ampliar nuestra forma de comprender y vivir la vida
          </p>
        </section>
        <section className="flex flex-col gap-5 px-5 mb-12 md:mb-16 md:px-8 lg:mb-25 lg:gap-7.5 lg:px-12.5">
          <h2 className="text-[22px] font-bold uppercase md:text-[26px] lg:text-[32px]">
            Conoce a la familia Kosmo
          </h2>
          <Link
            to="/servicios"
            className="w-fit text-[16px] text-(--accent-green) transition-opacity hover:opacity-80 md:text-[18px] lg:text-[22px]"
          >
            Descubre todos los servicios &gt;
          </Link>
          <Slider />
        </section>
        <section
          style={{ backgroundImage: `url(${reviewsBg})` }}
          className="flex flex-col bg-cover bg-center bg-no-repeat px-5 py-10 md:px-8 md:py-16 lg:px-[50px] lg:py-23"
        >
          <h2 className="text-[18px] font-bold uppercase md:text-[20px] lg:text-[28px]">
            Qué dicen de nosotras
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap- font-size: 23px;">
            <div>
              <p>
                ‘’Tenía el centro lleno, pero no conseguía llegar a fin de mes.
                Ona y su equipo me ayudaron a cambiar mi forma de entender el
                valor de mi trabajo y lo que cobraba por él’’.
                <span className="text-(--accent-green)">
                  M. S. — Kosmo Architecture
                </span>
              </p>
              <p>
                ‘’Sabía lo que amaba de mi trabajo, pero no sabía transmitirlo.
                Sylvia y Ona me ayudaron a encontrar esa claridad y a comunicar
                desde lo que realmente soy y siento’’.
                <span className="text-(--accent-green)">
                  L. C. — Identidad de marca
                </span>
              </p>
            </div>
            <div>
              <p>
                ‘’Pensaba que mi problema era la estrategia. Ona y el equipo
                Kosmo me ayudaron a identificar lo que realmente me frenaba y a
                empezar a crecer sin sacrificar mi calidad de vida’’.
                <span className="text-(--accent-green)">
                  N. R. — Kosmo Architecture
                </span>
              </p>
              <p>
                ‘’En una sola sesión entendí qué estaba pasando en mi negocio y
                en mi manera de actuar. Salí con una claridad increíble para
                pasar a la acción’’.
                <span className="text-(--accent-green)">
                  M. S. — Consultoría de marca
                </span>
              </p>
            </div>
          </div>
        </section>
        <section>
          <h2>NO TE PIERDAS NADA</h2>
          <p>Únete a nuestra newletter para no perderte ninguna novedad</p>
          <form
            onSubmit={handleSubmit}
            className="flex w-full max-w-[512px] items-center gap-2 rounded-full border border-white/20 bg-black p-1"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="TU EMAIL"
              aria-label="Email"
              className="min-w-0 flex-1 bg-transparent px-4 text-[12px] leading-[3.33333] uppercase text-white outline-none placeholder:text-white/70"
              required
            />{" "}
            <LiquidButton variant="green" className="shrink-0 avisadme">
              Suscribirme
            </LiquidButton>
          </form>
        </section>
      </div>
    </main>
  );
}

export default HomePage;
