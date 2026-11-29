import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import LiquidButton from "../components/LiquidButton";

function ExperienciasPage() {
  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${myceliumBg})`,
      }}
      className="flex min-h-[500px] items-center justify-center bg-cover bg-center px-5 py-10 md:min-h-[600px] md:px-8 lg:min-h-[700px]"
    >
      <section className="flex w-full max-w-[844px] flex-col items-center justify-center gap-4 bg-black px-5 py-8 text-center md:px-10 md:py-10 lg:h-[379px] lg:gap-9 lg:py-2">
        <h2 className="text-[16px] font-bold uppercase leading-[2] md:text-[18px] lg:text-[20px] lg:leading-[2.5]">
          Algo nuevo está tomando forma
        </h2>
        <div className="text-[13px] leading-[2] md:text-[15px] lg:text-[18px] lg:leading-[2.22222]">
          <p>
            Estamos trabajando en nuevas experiencias para explorar, aprender,
            conectar y ampliar nuestra forma de vivir la vida.
          </p>
          <p>
            Muy pronto estarán disponibles. Mientras tanto, déjanos tu email y
            sé de las primeras personas en descubrirlas.
          </p>
        </div>
        <form className="flex w-full max-w-[512px] items-center gap-2 rounded-full border border-white/20 bg-black p-1">
          <input
            type="email"
            placeholder="TU EMAIL"
            aria-label="Email"
            className="min-w-0 flex-1 bg-transparent px-4 text-[12px] leading-[3.33333] uppercase text-white outline-none placeholder:text-white/70"
          />{" "}
          <LiquidButton className="service-button shrink-0 !mx-0 px-5 py-2.5 text-[13px] md:px-8">
            Avisadme
          </LiquidButton>
        </form>
      </section>
    </main>
  );
}

export default ExperienciasPage;
