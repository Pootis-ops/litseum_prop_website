/*
# Create LYCEUM HUB content tables

1. Plain-English summary
Builds the storage for an editable school portal. The site has one administrator
(who signs in with email/password) who can edit everything: texts, news posts,
Constitution articles, quiz questions, links and contact details. All visitors
without a session are "viewers" - they can only read.

2. New Tables
- `site_texts` — every editable text on the site, addressed by a stable key
  (e.g. "hero.title", "contacts.phone"). One row per text.
  - `key` (text, primary key)
  - `value` (text) — the current text
  - `updated_at` (timestamp)
- `news` — news posts created by the admin
  - `id` (uuid, primary key)
  - `title`, `body` (text)
  - `image_url` (text, nullable) — optional photo
  - `published` (boolean)
  - `created_at` (timestamp)
- `constitution_articles` — articles of the Constitution shown in the search list
  - `article_number` (int, primary key) — 1..155
  - `chapter_title` (text)
  - `paragraphs` (text) — one paragraph per line
  - `updated_at` (timestamp)
- `quiz_questions` — mini-test questions for the Constitution and OGP sections
  - `id` (uuid, primary key)
  - `section` (text) — 'constitution' or 'ogp'
  - `question` (text)
  - `options` (text) — one option per line
  - `correct_index` (int)
  - `created_at` (timestamp)
- `links` — editable hyperlinks (e.g. the map link, Lex.uz reference)
  - `key` (text, primary key)
  - `url` (text)
  - `updated_at` (timestamp)

3. Security
- RLS enabled on every table.
- Public read access (anyone can view the site content) via SELECT policies for
  anon + authenticated.
- Write access (INSERT / UPDATE / DELETE) restricted to authenticated users only
  (the administrator). There is no public sign-up flow, so only accounts created
  for the admin can write.
- Grants: SELECT for anon + authenticated; INSERT/UPDATE/DELETE for
  authenticated only.
*/

CREATE TABLE IF NOT EXISTS site_texts (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  image_url text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS constitution_articles (
  article_number int PRIMARY KEY CHECK (article_number >= 1 AND article_number <= 155),
  chapter_title text NOT NULL DEFAULT 'Дополнительные статьи',
  paragraphs text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL CHECK (section IN ('constitution', 'ogp')),
  question text NOT NULL,
  options text NOT NULL DEFAULT '',
  correct_index int NOT NULL DEFAULT 0 CHECK (correct_index >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS links (
  key text PRIMARY KEY,
  url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_texts ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE constitution_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE links ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON site_texts, news, constitution_articles, quiz_questions, links TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON site_texts, news, constitution_articles, quiz_questions, links TO authenticated;

DROP POLICY IF EXISTS "Public read site_texts" ON site_texts;
CREATE POLICY "Public read site_texts" ON site_texts FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin write site_texts" ON site_texts;
CREATE POLICY "Admin write site_texts" ON site_texts FOR INSERT
TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admin update site_texts" ON site_texts;
CREATE POLICY "Admin update site_texts" ON site_texts FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin delete site_texts" ON site_texts;
CREATE POLICY "Admin delete site_texts" ON site_texts FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Public read news" ON news;
CREATE POLICY "Public read news" ON news FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin insert news" ON news;
CREATE POLICY "Admin insert news" ON news FOR INSERT
TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admin update news" ON news;
CREATE POLICY "Admin update news" ON news FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin delete news" ON news;
CREATE POLICY "Admin delete news" ON news FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Public read articles" ON constitution_articles;
CREATE POLICY "Public read articles" ON constitution_articles FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin insert articles" ON constitution_articles;
CREATE POLICY "Admin insert articles" ON constitution_articles FOR INSERT
TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admin update articles" ON constitution_articles;
CREATE POLICY "Admin update articles" ON constitution_articles FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin delete articles" ON constitution_articles;
CREATE POLICY "Admin delete articles" ON constitution_articles FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Public read quiz" ON quiz_questions;
CREATE POLICY "Public read quiz" ON quiz_questions FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin insert quiz" ON quiz_questions;
CREATE POLICY "Admin insert quiz" ON quiz_questions FOR INSERT
TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admin update quiz" ON quiz_questions;
CREATE POLICY "Admin update quiz" ON quiz_questions FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin delete quiz" ON quiz_questions;
CREATE POLICY "Admin delete quiz" ON quiz_questions FOR DELETE
TO authenticated USING (true);

DROP POLICY IF EXISTS "Public read links" ON links;
CREATE POLICY "Public read links" ON links FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin write links" ON links;
CREATE POLICY "Admin write links" ON links FOR INSERT
TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admin update links" ON links;
CREATE POLICY "Admin update links" ON links FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Admin delete links" ON links;
CREATE POLICY "Admin delete links" ON links FOR DELETE
TO authenticated USING (true);
