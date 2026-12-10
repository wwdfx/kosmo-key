import { useState } from "react";
import { Link } from "react-router-dom";
import LiquidButton from "./LiquidButton";

const CONSENT_KEY = "kosmokey_cookie_consent_v1";

export default function CookieBanner() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return !window.localStorage.getItem(CONSENT_KEY);
    } catch {
      return false;
    }
  });

  if (!visible) return null;

  function saveChoice(choice: "accepted" | "rejected") {
    try {
      window.localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({ choice, updatedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  }

  return (
    <aside
      role="dialog"
      aria-label="Aviso de cookies"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-[920px] rounded-2xl border border-white/15 bg-black/92 px-5 py-4 text-white shadow-2xl backdrop-blur-md md:px-7 md:py-5"
    >
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center md:gap-6">
        <p className="font-redhat text-[13px] leading-relaxed text-white/85 md:text-[14px]">
          Utilizamos cookies técnicas necesarias para el funcionamiento del
          sitio y la cesta de compra. Puedes consultar más detalles en nuestra{" "}
          <Link
            to="/politica-de-cookies"
            className="text-(--accent-green) underline underline-offset-4 hover:opacity-80"
          >
            Política de Cookies
          </Link>
          .
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <LiquidButton
            size="avisadme"
            onClick={() => saveChoice("rejected")}
          >
            Rechazar
          </LiquidButton>
          <LiquidButton
            variant="green"
            size="avisadme"
            onClick={() => saveChoice("accepted")}
          >
            Aceptar
          </LiquidButton>
        </div>
      </div>
    </aside>
  );
}
