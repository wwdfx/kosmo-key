import { Link } from "react-router-dom";
import heroBg from "../assets/images/backgrounds/hero-bg.jpg";
import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import Slider from "../components/Slider";
import LiquidButton from "../components/LiquidButton";

function HomePage() {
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
      </div>
    </main>
  );
}

export default HomePage;
