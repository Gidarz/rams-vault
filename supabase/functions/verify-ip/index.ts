import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return json({ error: "No autorizado" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", ""),
    );
    if (authErr || !user) return json({ error: "Token inválido" }, 401);

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
      ?? req.headers.get("x-real-ip")
      ?? "unknown";

    const ipHash = await hashIP(ip, Deno.env.get("IP_HASH_SALT") ?? "rv-salt");

    // 1 — IP baneada
    const { data: banned } = await supabase
      .from("banned_ips")
      .select("id")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    if (banned) {
      return json({
        blocked: true,
        reason: "ip_banned",
        message: "Esta dirección IP ha sido baneada permanentemente.",
      });
    }

    // 2 — Multi-cuenta: misma IP, distinto usuario
    const { data: other } = await supabase
      .from("perfiles")
      .select("id")
      .eq("ip_hash", ipHash)
      .neq("id", user.id)
      .maybeSingle();

    if (other) {
      // Registrar el intento y banear la IP directamente
      await supabase.from("banned_ips").upsert(
        { ip_hash: ipHash, motivo: `multi-cuenta detectada (uid: ${user.id})` },
        { onConflict: "ip_hash", ignoreDuplicates: true },
      );
      await supabase.auth.admin.signOut(user.id); // forzar logout server-side

      return json({
        blocked: true,
        reason: "multi_account",
        message:
          "Ya existe una cuenta asociada a esta dirección IP. Los intentos de crear múltiples cuentas resultan en un baneo permanente.",
      });
    }

    // 3 — VPN / proxy check (proxycheck.io, tier gratuito)
    if (ip !== "unknown") {
      const vpn = await checkVPN(ip);
      if (vpn) {
        return json({
          blocked: true,
          reason: "vpn_detected",
          message:
            "Se detectó el uso de VPN o proxy. Desactívalo para continuar.",
        });
      }
    }

    // Todo OK — guardar/actualizar ip_hash
    await supabase
      .from("perfiles")
      .update({ ip_hash: ipHash, ip_checked_at: new Date().toISOString() })
      .eq("id", user.id);

    return json({ blocked: false });
  } catch (err) {
    console.error(err);
    return json({ error: "Error interno" }, 500);
  }
});

// ── helpers ──────────────────────────────────────────────────────────────────

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

async function hashIP(ip: string, salt: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(ip + salt),
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function checkVPN(ip: string): Promise<boolean> {
  try {
    const res = await fetch(`https://proxycheck.io/v2/${ip}?vpn=1`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return false;
    const data = await res.json();
    const r = data[ip];
    return r?.proxy === "yes" || r?.type === "VPN" || r?.type === "TOR";
  } catch {
    return false; // fail-open: si la API falla, no bloqueamos
  }
}
