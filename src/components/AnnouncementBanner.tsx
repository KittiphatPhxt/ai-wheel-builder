import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLang } from '@/contexts/LanguageContext';
import { Megaphone, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Announcement {
  id: string;
  message_th: string;
  message_en: string;
  variant: string;
  is_active: boolean;
  created_at: string;
}

const DISMISS_KEY = 'announcement-dismissed';

export function AnnouncementBanner() {
  const { lang } = useLang();
  const [active, setActive] = useState<Announcement | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(() => localStorage.getItem(DISMISS_KEY));

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (alive) setActive((data as Announcement) ?? null);
    };
    load();
    const ch = supabase
      .channel('announcements-banner')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, load)
      .subscribe();
    return () => { alive = false; supabase.removeChannel(ch); };
  }, []);

  if (!active || dismissed === active.id) return null;

  const variantCls =
    active.variant === 'warning' ? 'bg-warning/15 text-warning border-warning/30'
    : active.variant === 'success' ? 'bg-success/15 text-success border-success/30'
    : active.variant === 'danger' ? 'bg-destructive/15 text-destructive border-destructive/30'
    : 'bg-primary/10 text-primary-glow border-primary/25';

  const dismiss = () => {
    setDismissed(active.id);
    localStorage.setItem(DISMISS_KEY, active.id);
  };

  const message = lang === 'th' ? active.message_th : active.message_en;

  return (
    <div className={cn('border-y backdrop-blur-md', variantCls)}>
      <div className="container flex items-center gap-3 py-2 text-sm">
        <Megaphone className="h-4 w-4 shrink-0" />
        <p className="flex-1 truncate font-medium">{message}</p>
        <button onClick={dismiss} className="opacity-60 hover:opacity-100 shrink-0" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
