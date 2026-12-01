import productosHeroBg from "../assets/images/backgrounds/productos-hero-bg.jpg";
import kitSensorialImg from "../assets/images/productos/kit-sensorial.jpg";
import kitMeditationImg from "../assets/images/productos/kit-meditation.jpg";
import kitCreatorImg from "../assets/images/productos/kit-creator.jpg";
import kitAyunoImg from "../assets/images/productos/kit-ayuno.jpg";
import LiquidButton from "../components/LiquidButton";

function ProductosPage() {
  return (
    <main>
      <section
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.15)), url(${productosHeroBg})`,
        }}
        className="flex min-h-[320px] items-start bg-cover bg-center px-5 py-10 md:min-h-[420px] md:px-8 lg:min-h-[720px] lg:px-30 lg:py-30"
      >
        <div className="flex max-w-[940px] flex-col gap-4 lg:gap-12">
          <h1 className="text-[24px] font-bold uppercase leading-[1.875] md:text-[32px] [text-shadow:0_4px_5px_rgba(0,0,0,0.8)]">
            Acompaña tu bienestar
          </h1>
          <p className="text-[12px] font-bold uppercase leading-[2] md:text-[14px] lg:text-[20px]">
            Hemos creado una colección de kits que amplían y complementan
            nuestras terapias y programas. Herramientas pensadas para trasladar
            lo que descubres, aprendes y exploras a tu día a día.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1350px] grid-cols-1 gap-6 px-4 py-8 md:px-8 lg:grid-cols-2 lg:gap-10 lg:py-13">
        <article className="product-card">
          <img
            src={kitSensorialImg}
            alt="Kit Sensorial"
            className="product-image"
          />
          <h2 className="product-title">Kit Sensorial</h2>
          <p className="product-text">
            Una colección de piezas sensoriales elaboradas en bioplástico para
            explorar, manipular, estimular los sentidos y mejorar la
            concentración a través del juego y el movimiento.
          </p>
          <p className="product-text">35€</p>
          <LiquidButton size="product">Añadir a la cesta</LiquidButton>
        </article>
        <article className="product-card">
          <img
            src={kitMeditationImg}
            alt="Kit Meditation"
            className="product-image"
          />
          <h2 className="product-title">Kit Meditation</h2>
          <p className="product-text">
            Una selección de elementos pensados para acompañar tus momentos de
            meditación, facilitar la conexión contigo mismo y crear un ambiente
            propicio para la calma y la presencia.
          </p>
          <p className="product-text">95€</p>
          <LiquidButton size="product">Añadir a la cesta</LiquidButton>
        </article>
        <article className="product-card">
          <img
            src={kitCreatorImg}
            alt="Kit Creator"
            className="product-image"
          />
          <h2 className="product-title">Kit Creator</h2>
          <p className="product-text">
            Un conjunto de herramientas diseñadas para dar vida a tus proyectos
            en redes sociales, facilitar la creación de contenido y ayudarte a
            comunicar tus ideas con mayor calidad y profesionalidad.
          </p>
          <p className="product-text">115€</p>
          <LiquidButton size="product">Añadir a la cesta</LiquidButton>
        </article>
        <article className="product-card">
          <img src={kitAyunoImg} alt="Kit Ayuno" className="product-image" />
          <h2 className="product-title">Kit Ayuno</h2>
          <p className="product-text">
            Una selección de elementos para acompañar tu programa de ayuno,
            fomentar hábitos conscientes y convertir el proceso en una
            experiencia de cuidado y conexión contigo mismo.
          </p>
          <p className="product-text">65€</p>
          <LiquidButton size="product">Añadir a la cesta</LiquidButton>
        </article>
      </section>
    </main>
  );
}

export default ProductosPage;
