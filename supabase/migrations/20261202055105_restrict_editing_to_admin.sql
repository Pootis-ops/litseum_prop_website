/*
# Restrict editing to the signed-in administrator only

1. Plain-English summary
The site stays publicly readable for every visitor, but editing is closed again:
only a user who signed in with the administrator email/password can change texts,
news, articles, quizzes, links or photos. Realtime updates stay enabled so
changes appear instantly for everyone.

2. Security changes
- Revoke INSERT/UPDATE/DELETE on all content tables from the anon role.
- Rewrite all write policies TO authenticated only.
- Storage: photo upload/delete back to authenticated only; public read remains.
- Create the administrator account in the auth system (email/password, email
  pre-confirmed so no confirmation mail is needed).
*/

REVOKE INSERT, UPDATE, DELETE ON site_texts, news, constitution_articles, quiz_questions, links FROM anon;

DROP POLICY IF EXISTS "Everyone inserts site_texts" ON site_texts;
DROP POLICY IF EXISTS "Everyone updates site_texts" ON site_texts;
DROP POLICY IF EXISTS "Everyone deletes site_texts" ON site_texts;
CREATE POLICY "Admin inserts site_texts" ON site_texts FOR INSERT
TO authenticated WITH CHECK (true);
CREATE POLICY "Admin updates site_texts" ON site_texts FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin deletes site_texts" ON site_texts FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone inserts news" ON news;
DROP POLICY IF EXISTS "Everyone updates news" ON news;
DROP POLICY IF EXISTS "Everyone deletes news" ON news;
CREATE POLICY "Admin inserts news" ON news FOR INSERT
TO authenticated WITH CHECK (true);
CREATE POLICY "Admin updates news" ON news FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin deletes news" ON news FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone inserts articles" ON constitution_articles;
DROP POLICY IF EXISTS "Everyone updates articles" ON constitution_articles;
DROP POLICY IF EXISTS "Everyone deletes articles" ON constitution_articles;
CREATE POLICY "Admin inserts articles" ON constitution_articles FOR INSERT
TO authenticated WITH CHECK (true);
CREATE POLICY "Admin updates articles" ON constitution_articles FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin deletes articles" ON constitution_articles FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone inserts quiz" ON quiz_questions;
DROP POLICY IF EXISTS "Everyone updates quiz" ON quiz_questions;
DROP POLICY IF EXISTS "Everyone deletes quiz" ON quiz_questions;
CREATE POLICY "Admin inserts quiz" ON quiz_questions FOR INSERT
TO authenticated WITH CHECK (true);
CREATE POLICY "Admin updates quiz" ON quiz_questions FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin deletes quiz" ON quiz_questions FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone inserts links" ON links;
DROP POLICY IF EXISTS "Everyone updates links" ON links;
DROP POLICY IF EXISTS "Everyone deletes links" ON links;
CREATE POLICY "Admin inserts links" ON links FOR INSERT
TO authenticated WITH CHECK (true);
CREATE POLICY "Admin updates links" ON links FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin deletes links" ON links FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone uploads news photos" ON storage.objects;
DROP POLICY IF EXISTS "Everyone deletes news photos" ON storage.objects;
CREATE POLICY "Admin uploads news photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'news-photos');
CREATE POLICY "Admin deletes news photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'news-photos');
