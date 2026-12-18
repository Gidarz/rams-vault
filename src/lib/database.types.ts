export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      sorteos: {
        Row: {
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
        };
        Insert: Omit<Database["public"]["Tables"]["sorteos"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["sorteos"]["Insert"]>;
      };
      participantes: {
        Row: {
          id: string;
          sorteo_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["participantes"]["Row"], "id" | "created_at">;
        Update: never;
      };
      perfiles: {
        Row: {
          id: string;
          discord_id: string;
          discord_username: string;
          discord_avatar: string | null;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["perfiles"]["Row"], "updated_at">;
        Update: Partial<Database["public"]["Tables"]["perfiles"]["Insert"]>;
      };
      ganadores: {
        Row: {
          id: string;
          sorteo_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["ganadores"]["Row"], "id" | "created_at">;
        Update: never;
      };
    };
  };
}
