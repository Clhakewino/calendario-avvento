-- Tabella calendari
create table if not exists public.calendars (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  start_date date not null,
  end_date date not null,
  created_at timestamptz not null default now(),
  constraint valid_date_range check (end_date >= start_date)
);

-- Tabella giorni del calendario
create table if not exists public.calendar_days (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references public.calendars(id) on delete cascade,
  day_date date not null,
  message text,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (calendar_id, day_date)
);

-- Indici
create index if not exists idx_calendars_slug on public.calendars(slug);
create index if not exists idx_calendar_days_calendar_id on public.calendar_days(calendar_id);

-- Permessi espliciti per i ruoli anon e authenticated
grant usage on schema public to anon, authenticated;
grant all on public.calendars to anon, authenticated;
grant all on public.calendar_days to anon, authenticated;

-- RLS (Row Level Security) - accesso pubblico per creazione e condivisione tramite link univoco
alter table public.calendars enable row level security;
alter table public.calendar_days enable row level security;

create policy "Calendars are viewable by everyone"
  on public.calendars for select
  using (true);

create policy "Anyone can create calendars"
  on public.calendars for insert
  with check (true);

create policy "Calendar days are viewable by everyone"
  on public.calendar_days for select
  using (true);

create policy "Anyone can insert calendar days"
  on public.calendar_days for insert
  with check (true);

create policy "Anyone can update calendar days"
  on public.calendar_days for update
  using (true);

-- Storage bucket per le foto delle caselle
insert into storage.buckets (id, name, public)
values ('calendar-photos', 'calendar-photos', true)
on conflict (id) do nothing;

create policy "Public read access for calendar photos"
  on storage.objects for select
  using (bucket_id = 'calendar-photos');

create policy "Anyone can upload calendar photos"
  on storage.objects for insert
  with check (bucket_id = 'calendar-photos');
