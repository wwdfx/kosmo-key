import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Slider from "../components/Slider";
import LiquidButton from "../components/LiquidButton";
import { useCms } from "../context/CmsContext";
import { resolveCmsImage } from "../data/cmsDefaults";

function HomePage() {
  const navigate = useNavigate();
  const { content } = useCms();
  const { home } = content;

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">(
    "idle"
  );

  const heroBgUrl = resolveCmsImage(home.heroBgImage, "bg-hero");
  const myceliumBgUrl = resolveCmsImage(home.myceliumBgImage, "bg-mycelium");
  const reviewsBgUrl = resolveCmsImage(home.reviewsBgImage, "bg-reviews");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");

    try {
      const res = await fetch("/api/newsletter", {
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
    <main>
      <section
        style={{ backgroundImage: `url(${heroBgUrl})` }}
        className="flex flex-col bg-cover bg-center bg-no-repeat px-5 py-10 md:px-8 md:py-16 lg:min-h-screen lg:px-[50px] lg:py-23"
      >
        <h1 className="text-[36px] font-bold uppercase leading-[1.41] md:text-[48px] lg:text-[64px]">
          {home.heroTitleLine1}
          {home.heroTitleLine2 ? (
            <>
              <br />
              {home.heroTitleLine2}
            </>
          ) : null}
        </h1>
        <p className="max-w-[260px] self-end text-right text-[18px] uppercase leading-[1.67] md:max-w-sm md:text-[28px] lg:max-w-md lg:text-[36px]">
          {home.heroSubtitle}
        </p>
        <LiquidButton
          size="lg"
          onClick={() => navigate(home.heroCtaLink || "/programas")}
          className="mx-auto mt-10 md:mt-16 lg:mt-27.5"
        >
          {home.heroCtaLabel}
        </LiquidButton>
      </section>

      <div
        className="bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(
          to bottom,
          rgba(0, 0, 0, 1) 0%,
          rgba(0, 0, 0, 0.88) 50%,
          rgba(0, 0, 0, 0.88) 92%,
          rgba(0, 0, 0, 1) 100%
        ), url(${myceliumBgUrl})`,
        }}
      >
        <section className="mx-auto flex max-w-[1300px] flex-col gap-6 px-5 py-14 text-center text-[18px] md:gap-10 md:px-8 md:py-20 md:text-[24px] lg:gap-14 lg:px-10 lg:py-28 lg:text-[32px]">
          <h2 className="uppercase">{home.manifestoHeading}</h2>
          <p className="font-redhat">{home.manifestoSubtitle}</p>
          <p className="font-redhat leading-[1.6]">{home.manifestoBody}</p>
        </section>

        <section className="mb-12 flex flex-col gap-5 px-5 md:mb-16 md:px-8 lg:mb-25 lg:gap-7.5 lg:px-12.5">
          <h2 className="text-[22px] font-bold uppercase md:text-[26px] lg:text-[32px]">
            {home.teamHeading}
          </h2>
          <Link
            to={home.teamLinkTo || "/servicios"}
            className="w-fit text-[16px] text-(--accent-green) transition-opacity hover:opacity-80 md:text-[18px] lg:text-[22px]"
          >
            {home.teamLinkLabel}
          </Link>
          <Slider />
        </section>

        <section className="relative overflow-hidden bg-black px-5 py-14 md:px-8 md:py-20 lg:px-[50px] lg:py-26">
          <div
            aria-hidden="true"
            style={{ backgroundImage: `url(${reviewsBgUrl})` }}
            className="pointer-events-none absolute inset-0 rotate-180 bg-cover bg-center bg-no-repeat opacity-20"
          />
          <div className="relative z-10 mx-auto max-w-[1340px]">
            <h2 className="text-center text-[20px] font-bold uppercase md:text-[24px] lg:text-[28px]">
              {home.reviewsHeading}
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-9 md:mt-14 lg:mt-16 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-14">
              {home.testimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className={`border-l border-white/80 pl-5 text-[16px] leading-[1.6] md:text-[19px] lg:text-[23px] ${
                    item.indent ? "lg:ml-8" : ""
                  }`}
                >
                  <p>{item.quote}</p>
                  <footer className="mt-2 text-[15px] text-(--accent-green) md:text-[18px] lg:text-[21px]">
                    {item.author}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto flex max-w-[680px] flex-col items-center gap-5 px-5 py-16 text-center md:py-22 lg:py-28">
          <h2 className="text-[16px] font-bold uppercase md:text-[18px]">
            {home.newsletterHeading}
          </h2>
          <p className="max-w-[490px] text-[14px] leading-[1.9] text-white/90 md:text-[16px]">
            {home.newsletterSubtitle}
          </p>
          <form
            onSubmit={handleSubmit}
            className="kosmo-email-pill mt-2 flex w-full max-w-[512px] items-center gap-2 p-1.5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              placeholder={home.newsletterPlaceholder}
              aria-label="Email"
              className="min-w-0 flex-1 bg-transparent px-4 text-[12px] uppercase text-white outline-none placeholder:text-white/65"
              required
            />
            <LiquidButton
              type="submit"
              variant="green"
              size="avisadme"
              disabled={status === "submitting"}
              className="shrink-0"
            >
              {status === "submitting" ? "Enviando..." : home.newsletterCtaLabel}
            </LiquidButton>
          </form>
          {status === "done" && (
            <p className="text-[13px] text-(--accent-green)">
              ¡Gracias por suscribirte! Te mantendremos al tanto de cada novedad.
            </p>
          )}
          {status === "error" && (
            <p className="text-[13px] text-red-300">
              No se pudo completar la suscripción. Inténtalo de nuevo.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default HomePage;
