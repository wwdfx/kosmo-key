import { Globe } from "lucide-react";
import type { UiLang } from "../i18n/uiLang";

interface LanguageToggleProps {
  lang: UiLang;
  onChange: (lang: UiLang) => void;
  compact?: boolean;
}

export default function LanguageToggle({
  lang,
  onChange,
  compact = false,
}: LanguageToggleProps) {
  return (
    <div
      role="group"
      aria-label="Language selector"
      className="inline-flex items-center rounded-full border border-white/15 bg-black/80 p-0.5 text-[11px]"
    >
      {!compact && (
        <Globe size={12} className="ml-2 mr-1 text-white/45" aria-hidden="true" />
      )}
      <button
        type="button"
        onClick={() => onChange("en")}
        className={`cursor-pointer rounded-full px-2.5 py-1 font-bold uppercase transition ${
          lang === "en"
            ? "bg-(--accent-green) text-black shadow-sm"
            : "text-white/60 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange("es")}
        className={`cursor-pointer rounded-full px-2.5 py-1 font-bold uppercase transition ${
          lang === "es"
            ? "bg-(--accent-green) text-black shadow-sm"
            : "text-white/60 hover:text-white"
        }`}
      >
        ES
      </button>
    </div>
  );
}
