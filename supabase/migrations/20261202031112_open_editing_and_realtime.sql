/*
# Open editing to everyone and enable realtime updates

1. Plain-English summary
The owner asked to remove the administrator sign-in: every visitor can now edit
the site, and all edits are stored in the database. This migration widens the
write permissions from "authenticated only" (admin) to everyone, and adds all
content tables to the realtime publication so changes made by one visitor appear
immediately for everyone else without reloading.

2. Security changes
- GRANT INSERT/UPDATE/DELETE to anon on all content tables (previously
  authenticated only).
- Rewrite write policies TO anon, authenticated WITH CHECK/USING (true) — the
  site is intentionally shared and community-edited.
- Storage: allow anon to upload and delete photos in the news-photos bucket.
- Add site_texts, news, constitution_articles, quiz_questions, links to the
  supabase_realtime publication for instant updates.
*/

GRANT INSERT, UPDATE, DELETE ON site_texts, news, constitution_articles, quiz_questions, links TO anon;

DROP POLICY IF EXISTS "Admin write site_texts" ON site_texts;
DROP POLICY IF EXISTS "Admin update site_texts" ON site_texts;
DROP POLICY IF EXISTS "Admin delete site_texts" ON site_texts;
CREATE POLICY "Everyone inserts site_texts" ON site_texts FOR INSERT
TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Everyone updates site_texts" ON site_texts FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Everyone deletes site_texts" ON site_texts FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin insert news" ON news;
DROP POLICY IF EXISTS "Admin update news" ON news;
DROP POLICY IF EXISTS "Admin delete news" ON news;
CREATE POLICY "Everyone inserts news" ON news FOR INSERT
TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Everyone updates news" ON news FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Everyone deletes news" ON news FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin insert articles" ON constitution_articles;
DROP POLICY IF EXISTS "Admin update articles" ON constitution_articles;
DROP POLICY IF EXISTS "Admin delete articles" ON constitution_articles;
CREATE POLICY "Everyone inserts articles" ON constitution_articles FOR INSERT
TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Everyone updates articles" ON constitution_articles FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Everyone deletes articles" ON constitution_articles FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin insert quiz" ON quiz_questions;
DROP POLICY IF EXISTS "Admin update quiz" ON quiz_questions;
DROP POLICY IF EXISTS "Admin delete quiz" ON quiz_questions;
CREATE POLICY "Everyone inserts quiz" ON quiz_questions FOR INSERT
TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Everyone updates quiz" ON quiz_questions FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Everyone deletes quiz" ON quiz_questions FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin write links" ON links;
DROP POLICY IF EXISTS "Admin update links" ON links;
DROP POLICY IF EXISTS "Admin delete links" ON links;
CREATE POLICY "Everyone inserts links" ON links FOR INSERT
TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Everyone updates links" ON links FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Everyone deletes links" ON links FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin upload news photos" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete news photos" ON storage.objects;
CREATE POLICY "Everyone uploads news photos"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'news-photos');
CREATE POLICY "Everyone deletes news photos"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (bucket_id = 'news-photos');

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['site_texts', 'news', 'constitution_articles', 'quiz_questions', 'links']
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND tablename = t
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    END IF;
  END LOOP;
END $$;
