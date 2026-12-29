-- ============================================================
-- Signup bina kisi email ke (email rate limit / "بہت زیادہ کوششیں" ka hal)
-- Supabase Dashboard -> SQL Editor -> pura file paste karke Run karein.
-- ============================================================

create extension if not exists pgcrypto with schema extensions;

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
