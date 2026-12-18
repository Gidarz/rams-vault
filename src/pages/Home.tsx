import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "@/lib/supabase.ts";
import { useAuth } from "@/store/auth.ts";
import type { Sorteo } from "@/types/index.ts";
import SorteoCard from "@/components/SorteoCard.tsx";

type WithCount = Sorteo & { _count: number };

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [sorteos, setSorteos] = useState<WithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) { navigate("/", { replace: true }); return; }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("sorteos")
        .select("*, participantes(count)")
        .in("estado", ["activo", "pendiente"])
        .order("created_at", { ascending: false });

      if (error) { setError(error.message); return; }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped = ((data as any[]) ?? []).map((s) => ({
        ...(s as Sorteo),
        _count: (s.participantes as { count: number }[])[0]?.count ?? 0,
      }));

      setSorteos(mapped);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">Sorteos activos</h1>
        <p className="mt-2 text-zinc-400">Inicia sesión con Google y participa.</p>
      </div>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-52 animate-pulse rounded-xl bg-zinc-800" />
          ))}
        </div>
      )}

      {error && (
        <p className="rounded-lg border border-rose-800 bg-rose-900/20 px-4 py-3 text-sm text-rose-300">
          Error: {error}
        </p>
      )}

      {!loading && !error && sorteos.length === 0 && (
        <p className="text-zinc-500">No hay sorteos activos por el momento.</p>
      )}

      {!loading && !error && sorteos.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorteos.map((s) => (
            <SorteoCard key={s.id} sorteo={s} participantes={s._count} />
          ))}
        </div>
      )}
    </main>
  );
}
