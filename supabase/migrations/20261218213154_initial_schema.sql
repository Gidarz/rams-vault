-- ── Perfiles ─────────────────────────────────────────────────────────────────
create table if not exists perfiles (
  id              uuid primary key references auth.users on delete cascade,
  username        text not null,
  avatar_url      text,
  email           text,
  ip_hash         text,
  ip_checked_at   timestamptz,
  updated_at      timestamptz default now()
);

alter table perfiles enable row level security;

create policy "perfiles: lectura pública"
  on perfiles for select using (true);

create policy "perfiles: insertar propio"
  on perfiles for insert with check (auth.uid() = id);

create policy "perfiles: actualizar propio"
  on perfiles for update using (auth.uid() = id);

-- ── IPs baneadas (solo service role escribe, nadie lee vía cliente) ──────────
create table if not exists banned_ips (
  id         uuid primary key default gen_random_uuid(),
  ip_hash    text not null unique,
  motivo     text,
  created_at timestamptz default now()
);

alter table banned_ips enable row level security;
-- Sin políticas públicas → solo el service role (Edge Functions) puede operar

-- ── Sorteos ───────────────────────────────────────────────────────────────────
create table if not exists sorteos (
  id                uuid primary key default gen_random_uuid(),
  titulo            text not null,
  descripcion       text not null default '',
  premio            text not null,
  imagen_url        text,
  fecha_inicio      timestamptz not null,
  fecha_fin         timestamptz not null,
  max_participantes integer,
  estado            text not null default 'pendiente'
                      check (estado in ('pendiente','activo','cerrado','finalizado')),
  creado_por        uuid references auth.users on delete set null,
  created_at        timestamptz default now()
);

alter table sorteos enable row level security;

create policy "sorteos: lectura pública"
  on sorteos for select using (true);

create policy "sorteos: solo el creador puede modificar"
  on sorteos for update using (auth.uid() = creado_por);

-- ── Participantes ─────────────────────────────────────────────────────────────
create table if not exists participantes (
  id         uuid primary key default gen_random_uuid(),
  sorteo_id  uuid not null references sorteos on delete cascade,
  user_id    uuid not null references auth.users on delete cascade,
  created_at timestamptz default now(),
  unique (sorteo_id, user_id)
);

alter table participantes enable row level security;

create policy "participantes: lectura pública"
  on participantes for select using (true);

create policy "participantes: inscribirse autenticado"
  on participantes for insert with check (auth.uid() = user_id);

create policy "participantes: borrar propio"
  on participantes for delete using (auth.uid() = user_id);

-- ── Ganadores ─────────────────────────────────────────────────────────────────
create table if not exists ganadores (
  id         uuid primary key default gen_random_uuid(),
  sorteo_id  uuid not null references sorteos on delete cascade,
  user_id    uuid not null references auth.users on delete cascade,
  created_at timestamptz default now(),
  unique (sorteo_id)
);

alter table ganadores enable row level security;

create policy "ganadores: lectura pública"
  on ganadores for select using (true);

-- ── Función: elegir ganador al azar ──────────────────────────────────────────
create or replace function sortear_ganador(p_sorteo_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  v_ganador_id uuid;
begin
  if not exists (
    select 1 from sorteos where id = p_sorteo_id and estado in ('cerrado','activo')
  ) then
    raise exception 'El sorteo no está en estado válido';
  end if;

  select user_id into v_ganador_id
  from participantes
  where sorteo_id = p_sorteo_id
  order by random()
  limit 1;

  if v_ganador_id is null then
    raise exception 'No hay participantes';
  end if;

  insert into ganadores (sorteo_id, user_id)
  values (p_sorteo_id, v_ganador_id)
  on conflict (sorteo_id) do update set user_id = excluded.user_id;

  update sorteos set estado = 'finalizado' where id = p_sorteo_id;

  return v_ganador_id;
end;
$$;
