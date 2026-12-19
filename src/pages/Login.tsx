import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/store/auth.ts";
import PageLoader from "@/components/PageLoader.tsx";

export default function Login() {
  const { user, loading, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate("/sorteos", { replace: true });
  }, [user, loading, navigate]);

  if (loading) return <PageLoader />;

  return (
    <div className="ls-root">

      {/* ── Columna izquierda: atmósfera ── */}
      <div className="ls-left">
        <div className="ls-left-body">

          <div className="ls-mark">
            <VaultIcon className="ls-hero-icon" />
            <span className="ls-hero-name">Ram's Vault</span>
          </div>

          <div className="ls-copy">
            <h2 className="ls-headline">
              Sorteos que no<br />se pueden hackear.
            </h2>
            <p className="ls-byline">
              Acceso controlado, resultados verificables.<br />
              Una cuenta, una oportunidad real.
            </p>
          </div>

          <ul className="ls-trust">
            <li><CheckIcon />1 entrada por cuenta</li>
            <li><CheckIcon />Sorteos mensuales reales</li>
            <li><CheckIcon />Registro auditable</li>
          </ul>

        </div>

        <p className="ls-left-footer">© 2025 Ram's Vault</p>
      </div>

      {/* ── Columna derecha: panel de acceso ── */}
      <div className="ls-right">
        <div className="ls-panel">

          <div className="ls-brand">
            <VaultIcon className="ls-brand-icon" />
            <span className="ls-brand-name">Ram's Vault</span>
          </div>

          <div className="ls-header">
            <h1 className="ls-title">Accede a tu cuenta</h1>
            <p className="ls-subtitle">
              Sorteos exclusivos para una comunidad sin trampa.
            </p>
          </div>

          <div className="ls-actions">
            <button
              onClick={() => loginWithGoogle()}
              disabled={loading}
              className="uv-g-btn"
            >
              <div className="uv-g-logo">
                <GoogleGIcon />
              </div>
              <div className="uv-g-text">
                <span>Continuar con</span>
                <span>Google</span>
              </div>
            </button>

            {/* Slot Discord — descomenta cuando esté listo */}
            {/* <button className="ls-btn-discord">
              <DiscordIcon />
              Continuar con Discord
            </button> */}
          </div>

          <div className="ls-divider" />

          <p className="ls-legal">
            Al acceder aceptas las{" "}
            <a href="/rams-vault/reglas" className="ls-link">reglas del vault</a>.
            <br />
            <span>Una IP · Una cuenta · Sin VPN.</span>
          </p>

          <a href="/rams-vault/" className="ls-back">← Volver al inicio</a>

        </div>
      </div>

    </div>
  );
}

/* ── Íconos ─────────────────────────────────────────────────────────────────── */

function VaultIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="2.5" />
      <circle cx="12" cy="12" r="3.5" />
      <line x1="12" y1="2"  x2="12" y2="5.5" />
      <line x1="22" y1="12" x2="18.5" y2="12" />
      <line x1="12" y1="22" x2="12" y2="18.5" />
      <line x1="2"  y1="12" x2="5.5"  y2="12" />
    </svg>
  );
}

function GoogleGIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"
      style={{ flexShrink: 0, marginTop: "1px" }}>
      <path d="M3 8.5l3.5 3L13 4" stroke="currentColor"
        strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


