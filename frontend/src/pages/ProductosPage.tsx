import { useState } from "react";
import LiquidButton from "../components/LiquidButton";
import ProductModal from "../components/ProductModal";
import { useCart } from "../context/CartContext";
import { useCms } from "../context/CmsContext";
import { resolveCmsImage } from "../data/cmsDefaults";
import type { CmsProductItem } from "../types/cms";
import { Scroll } from "../components/Scroll";

function ProductosPage() {
  const { addItem } = useCart();
  const { content } = useCms();
  const { productos } = content;
  const [selectedProduct, setSelectedProduct] = useState<CmsProductItem | null>(
    null,
  );

  const heroBgUrl = resolveCmsImage(productos.heroBgImage, "bg-productos-hero");

  function handleAddToCart(product: CmsProductItem) {
    const imgSrc = resolveCmsImage(product.image, product.defaultImageKey);
    addItem({
      itemType: "producto",
      itemId: product.slug,
      title: product.title,
      subtitle: product.shippingNote,
      priceEur: product.priceEur,
      image: imgSrc,
    });
  }

  return (
    <main>
      <section
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.22)), url(${heroBgUrl})`,
        }}
        className="flex min-h-[340px] items-start bg-cover bg-bottom px-5 py-10 md:min-h-[460px] md:px-8 lg:min-h-[720px] lg:px-30 lg:py-28"
      >
        <div className="flex max-w-[940px] flex-col gap-4 lg:gap-10">
          <Scroll>
            <h1 className="text-[24px] font-bold uppercase leading-[1.875] [text-shadow:0_4px_5px_rgba(0,0,0,0.55)] md:text-[32px]">
              {productos.heroTitle}
            </h1>
          </Scroll>
          <Scroll delay={0.1}>
            <p className="text-[13px] font-bold uppercase leading-[2] [text-shadow:0_2px_6px_rgba(0,0,0,0.5)] md:text-[16px] lg:text-[20px]">
              {productos.heroSubtitle}
            </p>
          </Scroll>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1350px] grid-cols-1 gap-6 px-4 py-8 md:px-8 lg:grid-cols-2 lg:gap-10 lg:py-13">
        {productos.items.map((product, index) => {
          const imgSrc = resolveCmsImage(
            product.image,
            product.defaultImageKey,
          );
          return (
            <Scroll key={product.id} delay={(index % 2) * 0.1} className="flex">
              <article
                onClick={() => setSelectedProduct(product)}
                className="product-card group cursor-pointer"
              >
                <div className="w-full overflow-hidden">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={product.title}
                      className="product-image"
                    />
                  ) : (
                    <div className="aspect-[593/330] w-full bg-white/10" />
                  )}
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
                  {productos.addToCartLabel}
                </LiquidButton>
              </article>
            </Scroll>
          );
        })}
      </section>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          includesHeading={productos.includesHeading}
          addToCartLabel={productos.addToCartLabel}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}
    </main>
  );
}

export default ProductosPage;
