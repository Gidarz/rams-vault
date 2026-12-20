import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/store/auth.ts";
import { getFingerprint } from "@/lib/fingerprint.ts";
import PageLoader from "@/components/PageLoader.tsx";
import KatakanaGrid from "@/components/KatakanaGrid.tsx";

type VpnStatus = "checking" | "clean" | "blocked" | "retrying";

export default function Login() {
  const { user, loading, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [vpn, setVpn] = useState<VpnStatus>("checking");

  useEffect(() => {
    if (!loading && user) navigate("/sorteos", { replace: true });
  }, [user, loading, navigate]);

  // Chequeo en mount + polling cada 8s mientras está en la página
  useEffect(() => {
    let cancelled = false;

    async function run() {
      const result = await checkVPN();
      if (!cancelled) setVpn(result);
    }

    run();
    const timer = setInterval(run, 8000);
    return () => { cancelled = true; clearInterval(timer); };
  }, []);

  async function checkVPN(): Promise<VpnStatus> {
    try {
      const fingerprint = await getFingerprint().catch(() => null);
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-vpn`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ fingerprint }),
        }
      );
      if (!res.ok) return "clean";
      const data = await res.json();
      return data.blocked ? "blocked" : "clean";
    } catch {
      return "clean";
    }
  }

  async function handleLogin() {
    // Verificación de último momento antes de abrir Google OAuth
    const status = await checkVPN();
    if (status === "blocked") { setVpn("blocked"); return; }
    loginWithGoogle();
  }

  async function retry() {
    setVpn("retrying");
    const result = await checkVPN();
    setVpn(result);
  }

  if (loading || vpn === "checking") return <PageLoader />;
  if (vpn === "blocked" || vpn === "retrying") return <VpnBlock retrying={vpn === "retrying"} onRetry={retry} />;

  return (
    <div className="ls-root">

      {/* ── Columna izquierda ── */}
      <div className="ls-left">
        <KatakanaGrid />
        <div className="ls-tape" aria-hidden="true">
          <div className="ls-tape-scroll">
            <span>hecho con IA pero con amor :v // 一つのアカウント // built different // sorteos sin trampa // ガチです // no cheating allowed // para los que juegan limpio // 無料で参加 // only real ones // un sorteo al mes // 公平なくじ // zero VPN policy // serio pero con onda // keep it real // 誠実に // ¿y si ganas? // enter at your own risk // sin bots ni VPN // 毎月のプレゼント // made with love (and code) // una oportunidad real // ヴォールト // 100% legit // un vault bien cerrado // fair is fair // con mucho café ☕ // 正直なシステム // no bots welcome // el azar es justo // 参加してみて // one shot one chance // </span>
            <span>hecho con IA pero con amor :v // 一つのアカウント // built different // sorteos sin trampa // ガチです // no cheating allowed // para los que juegan limpio // 無料で参加 // only real ones // un sorteo al mes // 公平なくじ // zero VPN policy // serio pero con onda // keep it real // 誠実に // ¿y si ganas? // enter at your own risk // sin bots ni VPN // 毎月のプレゼント // made with love (and code) // una oportunidad real // ヴォールト // 100% legit // un vault bien cerrado // fair is fair // con mucho café ☕ // 正直なシステム // no bots welcome // el azar es justo // 参加してみて // one shot one chance // </span>
          </div>
        </div>
        <div className="ls-left-body">
          <div className="ls-mark">
            <VaultIcon className="ls-hero-icon" />
            <span className="ls-hero-name">Ramkohei</span>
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
        <div className="ls-left-footer">
          <div className="ls-barcode" aria-hidden="true" />
          <span>© 2025 Ramkohei · VOL. 01</span>
        </div>
      </div>

      {/* ── Columna derecha ── */}
      <div className="ls-right">
        <div className="ls-panel">
          <div className="ls-brand">
            <VaultIcon className="ls-brand-icon" />
            <span className="ls-brand-name">Ramkohei</span>
          </div>
          <div className="ls-header">
            <h1 className="ls-title">Accede a tu cuenta</h1>
            <p className="ls-subtitle">Sorteos exclusivos para una comunidad sin trampa.</p>
          </div>
          <div className="ls-actions">
            <button onClick={handleLogin} disabled={loading} className="uv-g-btn">
              <div className="uv-g-logo"><GoogleGIcon /></div>
              <div className="uv-g-text">
                <span>Continuar con</span>
                <span>Google</span>
              </div>
            </button>
          </div>
          <div className="ls-divider" />
          <p className="ls-legal">
            Al acceder aceptas las{" "}
            <a href="/reglas" className="ls-link">reglas del vault</a>.
            <br />
            <span>Una IP · Una cuenta · Sin VPN.</span>
          </p>
          <a href="/" className="ls-back">← Volver al inicio</a>
        </div>
      </div>

    </div>
  );
}

/* ── Pantalla de bloqueo VPN ─────────────────────────────────────────────────── */

function VpnBlock({ retrying, onRetry }: { retrying: boolean; onRetry: () => void }) {
  return (
    <div className="vpn-block">
      <div className="vpn-block-card">
        <div className="vpn-block-icon">
          <ShieldOffIcon />
        </div>
        <h1 className="vpn-block-title">VPN detectada</h1>
        <p className="vpn-block-msg">
          Detectamos el uso de una VPN o proxy en tu conexión.
          <br />
          Desactívala para acceder a Ramkohei.
        </p>
        <p className="vpn-block-rule">
          Una IP · Una cuenta · Sin VPN.
        </p>
        <button
          onClick={onRetry}
          disabled={retrying}
          className="vpn-block-btn"
        >
          {retrying ? (
            <span className="vpn-block-checking">Verificando…</span>
          ) : (
            "Ya la desactivé → verificar de nuevo"
          )}
        </button>
      </div>
    </div>
  );
}

/* ── Íconos ──────────────────────────────────────────────────────────────────── */

function VaultIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="2.5" />
      <circle cx="12" cy="12" r="3.5" />
      <line x1="12" y1="2"  x2="12" y2="5.5" />
      <line x1="22" y1="12" x2="18.5" y2="12" />
      <line x1="12" y1="22" x2="12" y2="18.5" />
      <line x1="2"  y1="12" x2="5.5"  y2="12" />
    </svg>
  );
}

function ShieldOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: "1px" }}>
      <path d="M3 8.5l3.5 3L13 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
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
