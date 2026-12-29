-- ============================================================
-- "permission denied for table daak_amads" (ya kisi bhi table) ka ilaaj
-- Supabase Dashboard -> SQL Editor -> ye pura file paste karke Run karein.
-- ============================================================

-- 1) Schema aur tables par privileges (yehi "permission denied" deta hai)
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table public.daak_amads to authenticated;
grant select, insert, update, delete on table public.daak_rawangis to authenticated;
grant select, insert, update, delete on table public.daftr_files to authenticated;
grant select, insert, update on table public.profiles to authenticated;

-- id bigint generated always as identity ke liye sequences
grant usage, select on all sequences in schema public to authenticated;

-- aage jo nayi tables banengi unke liye bhi
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;

-- 2) RLS on (agar pehle se on hai to koi harj nahi)
alter table public.profiles enable row level security;
alter table public.daak_amads enable row level security;
alter table public.daak_rawangis enable row level security;
alter table public.daftr_files enable row level security;

-- 3) Policies dobara bana dete hain (purani hain to replace ho jayengi)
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

-- 4) Check: dono queries ka natija aana chahiye
select tablename, rowsecurity from pg_tables where schemaname = 'public';
select tablename, policyname, cmd, roles from pg_policies where schemaname = 'public';
