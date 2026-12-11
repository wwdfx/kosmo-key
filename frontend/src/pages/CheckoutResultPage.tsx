import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Calendar, CheckCircle2, XCircle } from "lucide-react";
import LiquidButton from "../components/LiquidButton";
import { useCart } from "../context/CartContext";

interface OrderSummary {
  orderId: string;
  status: string;
  totalEur: number;
  customerEmail?: string;
  calendlyNextStepUrl?: string;
  items: Array<{
    itemType?: string;
    itemId?: string;
    title: string;
    quantity: number;
    unitPriceEur: number;
  }>;
}

export default function CheckoutResultPage({
  outcome,
}: {
  outcome: "success" | "cancel";
}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart, openCart } = useCart();
  const [order, setOrder] = useState<OrderSummary | null>(null);

  const sessionId =
    searchParams.get("session_id") || searchParams.get("order_id");

  useEffect(() => {
    if (outcome !== "success") return;
    clearCart();
    if (!sessionId) return;

    fetch(`/api/checkout/session/${encodeURIComponent(sessionId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.order) setOrder(data.order);
      })
      .catch(() => {
        // Ignore fetch errors on confirmation display
      });
  }, [outcome, sessionId, clearCart]);

  if (outcome === "cancel") {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-[680px] flex-col items-center justify-center gap-6 px-5 py-16 text-center">
        <XCircle size={54} className="text-white/60" />
        <h1 className="text-[24px] font-bold uppercase md:text-[32px]">
          Pago cancelado
        </h1>
        <p className="text-[15px] leading-relaxed text-white/75 md:text-[17px]">
          No se ha realizado ningún cargo. Tus artículos siguen guardados en tu
          cesta por si deseas retomar tu pedido en cualquier momento.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <LiquidButton variant="green" size="md" onClick={openCart}>
            Volver a mi cesta
          </LiquidButton>
          <LiquidButton size="md" onClick={() => navigate("/")}>
            Ir al inicio
          </LiquidButton>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-[720px] flex-col items-center justify-center gap-6 px-5 py-16 text-center">
      <CheckCircle2 size={56} className="text-(--accent-green)" />
      <h1 className="text-[24px] font-bold uppercase md:text-[34px]">
        Gracias por tu compra
      </h1>
      <p className="text-[15px] leading-relaxed text-white/80 md:text-[17px]">
        Tu pedido en Kosmo Key ha sido registrado correctamente.
        {order?.customerEmail
          ? ` Hemos registrado la confirmación para ${order.customerEmail}.`
          : ""}
      </p>

      {order && (
        <div className="w-full rounded-2xl border border-white/15 bg-white/[0.03] p-6 text-left">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 text-[13px] text-white/70">
            <span>Referencia</span>
            <span className="font-bold text-white">{order.orderId}</span>
          </div>
          <ul className="flex flex-col gap-2.5 text-[14px]">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between gap-4">
                <span>
                  {item.quantity} × {item.title}
                </span>
                <span className="font-bold">
                  {item.unitPriceEur * item.quantity}€
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[16px] font-bold">
            <span>Total</span>
            <span className="text-(--accent-green)">{order.totalEur}€</span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        {order?.items.find((i) => i.itemType === "course" && i.itemId) && (
          <LiquidButton
            variant="green"
            size="service"
            onClick={() => {
              const courseItem = order.items.find(
                (i) => i.itemType === "course" && i.itemId
              );
              if (courseItem?.itemId) {
                navigate(`/cursos/${courseItem.itemId}/aprender`);
              }
            }}
          >
            Ir a mi curso →
          </LiquidButton>
        )}
        {order?.calendlyNextStepUrl && (
          <a
            href={order.calendlyNextStepUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="kosmo-pill-btn kosmo-pill-green h-[44px] px-7 text-[13px]"
          >
            <span className="relative z-10 inline-flex items-center gap-2">
              <Calendar size={16} /> Agendar mi sesión en Calendly
            </span>
          </a>
        )}
        <LiquidButton variant="green" size="md" onClick={() => navigate("/")}>
          Volver al inicio
        </LiquidButton>
      </div>
    </main>
  );
}
