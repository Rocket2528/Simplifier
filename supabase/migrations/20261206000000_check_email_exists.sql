-- Secure server-side email existence check for email-first auth flow.
-- Restricted strictly to service_role (invoked only from Edge Functions).

create or replace function public.check_email_exists(target_email text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users
    where lower(email) = lower(trim(target_email))
      and deleted_at is null
  );
$$;

revoke all on function public.check_email_exists(text) from public, anon, authenticated;
grant execute on function public.check_email_exists(text) to service_role;
