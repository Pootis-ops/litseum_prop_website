/*
# Create news-photos storage bucket

1. Plain-English summary
Creates a public storage bucket named "news-photos" so the administrator can
attach photos to news posts. Anyone can view the photos (the site is public),
but only a signed-in administrator can upload.

2. Changes
- New storage bucket: news-photos (public read).
- Storage policies: public SELECT, authenticated INSERT/DELETE.

3. Security
- Upload and delete restricted to authenticated users (the admin).
- Read open to everyone, which is required for photos to display on the site.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('news-photos', 'news-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read news photos" ON storage.objects;
CREATE POLICY "Public read news photos"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'news-photos');

DROP POLICY IF EXISTS "Admin upload news photos" ON storage.objects;
CREATE POLICY "Admin upload news photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'news-photos');

DROP POLICY IF EXISTS "Admin delete news photos" ON storage.objects;
CREATE POLICY "Admin delete news photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'news-photos');
