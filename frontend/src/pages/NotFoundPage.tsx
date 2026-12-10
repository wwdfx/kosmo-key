import { useNavigate } from "react-router-dom";
import LiquidButton from "../components/LiquidButton";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className="mx-auto flex min-h-[62vh] max-w-[680px] flex-col items-center justify-center gap-6 px-5 py-20 text-center">
      <p className="text-[13px] font-bold uppercase tracking-[0.2em] text-(--accent-green)">
        Error 404
      </p>
      <h1 className="text-[28px] font-bold uppercase md:text-[40px]">
        Página no encontrada
      </h1>
      <p className="font-redhat max-w-[460px] text-[15px] leading-relaxed text-white/75 md:text-[18px]">
        La página que buscas no existe o ha cambiado de ubicación. Vuelve al
        inicio para explorar el ecosistema Kosmo Key.
      </p>
      <LiquidButton
        variant="green"
        size="md"
        className="mt-2 uppercase"
        onClick={() => navigate("/")}
      >
        Volver al inicio
      </LiquidButton>
    </main>
  );
}
