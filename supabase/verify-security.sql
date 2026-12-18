-- Read-only checks. Paste into Supabase > SQL Editor.

-- 1) RLS must be ON (rowsecurity = true)
select relname as table, relrowsecurity as rls_enabled from pg_class
where oid = 'public.prompts'::regclass;

-- 2) Expect exactly one policy: SELECT for anon. No INSERT / UPDATE / DELETE / ALL policies.
select policyname, cmd, roles::text, qual, with_check from pg_policies
where schemaname = 'public' and tablename = 'prompts';

-- OPTIONAL hardening (Supabase grants anon broad table privileges by default; RLS already blocks
-- writes through the API, but this removes the extra privileges too). Uncomment to apply:
-- revoke all on public.prompts from anon;
-- grant select on public.prompts to anon;
