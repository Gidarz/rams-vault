import { Link, NavLink } from "react-router";
import { useAuth } from "@/store/auth.ts";

export default function Header() {
  const { user, username, avatarUrl, loading, loginWithGoogle, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
        <Link to="/sorteos" className="flex items-center gap-2 font-bold text-zinc-100 hover:text-white">
          <span className="text-xl">🎲</span>
          <span>Ram's Vault</span>
        </Link>

        <nav className="flex gap-3 text-sm">
          <NavLink
            to="/sorteos"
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
            <div className="h-8 w-32 animate-pulse rounded-lg bg-zinc-800" />
          ) : user ? (
            <>
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt={username ?? "avatar"}
                  className="size-8 rounded-full ring-2 ring-zinc-700"
                  referrerPolicy="no-referrer"
                />
              )}
              <span className="hidden text-sm text-zinc-300 sm:block">{username}</span>
              <button
                onClick={() => logout()}
                className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                Salir
              </button>
            </>
          ) : (
            <button
              onClick={() => loginWithGoogle()}
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-1.5 text-sm font-semibold text-zinc-900 shadow hover:bg-zinc-100 transition-colors"
            >
              <GoogleIcon className="size-4" />
              Iniciar sesión
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}
