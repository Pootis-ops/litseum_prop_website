/*
# Administrator account helpers

1. Plain-English summary
The site keeps a single administrator. The first account created in the auth
system becomes THE administrator permanently; any later sign-up is ignored for
authorization. Two small helper functions let the site (even without a session)
know whether the admin account exists yet, and let write policies verify that
the current session belongs to that one administrator.

2. New functions
- public.admin_exists() -> boolean
  SECURITY DEFINER. True when at least one user exists. Executable by anon and
  authenticated so the site can decide between "create admin" and "sign in".
- public.is_site_admin() -> boolean
  SECURITY DEFINER. True when the current session's user is the first-created
  user (the administrator). Executable by authenticated only; used in RLS write
  policies.

3. Security changes
- All write policies on content tables now require is_site_admin() instead of
  just "any authenticated user", so extra accounts that somehow get created
  cannot edit anything.
- EXECUTE is revoked from PUBLIC on both functions to keep them explicit.

4. Notes
- No passwords or accounts are created in this migration; the admin account is
  created through the site's first-run screen using the normal auth flow.
*/

CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM auth.users);
$$;

CREATE OR REPLACE FUNCTION public.is_site_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    WHERE u.id = auth.uid()
      AND u.created_at = (SELECT MIN(created_at) FROM auth.users)
  );
$$;

REVOKE EXECUTE ON FUNCTION public.admin_exists() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.is_site_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_site_admin() TO authenticated;

-- Rewrite every write policy to require the one administrator.

DROP POLICY IF EXISTS "Admin inserts site_texts" ON site_texts;
CREATE POLICY "Admin inserts site_texts" ON site_texts FOR INSERT
TO authenticated WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin updates site_texts" ON site_texts;
CREATE POLICY "Admin updates site_texts" ON site_texts FOR UPDATE
TO authenticated USING (public.is_site_admin()) WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin deletes site_texts" ON site_texts;
CREATE POLICY "Admin deletes site_texts" ON site_texts FOR DELETE
TO authenticated USING (public.is_site_admin());

DROP POLICY IF EXISTS "Admin inserts news" ON news;
CREATE POLICY "Admin inserts news" ON news FOR INSERT
TO authenticated WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin updates news" ON news;
CREATE POLICY "Admin updates news" ON news FOR UPDATE
TO authenticated USING (public.is_site_admin()) WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin deletes news" ON news;
CREATE POLICY "Admin deletes news" ON news FOR DELETE
TO authenticated USING (public.is_site_admin());

DROP POLICY IF EXISTS "Admin inserts articles" ON constitution_articles;
CREATE POLICY "Admin inserts articles" ON constitution_articles FOR INSERT
TO authenticated WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin updates articles" ON constitution_articles;
CREATE POLICY "Admin updates articles" ON constitution_articles FOR UPDATE
TO authenticated USING (public.is_site_admin()) WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin deletes articles" ON constitution_articles;
CREATE POLICY "Admin deletes articles" ON constitution_articles FOR DELETE
TO authenticated USING (public.is_site_admin());

DROP POLICY IF EXISTS "Admin inserts quiz" ON quiz_questions;
CREATE POLICY "Admin inserts quiz" ON quiz_questions FOR INSERT
TO authenticated WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin updates quiz" ON quiz_questions;
CREATE POLICY "Admin updates quiz" ON quiz_questions FOR UPDATE
TO authenticated USING (public.is_site_admin()) WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin deletes quiz" ON quiz_questions;
CREATE POLICY "Admin deletes quiz" ON quiz_questions FOR DELETE
TO authenticated USING (public.is_site_admin());

DROP POLICY IF EXISTS "Admin inserts links" ON links;
CREATE POLICY "Admin inserts links" ON links FOR INSERT
TO authenticated WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin updates links" ON links;
CREATE POLICY "Admin updates links" ON links FOR UPDATE
TO authenticated USING (public.is_site_admin()) WITH CHECK (public.is_site_admin());
DROP POLICY IF EXISTS "Admin deletes links" ON links;
CREATE POLICY "Admin deletes links" ON links FOR DELETE
TO authenticated USING (public.is_site_admin());

DROP POLICY IF EXISTS "Admin uploads news photos" ON storage.objects;
CREATE POLICY "Admin uploads news photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'news-photos' AND public.is_site_admin());
DROP POLICY IF EXISTS "Admin deletes news photos" ON storage.objects;
CREATE POLICY "Admin deletes news photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'news-photos' AND public.is_site_admin());
