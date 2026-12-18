import { useEffect, useState } from "react";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase.ts";
import { useAuth } from "@/store/auth.ts";
import type { Sorteo } from "@/types/index.ts";

export default function MisSorteos() {
  const { user, loginWithDiscord, loading: authLoading } = useAuth();
  const [sorteos, setSorteos] = useState<Sorteo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !user) { setLoading(false); return; }

    supabase
      .from("participantes")
      .select("sorteo_id, sorteos(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const list = ((data as any[]) ?? []).map((p) => p.sorteos as Sorteo).filter(Boolean);
        setSorteos(list);
        setLoading(false);
      });
  }, [user, authLoading]);

  if (!authLoading && !user) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4 px-4 py-20">
        <p className="text-zinc-400">Necesitas conectar tu Discord para ver tus sorteos.</p>
        <button
          onClick={() => loginWithDiscord()}
          className="gradient-discord rounded-xl px-6 py-2.5 font-semibold text-white hover:opacity-90 transition-opacity"
        >
          Conectar Discord
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-zinc-100">Mis sorteos</h1>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-zinc-800" />
          ))}
        </div>
      )}

      {!loading && sorteos.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-zinc-500">
          <p>No estás inscrito en ningún sorteo.</p>
          <Link to="/" className="text-sm text-indigo-400 hover:underline">Ver sorteos disponibles</Link>
        </div>
      )}

      {!loading && sorteos.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorteos.map((s) => (
            <Link
              key={s.id}
              to={`/sorteo/${s.id}`}
              className="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-900 p-5 hover:border-indigo-500/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-zinc-100">{s.titulo}</h2>
                <span className={`rounded-full px-2 py-0.5 text-xs ${s.estado === "activo" ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-700/50 text-zinc-400"}`}>
                  {s.estado}
                </span>
              </div>
              <p className="text-sm text-indigo-400 font-medium">{s.premio}</p>
              <p className="text-xs text-zinc-500">Cierre: {new Date(s.fecha_fin).toLocaleDateString("es")}</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
