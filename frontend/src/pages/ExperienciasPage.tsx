import { useState } from "react";
import LiquidButton from "../components/LiquidButton";
import { useCms } from "../context/CmsContext";
import { resolveCmsImage } from "../data/cmsDefaults";
import { Scroll } from "../components/Scroll";

function ExperienciasPage() {
  const { content } = useCms();
  const { experiencias } = content;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "done" | "error"
  >("idle");

  const bgUrl = resolveCmsImage(experiencias.backgroundImage, "bg-mycelium");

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
        backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${bgUrl})`,
      }}
      className="flex min-h-[500px] items-center justify-center bg-cover bg-center px-5 py-10 md:min-h-[600px] md:px-8 lg:min-h-[700px]"
    >
      <section className="flex w-full max-w-[844px] flex-col items-center justify-center gap-5 bg-black px-5 py-10 text-center md:px-10 md:py-15 lg:min-h-[400px] lg:gap-8">
        <Scroll>
          <h1 className="text-[16px] font-bold uppercase leading-[2] md:text-[18px] lg:text-[20px] lg:leading-[2.5]">
            {experiencias.heading}
          </h1>
        </Scroll>
        <Scroll delay={0.1} className="max-w-[720px]">
          <div className="text-[13px] leading-[2] md:text-[15px] lg:text-[18px] lg:leading-[2.22222]">
            {experiencias.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </Scroll>
        <Scroll delay={0.2} className="w-full max-w-[512px]">
          <form
            onSubmit={handleSubmit}
            className="kosmo-email-pill flex w-full items-center gap-2 p-1.5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              placeholder={experiencias.emailPlaceholder}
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
              {status === "submitting" ? "Enviando..." : experiencias.ctaLabel}
            </LiquidButton>
          </form>
        </Scroll>
        {status === "done" && (
          <p className="text-[13px] text-(--accent-green)">
            {experiencias.successMessage}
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
