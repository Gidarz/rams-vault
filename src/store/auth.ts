import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase.ts";

interface AuthState {
  session: Session | null;
  user: User | null;
  discordUsername: string | null;
  discordAvatar: string | null;
  loading: boolean;
  init: () => Promise<() => void>;
  loginWithDiscord: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  session: null,
  user: null,
  discordUsername: null,
  discordAvatar: null,
  loading: true,

  init: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) await syncProfile(session, set);
    else set({ loading: false });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) await syncProfile(session, set);
      else set({ session: null, user: null, discordUsername: null, discordAvatar: null, loading: false });
    });

    return () => subscription.unsubscribe();
  },

  loginWithDiscord: async () => {
    const redirectTo = `${window.location.origin}/rams-vault/`;
    await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: { redirectTo },
    });
  },

  logout: async () => {
    await supabase.auth.signOut();
  },
}));

async function syncProfile(
  session: import("@supabase/supabase-js").Session,
  set: (s: Partial<AuthState>) => void
) {
  const { user } = session;
  const meta = user.user_metadata;

  await supabase.from("perfiles").upsert(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { id: user.id, discord_id: meta.provider_id ?? meta.sub, discord_username: meta.full_name ?? meta.name ?? meta.user_name, discord_avatar: meta.avatar_url ?? null } as any,
    { onConflict: "id" }
  );

  set({
    session,
    user,
    discordUsername: meta.full_name ?? meta.name ?? null,
    discordAvatar: meta.avatar_url ?? null,
    loading: false,
  });
}
