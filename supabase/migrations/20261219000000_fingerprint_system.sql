-- ── Fingerprint en perfiles ───────────────────────────────────────────────────
alter table perfiles add column if not exists fingerprint_id text;
create index if not exists idx_perfiles_fingerprint on perfiles(fingerprint_id);

-- ── Historial de IPs por fingerprint (detecta rotación de router) ─────────────
create table if not exists ip_history (
  id             uuid primary key default gen_random_uuid(),
  fingerprint_id text not null,
  ip_hash        text not null,
  user_id        uuid references auth.users on delete cascade,
  created_at     timestamptz default now()
);

alter table ip_history enable row level security;
-- Sin políticas públicas → solo service role (Edge Functions) puede escribir

create index if not exists idx_ip_history_fp_time
  on ip_history(fingerprint_id, created_at desc);

-- ── Fingerprints baneados ──────────────────────────────────────────────────────
create table if not exists banned_fingerprints (
  id             uuid primary key default gen_random_uuid(),
  fingerprint_id text not null unique,
  motivo         text,
  created_at     timestamptz default now()
);

alter table banned_fingerprints enable row level security;
-- Sin políticas públicas → solo service role
