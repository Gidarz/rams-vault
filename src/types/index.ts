export interface Sorteo {
  id: string;
  titulo: string;
  descripcion: string;
  premio: string;
  imagen_url: string | null;
  fecha_inicio: string;
  fecha_fin: string;
  max_participantes: number | null;
  estado: "pendiente" | "activo" | "cerrado" | "finalizado";
  creado_por: string;
  created_at: string;
}

export interface Participante {
  id: string;
  sorteo_id: string;
  user_id: string;
  created_at: string;
  usuario?: UsuarioPerfil;
}

export interface UsuarioPerfil {
  id: string;
  discord_id: string;
  discord_username: string;
  discord_avatar: string | null;
}

export interface Ganador {
  id: string;
  sorteo_id: string;
  user_id: string;
  created_at: string;
  usuario?: UsuarioPerfil;
}
