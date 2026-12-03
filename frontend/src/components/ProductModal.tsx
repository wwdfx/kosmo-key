import { useEffect } from "react";
import { X } from "lucide-react";
import { motion } from "framer-motion";
import type { CmsProductItem } from "../types/cms";
import { resolveCmsImage } from "../data/cmsDefaults";
import LiquidButton from "./LiquidButton";

interface ProductModalProps {
  product: CmsProductItem;
  includesHeading: string;
  addToCartLabel: string;
  onClose: () => void;
  onAddToCart: (product: CmsProductItem) => void;
}

export default function ProductModal({
  product,
  includesHeading,
  addToCartLabel,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const imgSrc = resolveCmsImage(product.image, product.defaultImageKey);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md md:p-8"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-[1168px] overflow-y-auto rounded-2xl border border-white/15 bg-black px-6 py-8 text-white shadow-2xl md:px-10 md:py-12 lg:px-12 lg:py-14"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 z-10 cursor-pointer rounded-full border border-white/20 bg-black/80 p-2 text-white/80 transition hover:border-white/50 hover:text-white md:right-6 md:top-6"
        >
          <X size={20} />
        </button>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.08fr_1fr] lg:gap-12">
          <div className="flex flex-col gap-6">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={product.title}
                className="aspect-[593/330] w-full object-cover"
              />
            ) : (
              <div className="aspect-[593/330] w-full bg-white/10" />
            )}
            <p className="text-[14px] font-bold leading-[1.6] md:text-[16px]">
              {product.description}
            </p>
            <p className="text-[14px] font-bold md:text-[16px]">
              {product.shippingNote}
            </p>
          </div>
          <div className="flex flex-col justify-between gap-7">
            <div className="flex flex-col gap-3">
              <h2 className="text-[22px] font-bold uppercase md:text-[26px]">
                {product.title}
              </h2>
              <p className="text-[22px] font-bold md:text-[26px]">
                {product.priceDisplay}
              </p>

              <h3 className="mt-3 text-[15px] font-bold uppercase md:text-[16px]">
                {includesHeading}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-2 pl-5 text-[14px] leading-[1.62] text-white/95 md:text-[16px]">
                {product.includes.map((item, idx) => (
                  <li key={idx}>
                    {item.label ? (
                      <>
                        <strong className="font-bold">{item.label}</strong>{" "}
                        {item.text}
                      </>
                    ) : (
                      item.text
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-center pt-2">
              <LiquidButton
                size="product"
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
              >
                {product.priceDisplay} - {addToCartLabel}
              </LiquidButton>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
