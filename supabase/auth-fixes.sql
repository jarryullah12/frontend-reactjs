-- ============================================================
-- Auth fixes — email confirmation ke baghair signup aur password reset
-- Supabase Dashboard -> SQL Editor -> pura file paste karke Run karein.
-- ============================================================

-- 1) Bina email link ke password reset: email + naya password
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

-- 2) Naya user bane to email khud confirm ho jaye (koi confirmation email nahi)
create or replace function public.auto_confirm_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  update auth.users
     set email_confirmed_at = coalesce(email_confirmed_at, now())
   where id = new.id;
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
