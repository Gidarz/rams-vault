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

  const isVPN = ip !== "unknown" ? await checkVPN(ip) : false;

  return new Response(JSON.stringify({ isVPN, ip }), {
    headers: { ...CORS, "Content-Type": "application/json" },
  });
});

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
    return false;
  }
}
