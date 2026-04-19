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
    active.variant === 'warning' ? 'bg-warning/20 text-warning'
    : active.variant === 'success' ? 'bg-success/20 text-success'
    : active.variant === 'danger' ? 'bg-destructive/20 text-destructive'
    : 'bg-primary/15 text-primary';

  const message = lang === 'th' ? active.message_th : active.message_en;

  return (
    <div className={cn('bg-slate-950/95 shadow-[0_0_50px_rgba(103,63,255,0.18)]', variantCls)}>
      <div className="container flex items-center gap-3 py-3 text-sm">
        <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-current shrink-0">
          <Megaphone className="h-4 w-4" /> {lang === 'th' ? 'ประกาศ' : 'Ann'}
        </div>
        <div className="flex-1 min-w-0 overflow-hidden relative">
          <div className="announcement-track inline-flex items-center whitespace-nowrap text-sm font-medium">
            <span className="announcement-item">{message}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
