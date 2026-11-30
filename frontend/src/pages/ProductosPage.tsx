import productosHeroBg from "../assets/images/backgrounds/productos-hero-bg.jpg";

function ProductosPage() {
  return (
    <main>
      <section
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.15)), url(${productosHeroBg})`,
        }}
        className="flex min-h-[320px] items-start bg-cover bg-center px-5 py-10 md:min-h-[420px] md:px-8 lg:min-h-[665px] lg:px-20 lg:py-22"
      >
        <div className="flex max-w-[770px] flex-col gap-4 lg:gap-9">
          <h1 className="text-[24px] font-bold uppercase leading-[1.25] md:text-[32px] lg:text-[48px] [text-shadow:0_4px_5px_rgba(0,0,0,0.8)]">
            Experiencias que van más allá
          </h1>
          <p className="text-[12px] font-bold uppercase leading-[2] md:text-[14px] lg:text-[20px]">
            Hemos creado una colección de kits que amplían y complementan
            nuestras terapias y programas. Herramientas pensadas para trasladar
            lo que descubres, aprendes y exploras a tu día a día.
          </p>
        </div>
      </section>
    </main>
  );
}

export default ProductosPage;
