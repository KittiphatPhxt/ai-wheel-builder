import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLang } from '@/contexts/LanguageContext';
import { Trophy } from 'lucide-react';

interface Winner {
  id: string;
  display_name: string;
  prize_label: string;
  wheel: 'silver' | 'gold' | 'platinum';
}

export function WinnersTicker() {
  const { t } = useLang();
  const [winners, setWinners] = useState<Winner[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data } = await supabase
        .from('winners_feed')
        .select('id, display_name, prize_label, wheel')
        .order('created_at', { ascending: false })
        .limit(15);
      if (active && data) setWinners(data as Winner[]);
    };
    load();

    const channel = supabase
      .channel('winners-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'winners_feed' }, (payload) => {
        setWinners((prev) => [payload.new as Winner, ...prev].slice(0, 15));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'winners_feed' }, () => {
        // Admin reset: clear UI instantly
        setWinners([]);
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  if (winners.length === 0) return null;

  const tierColor = (w: string) =>
    w === 'gold' ? 'text-gold' : w === 'platinum' ? 'text-platinum' : 'text-silver';

  // Duplicate for seamless loop
  const items = [...winners, ...winners];

  return (
    <div className="border-y border-white/10 bg-card/40 backdrop-blur overflow-hidden">
      <div className="container flex items-center gap-4 py-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-warning shrink-0">
          <Trophy className="h-3.5 w-3.5" />
          LIVE
        </div>
        <div className="flex-1 overflow-hidden relative">
          <div className="ticker-track flex gap-8 whitespace-nowrap text-sm">
            {items.map((w, i) => (
              <span key={`${w.id}-${i}`} className="flex items-center gap-2">
                <span className="font-semibold">{w.display_name}</span>
                <span className="text-muted-foreground">{t('winners_won')}</span>
                <span className={`font-bold ${tierColor(w.wheel)}`}>{w.prize_label}</span>
                <span className="text-muted-foreground">·</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
