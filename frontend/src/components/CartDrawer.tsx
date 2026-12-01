import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import LiquidButton from "./LiquidButton";

export default function CartDrawer() {
  const {
    items,
    totalCount,
    totalEur,
    isCartOpen,
    isCheckingOut,
    checkoutError,
    closeCart,
    updateQuantity,
    removeItem,
    startCheckout,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  useEffect(() => {
    if (!isCartOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeCart();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void startCheckout({ customerName, customerEmail });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      onClick={closeCart}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cesta de compra"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[480px] flex-col border-l border-white/15 bg-[#070707] px-6 py-7 text-white shadow-2xl md:px-8"
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-5">
          <div className="flex items-center gap-3">
            <ShoppingBag size={22} className="text-(--accent-green)" />
            <h2 className="text-[18px] font-bold uppercase">
              Tu Cesta ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar cesta"
            className="cursor-pointer rounded-full p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <ShoppingBag size={42} className="text-white/25" />
            <p className="text-[15px] text-white/70">
              Tu cesta está vacía por ahora.
            </p>
            <LiquidButton variant="green" size="md" onClick={closeCart}>
              Seguir explorando
            </LiquidButton>
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto py-6">
              {items.map((item) => (
                <div
                  key={`${item.itemType}-${item.itemId}`}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="size-20 shrink-0 rounded-xl object-cover"
                    />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-bold uppercase leading-snug">
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p className="mt-0.5 text-[12px] text-white/60">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.itemType, item.itemId)}
                        aria-label={`Eliminar ${item.title}`}
                        className="cursor-pointer text-white/50 transition hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2 rounded-full border border-white/20 px-2.5 py-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.itemType,
                              item.itemId,
                              item.quantity - 1
                            )
                          }
                          aria-label="Reducir cantidad"
                          className="cursor-pointer text-white/80 hover:text-white"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="min-w-5 text-center text-[13px]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.itemType,
                              item.itemId,
                              item.quantity + 1
                            )
                          }
                          aria-label="Aumentar cantidad"
                          className="cursor-pointer text-white/80 hover:text-white"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="text-[15px] font-bold text-(--accent-green)">
                        {item.priceEur * item.quantity}€
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 border-t border-white/15 pt-5"
            >
              <div className="grid grid-cols-1 gap-2.5">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="TU NOMBRE (OPCIONAL)"
                  className="rounded-full border border-white/20 bg-black px-4 py-2.5 text-[12px] text-white outline-none placeholder:text-white/50 focus:border-(--accent-green)"
                />
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="TU EMAIL PARA CONFIRMACIÓN"
                  required
                  className="rounded-full border border-white/20 bg-black px-4 py-2.5 text-[12px] text-white outline-none placeholder:text-white/50 focus:border-(--accent-green)"
                />
              </div>

              <div className="flex items-center justify-between text-[13px] text-white/70">
                <span>Envío</span>
                <span>Incluido en el precio</span>
              </div>
              <div className="flex items-center justify-between text-[18px] font-bold uppercase">
                <span>Total</span>
                <span className="text-(--accent-green)">{totalEur}€</span>
              </div>

              {checkoutError && (
                <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">
                  {checkoutError}
                </p>
              )}

              <LiquidButton
                type="submit"
                variant="green"
                size="product"
                disabled={isCheckingOut}
                className="w-full justify-center"
              >
                {isCheckingOut
                  ? "Procesando..."
                  : `${totalEur}€ - Finalizar compra`}
              </LiquidButton>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}
