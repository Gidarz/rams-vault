/* From Uiverse.io by mamyapro123 - https://uiverse.io/mamyapro123/curvy-snake-6
   MIT License, Copyright (c) mamyapro123 (Hari Bro) — visual style adapted */

import { Link } from "react-router";
import type { Sorteo } from "@/types/index.ts";

const BADGE: Record<Sorteo["estado"], string> = {
  pendiente:  "sc-badge sc-badge--pending",
  activo:     "sc-badge sc-badge--active",
  cerrado:    "sc-badge sc-badge--closed",
  finalizado: "sc-badge sc-badge--done",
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
  const fechaFin    = new Date(sorteo.fecha_fin);
  const diasRest    = Math.max(0, Math.ceil((fechaFin.getTime() - Date.now()) / 86_400_000));
  const activo      = sorteo.estado === "activo";
  const pct         = sorteo.max_participantes
    ? Math.min(100, (participantes / sorteo.max_participantes) * 100)
    : null;

  const ribbonText  = `${sorteo.premio} // ${participantes} INSCRITOS // ${activo ? "INSCRIPCIONES ABIERTAS" : LABEL[sorteo.estado].toUpperCase()} // `;

  return (
    <Link to={`/sorteo/${sorteo.id}`} className="sc-card">

      {/* Texturas de fondo */}
      <div className="sc-grain"   aria-hidden="true" />
      <div className="sc-grid-bg" aria-hidden="true" />

      {/* Orb de color de fondo */}
      <div className={`sc-orb ${activo ? "sc-orb--active" : ""}`} aria-hidden="true" />

      {/* Imagen opcional */}
      {sorteo.imagen_url && (
        <img
          src={sorteo.imagen_url}
          alt={sorteo.titulo}
          className="sc-img"
          loading="lazy"
        />
      )}

      {/* Encabezado: título + badge */}
      <div className="sc-header">
        <h2 className="sc-title">{sorteo.titulo}</h2>
        <span className={BADGE[sorteo.estado]}>{LABEL[sorteo.estado]}</span>
      </div>

      {/* Descripción */}
      <p className="sc-desc">{sorteo.descripcion}</p>

      {/* Tape ribbon diagonal — solo en activo */}
      {activo && (
        <div className="sc-ribbon" aria-hidden="true">
          <div className="sc-ribbon-scroll">
            <span>{ribbonText}</span>
            <span>{ribbonText}</span>
          </div>
        </div>
      )}

      {/* Footer: premio + stats + barra */}
      <div className="sc-footer">
        <div className="sc-footer-top">
          <span className="sc-premio">{sorteo.premio}</span>
          <div className="sc-stats">
            <span>{participantes} participantes</span>
            {activo && <span>{diasRest}d restantes</span>}
          </div>
        </div>

        {pct !== null && (
          <div className="sc-bar-track">
            <div className="sc-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        )}

        {/* Pie estilo poster */}
        <div className="sc-poster-footer">
          <div className="sc-barcode" aria-hidden="true" />
          <span className="sc-vol">
            {activo ? `CIERRE ${fechaFin.toLocaleDateString("es", { day: "2-digit", month: "short" }).toUpperCase()}` : LABEL[sorteo.estado].toUpperCase()}
          </span>
        </div>
      </div>

    </Link>
  );
}
