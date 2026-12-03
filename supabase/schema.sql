-- Tech Source CRM: database schema for Supabase (Postgres).
-- Run this whole file once in Supabase > SQL Editor. It is safe to run again.

create extension if not exists pgcrypto;

-- ---------- team ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'staff' check (role in ('owner','staff')),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

-- The first person to sign up becomes the owner and is active straight away.
-- Everyone after that is staff and waits for the owner's approval.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare first_user boolean;
begin
  select not exists (select 1 from public.profiles) into first_user;
  insert into public.profiles (id, email, full_name, role, active)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''),
          case when first_user then 'owner' else 'staff' end, first_user)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active);
$$;
create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active and role = 'owner');
$$;

-- An owner cannot block or demote themselves, so the CRM always keeps one owner.
create or replace function public.protect_own_profile()
returns trigger language plpgsql as $$
begin
  if old.id = auth.uid() and (new.role <> old.role or new.active <> old.active) then
    raise exception 'You cannot change your own role or access';
  end if;
  return new;
end $$;
drop trigger if exists protect_own_profile on public.profiles;
create trigger protect_own_profile before update on public.profiles
  for each row execute function public.protect_own_profile();

-- ---------- business tables ----------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  contact text, phone text, email text,
  origin text, destination text,
  mode text, load text,
  stage text not null default 'New',
  value numeric(14,2),
  source text,
  followup date,
  owner text,
  notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  contact text, phone text, email text,
  city text, gstin text, address text,
  terms text, rate text, notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  lr text not null,
  customer text,
  origin text, destination text,
  mode text,
  status text not null default 'Booked',
  vehicle text, driver text, driver_phone text, weight text,
  dispatch date, eta date,
  freight numeric(14,2),
  invoice text,
  notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null unique,
  date date,
  customer text, gstin text,
  lrs text, description text,
  amount numeric(14,2), other numeric(14,2),
  gst_rate text, gst_type text,
  due date,
  status text not null default 'Sent',
  received numeric(14,2),
  pay_ref text,
  notes text,
  total numeric(14,2),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row with id 'company': the details printed on every invoice.
create table if not exists public.settings (
  id text primary key,
  name text, gstin text, phone text, email text, address text,
  pan text, prefix text, bank text, terms text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Calls, tasks, meetings, notes and stage changes on a deal or customer.
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  parent_kind text not null check (parent_kind in ('leads','customers')),
  parent_id text not null,
  kind text not null default 'note',
  body text,
  due date,
  done boolean not null default false,
  author text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists activities_parent_idx on public.activities(parent_kind, parent_id);

alter table public.leads     add column if not exists tags text;
alter table public.customers add column if not exists tags text;

create index if not exists leads_stage_idx on public.leads(stage);
create index if not exists leads_followup_idx on public.leads(followup);
create index if not exists shipments_status_idx on public.shipments(status);
create index if not exists invoices_status_idx on public.invoices(status);

-- ---------- access rules (Row Level Security) ----------
alter table public.profiles  enable row level security;
alter table public.leads     enable row level security;
alter table public.customers enable row level security;
alter table public.shipments enable row level security;
alter table public.invoices  enable row level security;
alter table public.settings  enable row level security;
alter table public.activities enable row level security;

-- profiles: you can always see your own row; active members see the team; only the owner changes it.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_member());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- leads, customers, shipments, activities: every active team member can read, add, edit and delete.
do $$
declare t text;
begin
  foreach t in array array['leads','customers','shipments','activities'] loop
    execute format('drop policy if exists %I on public.%I', t||'_all', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_member()) with check (public.is_member())', t||'_all', t);
  end loop;
end $$;

-- invoices: every active member can read, create and edit; only the owner can delete.
drop policy if exists invoices_select on public.invoices;
create policy invoices_select on public.invoices for select to authenticated using (public.is_member());
drop policy if exists invoices_insert on public.invoices;
create policy invoices_insert on public.invoices for insert to authenticated with check (public.is_member());
drop policy if exists invoices_update on public.invoices;
create policy invoices_update on public.invoices for update to authenticated using (public.is_member()) with check (public.is_member());
drop policy if exists invoices_delete on public.invoices;
create policy invoices_delete on public.invoices for delete to authenticated using (public.is_owner());

-- settings: members read; only the owner writes.
drop policy if exists settings_select on public.settings;
create policy settings_select on public.settings for select to authenticated using (public.is_member());
drop policy if exists settings_insert on public.settings;
create policy settings_insert on public.settings for insert to authenticated with check (public.is_owner());
drop policy if exists settings_update on public.settings;
create policy settings_update on public.settings for update to authenticated using (public.is_owner()) with check (public.is_owner());

-- Table access for signed-in users. The policies above decide which rows they actually get.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.leads, public.customers, public.shipments, public.invoices, public.activities to authenticated;
grant select, insert, update on public.settings to authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.is_member(), public.is_owner() to authenticated;

-- Signed-out visitors get nothing.
revoke all on public.profiles, public.leads, public.customers, public.shipments, public.invoices, public.settings, public.activities from anon;

-- ---------- live updates ----------
do $$
declare t text;
begin
  foreach t in array array['profiles','leads','customers','shipments','invoices','settings','activities'] loop
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------- billing upgrade: line items, payment history, expenses ----------
alter table public.invoices add column if not exists items jsonb;
alter table public.invoices add column if not exists payments jsonb;

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  date date,
  category text,
  amount numeric(14,2),
  paid_to text, mode text, ref text, vehicle text, notes text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists expenses_date_idx on public.expenses(date);
alter table public.expenses enable row level security;
drop policy if exists expenses_all on public.expenses;
create policy expenses_all on public.expenses for all to authenticated using (public.is_member()) with check (public.is_member());
grant select, insert, update, delete on public.expenses to authenticated;
revoke all on public.expenses from anon;
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='expenses') then
    alter publication supabase_realtime add table public.expenses;
  end if;
end $$;
