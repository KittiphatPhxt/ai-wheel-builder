
-- Drop the overly broad public SELECT policy and replace with a safer version.
-- Public buckets in Supabase already serve files by URL via the storage CDN,
-- so we don't need a permissive SELECT policy on storage.objects for that.
DROP POLICY IF EXISTS "Anyone read site thumbnails" ON storage.objects;

-- Owner can still SELECT their own thumbnails via the API for management.
CREATE POLICY "Owners read own site thumbnails" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'site-thumbnails' AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.has_role(auth.uid(), 'admin')
    )
  );
