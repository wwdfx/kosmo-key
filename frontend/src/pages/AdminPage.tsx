import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  Globe,
  Home,
  Inbox,
  Layers,
  LogOut,
  Mail,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  Wind,
  Briefcase,
} from "lucide-react";
import { useCms } from "../context/CmsContext";
import ImageField from "../components/admin/ImageField";
import CoursesAdminTab from "../components/admin/CoursesAdminTab";
import type { CmsContent, CmsLegalPage } from "../types/cms";

type SectionTab =
  | "payments"
  | "courses"
  | "home"
  | "team"
  | "servicios"
  | "terapias"
  | "programas"
  | "productos"
  | "experiencias"
  | "site"
  | "legal"
  | "inbox";

interface StripeRevenueSummary {
  stripeMode: "stripe_live" | "stripe_test" | "mock";
  currency: "EUR";
  totalRevenueEur: number;
  last30DaysRevenueEur: number;
  todayRevenueEur: number;
  averageOrderEur: number;
  paidCount: number;
  refundedCount: number;
  pendingCount: number;
  availableBalanceEur: number;
  pendingBalanceEur: number;
  monthlyRevenue: Array<{
    key: string;
    label: string;
    revenueEur: number;
    count: number;
  }>;
  recentPayments: Array<{
    id: string;
    orderId?: string;
    customerName?: string;
    customerEmail?: string;
    description: string;
    amountEur: number;
    refundedEur: number;
    currency: string;
    status: "PAID" | "REFUNDED" | "PARTIALLY_REFUNDED" | "PENDING" | "FAILED";
    source: "stripe" | "local";
    receiptUrl?: string;
    createdAt: string;
  }>;
  syncedAt: string;
  error?: string;
}

interface AdminOverview {
  submissions: {
    newsletter: Array<{ id: string; email: string; createdAt: string }>;
    waitlist: Array<{
      id: string;
      fullName: string;
      email: string;
      createdAt: string;
    }>;
    inquiries: Array<{
      id: string;
      serviceIdOrSlug: string;
      fullName: string;
      email: string;
      message: string;
      createdAt: string;
    }>;
  };
  orders: Array<{
    orderId: string;
    customerName?: string;
    customerEmail?: string;
    totalEur: number;
    status: string;
    mode: string;
    createdAt: string;
    items: Array<{ title: string; quantity: number; unitPriceEur: number }>;
  }>;
  smtp: {
    configured: boolean;
    connected: boolean;
    provider?: string;
    host: string;
    port: number;
    user: string;
    error?: string;
  };
  revenue: StripeRevenueSummary;
}

