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

    let fingerprint: string | null = null;
    try {
      const body = await req.json();
      fingerprint = body?.fingerprint ?? null;
    } catch { /* ok */ }

    const ipHash = ip !== "unknown" ? await hashIP(ip) : null;

    // 1 — Fingerprint baneado
    if (fingerprint) {
      const { data: bannedFP } = await supabase
        .from("banned_fingerprints")
        .select("id")
        .eq("fingerprint_id", fingerprint)
        .maybeSingle();

      if (bannedFP) {
        await supabase.auth.admin.signOut(user.id);
        return json({ blocked: true, reason: "device_banned", message: "Este dispositivo ha sido bloqueado permanentemente." });
      }
    }

    // 2 — IP baneada
    if (ipHash) {
      const { data: bannedIP } = await supabase
        .from("banned_ips")
        .select("id")
        .eq("ip_hash", ipHash)
        .maybeSingle();

      if (bannedIP) {
        await supabase.auth.admin.signOut(user.id);
        return json({ blocked: true, reason: "ip_banned", message: "Esta dirección IP ha sido bloqueada permanentemente." });
      }
    }

    // 3 — Multicuenta por fingerprint (mismo dispositivo, otra cuenta)
    if (fingerprint) {
      const { data: otherByFP } = await supabase
        .from("perfiles")
        .select("id")
        .eq("fingerprint_id", fingerprint)
        .neq("id", user.id)
        .maybeSingle();

      if (otherByFP) {
        // Banear fingerprint + IP
        await Promise.all([
          supabase.from("banned_fingerprints").upsert(
            { fingerprint_id: fingerprint, motivo: `multi-cuenta por fingerprint (uid: ${user.id})` },
            { onConflict: "fingerprint_id", ignoreDuplicates: true }
          ),
          ipHash && supabase.from("banned_ips").upsert(
            { ip_hash: ipHash, motivo: `multi-cuenta por fingerprint (uid: ${user.id})` },
            { onConflict: "ip_hash", ignoreDuplicates: true }
          ),
          supabase.auth.admin.signOut(user.id),
        ]);
        return json({ blocked: true, reason: "multi_account", message: "Ya existe una cuenta asociada a este dispositivo. Los intentos de crear múltiples cuentas resultan en un baneo permanente." });
      }
    }

    // 4 — Multicuenta por IP
    if (ipHash) {
      const { data: otherByIP } = await supabase
        .from("perfiles")
        .select("id")
        .eq("ip_hash", ipHash)
        .neq("id", user.id)
        .maybeSingle();

      if (otherByIP) {
        await Promise.all([
          supabase.from("banned_ips").upsert(
            { ip_hash: ipHash, motivo: `multi-cuenta por IP (uid: ${user.id})` },
            { onConflict: "ip_hash", ignoreDuplicates: true }
          ),
          fingerprint && supabase.from("banned_fingerprints").upsert(
            { fingerprint_id: fingerprint, motivo: `multi-cuenta por IP (uid: ${user.id})` },
            { onConflict: "fingerprint_id", ignoreDuplicates: true }
          ),
          supabase.auth.admin.signOut(user.id),
        ]);
        return json({ blocked: true, reason: "multi_account", message: "Ya existe una cuenta asociada a esta dirección IP. Los intentos de crear múltiples cuentas resultan en un baneo permanente." });
      }
    }

    // 5 — Rotación de IP: mismo fingerprint, > 3 IPs distintas en 24h
    if (fingerprint && ipHash) {
      const since = new Date(Date.now() - 86_400_000).toISOString();
      const { count } = await supabase
        .from("ip_history")
        .select("ip_hash", { count: "exact", head: true })
        .eq("fingerprint_id", fingerprint)
        .neq("ip_hash", ipHash)
        .gte("created_at", since);

      if ((count ?? 0) >= 3) {
        await Promise.all([
          supabase.from("banned_fingerprints").upsert(
            { fingerprint_id: fingerprint, motivo: `rotación de IP detectada: ${count} IPs en 24h` },
            { onConflict: "fingerprint_id", ignoreDuplicates: true }
          ),
          supabase.auth.admin.signOut(user.id),
        ]);
        return json({ blocked: true, reason: "ip_rotation", message: "Se detectó rotación de IP. El acceso ha sido bloqueado por actividad sospechosa." });
      }
    }

    // 6 — Detección VPN
    if (ip !== "unknown") {
      const isVPN = await detectVPN(ip);
      if (isVPN) {
        return json({ blocked: true, reason: "vpn_detected", message: "Se detectó el uso de VPN o proxy. Desactívalo para continuar." });
      }
    }

    // ✓ Todo OK — actualizar perfil con fingerprint + ip_hash + registrar en historial
    await Promise.all([
      supabase.from("perfiles").update({
        ip_hash: ipHash,
        ip_checked_at: new Date().toISOString(),
        ...(fingerprint ? { fingerprint_id: fingerprint } : {}),
      }).eq("id", user.id),
      fingerprint && ipHash && supabase.from("ip_history").insert({
        fingerprint_id: fingerprint,
        ip_hash: ipHash,
        user_id: user.id,
      }),
    ]);

    return json({ blocked: false });
  } catch (err) {
    console.error(err);
    return json({ error: "Error interno" }, 500);
  }
});

// ── helpers ───────────────────────────────────────────────────────────────────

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
