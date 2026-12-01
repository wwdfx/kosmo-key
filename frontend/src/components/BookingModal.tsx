import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, ExternalLink, X } from "lucide-react";
import LiquidButton from "./LiquidButton";
import { useCart } from "../context/CartContext";

export interface BookingTarget {
  kind: "servicio" | "terapia";
  slug: string;
  title: string;
  subtitle?: string;
  priceEur?: number;
  durationLabel?: string;
}

interface BookingModalProps {
  target: BookingTarget;
  onClose: () => void;
}

export default function BookingModal({ target, onClose }: BookingModalProps) {
  const { addItem } = useCart();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [calendlyUrl, setCalendlyUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (target.kind === "servicio") {
        const res = await fetch("/api/servicios/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceIdOrSlug: target.slug,
            fullName,
            email,
            message: notes,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "No se pudo registrar la solicitud.");
        setCalendlyUrl(data.calendlyUrl || null);
      } else {
        const res = await fetch("/api/calendly/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "THERAPY",
            targetIdOrSlug: target.slug,
            name: fullName,
            email,
            notes,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "No se pudo preparar la reserva.");
        setCalendlyUrl(data.prefilledCalendlyUrl || data.calendlyUrl || null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error de conexión con el servidor."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleAddToCart() {
    if (!target.priceEur) return;
    addItem({
      itemType: target.kind,
      itemId: target.slug,
      title: target.title,
      subtitle: target.subtitle,
      priceEur: target.priceEur,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={target.title}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[560px] rounded-3xl border border-white/15 bg-[#080808] p-6 text-white shadow-2xl md:p-9"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-5 top-5 cursor-pointer rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>

        <div className="mb-6 flex flex-col gap-1.5 pr-8">
          <span className="text-[12px] uppercase text-(--accent-green)">
            {target.kind === "terapia" ? "Reserva de sesión" : "Solicitud estratégica"}
          </span>
          <h2 className="text-[20px] font-bold uppercase md:text-[24px]">
            {target.title}
          </h2>
          {target.subtitle && (
            <p className="text-[14px] text-white/75">{target.subtitle}</p>
          )}
          {(target.durationLabel || target.priceEur) && (
            <p className="mt-1 text-[14px] font-bold text-(--accent-green)">
              {[
                target.durationLabel,
                target.priceEur ? `${target.priceEur} €` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>

        {calendlyUrl ? (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <CheckCircle2 size={44} className="text-(--accent-green)" />
            <p className="text-[15px] leading-relaxed text-white/90">
              Hemos registrado tus datos correctamente. Elige ahora tu fecha y
              hora disponible en nuestro calendario o finaliza la reserva:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="kosmo-pill-btn kosmo-pill-green h-[44px] px-7 text-[13px]"
              >
                <span className="relative z-10 inline-flex items-center gap-2">
                  <Calendar size={16} /> Abrir Calendly <ExternalLink size={14} />
                </span>
              </a>
              {target.priceEur && (
                <LiquidButton size="md" onClick={handleAddToCart}>
                  Añadir a la cesta ({target.priceEur}€)
                </LiquidButton>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="NOMBRE Y APELLIDOS"
              required
              className="rounded-full border border-white/20 bg-black px-5 py-3 text-[13px] text-white outline-none placeholder:text-white/50 focus:border-(--accent-green)"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="TU EMAIL"
              required
              className="rounded-full border border-white/20 bg-black px-5 py-3 text-[13px] text-white outline-none placeholder:text-white/50 focus:border-(--accent-green)"
            />
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="CUÉNTANOS BREVEMENTE EN QUÉ PODEMOS ACOMPAÑARTE (OPCIONAL)"
              className="rounded-2xl border border-white/20 bg-black px-5 py-3 text-[13px] text-white outline-none placeholder:text-white/50 focus:border-(--accent-green)"
            />

            {error && (
              <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-[12px] text-red-300">
                {error}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <LiquidButton
                type="submit"
                variant="green"
                size="service"
                disabled={loading}
              >
                {loading ? "Enviando..." : "Agendar horario"}
              </LiquidButton>
              {target.priceEur && (
                <LiquidButton size="md" onClick={handleAddToCart}>
                  Añadir a la cesta ({target.priceEur}€)
                </LiquidButton>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
