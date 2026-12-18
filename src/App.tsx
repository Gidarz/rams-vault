import { useEffect, lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import { useAuth } from "@/store/auth.ts";
import Header from "@/components/Header.tsx";
import PageLoader from "@/components/PageLoader.tsx";

const Home = lazy(() => import("@/pages/Home.tsx"));
const SorteoDetail = lazy(() => import("@/pages/SorteoDetail.tsx"));
const MisSorteos = lazy(() => import("@/pages/MisSorteos.tsx"));

export default function App() {
  const init = useAuth((s) => s.init);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    init().then((fn) => { unsub = fn; });
    return () => unsub?.();
  }, [init]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sorteo/:id" element={<SorteoDetail />} />
          <Route path="/mis-sorteos" element={<MisSorteos />} />
        </Routes>
      </Suspense>
      <footer className="mt-auto py-4 text-center text-xs text-zinc-500 border-t border-zinc-800">
        Ram's Vault · Hecho con Supabase + GitHub Pages
      </footer>
    </div>
  );
}
