
-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.wheel_type AS ENUM ('silver', 'gold', 'platinum');
CREATE TYPE public.topup_status AS ENUM ('pending', 'ai_verified', 'approved', 'rejected');
CREATE TYPE public.builder_mode AS ENUM ('chat', 'vision');

-- ============================================================
-- HELPER: updated_at trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  points INTEGER NOT NULL DEFAULT 150,
  silver_tickets INTEGER NOT NULL DEFAULT 1,
  gold_tickets INTEGER NOT NULL DEFAULT 0,
  platinum_tickets INTEGER NOT NULL DEFAULT 0,
  last_silver_spin_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- USER ROLES (separate table — never on profiles)
-- ============================================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checks (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- ============================================================
-- SITES (AI-generated websites)
-- ============================================================
CREATE TABLE public.sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled Site',
  description TEXT,
  html TEXT NOT NULL,
  mode builder_mode NOT NULL DEFAULT 'chat',
  thumbnail_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_sites_updated_at
BEFORE UPDATE ON public.sites
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_sites_user ON public.sites(user_id);

-- ============================================================
-- TOPUP REQUESTS
-- ============================================================
CREATE TABLE public.topup_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  package_id TEXT NOT NULL, -- 'p149' | 'p399' | 'p990'
  amount_thb INTEGER NOT NULL,
  points_awarded INTEGER NOT NULL DEFAULT 0,
  gold_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  platinum_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  slip_url TEXT,
  ai_verification JSONB, -- { detected_amount, detected_receiver, detected_date, confidence, notes }
  status topup_status NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.topup_requests ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_topup_updated_at
BEFORE UPDATE ON public.topup_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_topup_user ON public.topup_requests(user_id);
CREATE INDEX idx_topup_status ON public.topup_requests(status);

-- ============================================================
-- WHEEL SPINS
-- ============================================================
CREATE TABLE public.wheel_spins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wheel wheel_type NOT NULL,
  prize_label TEXT NOT NULL,
  points_awarded INTEGER NOT NULL DEFAULT 0,
  silver_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  gold_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  platinum_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wheel_spins ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_wheel_user ON public.wheel_spins(user_id);

-- ============================================================
-- INVENTORY
-- ============================================================
CREATE TABLE public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, -- 'reward' | 'badge' | 'voucher'
  item_label TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_inventory_user ON public.inventory(user_id);

-- ============================================================
-- WINNERS FEED (public scrolling ticker)
-- ============================================================
CREATE TABLE public.winners_feed (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name TEXT NOT NULL,
  wheel wheel_type NOT NULL,
  prize_label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.winners_feed ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_winners_created ON public.winners_feed(created_at DESC);

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- profiles
CREATE POLICY "Users view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users update own profile basics" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins update any profile" ON public.profiles
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- user_roles
CREATE POLICY "Users view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- sites
CREATE POLICY "View own or public sites" ON public.sites
  FOR SELECT USING (auth.uid() = user_id OR is_public = TRUE OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Insert own sites" ON public.sites
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Update own sites" ON public.sites
  FOR UPDATE USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Delete own sites" ON public.sites
  FOR DELETE USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- topup_requests
CREATE POLICY "View own topups" ON public.topup_requests
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Create own topups" ON public.topup_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "User update own pending topups" ON public.topup_requests
  FOR UPDATE USING (auth.uid() = user_id AND status IN ('pending','ai_verified'));
CREATE POLICY "Admins manage topups" ON public.topup_requests
  FOR ALL USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- wheel_spins
CREATE POLICY "View own spins" ON public.wheel_spins
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Insert own spins" ON public.wheel_spins
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- inventory
CREATE POLICY "View own inventory" ON public.inventory
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Insert own inventory" ON public.inventory
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- winners_feed (public read)
CREATE POLICY "Anyone view winners feed" ON public.winners_feed
  FOR SELECT USING (TRUE);
CREATE POLICY "Authenticated insert winners feed" ON public.winners_feed
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================
-- SIGNUP TRIGGER: create profile + grant 150 bonus + admin seed
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, points, silver_tickets)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1)),
    150,
    1
  );

  -- Grant default user role
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user')
    ON CONFLICT (user_id, role) DO NOTHING;

  -- Auto-promote admin
  IF lower(NEW.email) = 'kittiphat.pnk@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
      ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
INSERT INTO storage.buckets (id, name, public) VALUES
  ('slips', 'slips', false),
  ('site-thumbnails', 'site-thumbnails', true),
  ('scanner-uploads', 'scanner-uploads', false)
ON CONFLICT (id) DO NOTHING;

-- slips: owner + admin only
CREATE POLICY "Users upload own slips" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'slips' AND auth.uid()::text = (storage.foldername(name))[1]
  );
CREATE POLICY "Users read own slips" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'slips' AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.has_role(auth.uid(), 'admin')
    )
  );

-- site-thumbnails: public read, owner write
CREATE POLICY "Anyone read site thumbnails" ON storage.objects
  FOR SELECT USING (bucket_id = 'site-thumbnails');
CREATE POLICY "Users upload own site thumbnails" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'site-thumbnails' AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- scanner-uploads: owner read/write only
CREATE POLICY "Users upload own scanner files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'scanner-uploads' AND auth.uid()::text = (storage.foldername(name))[1]
  );
CREATE POLICY "Users read own scanner files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'scanner-uploads' AND auth.uid()::text = (storage.foldername(name))[1]
  );
