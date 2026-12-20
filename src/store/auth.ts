import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase.ts";
import { getFingerprint } from "@/lib/fingerprint.ts";

type BlockReason = "vpn_detected" | "multi_account" | "ip_banned" | null;

interface AuthState {
  session: Session | null;
  user: User | null;
  username: string | null;
  avatarUrl: string | null;
  loading: boolean;
  blocked: boolean;
  blockReason: BlockReason;
  blockMessage: string | null;
  init: () => Promise<() => void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  dismissBlock: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  session: null,
  user: null,
  username: null,
  avatarUrl: null,
  loading: true,
  blocked: false,
  blockReason: null,
  blockMessage: null,

  init: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) await onSignIn(session, set);
    else set({ loading: false });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session) {
          await onSignIn(session, set);
        } else if (event === "SIGNED_OUT") {
          set({
            session: null, user: null,
            username: null, avatarUrl: null,
            loading: false,
          });
        }
      },
    );

    return () => subscription.unsubscribe();
  },

  loginWithGoogle: async () => {
    const redirectTo = `${window.location.origin}/`;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: { prompt: "select_account" },
      },
    });
  },

  logout: async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  },

  dismissBlock: () => set({ blocked: false, blockReason: null, blockMessage: null }),
}));

// ── helpers ──────────────────────────────────────────────────────────────────

async function onSignIn(
  session: Session,
  set: (s: Partial<AuthState>) => void,
) {
  const { user } = session;
  const meta = user.user_metadata;

  // Sincronizar perfil
  await supabase.from("perfiles").upsert(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    {
      id: user.id,
      username: meta.full_name ?? meta.name ?? meta.email ?? "Usuario",
      avatar_url: meta.avatar_url ?? meta.picture ?? null,
      email: user.email ?? null,
    } as any,
    { onConflict: "id" },
  );

  set({
    session,
    user,
    username: meta.full_name ?? meta.name ?? null,
    avatarUrl: meta.avatar_url ?? meta.picture ?? null,
    loading: false,
  });

  // Verificar IP en segundo plano (no bloquea el render inicial)
  verifyIP(session, set);
}

async function verifyIP(session: Session, set: (s: Partial<AuthState>) => void) {
  try {
    const fingerprint = await getFingerprint().catch(() => null);
    const { data, error } = await supabase.functions.invoke("verify-ip", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      body: { fingerprint },
    });

    if (error) return; // fail-open

    if (data?.blocked) {
      await supabase.auth.signOut();
      set({
        blocked: true,
        blockReason: data.reason as BlockReason,
        blockMessage: data.message,
        session: null,
        user: null,
        username: null,
        avatarUrl: null,
      });
    }
  } catch {
    // fail-open: si la función no está disponible, dejamos pasar
  }
}
