import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { defaultCmsContent } from "../data/cmsDefaults";
import type { CmsContent } from "../types/cms";

interface CmsContextValue {
  content: CmsContent;
  isLoaded: boolean;
  refreshCms: () => Promise<void>;
  setContentLocal: (next: CmsContent) => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function mergeCms(remote: Partial<CmsContent>): CmsContent {
  return {
    ...defaultCmsContent,
    ...remote,
    site: {
      ...defaultCmsContent.site,
      ...(remote.site || {}),
      nav: {
        ...defaultCmsContent.site.nav,
        ...(remote.site?.nav || {}),
      },
      footer: {
        ...defaultCmsContent.site.footer,
        ...(remote.site?.footer || {}),
      },
    },
    home: { ...defaultCmsContent.home, ...(remote.home || {}) },
    team: Array.isArray(remote.team) ? remote.team : defaultCmsContent.team,
    servicios: {
      ...defaultCmsContent.servicios,
      ...(remote.servicios || {}),
    },
    terapias: {
      ...defaultCmsContent.terapias,
      ...(remote.terapias || {}),
    },
    programas: {
      ...defaultCmsContent.programas,
      ...(remote.programas || {}),
    },
    productos: {
      ...defaultCmsContent.productos,
      ...(remote.productos || {}),
    },
    experiencias: {
      ...defaultCmsContent.experiencias,
      ...(remote.experiencias || {}),
    },
    legal: {
      ...defaultCmsContent.legal,
      ...(remote.legal || {}),
    },
  };
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<CmsContent>(defaultCmsContent);
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshCms = useCallback(async () => {
    try {
      const res = await fetch("/api/cms", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<CmsContent>;
      setContent(mergeCms(data));
    } catch {
      // Keep bundled defaults cleanly if offline/loading
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshCms();
  }, [refreshCms]);

  return (
    <CmsContext.Provider
      value={{
        content,
        isLoaded,
        refreshCms,
        setContentLocal: setContent,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used inside a CmsProvider");
  }
  return ctx;
}
