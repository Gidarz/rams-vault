import { useEffect, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router";
import { useAuth } from "@/store/auth.ts";
import Header from "@/components/Header.tsx";
import PageLoader from "@/components/PageLoader.tsx";

const Login       = lazy(() => import("@/pages/Login.tsx"));
const Home        = lazy(() => import("@/pages/Home.tsx"));
const SorteoDetail = lazy(() => import("@/pages/SorteoDetail.tsx"));
const MisSorteos  = lazy(() => import("@/pages/MisSorteos.tsx"));

export default function App() {
  const init = useAuth((s) => s.init);
  const { blocked, blockReason, blockMessage, dismissBlock } = useAuth();
  const location = useLocation();

  const isLoginPage = location.pathname === "/";

  useEffect(() => {
    let unsub: (() => void) | undefined;
    init().then((fn) => { unsub = fn; });
    return () => unsub?.();
  }, [init]);

  return (
    <div className="min-h-screen flex flex-col">
      {!isLoginPage && <Header />}

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/"            element={<Login />} />
          <Route path="/sorteos"     element={<Home />} />
          <Route path="/sorteo/:id"  element={<SorteoDetail />} />
          <Route path="/mis-sorteos" element={<MisSorteos />} />
        </Routes>
      </Suspense>

      {!isLoginPage && (
        <footer className="mt-auto py-4 text-center text-xs text-zinc-500 border-t border-zinc-800">
          © 2026 Ramkohei · Hecho con Supabase + Cloudflare Pages
        </footer>
      )}

      {blocked && (
        <BlockedModal reason={blockReason} message={blockMessage} onClose={dismissBlock} />
      )}
    </div>
  );
}

const ICONS: Record<string, string> = {
  vpn_detected:  "🚫",
  multi_account: "⚠️",
  ip_banned:     "🔨",
  device_banned: "🔨",
  ip_rotation:   "⚠️",
};

const TITLES: Record<string, string> = {
  vpn_detected:  "VPN detectada",
  multi_account: "Múltiples cuentas detectadas",
  ip_banned:     "Acceso bloqueado",
  device_banned: "Dispositivo bloqueado",
  ip_rotation:   "Actividad sospechosa detectada",
};

function BlockedModal({
  reason,
  message,
  onClose,
}: {
  reason: string | null;
  message: string | null;
  onClose: () => void;
}) {
  const icon  = ICONS[reason ?? ""]  ?? "🚫";
  const title = TITLES[reason ?? ""] ?? "Acceso bloqueado";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-rose-800 bg-zinc-950 p-8 shadow-2xl text-center">
        <div className="text-5xl mb-4">{icon}</div>
        <h2 className="text-xl font-bold text-rose-400 mb-3">{title}</h2>
        <p className="text-sm text-zinc-300 leading-relaxed mb-6">
          {message ?? "No tienes acceso desde esta ubicación o dispositivo."}
        </p>
        {reason === "multi_account" && (
          <p className="text-xs text-zinc-500 mb-6 border border-zinc-800 rounded-lg px-4 py-3">
            Los intentos de crear múltiples cuentas resultan en un{" "}
            <span className="text-rose-400 font-semibold">baneo permanente</span> de la dirección IP.
          </p>
        )}
        <button
          onClick={onClose}
          className="rounded-lg bg-zinc-800 px-6 py-2 text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
