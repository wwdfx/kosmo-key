import { useRef, useState } from "react";
import { RotateCcw, Upload } from "lucide-react";
import { resolveCmsImage } from "../../data/cmsDefaults";

interface ImageFieldProps {
  label: string;
  value: string;
  defaultImageKey?: string;
  token: string;
  onChange: (nextUrl: string) => void;
}

export default function ImageField({
  label,
  value,
  defaultImageKey,
  token,
  onChange,
}: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewSrc = resolveCmsImage(value, defaultImageKey);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Error al subir imagen.");
      }
      onChange(data.url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo subir la imagen."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[12px] font-bold uppercase text-white/75">
        {label}
      </label>
      <div className="flex flex-col gap-3 rounded-xl border border-white/15 bg-black/60 p-3 sm:flex-row sm:items-center">
        <div className="h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/5">
          {previewSrc ? (
            <img
              src={previewSrc}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] text-white/40">
              Sin imagen
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-(--accent-green)/60 bg-(--accent-green)/10 px-3 py-1.5 text-[12px] text-(--accent-green) transition hover:bg-(--accent-green)/20 disabled:opacity-50"
            >
              <Upload size={14} />
              {uploading ? "Subiendo..." : "Subir imagen"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/20 px-2.5 py-1.5 text-[12px] text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw size={13} />
                Usar original
              </button>
            )}
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="URL personalizada o vacío para imagen por defecto"
            className="w-full rounded-lg border border-white/15 bg-black px-3 py-1.5 text-[12px] text-white outline-none placeholder:text-white/35 focus:border-(--accent-green)"
          />
          {error && <p className="text-[11px] text-red-400">{error}</p>}
        </div>
      </div>
    </div>
  );
}
