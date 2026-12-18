import { Link, NavLink } from "react-router";
import { useAuth } from "@/store/auth.ts";

export default function Header() {
  const { user, discordUsername, discordAvatar, loading, loginWithDiscord, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-zinc-100 hover:text-white">
          <span className="text-xl">🎲</span>
          <span>Ram's Vault</span>
        </Link>

        <nav className="flex gap-3 text-sm">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-200 transition-colors"
            }
          >
            Inicio
          </NavLink>
          {user && (
            <NavLink
              to="/mis-sorteos"
              className={({ isActive }) =>
                isActive ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-200 transition-colors"
              }
            >
              Mis sorteos
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {loading ? (
            <div className="h-8 w-24 animate-pulse rounded-lg bg-zinc-800" />
          ) : user ? (
            <>
              {discordAvatar && (
                <img
                  src={discordAvatar}
                  alt={discordUsername ?? "avatar"}
                  className="size-8 rounded-full ring-2 ring-zinc-700"
                />
              )}
              <span className="hidden text-sm text-zinc-300 sm:block">{discordUsername}</span>
              <button
                onClick={() => logout()}
                className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                Salir
              </button>
            </>
          ) : (
            <button
              onClick={() => loginWithDiscord()}
              className="gradient-discord flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
            >
              <DiscordIcon className="size-4" />
              Conectar Discord
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
    </svg>
  );
}
