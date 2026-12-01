import { useState } from "react";
import myceliumBg from "../assets/images/backgrounds/mycelium-bg.jpg";
import LiquidButton from "../components/LiquidButton";

function ExperienciasPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">(
    "idle"
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");

    try {
      const res = await fetch("/api/experiencias/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Request failed");
      setEmail("");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${myceliumBg})`,
      }}
      className="flex min-h-[500px] items-center justify-center bg-cover bg-center px-5 py-10 md:min-h-[600px] md:px-8 lg:min-h-[700px]"
    >
      <section className="flex w-full max-w-[844px] flex-col items-center justify-center gap-5 bg-black px-5 py-10 text-center md:px-10 md:py-15 lg:min-h-[400px] lg:gap-8">
        <h1 className="text-[16px] font-bold uppercase leading-[2] md:text-[18px] lg:text-[20px] lg:leading-[2.5]">
          Algo nuevo está tomando forma
        </h1>
        <div className="max-w-[720px] text-[13px] leading-[2] md:text-[15px] lg:text-[18px] lg:leading-[2.22222]">
          <p>
            Estamos trabajando en nuevas experiencias para explorar, aprender,
            conectar y ampliar nuestra forma de vivir la vida.
          </p>
          <p>
            Muy pronto estarán disponibles. Mientras tanto, déjanos tu email y
            sé de las primeras personas en descubrirlas.
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="kosmo-email-pill flex w-full max-w-[512px] items-center gap-2 p-1.5"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status !== "idle") setStatus("idle");
            }}
            placeholder="TU EMAIL"
            aria-label="Email"
            className="min-w-0 flex-1 bg-transparent px-4 text-[12px] uppercase text-white outline-none placeholder:text-white/70"
            required
          />
          <LiquidButton
            type="submit"
            variant="green"
            size="avisadme"
            disabled={status === "submitting"}
            className="shrink-0"
          >
            {status === "submitting" ? "Enviando..." : "Avisadme"}
          </LiquidButton>
        </form>
        {status === "done" && (
          <p className="text-[13px] text-(--accent-green)">
            ¡Registrado! Te avisaremos en primicia cuando abramos plazas.
          </p>
        )}
        {status === "error" && (
          <p className="text-[13px] text-red-300">
            No se pudo registrar tu email. Inténtalo de nuevo en unos segundos.
          </p>
        )}
      </section>
    </main>
  );
}

export default ExperienciasPage;
