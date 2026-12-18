import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import { supabase } from "@/lib/supabase.ts";
import { useAuth } from "@/store/auth.ts";
import type { Sorteo } from "@/types/index.ts";

export default function SorteoDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, loginWithDiscord } = useAuth();

  const [sorteo, setSorteo] = useState<Sorteo | null>(null);
  const [count, setCount] = useState(0);
  const [inscrito, setInscrito] = useState(false);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);

    const [{ data: s }, { count: c }] = await Promise.all([
      supabase.from("sorteos").select("*").eq("id", id).single(),
      supabase.from("participantes").select("*", { count: "exact", head: true }).eq("sorteo_id", id),
    ]);

    setSorteo(s);
    setCount(c ?? 0);

    if (user) {
      const { data: p } = await supabase
        .from("participantes")
        .select("id")
        .eq("sorteo_id", id)
        .eq("user_id", user.id)
        .maybeSingle();
      setInscrito(!!p);
    }

    setLoading(false);
  }, [id, user]);

  useEffect(() => { load(); }, [load]);

  async function inscribirse() {
    if (!user || !sorteo) return;
    setWorking(true);
    setMsg(null);

    const { error } = await supabase
      .from("participantes")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .insert({ sorteo_id: sorteo.id, user_id: user.id } as any);

    if (error) {
      setMsg(error.code === "23505" ? "Ya estás inscrito." : error.message);
    } else {
      setInscrito(true);
      setCount((c) => c + 1);
      setMsg("¡Te has inscrito correctamente! 🎉");
    }
    setWorking(false);
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded-lg bg-zinc-800" />
          <div className="h-4 w-full animate-pulse rounded bg-zinc-800" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-800" />
        </div>
      </main>
    );
  }

  if (!sorteo) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
        <p className="text-zinc-400">Sorteo no encontrado.</p>
        <Link to="/" className="mt-4 inline-block text-sm text-indigo-400 hover:underline">← Volver</Link>
      </main>
    );
  }

  const pct = sorteo.max_participantes ? Math.min(100, (count / sorteo.max_participantes) * 100) : null;
  const activo = sorteo.estado === "activo";

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
        ← Volver
      </Link>

      {sorteo.imagen_url && (
        <img
          src={sorteo.imagen_url}
          alt={sorteo.titulo}
          className="mb-6 h-56 w-full rounded-xl object-cover"
        />
      )}

      <div className="mb-1 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-zinc-100">{sorteo.titulo}</h1>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${activo ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-700/50 text-zinc-400"}`}>
          {activo ? "Activo" : sorteo.estado}
        </span>
      </div>

      <p className="mb-6 text-lg font-semibold text-indigo-400">{sorteo.premio}</p>
      <p className="mb-6 text-sm text-zinc-400 leading-relaxed">{sorteo.descripcion}</p>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: "Inicio", value: new Date(sorteo.fecha_inicio).toLocaleDateString("es") },
          { label: "Cierre", value: new Date(sorteo.fecha_fin).toLocaleDateString("es") },
          { label: "Participantes", value: sorteo.max_participantes ? `${count} / ${sorteo.max_participantes}` : String(count) },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
            <p className="mt-1 font-semibold text-zinc-200">{value}</p>
          </div>
        ))}
      </div>

      {pct !== null && (
        <div className="mb-6">
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>Capacidad</span>
            <span>{Math.round(pct)}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      <div className="mt-2">
        {!user ? (
          <button
            onClick={() => loginWithDiscord()}
            className="gradient-discord flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
          >
            Conectar Discord para participar
          </button>
        ) : inscrito ? (
          <p className="rounded-xl border border-emerald-800 bg-emerald-900/20 px-5 py-3 text-center text-sm font-medium text-emerald-300">
            ✓ Estás inscrito en este sorteo
          </p>
        ) : activo ? (
          <button
            onClick={inscribirse}
            disabled={working}
            className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors"
          >
            {working ? "Inscribiendo…" : "Participar"}
          </button>
        ) : (
          <p className="text-sm text-zinc-500">Este sorteo no está activo.</p>
        )}

        {msg && <p className="mt-3 text-center text-sm text-zinc-400">{msg}</p>}
      </div>
    </main>
  );
}
