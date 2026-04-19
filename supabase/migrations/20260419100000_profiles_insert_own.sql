-- Allow authenticated users to insert their own profile row (recovery if signup trigger missed)
CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);
