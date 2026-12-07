create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  phone text not null,
  email text,
  service text not null,
  professional text not null,
  appointment_date date not null,
  appointment_time time not null,
  notes text,
  consent_given boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled', 'missed')),
  origin text not null default 'site',
  created_at timestamptz not null default now()
);

alter table public.appointments enable row level security;

grant insert on table public.appointments to anon;

drop policy if exists "Public can request appointments" on public.appointments;
create policy "Public can request appointments"
  on public.appointments
  for insert
  to anon
  with check (true);
