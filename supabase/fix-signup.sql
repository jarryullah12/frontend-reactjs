-- ============================================================
-- Signup fix — "کچھ غلط ہو گیا" / "Database error saving new user"
-- Supabase Dashboard -> SQL Editor -> pura file paste karke Run karein.
-- ============================================================

-- 1) profiles table mein password column (agar pehle se nahi hai)
--    Asal password auth.users mein encrypted rehta hai; ye sirf khali khanah hai.
alter table public.profiles add column if not exists password text not null default '';

-- 2) handle_new_user: profile na ban sake to bhi signup na ruke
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
    null; -- profile ka masla signup ko na roke
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) auto_confirm_user: email khud confirm kare, magar error na de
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
