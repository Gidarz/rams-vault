import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";

  // Leer fingerprint del body si viene
  let fingerprint: string | null = null;
  try {
    const body = await req.json();
    fingerprint = body?.fingerprint ?? null;
  } catch { /* body vacío, ok */ }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // 1 — Fingerprint baneado
  if (fingerprint) {
    const { data: bannedFP } = await supabase
      .from("banned_fingerprints")
      .select("id")
      .eq("fingerprint_id", fingerprint)
      .maybeSingle();

    if (bannedFP) {
      return json({
        blocked: true,
        reason: "device_banned",
        message: "Este dispositivo ha sido bloqueado permanentemente.",
      });
    }
  }

  // 2 — IP baneada
  if (ip !== "unknown") {
    const ipHash = await hashIP(ip);
    const { data: bannedIP } = await supabase
      .from("banned_ips")
      .select("id")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    if (bannedIP) {
      return json({
        blocked: true,
        reason: "ip_banned",
        message: "Esta dirección IP ha sido bloqueada permanentemente.",
      });
    }
  }

  // 3 — Detección VPN/proxy
  const isVPN = ip !== "unknown" ? await detectVPN(ip) : false;

  return json({ blocked: isVPN, reason: isVPN ? "vpn_detected" : null, isVPN });
});

// ── helpers ──────────────────────────────────────────────────────────────────

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

async function hashIP(ip: string): Promise<string> {
  const salt = Deno.env.get("IP_HASH_SALT") ?? "rv-salt";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + salt));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function detectVPN(ip: string): Promise<boolean> {
  const ipqsKey = Deno.env.get("IPQS_KEY");

  // IPQualityScore (si hay key — detecta proxies residenciales)
  if (ipqsKey) {
    try {
      const res = await fetch(
        `https://ipqualityscore.com/api/json/ip/${ipqsKey}/${ip}?strictness=1&allow_public_access_points=false`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (res.ok) {
        const d = await res.json();
        return d.proxy || d.vpn || d.tor || d.fraud_score > 75;
      }
    } catch { /* fallback */ }
  }

  // Fallback: proxycheck.io (1000/día gratis, no detecta residenciales)
  try {
    const res = await fetch(`https://proxycheck.io/v2/${ip}?vpn=1`, {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const d = await res.json();
      const r = d[ip];
      return r?.proxy === "yes" || r?.type === "VPN" || r?.type === "TOR";
    }
  } catch { /* fail-open */ }

  return false;
}
