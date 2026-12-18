-- Habilitar extensión para UUIDs
create extension if not exists "pgcrypto";

-- ── Perfiles (sincronizado desde Discord OAuth) ──────────────────────────
create table if not exists perfiles (
  id              uuid primary key references auth.users on delete cascade,
  discord_id      text not null,
  discord_username text not null,
  discord_avatar  text,
  updated_at      timestamptz default now()
);

alter table perfiles enable row level security;

create policy "perfiles: lectura pública"
  on perfiles for select using (true);

create policy "perfiles: solo el dueño puede actualizar"
  on perfiles for insert with check (auth.uid() = id);

create policy "perfiles: update propio"
  on perfiles for update using (auth.uid() = id);

-- ── Sorteos ───────────────────────────────────────────────────────────────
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

-- ── Participantes ─────────────────────────────────────────────────────────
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

create policy "participantes: inscribirse si está autenticado"
  on participantes for insert with check (auth.uid() = user_id);

create policy "participantes: solo el dueño puede borrarse"
  on participantes for delete using (auth.uid() = user_id);

-- ── Ganadores ─────────────────────────────────────────────────────────────
create table if not exists ganadores (
  id         uuid primary key default gen_random_uuid(),
  sorteo_id  uuid not null references sorteos on delete cascade,
  user_id    uuid not null references auth.users on delete cascade,
  created_at timestamptz default now(),
  unique (sorteo_id)  -- un solo ganador por sorteo
);

alter table ganadores enable row level security;

create policy "ganadores: lectura pública"
  on ganadores for select using (true);

-- ── Función para seleccionar ganador al azar ──────────────────────────────
create or replace function sortear_ganador(p_sorteo_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  v_ganador_id uuid;
begin
  -- Verificar que el sorteo existe y está cerrado
  if not exists (
    select 1 from sorteos where id = p_sorteo_id and estado in ('cerrado','activo')
  ) then
    raise exception 'El sorteo no está en estado válido para sortear';
  end if;

  -- Elegir ganador aleatorio
  select user_id into v_ganador_id
  from participantes
  where sorteo_id = p_sorteo_id
  order by random()
  limit 1;

  if v_ganador_id is null then
    raise exception 'No hay participantes en este sorteo';
  end if;

  -- Insertar ganador
  insert into ganadores (sorteo_id, user_id)
  values (p_sorteo_id, v_ganador_id)
  on conflict (sorteo_id) do update set user_id = excluded.user_id;

  -- Marcar sorteo como finalizado
  update sorteos set estado = 'finalizado' where id = p_sorteo_id;

  return v_ganador_id;
end;
$$;