function formatEur(value: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

const TOKEN_KEY = "kosmokey_admin_token";

const inputCls =
  "w-full rounded-lg border border-white/15 bg-black px-3.5 py-2 text-[13px] text-white outline-none placeholder:text-white/35 focus:border-(--accent-green)";
const textareaCls =
  "w-full rounded-lg border border-white/15 bg-black px-3.5 py-2 text-[13px] leading-relaxed text-white outline-none placeholder:text-white/35 focus:border-(--accent-green)";
const labelCls = "text-[11px] font-bold uppercase text-white/70";
const cardCls = "rounded-2xl border border-white/12 bg-[#0d0d0d] p-5 flex flex-col gap-4";

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminPage() {
  const { content, setContentLocal, refreshCms } = useCms();
  const [token, setToken] = useState<string>(
    () => window.localStorage.getItem(TOKEN_KEY) || ""
  );
  const [authChecked, setAuthChecked] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");

  // Login form state
  const [loginEmail, setLoginEmail] = useState("info@kosmokey.es");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Editor state
  const [draft, setDraft] = useState<CmsContent>(content);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<SectionTab>("payments");
  const [legalSubTab, setLegalSubTab] =
    useState<keyof CmsContent["legal"]>("avisoLegal");

  // Overview / SMTP state
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [testEmailTo, setTestEmailTo] = useState("info@kosmokey.es");
  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  function showToast(type: "ok" | "err", msg: string) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  }

  // Keep draft synced when CMS finishes initial load (unless user already edited)
  useEffect(() => {
    if (!dirty) {
      setDraft(content);
    }
  }, [content, dirty]);

  // Verify existing admin token on mount
  useEffect(() => {
    if (!token) {
      setAuthChecked(true);
      return;
    }
    fetch("/api/admin/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setAdminEmail(data.email || "");
        } else {
          window.localStorage.removeItem(TOKEN_KEY);
          setToken("");
        }
      })
      .catch(() => {
        // Ignore network errors transiently
      })
      .finally(() => setAuthChecked(true));
  }, [token]);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoadingOverview(true);
    try {
      const res = await fetch("/api/admin/submissions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as AdminOverview;
        setOverview(data);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [token]);

  useEffect(() => {
    if (token && (activeTab === "inbox" || activeTab === "payments")) {
      void loadOverview();
    }
  }, [token, activeTab, loadOverview]);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "No se pudo iniciar sesión.");
      }
      window.localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setAdminEmail(data.email);
      setLoginPassword("");
      await refreshCms();
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Error de conexión."
      );
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setAdminEmail("");
  }

  function updateDraft(updater: (prev: CmsContent) => CmsContent) {
    setDraft((prev) => updater(prev));
    setDirty(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "No se pudieron guardar los cambios.");
      }
      setDraft(data.cms);
      setContentLocal(data.cms);
      setDirty(false);
      showToast("ok", "Cambios guardados y publicados en la web.");
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "Error al guardar."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleResetSection(section: keyof CmsContent) {
    if (
      !window.confirm(
        `¿Restaurar la sección "${section}" a sus textos e imágenes por defecto?`
      )
    ) {
      return;
    }
    try {
      const res = await fetch("/api/admin/cms/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ section }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Error al restaurar.");
      setDraft(data.cms);
      setContentLocal(data.cms);
      setDirty(false);
      showToast("ok", `Sección "${section}" restaurada.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Error.");
    }
  }

  async function handleSendTestEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSendingTestEmail(true);
    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ to: testEmailTo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Error al enviar correo.");
      showToast("ok", `Correo de prueba enviado a ${testEmailTo}.`);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Error SMTP.");
    } finally {
      setSendingTestEmail(false);
    }
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white/70">
        Cargando panel...
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12 text-white">
        <div className="w-full max-w-[440px] rounded-3xl border border-white/15 bg-[#0b0b0b] p-8 shadow-2xl">
          <div className="mb-7 text-center">
            <p className="text-[11px] uppercase tracking-[0.2em] text-(--accent-green)">
              Panel de Gestión
            </p>
            <h1 className="mt-2 text-[24px] font-bold uppercase">
              Kosmo Key CMS
            </h1>
            <p className="mt-1.5 text-[13px] text-white/60">
              Inicia sesión para editar textos, imágenes, productos, programas y
              terapias.
            </p>
          </div>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Contraseña</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className={inputCls}
                placeholder="••••••••••••"
              />
            </div>
            {loginError && (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="mt-2 cursor-pointer rounded-full bg-(--accent-green) py-3 text-[13px] font-bold uppercase text-black transition hover:opacity-90 disabled:opacity-50"
            >
              {loggingIn ? "Entrando..." : "Entrar al panel"}
            </button>
            <Link
              to="/"
              className="mt-1 text-center text-[12px] text-white/60 transition hover:text-white"
            >
              ← Volver a la web
            </Link>
          </form>
        </div>
      </div>
    );
  }

  const tabs: Array<{
    id: SectionTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "payments", label: "Ingresos y Pagos", icon: <TrendingUp size={16} /> },
    { id: "courses", label: "Cursos (LMS)", icon: <BookOpen size={16} /> },
    { id: "home", label: "Inicio", icon: <Home size={16} /> },
    { id: "team", label: "Equipo", icon: <Users size={16} /> },
    { id: "servicios", label: "Servicios", icon: <Briefcase size={16} /> },
    { id: "terapias", label: "Terapias", icon: <Wind size={16} /> },
    { id: "programas", label: "Programas", icon: <Layers size={16} /> },
    { id: "productos", label: "Productos", icon: <Package size={16} /> },
    { id: "experiencias", label: "Experiencias", icon: <Sparkles size={16} /> },
    { id: "site", label: "Header / Footer", icon: <Globe size={16} /> },
    { id: "legal", label: "Legales", icon: <FileText size={16} /> },
    { id: "inbox", label: "Mensajes y Correo", icon: <Inbox size={16} /> },
  ];

  function renderLegalEditor(key: keyof CmsContent["legal"]) {
    const page: CmsLegalPage = draft.legal[key];
    return (
      <div className="flex flex-col gap-5">
        <div className={cardCls}>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Título de la página</label>
            <input
              type="text"
              value={page.title}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  legal: {
                    ...prev.legal,
                    [key]: { ...prev.legal[key], title: e.target.value },
                  },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>

        {page.sections.map((sec, idx) => (
          <div key={sec.id} className={cardCls}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-(--accent-green)">
                Bloque #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    legal: {
                      ...prev.legal,
                      [key]: {
                        ...prev.legal[key],
                        sections: prev.legal[key].sections.filter(
                          (_, i) => i !== idx
                        ),
                      },
                    },
                  }))
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[12px] text-red-400 hover:bg-red-500/10"
              >
                <Trash2 size={14} /> Eliminar
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Encabezado (opcional)</label>
              <input
                type="text"
                value={sec.heading || ""}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    legal: {
                      ...prev.legal,
                      [key]: {
                        ...prev.legal[key],
                        sections: prev.legal[key].sections.map((s, i) =>
                          i === idx ? { ...s, heading: e.target.value } : s
                        ),
                      },
                    },
                  }))
                }
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Contenido</label>
              <textarea
                rows={4}
                value={sec.body}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    legal: {
                      ...prev.legal,
                      [key]: {
                        ...prev.legal[key],
                        sections: prev.legal[key].sections.map((s, i) =>
                          i === idx ? { ...s, body: e.target.value } : s
                        ),
                      },
                    },
                  }))
                }
                className={textareaCls}
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            updateDraft((prev) => ({
              ...prev,
              legal: {
                ...prev.legal,
                [key]: {
                  ...prev.legal[key],
                  sections: [
                    ...prev.legal[key].sections,
                    {
                      id: `sec-${Date.now()}`,
                      heading: "Nueva sección",
                      body: "",
                    },
                  ],
                },
              },
            }))
          }
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/25 px-4 py-2.5 text-[13px] text-white/80 hover:border-(--accent-green) hover:text-(--accent-green)"
        >
          <Plus size={16} /> Añadir bloque legal
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/12 bg-black/95 px-4 py-3.5 backdrop-blur-md md:px-8">
        <div className="flex items-center gap-3">
          <span className="text-[15px] font-bold uppercase tracking-widest">
            Kosmo Key <span className="text-(--accent-green)">CMS</span>
          </span>
          {adminEmail && (
            <span className="hidden rounded-full border border-white/15 px-3 py-0.5 text-[11px] text-white/60 sm:inline-block">
              {adminEmail}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-[12px] text-white/85 transition hover:border-white/50 hover:text-white"
          >
            Ver sitio <ExternalLink size={13} />
          </a>

          {activeTab !== "inbox" &&
            activeTab !== "payments" &&
            activeTab !== "courses" && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-[12px] font-bold uppercase transition disabled:opacity-50 ${
                dirty
                  ? "bg-(--accent-green) text-black hover:opacity-90"
                  : "border border-(--accent-green)/60 bg-(--accent-green)/15 text-(--accent-green)"
              }`}
            >
              <Save size={14} />
              {saving
                ? "Guardando..."
                : dirty
                  ? "Guardar cambios *"
                  : "Guardado"}
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-[12px] text-white/70 transition hover:border-red-400/50 hover:text-red-300"
          >
            <LogOut size={13} /> Salir
          </button>
        </div>
      </header>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-[13px] shadow-2xl ${
            toast.type === "ok"
              ? "border-(--accent-green)/50 bg-[#0d1a05] text-(--accent-green)"
              : "border-red-500/50 bg-[#1f0a0a] text-red-300"
          }`}
        >
          <CheckCircle2 size={16} />
          {toast.msg}
        </div>
      )}

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[240px_1fr] lg:px-8">
        {/* Sidebar */}
        <aside className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[13px] transition ${
                  active
                    ? "bg-(--accent-green)/15 font-bold text-(--accent-green) ring-1 ring-(--accent-green)/40"
                    : "text-white/75 hover:bg-white/5 hover:text-white"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Editor Area */}
        <main className="flex min-w-0 flex-col gap-6 pb-20">
          {/* 0. INGRESOS Y PAGOS (STRIPE ANALYTICS) */}
          {activeTab === "payments" && (() => {
            const rev = overview?.revenue;
            const maxMonthly = Math.max(
              1,
              ...(rev?.monthlyRevenue.map((m) => m.revenueEur) || [1])
            );

            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[20px] font-bold uppercase">
                      Ingresos y Pagos Procesados
                    </h2>
                    {rev?.syncedAt && (
                      <p className="mt-0.5 text-[12px] text-white/55">
                        Sincronizado con Stripe ·{" "}
                        {new Date(rev.syncedAt).toLocaleString("es-ES")}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {rev && (
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                          rev.stripeMode === "stripe_live"
                            ? "bg-(--accent-green)/15 text-(--accent-green) ring-1 ring-(--accent-green)/40"
                            : "bg-yellow-500/15 text-yellow-300 ring-1 ring-yellow-400/40"
                        }`}
                      >
                        {rev.stripeMode === "stripe_live"
                          ? "Stripe Live"
                          : rev.stripeMode === "stripe_test"
                            ? "Stripe Test"
                            : "Modo Local"}
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={loadingOverview}
                      onClick={() => void loadOverview()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-[12px] hover:bg-white/10 disabled:opacity-50"
                    >
                      <RefreshCw
                        size={13}
                        className={loadingOverview ? "animate-spin" : ""}
                      />
                      Actualizar
                    </button>
                  </div>
                </div>

                {rev?.error && (
                  <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-3 text-[12px] text-yellow-200">
                    Aviso Stripe: {rev.error} (mostrando datos locales).
                  </div>
                )}

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className={cardCls}>
                    <div className="flex items-center justify-between text-white/60">
                      <span className="text-[11px] font-bold uppercase">
                        Ingresos Totales
                      </span>
                      <TrendingUp size={16} className="text-(--accent-green)" />
                    </div>
                    <div className="text-[28px] font-bold text-(--accent-green)">
                      {rev ? formatEur(rev.totalRevenueEur) : "—"}
                    </div>
                    <p className="text-[12px] text-white/60">
                      Últimos 30 días:{" "}
                      <span className="text-white">
                        {rev ? formatEur(rev.last30DaysRevenueEur) : "—"}
                      </span>
                      {" · "}Hoy:{" "}
                      <span className="text-white">
                        {rev ? formatEur(rev.todayRevenueEur) : "—"}
                      </span>
                    </p>
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-center justify-between text-white/60">
                      <span className="text-[11px] font-bold uppercase">
                        Pagos Procesados
                      </span>
                      <CreditCard size={16} className="text-(--accent-green)" />
                    </div>
                    <div className="text-[28px] font-bold text-white">
                      {rev ? rev.paidCount : "—"}
                    </div>
                    <p className="text-[12px] text-white/60">
                      Pendientes:{" "}
                      <span className="text-white">
                        {rev ? rev.pendingCount : 0}
                      </span>
                      {" · "}Reembolsados:{" "}
                      <span className="text-white">
                        {rev ? rev.refundedCount : 0}
                      </span>
                    </p>
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-center justify-between text-white/60">
                      <span className="text-[11px] font-bold uppercase">
                        Ticket Medio
                      </span>
                      <Sparkles size={16} className="text-(--accent-green)" />
                    </div>
                    <div className="text-[28px] font-bold text-white">
                      {rev ? formatEur(rev.averageOrderEur) : "—"}
                    </div>
                    <p className="text-[12px] text-white/60">
                      Promedio neto por pago completado
                    </p>
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-center justify-between text-white/60">
                      <span className="text-[11px] font-bold uppercase">
                        Últimos 30 Días
                      </span>
                      <Wallet size={16} className="text-(--accent-green)" />
                    </div>
                    <div className="text-[28px] font-bold text-white">
                      {rev ? formatEur(rev.last30DaysRevenueEur) : "—"}
                    </div>
                    <p className="text-[12px] text-white/60">
                      Hoy:{" "}
                      <span className="text-white">
                        {rev ? formatEur(rev.todayRevenueEur) : "—"}
                      </span>
                      {" · "}Solo ventas web
                    </p>
                  </div>
                </div>

                {/* 6-Month Revenue Chart */}
                <div className={cardCls}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                      Evolución de Ingresos (Últimos 6 meses)
                    </h3>
                  </div>
                  <div className="grid h-48 grid-cols-6 items-end gap-3 pt-6">
                    {(rev?.monthlyRevenue || []).map((m) => {
                      const heightPct =
                        m.revenueEur > 0
                          ? Math.max(10, Math.round((m.revenueEur / maxMonthly) * 100))
                          : 4;
                      return (
                        <div
                          key={m.key}
                          className="flex h-full flex-col items-center justify-end gap-2"
                        >
                          <span className="text-[11px] font-bold text-white/85">
                            {m.revenueEur > 0 ? formatEur(m.revenueEur) : "0€"}
                          </span>
                          <div className="flex w-full flex-1 items-end justify-center">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full max-w-[54px] rounded-t-lg transition-all ${
                                m.revenueEur > 0
                                  ? "bg-gradient-to-t from-(--accent-green)/40 to-(--accent-green)"
                                  : "bg-white/10"
                              }`}
                            />
                          </div>
                          <div className="text-center">
                            <div className="text-[11px] uppercase text-white/70">
                              {m.label}
                            </div>
                            <div className="text-[10px] text-white/40">
                              {m.count} {m.count === 1 ? "pago" : "pagos"}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Processed Payments Table */}
                <div className={cardCls}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                      Últimos Pagos Procesados ({rev?.recentPayments.length ?? 0})
                    </h3>
                  </div>

                  {rev && rev.recentPayments.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-white/10 text-[11px] uppercase text-white/50">
                            <th className="py-2.5 pr-4">Fecha</th>
                            <th className="py-2.5 pr-4">Cliente</th>
                            <th className="py-2.5 pr-4">Concepto / Pedido</th>
                            <th className="py-2.5 pr-4">Importe</th>
                            <th className="py-2.5 pr-4">Estado</th>
                            <th className="py-2.5 text-right">Recibo</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rev.recentPayments.map((pay) => (
                            <tr
                              key={pay.id}
                              className="border-b border-white/5 hover:bg-white/[0.02]"
                            >
                              <td className="py-3 pr-4 whitespace-nowrap text-white/70">
                                {new Date(pay.createdAt).toLocaleDateString(
                                  "es-ES",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </td>
                              <td className="py-3 pr-4">
                                <div className="font-bold text-white">
                                  {pay.customerName || "Cliente Stripe"}
                                </div>
                                <div className="text-[12px] text-white/55">
                                  {pay.customerEmail || "—"}
                                </div>
                              </td>
                              <td className="py-3 pr-4">
                                <div className="text-white/90">
                                  {pay.description}
                                </div>
                                {pay.orderId && (
                                  <div className="text-[11px] text-white/45">
                                    Ref: {pay.orderId}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 pr-4 whitespace-nowrap font-bold text-(--accent-green)">
                                {formatEur(pay.amountEur)}
                                {pay.refundedEur > 0 && (
                                  <div className="text-[11px] font-normal text-red-300">
                                    -{formatEur(pay.refundedEur)} reemb.
                                  </div>
                                )}
                              </td>
                              <td className="py-3 pr-4 whitespace-nowrap">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                    pay.status === "PAID"
                                      ? "bg-(--accent-green)/15 text-(--accent-green)"
                                      : pay.status === "PENDING"
                                        ? "bg-yellow-500/15 text-yellow-300"
                                        : "bg-red-500/15 text-red-300"
                                  }`}
                                >
                                  {pay.status === "PAID"
                                    ? "Pagado"
                                    : pay.status === "PENDING"
                                      ? "Pendiente"
                                      : pay.status === "REFUNDED"
                                        ? "Reembolsado"
                                        : pay.status === "PARTIALLY_REFUNDED"
                                          ? "Reemb. parcial"
                                          : "Fallido"}
                                </span>
                              </td>
                              <td className="py-3 text-right whitespace-nowrap">
                                {pay.receiptUrl ? (
                                  <a
                                    href={pay.receiptUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[12px] text-(--accent-green) hover:underline"
                                  >
                                    Ver recibo <ExternalLink size={12} />
                                  </a>
                                ) : (
                                  <span className="text-[12px] text-white/35">
                                    —
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="py-4 text-[13px] text-white/50">
                      {loadingOverview
                        ? "Cargando pagos desde Stripe..."
                        : "Aún no hay pagos procesados desde los productos/programas de esta web."}
                    </p>
                  )}
                </div>
              </>
            );
          })()}

          {/* 0B. CURSOS (LMS EDITOR) */}
          {activeTab === "courses" && (
            <CoursesAdminTab token={token} onNotify={showToast} />
          )}

          {/* 1. HOME */}
          {activeTab === "home" && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold uppercase">
                  Página de Inicio (Home)
                </h2>
                <button
                  type="button"
                  onClick={() => handleResetSection("home")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                >
                  <RotateCcw size={13} /> Restaurar inicio
                </button>
              </div>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Hero Principal
                </h3>
                <ImageField
                  label="Imagen de fondo Hero"
                  value={draft.home.heroBgImage}
                  defaultImageKey="bg-hero"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      home: { ...p.home, heroBgImage: url },
                    }))
                  }
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Título línea 1</label>
                    <input
                      className={inputCls}
                      value={draft.home.heroTitleLine1}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, heroTitleLine1: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Título línea 2</label>
                    <input
                      className={inputCls}
                      value={draft.home.heroTitleLine2}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, heroTitleLine2: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Subtítulo Hero</label>
                  <input
                    className={inputCls}
                    value={draft.home.heroSubtitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        home: { ...p.home, heroSubtitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Texto botón Hero</label>
                    <input
                      className={inputCls}
                      value={draft.home.heroCtaLabel}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, heroCtaLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Ruta destino botón</label>
                    <input
                      className={inputCls}
                      value={draft.home.heroCtaLink}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, heroCtaLink: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Manifiesto & Sección Equipo
                </h3>
                <ImageField
                  label="Imagen de fondo Micelio"
                  value={draft.home.myceliumBgImage}
                  defaultImageKey="bg-mycelium"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      home: { ...p.home, myceliumBgImage: url },
                    }))
                  }
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Título manifiesto</label>
                    <input
                      className={inputCls}
                      value={draft.home.manifestoHeading}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, manifestoHeading: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Subtítulo manifiesto</label>
                    <input
                      className={inputCls}
                      value={draft.home.manifestoSubtitle}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: {
                            ...p.home,
                            manifestoSubtitle: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Párrafo manifiesto</label>
                  <textarea
                    rows={3}
                    className={textareaCls}
                    value={draft.home.manifestoBody}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        home: { ...p.home, manifestoBody: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Título bloque Equipo</label>
                    <input
                      className={inputCls}
                      value={draft.home.teamHeading}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, teamHeading: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Enlace verde Equipo</label>
                    <input
                      className={inputCls}
                      value={draft.home.teamLinkLabel}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, teamLinkLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className={cardCls}>
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                    Testimonios ({draft.home.testimonials.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        home: {
                          ...p.home,
                          testimonials: [
                            ...p.home.testimonials,
                            {
                              id: `rev-${Date.now()}`,
                              quote: "‘’Nuevo testimonio...’’",
                              author: "Iniciales — Servicio",
                              indent: false,
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-[12px] hover:bg-white/20"
                  >
                    <Plus size={14} /> Añadir testimonio
                  </button>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Título sección reseñas</label>
                  <input
                    className={inputCls}
                    value={draft.home.reviewsHeading}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        home: { ...p.home, reviewsHeading: e.target.value },
                      }))
                    }
                  />
                </div>
                <ImageField
                  label="Imagen de fondo reseñas"
                  value={draft.home.reviewsBgImage}
                  defaultImageKey="bg-reviews"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      home: { ...p.home, reviewsBgImage: url },
                    }))
                  }
                />
                {draft.home.testimonials.map((t, idx) => (
                  <div
                    key={t.id}
                    className="flex flex-col gap-3 rounded-xl border border-white/10 bg-black/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-white/60">
                        Testimonio #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              testimonials: p.home.testimonials.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="cursor-pointer text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      className={textareaCls}
                      value={t.quote}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: {
                            ...p.home,
                            testimonials: p.home.testimonials.map((item, i) =>
                              i === idx ? { ...item, quote: e.target.value } : item
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      className={inputCls}
                      value={t.author}
                      placeholder="Autor — Servicio"
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: {
                            ...p.home,
                            testimonials: p.home.testimonials.map((item, i) =>
                              i === idx ? { ...item, author: e.target.value } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Newsletter
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Título</label>
                    <input
                      className={inputCls}
                      value={draft.home.newsletterHeading}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: { ...p.home, newsletterHeading: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Botón</label>
                    <input
                      className={inputCls}
                      value={draft.home.newsletterCtaLabel}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          home: {
                            ...p.home,
                            newsletterCtaLabel: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Descripción</label>
                  <input
                    className={inputCls}
                    value={draft.home.newsletterSubtitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        home: { ...p.home, newsletterSubtitle: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </>
          )}

          {/* 2. TEAM */}
          {activeTab === "team" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-bold uppercase">
                  Equipo — La Familia Kosmo ({draft.team.length})
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleResetSection("team")}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                  >
                    <RotateCcw size={13} /> Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        team: [
                          ...p.team,
                          {
                            id: `team-${Date.now()}`,
                            name: "Nuevo miembro",
                            role: "Especialidad",
                            title: "Nuevo miembro",
                            page: "terapias",
                            bio: "",
                            image: "",
                          },
                        ],
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-(--accent-green) px-4 py-2 text-[12px] font-bold uppercase text-black"
                  >
                    <Plus size={14} /> Añadir miembro
                  </button>
                </div>
              </div>

              {draft.team.map((member, idx) => (
                <div key={member.id} className={cardCls}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold text-(--accent-green)">
                      {idx + 1}. {member.name}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            team: moveItem(p.team, idx, -1),
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                        title="Subir"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            team: moveItem(p.team, idx, 1),
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                        title="Bajar"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            team: p.team.filter((_, i) => i !== idx),
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-red-400 hover:bg-red-500/10"
                        title="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <ImageField
                    label="Foto de perfil"
                    value={member.image}
                    defaultImageKey={member.defaultImageKey}
                    token={token}
                    onChange={(url) =>
                      updateDraft((p) => ({
                        ...p,
                        team: p.team.map((m, i) =>
                          i === idx ? { ...m, image: url } : m
                        ),
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Nombre</label>
                      <input
                        className={inputCls}
                        value={member.name}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            team: p.team.map((m, i) =>
                              i === idx ? { ...m, name: e.target.value } : m
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Rol en tarjeta</label>
                      <input
                        className={inputCls}
                        value={member.role}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            team: p.team.map((m, i) =>
                              i === idx ? { ...m, role: e.target.value } : m
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Título en modal</label>
                      <input
                        className={inputCls}
                        value={member.title}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            team: p.team.map((m, i) =>
                              i === idx ? { ...m, title: e.target.value } : m
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Sección enlazada</label>
                      <select
                        className={inputCls}
                        value={member.page}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            team: p.team.map((m, i) =>
                              i === idx
                                ? {
                                    ...m,
                                    page: e.target.value as
                                      | "servicios"
                                      | "terapias"
                                      | "programas",
                                  }
                                : m
                            ),
                          }))
                        }
                      >
                        <option value="servicios">Servicios</option>
                        <option value="terapias">Terapias</option>
                        <option value="programas">Programas</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Biografía (Modal)</label>
                    <textarea
                      rows={3}
                      className={textareaCls}
                      value={member.bio}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          team: p.team.map((m, i) =>
                            i === idx ? { ...m, bio: e.target.value } : m
                          ),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </>
          )}

          {/* 3. SERVICIOS */}
          {activeTab === "servicios" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-bold uppercase">
                  Servicios ({draft.servicios.items.length})
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleResetSection("servicios")}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                  >
                    <RotateCcw size={13} /> Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        servicios: {
                          ...p.servicios,
                          items: [
                            ...p.servicios.items,
                            {
                              id: `srv-${Date.now()}`,
                              slug: `servicio-${Date.now()}`,
                              title: "Nuevo servicio",
                              subtitle: "",
                              description: "",
                              ctaLabel: "Exploremos tu proyecto",
                              image: "",
                              layout:
                                p.servicios.items.length % 2 === 0
                                  ? "text-left"
                                  : "image-left",
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-(--accent-green) px-4 py-2 text-[12px] font-bold uppercase text-black"
                  >
                    <Plus size={14} /> Añadir servicio
                  </button>
                </div>
              </div>

              <div className={cardCls}>
                <ImageField
                  label="Fondo general de Servicios"
                  value={draft.servicios.backgroundImage}
                  defaultImageKey="bg-mycelium"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      servicios: { ...p.servicios, backgroundImage: url },
                    }))
                  }
                />
              </div>

              {draft.servicios.items.map((srv, idx) => (
                <div key={srv.id} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold text-(--accent-green)">
                      {idx + 1}. {srv.title}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: moveItem(p.servicios.items, idx, -1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: moveItem(p.servicios.items, idx, 1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: p.servicios.items.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <ImageField
                    label="Imagen del servicio"
                    value={srv.image}
                    defaultImageKey={srv.defaultImageKey}
                    token={token}
                    onChange={(url) =>
                      updateDraft((p) => ({
                        ...p,
                        servicios: {
                          ...p.servicios,
                          items: p.servicios.items.map((item, i) =>
                            i === idx ? { ...item, image: url } : item
                          ),
                        },
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Título</label>
                      <input
                        className={inputCls}
                        value={srv.title}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: p.servicios.items.map((item, i) =>
                                i === idx
                                  ? { ...item, title: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Texto botón</label>
                      <input
                        className={inputCls}
                        value={srv.ctaLabel}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: p.servicios.items.map((item, i) =>
                                i === idx
                                  ? { ...item, ctaLabel: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>
                        Enlace Calendly (opcional)
                      </label>
                      <input
                        className={inputCls}
                        value={srv.calendlyUrl || ""}
                        placeholder="https://calendly.com/..."
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: p.servicios.items.map((item, i) =>
                                i === idx
                                  ? { ...item, calendlyUrl: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Posición imagen</label>
                      <select
                        className={inputCls}
                        value={srv.layout}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: p.servicios.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      layout: e.target.value as
                                        | "text-left"
                                        | "image-left",
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                      >
                        <option value="text-left">Texto izquierda / Imagen derecha</option>
                        <option value="image-left">Imagen izquierda / Texto derecha</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Duración (opcional)</label>
                      <input
                        className={inputCls}
                        value={srv.durationLabel || ""}
                        placeholder="80 minutos"
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: p.servicios.items.map((item, i) =>
                                i === idx
                                  ? { ...item, durationLabel: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>
                        Precio € (opcional, habilita Stripe)
                      </label>
                      <input
                        type="number"
                        className={inputCls}
                        value={srv.priceEur ?? ""}
                        placeholder="75"
                        onChange={(e) => {
                          const val = e.target.value
                            ? Number(e.target.value)
                            : undefined;
                          updateDraft((p) => ({
                            ...p,
                            servicios: {
                              ...p.servicios,
                              items: p.servicios.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      priceEur: val,
                                      priceLine: val
                                        ? `Precio: ${val}€`
                                        : undefined,
                                    }
                                  : item
                              ),
                            },
                          }));
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Descripción</label>
                    <textarea
                      rows={3}
                      className={textareaCls}
                      value={srv.description}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          servicios: {
                            ...p.servicios,
                            items: p.servicios.items.map((item, i) =>
                              i === idx
                                ? { ...item, description: e.target.value }
                                : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </>
          )}

          {/* 4. TERAPIAS */}
          {activeTab === "terapias" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-bold uppercase">
                  Terapias ({draft.terapias.items.length})
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleResetSection("terapias")}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                  >
                    <RotateCcw size={13} /> Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        terapias: {
                          ...p.terapias,
                          items: [
                            ...p.terapias.items,
                            {
                              id: `ter-${Date.now()}`,
                              slug: `terapia-${Date.now()}`,
                              title: "Nueva terapia",
                              description: "",
                              durationLine: "Duración: 60 minutos.",
                              priceLine: "Precio: 70 €.",
                              durationLabel: "60 minutos",
                              priceEur: 70,
                              ctaLabel: "Reservar",
                              calendlyUrl: "",
                              image: "",
                              layout:
                                p.terapias.items.length % 2 === 0
                                  ? "text-left"
                                  : "image-left",
                              overlayClass: "bg-black/25",
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-(--accent-green) px-4 py-2 text-[12px] font-bold uppercase text-black"
                  >
                    <Plus size={14} /> Añadir terapia
                  </button>
                </div>
              </div>

              <div className={cardCls}>
                <ImageField
                  label="Fondo general de Terapias"
                  value={draft.terapias.backgroundImage}
                  defaultImageKey="bg-mycelium"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      terapias: { ...p.terapias, backgroundImage: url },
                    }))
                  }
                />
              </div>

              {draft.terapias.items.map((ter, idx) => (
                <div key={ter.id} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold text-(--accent-green)">
                      {idx + 1}. {ter.title}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: moveItem(p.terapias.items, idx, -1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: moveItem(p.terapias.items, idx, 1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: p.terapias.items.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <ImageField
                    label="Imagen de la terapia"
                    value={ter.image}
                    defaultImageKey={ter.defaultImageKey}
                    token={token}
                    onChange={(url) =>
                      updateDraft((p) => ({
                        ...p,
                        terapias: {
                          ...p.terapias,
                          items: p.terapias.items.map((item, i) =>
                            i === idx ? { ...item, image: url } : item
                          ),
                        },
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Título</label>
                      <input
                        className={inputCls}
                        value={ter.title}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: p.terapias.items.map((item, i) =>
                                i === idx
                                  ? { ...item, title: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>
                        Enlace Calendly propio (directo al pulsar Reservar)
                      </label>
                      <input
                        className={inputCls}
                        value={ter.calendlyUrl || ""}
                        placeholder="https://calendly.com/..."
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: p.terapias.items.map((item, i) =>
                                i === idx
                                  ? { ...item, calendlyUrl: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Línea duración</label>
                      <input
                        className={inputCls}
                        value={ter.durationLine}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: p.terapias.items.map((item, i) =>
                                i === idx
                                  ? { ...item, durationLine: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>
                        Precio numérico € (para cesta / Stripe)
                      </label>
                      <input
                        type="number"
                        className={inputCls}
                        value={ter.priceEur}
                        onChange={(e) => {
                          const num = Number(e.target.value) || 0;
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: p.terapias.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      priceEur: num,
                                      priceLine: `Precio: ${num} €.`,
                                    }
                                  : item
                              ),
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Línea precio visible</label>
                      <input
                        className={inputCls}
                        value={ter.priceLine}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: p.terapias.items.map((item, i) =>
                                i === idx
                                  ? { ...item, priceLine: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Texto botón</label>
                      <input
                        className={inputCls}
                        value={ter.ctaLabel}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            terapias: {
                              ...p.terapias,
                              items: p.terapias.items.map((item, i) =>
                                i === idx
                                  ? { ...item, ctaLabel: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Descripción</label>
                    <textarea
                      rows={3}
                      className={textareaCls}
                      value={ter.description}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          terapias: {
                            ...p.terapias,
                            items: p.terapias.items.map((item, i) =>
                              i === idx
                                ? { ...item, description: e.target.value }
                                : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </>
          )}

          {/* 5. PROGRAMAS */}
          {activeTab === "programas" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-bold uppercase">
                  Programas y Cursos ({draft.programas.items.length})
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleResetSection("programas")}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                  >
                    <RotateCcw size={13} /> Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = `prog-${Date.now()}`;
                      updateDraft((p) => ({
                        ...p,
                        programas: {
                          ...p.programas,
                          items: [
                            ...p.programas.items,
                            {
                              id,
                              slug: id,
                              title: "Nuevo programa",
                              subtitle: "Con ...",
                              paragraphs: ["Descripción del programa."],
                              modality: "Online",
                              duration: "4 semanas",
                              priceEur: 199,
                              priceDisplay: "199 €",
                              includesTitle: "¿Qué incluye?",
                              includes: ["- Acceso completo."],
                              ctaLabel: "Reservar",
                              image: "",
                            },
                          ],
                        },
                      }));
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-(--accent-green) px-4 py-2 text-[12px] font-bold uppercase text-black"
                  >
                    <Plus size={14} /> Añadir programa
                  </button>
                </div>
              </div>

              <div className={cardCls}>
                <ImageField
                  label="Fondo general de Programas"
                  value={draft.programas.backgroundImage}
                  defaultImageKey="bg-mycelium"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      programas: { ...p.programas, backgroundImage: url },
                    }))
                  }
                />
              </div>

              {draft.programas.items.map((prog, idx) => (
                <div key={prog.id} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold text-(--accent-green)">
                      {idx + 1}. {prog.title} ({prog.priceDisplay})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: moveItem(p.programas.items, idx, -1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: moveItem(p.programas.items, idx, 1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <ImageField
                    label="Imagen banner del programa"
                    value={prog.image}
                    defaultImageKey={prog.defaultImageKey}
                    token={token}
                    onChange={(url) =>
                      updateDraft((p) => ({
                        ...p,
                        programas: {
                          ...p.programas,
                          items: p.programas.items.map((item, i) =>
                            i === idx ? { ...item, image: url } : item
                          ),
                        },
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Título</label>
                      <input
                        className={inputCls}
                        value={prog.title}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      title: e.target.value,
                                      slug:
                                        item.slug || slugify(e.target.value),
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Subtítulo (Facilitadores)</label>
                      <input
                        className={inputCls}
                        value={prog.subtitle}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? { ...item, subtitle: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Encabezado izquierdo (opcional)</label>
                      <input
                        className={inputCls}
                        value={prog.leftHeading || ""}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? { ...item, leftHeading: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Texto botón (Reservar / Comprar)</label>
                      <input
                        className={inputCls}
                        value={prog.ctaLabel}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? { ...item, ctaLabel: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Modalidad</label>
                      <input
                        className={inputCls}
                        value={prog.modality}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? { ...item, modality: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Duración</label>
                      <input
                        className={inputCls}
                        value={prog.duration}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? { ...item, duration: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Precio numérico € (Stripe)</label>
                      <input
                        type="number"
                        className={inputCls}
                        value={prog.priceEur}
                        onChange={(e) => {
                          const num = Number(e.target.value) || 0;
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      priceEur: num,
                                      priceDisplay: `${num} €`,
                                    }
                                  : item
                              ),
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Precio mostrado</label>
                      <input
                        className={inputCls}
                        value={prog.priceDisplay}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? { ...item, priceDisplay: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>
                      Párrafos descriptivos (separa párrafos con una línea vacía)
                    </label>
                    <textarea
                      rows={4}
                      className={textareaCls}
                      value={prog.paragraphs.join("\n\n")}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          programas: {
                            ...p.programas,
                            items: p.programas.items.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    paragraphs: e.target.value
                                      .split(/\n\s*\n/)
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>
                      Lista «{prog.includesTitle}» (un punto por línea)
                    </label>
                    <textarea
                      rows={6}
                      className={textareaCls}
                      value={prog.includes.join("\n")}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          programas: {
                            ...p.programas,
                            items: p.programas.items.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    includes: e.target.value
                                      .split("\n")
                                      .filter((l) => l.trim().length > 0),
                                  }
                                : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Etiqueta contenido extra (opcional)</label>
                      <input
                        className={inputCls}
                        value={prog.extraContentLabel || ""}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      extraContentLabel: e.target.value,
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Texto contenido extra (opcional)</label>
                      <input
                        className={inputCls}
                        value={prog.extraContentText || ""}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            programas: {
                              ...p.programas,
                              items: p.programas.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      extraContentText: e.target.value,
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* 6. PRODUCTOS */}
          {activeTab === "productos" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-bold uppercase">
                  Productos / Kits ({draft.productos.items.length})
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleResetSection("productos")}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                  >
                    <RotateCcw size={13} /> Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = `prod-${Date.now()}`;
                      updateDraft((p) => ({
                        ...p,
                        productos: {
                          ...p.productos,
                          items: [
                            ...p.productos.items,
                            {
                              id,
                              slug: id,
                              title: "NUEVO KIT",
                              priceEur: 50,
                              priceDisplay: "50€",
                              shippingNote: "Envío incluido en el precio",
                              description: "Descripción del producto.",
                              image: "",
                              includes: [{ text: "Elemento incluido 1." }],
                            },
                          ],
                        },
                      }));
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-(--accent-green) px-4 py-2 text-[12px] font-bold uppercase text-black"
                  >
                    <Plus size={14} /> Añadir producto
                  </button>
                </div>
              </div>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Cabecera de Productos
                </h3>
                <ImageField
                  label="Imagen Hero de Productos"
                  value={draft.productos.heroBgImage}
                  defaultImageKey="bg-productos-hero"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      productos: { ...p.productos, heroBgImage: url },
                    }))
                  }
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Título Hero</label>
                    <input
                      className={inputCls}
                      value={draft.productos.heroTitle}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          productos: {
                            ...p.productos,
                            heroTitle: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Texto botón añadir</label>
                    <input
                      className={inputCls}
                      value={draft.productos.addToCartLabel}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          productos: {
                            ...p.productos,
                            addToCartLabel: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Subtítulo Hero</label>
                  <textarea
                    rows={3}
                    className={textareaCls}
                    value={draft.productos.heroSubtitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        productos: {
                          ...p.productos,
                          heroSubtitle: e.target.value,
                        },
                      }))
                    }
                  />
                </div>
              </div>

              {draft.productos.items.map((prod, idx) => (
                <div key={prod.id} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold text-(--accent-green)">
                      {idx + 1}. {prod.title} ({prod.priceDisplay})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            productos: {
                              ...p.productos,
                              items: moveItem(p.productos.items, idx, -1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            productos: {
                              ...p.productos,
                              items: moveItem(p.productos.items, idx, 1),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-white/60 hover:bg-white/10"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            productos: {
                              ...p.productos,
                              items: p.productos.items.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="cursor-pointer rounded p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <ImageField
                    label="Foto del producto"
                    value={prod.image}
                    defaultImageKey={prod.defaultImageKey}
                    token={token}
                    onChange={(url) =>
                      updateDraft((p) => ({
                        ...p,
                        productos: {
                          ...p.productos,
                          items: p.productos.items.map((item, i) =>
                            i === idx ? { ...item, image: url } : item
                          ),
                        },
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Nombre del Kit</label>
                      <input
                        className={inputCls}
                        value={prod.title}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            productos: {
                              ...p.productos,
                              items: p.productos.items.map((item, i) =>
                                i === idx
                                  ? { ...item, title: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Precio numérico € (Stripe)</label>
                      <input
                        type="number"
                        className={inputCls}
                        value={prod.priceEur}
                        onChange={(e) => {
                          const num = Number(e.target.value) || 0;
                          updateDraft((p) => ({
                            ...p,
                            productos: {
                              ...p.productos,
                              items: p.productos.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      priceEur: num,
                                      priceDisplay: `${num}€`,
                                    }
                                  : item
                              ),
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelCls}>Nota de envío</label>
                      <input
                        className={inputCls}
                        value={prod.shippingNote}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            productos: {
                              ...p.productos,
                              items: p.productos.items.map((item, i) =>
                                i === idx
                                  ? { ...item, shippingNote: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Descripción</label>
                    <textarea
                      rows={3}
                      className={textareaCls}
                      value={prod.description}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          productos: {
                            ...p.productos,
                            items: p.productos.items.map((item, i) =>
                              i === idx
                                ? { ...item, description: e.target.value }
                                : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <label className={labelCls}>
                        Elementos incluidos en el modal (INCLUYE)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            productos: {
                              ...p.productos,
                              items: p.productos.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      includes: [
                                        ...item.includes,
                                        { label: "", text: "" },
                                      ],
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] hover:bg-white/20"
                      >
                        <Plus size={12} /> Añadir punto
                      </button>
                    </div>
                    {prod.includes.map((inc, incIdx) => (
                      <div
                        key={incIdx}
                        className="grid grid-cols-1 gap-2 rounded-lg border border-white/10 bg-black/40 p-2.5 md:grid-cols-[180px_1fr_auto]"
                      >
                        <input
                          className={inputCls}
                          value={inc.label || ""}
                          placeholder="Negrita (opcional)"
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              productos: {
                                ...p.productos,
                                items: p.productos.items.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        includes: item.includes.map((b, bi) =>
                                          bi === incIdx
                                            ? { ...b, label: e.target.value }
                                            : b
                                        ),
                                      }
                                    : item
                                ),
                              },
                            }))
                          }
                        />
                        <input
                          className={inputCls}
                          value={inc.text}
                          placeholder="Descripción del elemento"
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              productos: {
                                ...p.productos,
                                items: p.productos.items.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        includes: item.includes.map((b, bi) =>
                                          bi === incIdx
                                            ? { ...b, text: e.target.value }
                                            : b
                                        ),
                                      }
                                    : item
                                ),
                              },
                            }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              productos: {
                                ...p.productos,
                                items: p.productos.items.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        includes: item.includes.filter(
                                          (_, bi) => bi !== incIdx
                                        ),
                                      }
                                    : item
                                ),
                              },
                            }))
                          }
                          className="cursor-pointer rounded p-2 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}

          {/* 7. EXPERIENCIAS */}
          {activeTab === "experiencias" && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold uppercase">
                  Página de Experiencias
                </h2>
                <button
                  type="button"
                  onClick={() => handleResetSection("experiencias")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                >
                  <RotateCcw size={13} /> Restaurar
                </button>
              </div>
              <div className={cardCls}>
                <ImageField
                  label="Imagen de fondo Experiencias"
                  value={draft.experiencias.backgroundImage}
                  defaultImageKey="bg-mycelium"
                  token={token}
                  onChange={(url) =>
                    updateDraft((p) => ({
                      ...p,
                      experiencias: { ...p.experiencias, backgroundImage: url },
                    }))
                  }
                />
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>Título</label>
                  <input
                    className={inputCls}
                    value={draft.experiencias.heading}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        experiencias: {
                          ...p.experiencias,
                          heading: e.target.value,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelCls}>
                    Párrafos (uno por línea)
                  </label>
                  <textarea
                    rows={4}
                    className={textareaCls}
                    value={draft.experiencias.paragraphs.join("\n")}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        experiencias: {
                          ...p.experiencias,
                          paragraphs: e.target.value
                            .split("\n")
                            .filter((l) => l.trim().length > 0),
                        },
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Texto botón</label>
                    <input
                      className={inputCls}
                      value={draft.experiencias.ctaLabel}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          experiencias: {
                            ...p.experiencias,
                            ctaLabel: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Mensaje de confirmación</label>
                    <input
                      className={inputCls}
                      value={draft.experiencias.successMessage}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          experiencias: {
                            ...p.experiencias,
                            successMessage: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 8. SITE / HEADER / FOOTER */}
          {activeTab === "site" && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold uppercase">
                  Cabecera, Menú y Pie de Página
                </h2>
                <button
                  type="button"
                  onClick={() => handleResetSection("site")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                >
                  <RotateCcw size={13} /> Restaurar
                </button>
              </div>
              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Menú de navegación
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(
                    [
                      "servicios",
                      "terapias",
                      "programas",
                      "productos",
                      "experiencias",
                    ] as const
                  ).map((key) => (
                    <div key={key} className="flex flex-col gap-1.5">
                      <label className={labelCls}>Pestaña /{key}</label>
                      <input
                        className={inputCls}
                        value={draft.site.nav[key]}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            site: {
                              ...p.site,
                              nav: { ...p.site.nav, [key]: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Contacto y Redes (Footer)
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>WhatsApp URL</label>
                    <input
                      className={inputCls}
                      value={draft.site.footer.whatsappUrl}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          site: {
                            ...p.site,
                            footer: {
                              ...p.site.footer,
                              whatsappUrl: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Email de contacto</label>
                    <input
                      className={inputCls}
                      value={draft.site.footer.email}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          site: {
                            ...p.site,
                            footer: {
                              ...p.site.footer,
                              email: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Instagram URL</label>
                    <input
                      className={inputCls}
                      value={draft.site.footer.instagramUrl}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          site: {
                            ...p.site,
                            footer: {
                              ...p.site.footer,
                              instagramUrl: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>Créditos (Texto)</label>
                    <input
                      className={inputCls}
                      value={draft.site.footer.creditsLabel}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          site: {
                            ...p.site,
                            footer: {
                              ...p.site.footer,
                              creditsLabel: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 9. LEGAL */}
          {activeTab === "legal" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-bold uppercase">
                  Páginas Legales
                </h2>
                <button
                  type="button"
                  onClick={() => handleResetSection("legal")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-white/60 hover:text-white"
                >
                  <RotateCcw size={13} /> Restaurar legales
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["avisoLegal", "Aviso Legal"],
                    ["politicaPrivacidad", "Privacidad"],
                    ["terminosCondiciones", "Términos"],
                    ["politicaCookies", "Cookies"],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setLegalSubTab(k)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-[12px] ${
                      legalSubTab === k
                        ? "bg-(--accent-green) font-bold text-black"
                        : "border border-white/15 text-white/75 hover:text-white"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              {renderLegalEditor(legalSubTab)}
            </>
          )}

          {/* 10. INBOX & MAIL */}
          {activeTab === "inbox" && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold uppercase">
                  Mensajes, Leads y Correo
                </h2>
                <button
                  type="button"
                  onClick={() => void loadOverview()}
                  className="cursor-pointer rounded-lg border border-white/20 px-3 py-1.5 text-[12px] hover:bg-white/10"
                >
                  Actualizar
                </button>
              </div>

              <div className={cardCls}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-[14px] font-bold uppercase text-(--accent-green)">
                      <Mail size={16} /> Estado Correo (Hostinger Mail API)
                    </h3>
                    {overview?.smtp ? (
                      <p className="mt-1 text-[13px] text-white/75">
                        {overview.smtp.user || "(sin usuario)"} ·{" "}
                        {overview.smtp.host}:{overview.smtp.port} —{" "}
                        <span
                          className={
                            overview.smtp.connected
                              ? "font-bold text-(--accent-green)"
                              : "font-bold text-red-400"
                          }
                        >
                          {overview.smtp.connected
                            ? "Conectado ✓"
                            : overview.smtp.error || "Desconectado"}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 text-[13px] text-white/50">
                        {loadingOverview ? "Comprobando SMTP..." : ""}
                      </p>
                    )}
                  </div>
                </div>

                <form
                  onSubmit={handleSendTestEmail}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={testEmailTo}
                    onChange={(e) => setTestEmailTo(e.target.value)}
                    placeholder="destinatario@ejemplo.com"
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    disabled={sendingTestEmail}
                    className="shrink-0 cursor-pointer rounded-lg bg-(--accent-green) px-5 py-2 text-[12px] font-bold uppercase text-black disabled:opacity-50"
                  >
                    {sendingTestEmail ? "Enviando..." : "Enviar correo de prueba"}
                  </button>
                </form>
              </div>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Pedidos Stripe ({overview?.orders.length ?? 0})
                </h3>
                {overview && overview.orders.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {overview.orders.map((ord) => (
                      <div
                        key={ord.orderId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/60 p-3 text-[13px]"
                      >
                        <div>
                          <span className="font-bold">{ord.orderId}</span> ·{" "}
                          {ord.customerEmail || "Sin email"} (
                          {ord.items.map((i) => `${i.quantity}× ${i.title}`).join(", ")})
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-(--accent-green)">
                            {ord.totalEur}€
                          </span>
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] uppercase">
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-white/50">
                    Aún no hay pedidos registrados.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className={cardCls}>
                  <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                    Newsletter ({overview?.submissions.newsletter.length ?? 0})
                  </h3>
                  {overview && overview.submissions.newsletter.length > 0 ? (
                    <ul className="flex flex-col gap-1.5 text-[13px]">
                      {overview.submissions.newsletter.map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between gap-2 border-b border-white/5 pb-1"
                        >
                          <span>{item.email}</span>
                          <span className="text-[11px] text-white/40">
                            {new Date(item.createdAt).toLocaleDateString("es-ES")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[13px] text-white/50">
                      Sin suscriptores todavía.
                    </p>
                  )}
                </div>

                <div className={cardCls}>
                  <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                    Lista de espera Experiencias (
                    {overview?.submissions.waitlist.length ?? 0})
                  </h3>
                  {overview && overview.submissions.waitlist.length > 0 ? (
                    <ul className="flex flex-col gap-1.5 text-[13px]">
                      {overview.submissions.waitlist.map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between gap-2 border-b border-white/5 pb-1"
                        >
                          <span>{item.email}</span>
                          <span className="text-[11px] text-white/40">
                            {new Date(item.createdAt).toLocaleDateString("es-ES")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[13px] text-white/50">
                      Sin registros todavía.
                    </p>
                  )}
                </div>
              </div>

              <div className={cardCls}>
                <h3 className="text-[14px] font-bold uppercase text-(--accent-green)">
                  Consultas de Servicios (
                  {overview?.submissions.inquiries.length ?? 0})
                </h3>
                {overview && overview.submissions.inquiries.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {overview.submissions.inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-xl border border-white/10 bg-black/60 p-3 text-[13px]"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-bold">
                            {inq.fullName} ({inq.email})
                          </span>
                          <span className="text-[11px] uppercase text-(--accent-green)">
                            {inq.serviceIdOrSlug}
                          </span>
                        </div>
                        {inq.message && (
                          <p className="mt-1.5 text-white/75">{inq.message}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-white/50">
                    Sin consultas registradas todavía.
                  </p>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
