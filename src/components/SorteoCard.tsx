import { Link } from "react-router";
import type { Sorteo } from "@/types/index.ts";

const BADGE: Record<Sorteo["estado"], string> = {
  pendiente:  "bg-indigo-500/20 text-indigo-300",
  activo:     "bg-emerald-500/20 text-emerald-300",
  cerrado:    "bg-zinc-500/20 text-zinc-400",
  finalizado: "bg-rose-500/20 text-rose-300",
};

const LABEL: Record<Sorteo["estado"], string> = {
  pendiente:  "Próximamente",
  activo:     "Activo",
  cerrado:    "Cerrado",
  finalizado: "Finalizado",
};

interface Props {
  sorteo: Sorteo;
  participantes?: number;
}

export default function SorteoCard({ sorteo, participantes = 0 }: Props) {
  const fechaFin = new Date(sorteo.fecha_fin);
  const diasRestantes = Math.max(0, Math.ceil((fechaFin.getTime() - Date.now()) / 86_400_000));

  return (
    <Link
      to={`/sorteo/${sorteo.id}`}
      className="group flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition-all hover:border-indigo-500/60 hover:bg-zinc-800/80 hover:shadow-lg hover:shadow-indigo-500/5"
    >
      {sorteo.imagen_url && (
        <img
          src={sorteo.imagen_url}
          alt={sorteo.titulo}
          className="h-36 w-full rounded-lg object-cover"
          loading="lazy"
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold text-zinc-100 group-hover:text-white leading-snug">
          {sorteo.titulo}
        </h2>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[sorteo.estado]}`}>
          {LABEL[sorteo.estado]}
        </span>
      </div>

      <p className="text-sm text-zinc-400 line-clamp-2">{sorteo.descripcion}</p>

      <div className="mt-auto flex items-center justify-between text-xs text-zinc-500">
        <span className="font-semibold text-indigo-400">{sorteo.premio}</span>
        <div className="flex gap-3">
          <span>{participantes} participantes</span>
          {sorteo.estado === "activo" && <span>{diasRestantes}d restantes</span>}
        </div>
      </div>

      {sorteo.max_participantes && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{ width: `${Math.min(100, (participantes / sorteo.max_participantes) * 100)}%` }}
          />
        </div>
      )}
    </Link>
  );
}
