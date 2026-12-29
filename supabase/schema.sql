-- ============================================================
-- Ishaat DataHub — Supabase schema
-- Supabase Dashboard -> SQL Editor mein ye pura file ek baar run karein.
-- ============================================================

-- 1) Profiles (auth.users ke saath juda hua)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text,
  password text not null default '',
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists password text not null default '';

-- 2) Daak Amad (incoming post)
create table if not exists public.daak_amads (
  id bigint generated always as identity primary key,
  date text not null,
  maqam text not null,
  name text not null,
  detail text not null,
  file text,
  created_at timestamptz not null default now()
);

-- 3) Daak Rawangi (outgoing post)
create table if not exists public.daak_rawangis (
  id bigint generated always as identity primary key,
  rawangi_no text not null,
  date text not null,
  name text not null,
  file text,
  created_at timestamptz not null default now()
);

-- 4) Daftar Files
create table if not exists public.daftr_files (
  id bigint generated always as identity primary key,
  date text not null,
  file_name text not null,
  file text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Table privileges (yehi "permission denied for table ..." error rokte hain)
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table public.daak_amads to authenticated;
grant select, insert, update, delete on table public.daak_rawangis to authenticated;
grant select, insert, update, delete on table public.daftr_files to authenticated;
grant select, insert, update on table public.profiles to authenticated;

grant usage, select on all sequences in schema public to authenticated;

alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;

-- ------------------------------------------------------------
-- Row Level Security: sirf logged-in users data padh/likh sakte hain
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.daak_amads enable row level security;
alter table public.daak_rawangis enable row level security;
alter table public.daftr_files enable row level security;

drop policy if exists "profiles: apna record padho" on public.profiles;
create policy "profiles: apna record padho" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "profiles: apna record update karo" on public.profiles;
create policy "profiles: apna record update karo" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles: apna record banao" on public.profiles;
create policy "profiles: apna record banao" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "daak_amads: logged-in full access" on public.daak_amads;
create policy "daak_amads: logged-in full access" on public.daak_amads
  for all to authenticated using (true) with check (true);

drop policy if exists "daak_rawangis: logged-in full access" on public.daak_rawangis;
create policy "daak_rawangis: logged-in full access" on public.daak_rawangis
  for all to authenticated using (true) with check (true);

drop policy if exists "daftr_files: logged-in full access" on public.daftr_files;
create policy "daftr_files: logged-in full access" on public.daftr_files
  for all to authenticated using (true) with check (true);

-- ------------------------------------------------------------
-- Naya user bane to profile khud ban jaye
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    insert into public.profiles (id, name, email)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''), new.email)
    on conflict (id) do nothing;
  exception when others then
    null; -- profile na bane to bhi signup na ruke
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- Storage bucket: 'ishaat' (public read, logged-in upload)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('ishaat', 'ishaat', true)
on conflict (id) do nothing;

drop policy if exists "ishaat: sab padh sakte hain" on storage.objects;
create policy "ishaat: sab padh sakte hain" on storage.objects
  for select using (bucket_id = 'ishaat');

drop policy if exists "ishaat: logged-in upload" on storage.objects;
create policy "ishaat: logged-in upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'ishaat');

drop policy if exists "ishaat: logged-in delete" on storage.objects;
create policy "ishaat: logged-in delete" on storage.objects
  for delete to authenticated using (bucket_id = 'ishaat');

-- ------------------------------------------------------------
-- Auth fixes: email confirmation ke baghair signup + bina email link ke password reset
-- ------------------------------------------------------------
create extension if not exists pgcrypto with schema extensions;

create or replace function public.reset_password(p_email text, p_new_password text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
declare
  v_id uuid;
begin
  if p_new_password is null or length(p_new_password) < 6 then
    raise exception 'weak password';
  end if;

  select id into v_id from auth.users where lower(email) = lower(trim(p_email));
  if v_id is null then
    return false;
  end if;

  update auth.users
     set encrypted_password = crypt(p_new_password, gen_salt('bf')),
         updated_at = now()
   where id = v_id;

  return true;
end;
$$;

grant execute on function public.reset_password(text, text) to anon, authenticated;

create or replace function public.auto_confirm_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  begin
    update auth.users
       set email_confirmed_at = coalesce(email_confirmed_at, now())
     where id = new.id;
  exception when others then
    null;
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_auto_confirm on auth.users;
create trigger on_auth_user_auto_confirm
  after insert on auth.users
  for each row execute function public.auto_confirm_user();

-- Email se password nikalne ka function (forgot password page ke liye)
create or replace function public.get_password(p_email text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pass text;
begin
  select password into v_pass
    from public.profiles
   where lower(email) = lower(trim(p_email))
   limit 1;
  return v_pass;
end;
$$;

grant execute on function public.get_password(text) to anon, authenticated;

-- ------------------------------------------------------------
-- Signup bina email ke (koi confirmation email nahi jata)
-- ------------------------------------------------------------
create or replace function public.create_account(p_email text, p_password text, p_name text default '')
returns boolean
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
declare
  v_id uuid := gen_random_uuid();
  v_email text := lower(trim(p_email));
begin
  if p_password is null or length(p_password) < 6 then
    raise exception 'weak password';
  end if;

  if exists (select 1 from auth.users where lower(email) = v_email) then
    raise exception 'user already registered';
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_sent_at, last_sign_in_at,
    raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  )
  values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
    v_email, crypt(p_password, gen_salt('bf')),
    now(), now(), now(),
    jsonb_build_object('provider', 'email', 'providers', array['email']),
    jsonb_build_object('name', coalesce(p_name, '')),
    now(), now(),
    '', '', '', ''
  );

  insert into auth.identities (
    id, user_id, identity_data, provider, provider_id,
    last_sign_in_at, created_at, updated_at
  )
  values (
    gen_random_uuid(), v_id,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', v_id::text,
    now(), now(), now()
  );

  return true;
end;
$$;

grant execute on function public.create_account(text, text, text) to anon, authenticated;

-- PostgREST ka cache refresh karein taake function foran mile
notify pgrst, 'reload schema';
