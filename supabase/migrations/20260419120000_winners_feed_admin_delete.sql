-- Allow admins to delete winners_feed rows (required for "ล้าง Live Feed" in Admin).
-- Previously only SELECT + INSERT existed, so client DELETE matched 0 rows under RLS.

CREATE POLICY "Admins delete winners feed"
  ON public.winners_feed
  FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));
