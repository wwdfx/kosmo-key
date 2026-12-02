import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import LiquidButton from "./LiquidButton";
import { pages } from "../data/team";
import type { CmsTeamMember } from "../types/cms";
import { resolveCmsImage } from "../data/cmsDefaults";

type TeamModalProps = {
  member: CmsTeamMember;
  onClose: () => void;
};

function TeamModal({ member, onClose }: TeamModalProps) {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [overPanel, setOverPanel] = useState(false);

  const imgSrc = resolveCmsImage(member.image, member.defaultImageKey);
  const pageMeta = pages[member.page] || pages.servicios;

  useEffect(() => {
    const id = requestAnimationFrame(() => setShow(true));
    return () => cancelAnimationFrame(id);
  }, []);

  function close() {
    setShow(false);
    setTimeout(onClose, 400);
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, []);

  function goToPage() {
    onClose();
    navigate(pageMeta.to);
  }

  function reveal(order: number) {
    return {
      className: `transition-all duration-500 ease-out ${
        show ? "translate-y-0 opacity-100" : "translate-y-[15px] opacity-0"
      }`,
      style: { transitionDelay: show ? `${300 + order * 100}ms` : "0ms" },
    };
  }

  return (
    <div
      className="fixed inset-0 z-50 md:cursor-none"
      onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}
      onClick={close}
    >
      <div
        className={`absolute inset-0 bg-black/50 backdrop-blur-md transition-opacity duration-400 ${
          show ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={member.name}
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setOverPanel(true)}
        onMouseLeave={() => setOverPanel(false)}
        className={`absolute inset-y-4 left-4 right-4 overflow-y-auto rounded-4xl bg-black p-5 transition-transform duration-400 ease-out md:inset-y-0 md:left-auto md:right-0 md:w-[90%] md:cursor-auto md:rounded-none md:rounded-l-4xl md:px-10 md:py-16 lg:w-[960px] lg:px-14 ${
          show ? "translate-x-0" : "translate-x-[110%]"
        }`}
      >
        <button
          onClick={close}
          aria-label="Cerrar"
          className="absolute right-8 top-8 z-10 cursor-pointer rounded-full bg-black/60 p-1.5 md:hidden"
        >
          <X size={22} color="white" />
        </button>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10 lg:gap-14">
          <div
            className={`transition-transform duration-700 ease-out ${
              show ? "scale-100" : "scale-95"
            }`}
          >
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={member.name}
                className="aspect-[9/10] w-full rounded-3xl object-cover"
              />
            ) : (
              <div className="aspect-[9/10] w-full rounded-3xl bg-white/10" />
            )}
          </div>
          <div className="flex flex-col justify-center gap-6">
            <h3
              className={`font-redhat text-[15px] uppercase leading-6 md:text-[18px] ${reveal(0).className}`}
              style={reveal(0).style}
            >
              {member.title || member.name}
            </h3>
            {member.bio && (
              <p
                className={`font-redhat text-[17px] leading-8 md:text-[20px] md:leading-9 ${reveal(1).className}`}
                style={reveal(1).style}
              >
                {member.bio}
              </p>
            )}
            <div
              className={`self-center pt-2 ${reveal(2).className}`}
              style={reveal(2).style}
            >
              <LiquidButton
                variant="green"
                size="md"
                className="uppercase"
                onClick={goToPage}
              >
                {pageMeta.label}
              </LiquidButton>
            </div>
          </div>
        </div>
      </aside>
      {pos && (
        <div
          className={`pointer-events-none fixed left-0 top-0 hidden whitespace-nowrap rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-[13px] backdrop-blur-md transition-opacity duration-200 md:block ${
            overPanel ? "opacity-0" : "opacity-100"
          }`}
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
          }}
        >
          Close ×
        </div>
      )}
    </div>
  );
}

export default TeamModal;
