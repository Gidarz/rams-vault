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
                <div className="uv-g-square" />
                <div className="uv-g-square" />
                <div className="uv-g-square" />
                <div className="uv-g-square" />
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

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"
      style={{ flexShrink: 0, marginTop: "1px" }}>
      <path d="M3 8.5l3.5 3L13 4" stroke="currentColor"
        strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


