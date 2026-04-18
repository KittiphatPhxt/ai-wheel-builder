-- 1. WHEEL PRIZES (editable odds)
CREATE TABLE public.wheel_prizes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wheel public.wheel_type NOT NULL,
  label TEXT NOT NULL,
  weight INTEGER NOT NULL DEFAULT 1 CHECK (weight >= 0),
  points_awarded INTEGER NOT NULL DEFAULT 0,
  silver_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  gold_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  platinum_tickets_awarded INTEGER NOT NULL DEFAULT 0,
  is_jackpot BOOLEAN NOT NULL DEFAULT false,
  color TEXT NOT NULL DEFAULT '#7c3aed',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_wheel_prizes_wheel ON public.wheel_prizes(wheel, sort_order);

ALTER TABLE public.wheel_prizes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone view wheel prizes"
  ON public.wheel_prizes FOR SELECT USING (true);
CREATE POLICY "Admins manage wheel prizes"
  ON public.wheel_prizes FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_wheel_prizes_updated
  BEFORE UPDATE ON public.wheel_prizes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed prizes (balanced for long-term profitability)
INSERT INTO public.wheel_prizes (wheel, label, weight, points_awarded, silver_tickets_awarded, gold_tickets_awarded, platinum_tickets_awarded, is_jackpot, color, sort_order) VALUES
  -- SILVER (free daily) — small rewards, occasional gold
  ('silver', '+10 pts',   40, 10, 0, 0, 0, false, '#94a3b8', 0),
  ('silver', '+25 pts',   25, 25, 0, 0, 0, false, '#cbd5e1', 1),
  ('silver', '+50 pts',   15, 50, 0, 0, 0, false, '#e2e8f0', 2),
  ('silver', 'Try again', 12,  0, 0, 0, 0, false, '#475569', 3),
  ('silver', '+100 pts',   6, 100, 0, 0, 0, false, '#facc15', 4),
  ('silver', '+1 Gold',    2,   0, 0, 1, 0, true,  '#f59e0b', 5),
  -- GOLD (paid)
  ('gold', '+50 pts',   30,  50, 0, 0, 0, false, '#cbd5e1', 0),
  ('gold', '+150 pts',  25, 150, 0, 0, 0, false, '#facc15', 1),
  ('gold', '+300 pts',  18, 300, 0, 0, 0, false, '#f59e0b', 2),
  ('gold', '+1 Silver', 12,   0, 1, 0, 0, false, '#94a3b8', 3),
  ('gold', '+500 pts',   8, 500, 0, 0, 0, false, '#fbbf24', 4),
  ('gold', '+1 Gold',    5,   0, 0, 1, 0, false, '#f97316', 5),
  ('gold', '+1 Platinum',2,   0, 0, 0, 1, true,  '#a855f7', 6),
  -- PLATINUM (premium)
  ('platinum', '+500 pts',     30,  500, 0, 0, 0, false, '#cbd5e1', 0),
  ('platinum', '+1500 pts',    25, 1500, 0, 0, 0, false, '#facc15', 1),
  ('platinum', '+3000 pts',    18, 3000, 0, 0, 0, false, '#f59e0b', 2),
  ('platinum', '+1 Gold',      12,    0, 0, 1, 0, false, '#f97316', 3),
  ('platinum', '+5000 pts',     8, 5000, 0, 0, 0, false, '#a855f7', 4),
  ('platinum', '+2 Platinum',   5,    0, 0, 0, 2, false, '#c084fc', 5),
  ('platinum', 'JACKPOT 25k',   2,25000, 0, 0, 1, true,  '#e879f9', 6);

-- 2. ANNOUNCEMENTS (global banner)
CREATE TABLE public.announcements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_th TEXT NOT NULL,
  message_en TEXT NOT NULL,
  variant TEXT NOT NULL DEFAULT 'info',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_announcements_active ON public.announcements(is_active, created_at DESC);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone view active announcements"
  ON public.announcements FOR SELECT USING (is_active = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage announcements"
  ON public.announcements FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_announcements_updated
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. SLIP HASHES (duplicate detection)
CREATE TABLE public.slip_hashes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hash TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL,
  topup_request_id UUID,
  amount_thb INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_slip_hashes_user ON public.slip_hashes(user_id);

ALTER TABLE public.slip_hashes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view slip hashes"
  ON public.slip_hashes FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
-- inserts happen from the verify-slip edge function via service role; no client policy needed

-- 4. TOPUP auto-credit fields
ALTER TABLE public.topup_requests
  ADD COLUMN IF NOT EXISTS slip_hash TEXT,
  ADD COLUMN IF NOT EXISTS auto_credited BOOLEAN NOT NULL DEFAULT false;

-- 5. SITES publish field
ALTER TABLE public.sites
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- Enable realtime for live UX updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.winners_feed;
ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements;
ALTER PUBLICATION supabase_realtime ADD TABLE public.topup_requests;