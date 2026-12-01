import { useState } from "react";
import productosHeroBg from "../assets/images/backgrounds/productos-hero-bg.jpg";
import LiquidButton from "../components/LiquidButton";
import ProductModal from "../components/ProductModal";
import { productos, type KosmoProduct } from "../data/productos";
import { useCart } from "../context/CartContext";

function ProductosPage() {
  const { addItem } = useCart();
  const [selectedProduct, setSelectedProduct] = useState<KosmoProduct | null>(
    null
  );

  function handleAddToCart(product: KosmoProduct) {
    addItem({
      itemType: "producto",
      itemId: product.slug,
      title: product.title,
      subtitle: product.shippingNote,
      priceEur: product.priceEur,
      image: product.image,
    });
  }

  return (
    <main>
      <section
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.22)), url(${productosHeroBg})`,
        }}
        className="flex min-h-[340px] items-start bg-cover bg-bottom px-5 py-10 md:min-h-[460px] md:px-8 lg:min-h-[720px] lg:px-30 lg:py-28"
      >
        <div className="flex max-w-[940px] flex-col gap-4 lg:gap-10">
          <h1 className="text-[24px] font-bold uppercase leading-[1.875] [text-shadow:0_4px_5px_rgba(0,0,0,0.55)] md:text-[32px]">
            Acompaña tu bienestar
          </h1>
          <p className="text-[13px] font-bold uppercase leading-[2] [text-shadow:0_2px_6px_rgba(0,0,0,0.5)] md:text-[16px] lg:text-[20px]">
            Hemos creado una colección de kits que amplían y complementan
            nuestras terapias y programas. Herramientas pensadas para trasladar
            lo que descubres, aprendes y exploras a tu día a día.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1350px] grid-cols-1 gap-6 px-4 py-8 md:px-8 lg:grid-cols-2 lg:gap-10 lg:py-13">
        {productos.map((product) => (
          <article
            key={product.slug}
            onClick={() => setSelectedProduct(product)}
            className="product-card group cursor-pointer"
          >
            <div className="w-full overflow-hidden">
              <img
                src={product.image}
                alt={product.title}
                className="product-image"
              />
            </div>
            <h2 className="product-title">{product.title}</h2>
            <p className="product-text">{product.description}</p>
            <p className="product-text text-[18px] md:text-[20px]">
              {product.priceDisplay}
            </p>
            <LiquidButton
              size="product"
              onClick={(e) => {
                e.stopPropagation();
                handleAddToCart(product);
              }}
            >
              Añadir a la cesta
            </LiquidButton>
          </article>
        ))}
      </section>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}
    </main>
  );
}

export default ProductosPage;
