-- ============================================================
-- Forgot password -> email do, password dikh jaye (koi email link nahi)
-- Supabase Dashboard -> SQL Editor -> pura file paste karke Run karein.
-- ============================================================

-- 1) profiles mein password column (agar pehle se nahi hai)
alter table public.profiles add column if not exists password text not null default '';

-- 2) Email se password nikalne ka function (bina login ke bhi chalta hai)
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
  return v_pass;  -- null agar ye email nahi mila
end;
$$;

grant execute on function public.get_password(text) to anon, authenticated;
