-- My Trusted Trip database. Paste the whole file into Supabase > SQL Editor and click Run.
-- Safe to run again (existing enquiries are not deleted).
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 100),
  phone text not null check (length(phone) between 10 and 20),
  destination text, dates text, travellers text, pickup text,
  senior boolean default false,
  message text check (length(message) <= 2000),
  page text,
  status text not null default 'new' check (status in ('new','called','booked','closed'))
);
create table if not exists public.admins (email text primary key);
alter table public.admins add column if not exists role text not null default 'owner' check (role in ('owner','staff'));

create table if not exists public.quotes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 100),
  phone text,
  total numeric not null check (total >= 0),
  data jsonb not null,
  status text not null default 'draft' check (status in ('draft','sent','booked','cancelled'))
);
create table if not exists public.site_packages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  title text not null check (length(title) between 1 and 100),
  duration text not null check (length(duration) <= 30),
  price numeric check (price >= 0),
  cities text not null,
  points text not null check (length(points) <= 1000),
  published boolean not null default false
);
create table if not exists public.settings (id int primary key check (id = 1), rates jsonb not null);

-- team check (email is case-insensitive)
create or replace function public.is_team() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where lower(email) = lower(auth.jwt()->>'email')) $$;
create or replace function public.is_owner() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where lower(email) = lower(auth.jwt()->>'email') and role = 'owner') $$;

alter table public.leads enable row level security;
alter table public.admins enable row level security;
alter table public.quotes enable row level security;
alter table public.site_packages enable row level security;
alter table public.settings enable row level security;

drop policy if exists own_row on public.admins;
drop policy if exists add_lead on public.leads;
drop policy if exists admin_read on public.leads;
drop policy if exists admin_edit on public.leads;
drop policy if exists team_all on public.quotes;
drop policy if exists team_all on public.site_packages;
drop policy if exists public_read on public.site_packages;
drop policy if exists team_read on public.settings;
drop policy if exists owner_write on public.settings;

create policy own_row on public.admins for select to authenticated using (lower(email) = lower(auth.jwt()->>'email'));
create policy add_lead on public.leads for insert to anon, authenticated with check (status = 'new');
create policy admin_read on public.leads for select to authenticated using (public.is_team());
create policy admin_edit on public.leads for update to authenticated using (public.is_team());
create policy team_all on public.quotes for all to authenticated using (public.is_team()) with check (public.is_team());
create policy team_all on public.site_packages for all to authenticated using (public.is_team()) with check (public.is_team());
create policy public_read on public.site_packages for select to anon using (published);
create policy team_read on public.settings for select to authenticated using (public.is_team());
create policy owner_write on public.settings for all to authenticated using (public.is_owner()) with check (public.is_owner());

grant insert on public.leads to anon, authenticated;
grant select, update on public.leads to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.quotes, public.site_packages to authenticated;
grant select on public.site_packages to anon;
grant select, insert, update on public.settings to authenticated;

-- put your own email here (owner):
insert into public.admins (email, role) values ('mytrustedtrip@gmail.com','owner') on conflict do nothing;
-- to add staff: insert into public.admins (email, role) values ('staff@example.com','staff');

-- visitor history: anyone can add a row, only the team can read
create table if not exists public.visits (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor text not null check (length(visitor) <= 40),
  page text not null check (length(page) <= 200),
  source text check (length(source) <= 100),
  device text check (length(device) <= 20)
);
create index if not exists visits_created on public.visits (created_at desc);
alter table public.visits enable row level security;
drop policy if exists add_visit on public.visits;
drop policy if exists team_read on public.visits;
create policy add_visit on public.visits for insert to anon, authenticated with check (created_at > now() - interval '5 minutes' and created_at < now() + interval '5 minutes');
create policy team_read on public.visits for select to authenticated using (public.is_team());
grant insert on public.visits to anon, authenticated;
grant select on public.visits to authenticated;

-- package PDFs: a link with a random file name; only the team can upload
insert into storage.buckets (id, name, public) values ('quote-pdfs', 'quote-pdfs', true) on conflict do nothing;
drop policy if exists team_upload_pdf on storage.objects;
create policy team_upload_pdf on storage.objects for insert to authenticated with check (bucket_id = 'quote-pdfs' and public.is_team());
