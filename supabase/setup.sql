create table public.leads (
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
create table public.admins (email text primary key);
alter table public.leads enable row level security;
alter table public.admins enable row level security;
create policy own_row on public.admins for select to authenticated using (email = auth.jwt()->>'email');
create policy add_lead on public.leads for insert to anon, authenticated with check (status = 'new');
create policy admin_read on public.leads for select to authenticated using (exists (select 1 from public.admins));
create policy admin_edit on public.leads for update to authenticated using (exists (select 1 from public.admins));
grant insert on public.leads to anon, authenticated;
grant select, update on public.leads to authenticated;
grant select on public.admins to authenticated;
-- apna email daalein:
insert into public.admins values ('Mytrustedtrip@gmail.com');
