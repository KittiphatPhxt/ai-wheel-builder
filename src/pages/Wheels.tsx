import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Disc3, Loader2, Trophy, Coins, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type WheelTier = 'silver' | 'gold' | 'platinum';

interface Prize {
  label: string;
  points?: number;
  silver?: number;
  gold?: number;
  platinum?: number;
  weight: number;
  color: string;
}

const PRIZES: Record<WheelTier, Prize[]> = {
  silver: [
    { label: '+10 pts', points: 10, weight: 30, color: '#94a3b8' },
    { label: '+25 pts', points: 25, weight: 25, color: '#cbd5e1' },
    { label: '+50 pts', points: 50, weight: 18, color: '#a3e635' },
    { label: '+100 pts', points: 100, weight: 12, color: '#22d3ee' },
    { label: '+200 pts', points: 200, weight: 8, color: '#a855f7' },
    { label: '+1 Silver Ticket', silver: 1, weight: 5, color: '#e2e8f0' },
    { label: '+1 Gold Ticket', gold: 1, weight: 2, color: '#f59e0b' },
  ],
  gold: [
    { label: '+100 pts', points: 100, weight: 25, color: '#a855f7' },
    { label: '+250 pts', points: 250, weight: 25, color: '#22d3ee' },
    { label: '+500 pts', points: 500, weight: 20, color: '#fbbf24' },
    { label: '+1,000 pts', points: 1000, weight: 15, color: '#f59e0b' },
    { label: '+2 Gold Tickets', gold: 2, weight: 10, color: '#fcd34d' },
    { label: '+1 Platinum Ticket', platinum: 1, weight: 5, color: '#c084fc' },
  ],
  platinum: [
    { label: '+500 pts', points: 500, weight: 25, color: '#a855f7' },
    { label: '+1,500 pts', points: 1500, weight: 25, color: '#22d3ee' },
    { label: '+3,000 pts', points: 3000, weight: 20, color: '#ec4899' },
    { label: '+5,000 pts JACKPOT', points: 5000, weight: 12, color: '#fbbf24' },
    { label: '+10,000 pts MEGA', points: 10000, weight: 5, color: '#fb923c' },
    { label: '+3 Gold Tickets', gold: 3, weight: 8, color: '#fcd34d' },
    { label: '+2 Platinum Tickets', platinum: 2, weight: 5, color: '#c084fc' },
  ],
};

function pickPrize(prizes: Prize[]): { prize: Prize; index: number } {
  const total = prizes.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < prizes.length; i++) {
    r -= prizes[i].weight;
    if (r <= 0) return { prize: prizes[i], index: i };
  }
  return { prize: prizes[0], index: 0 };
}

function Wheel({ tier, prizes, rotation, spinning }: { tier: WheelTier; prizes: Prize[]; rotation: number; spinning: boolean }) {
  const seg = 360 / prizes.length;
  const tierGradient = tier === 'silver' ? 'from-slate-300 to-slate-500'
    : tier === 'gold' ? 'from-amber-400 to-orange-500'
    : 'from-cyan-400 via-fuchsia-400 to-rose-400';

  return (
    <div className="relative aspect-square w-full max-w-[280px] mx-auto">
      {/* outer glow ring */}
      <div className={cn('absolute inset-0 rounded-full bg-gradient-to-br opacity-50 blur-2xl', tierGradient)} />
      {/* pointer */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20">
        <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-foreground drop-shadow-lg" />
      </div>
      {/* wheel */}
      <div
        className="relative w-full h-full rounded-full border-4 border-white/20 overflow-hidden shadow-2xl"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: spinning ? 'transform 4.5s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
        }}
      >
        <svg viewBox="-100 -100 200 200" className="w-full h-full">
          {prizes.map((p, i) => {
            const start = i * seg;
            const end = start + seg;
            const startRad = ((start - 90) * Math.PI) / 180;
            const endRad = ((end - 90) * Math.PI) / 180;
            const x1 = 100 * Math.cos(startRad);
            const y1 = 100 * Math.sin(startRad);
            const x2 = 100 * Math.cos(endRad);
            const y2 = 100 * Math.sin(endRad);
            const large = seg > 180 ? 1 : 0;
            const labelAngle = start + seg / 2;
            const labelRad = ((labelAngle - 90) * Math.PI) / 180;
            const lx = 60 * Math.cos(labelRad);
            const ly = 60 * Math.sin(labelRad);
            return (
              <g key={i}>
                <path d={`M0,0 L${x1},${y1} A100,100 0 ${large} 1 ${x2},${y2} Z`} fill={p.color} stroke="rgba(0,0,0,0.2)" strokeWidth="0.5" />
                <text
                  x={lx}
                  y={ly}
                  fill="#0c0a1a"
                  fontSize="7"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${labelAngle} ${lx} ${ly})`}
                >
                  {p.label.length > 12 ? p.label.slice(0, 12) : p.label}
                </text>
              </g>
            );
          })}
        </svg>
        {/* center hub */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-12 w-12 rounded-full bg-background border-4 border-white/30 flex items-center justify-center">
            <Disc3 className="h-5 w-5 text-foreground" />
          </div>
        </div>
      </div>
    </div>
  );
}

const Wheels = () => {
  const { t, lang } = useLang();
  const { profile, refreshProfile, user } = useAuth();
  const [spinning, setSpinning] = useState<WheelTier | null>(null);
  const [rotations, setRotations] = useState<Record<WheelTier, number>>({ silver: 0, gold: 0, platinum: 0 });

  const canSpinSilverDaily = (() => {
    if (!profile?.last_silver_spin_at) return true;
    const last = new Date(profile.last_silver_spin_at);
    const today = new Date();
    return last.toDateString() !== today.toDateString();
  })();

  const tickets: Record<WheelTier, number> = {
    silver: profile?.silver_tickets ?? 0,
    gold: profile?.gold_tickets ?? 0,
    platinum: profile?.platinum_tickets ?? 0,
  };

  const spin = async (tier: WheelTier) => {
    if (!user || !profile) return;
    if (spinning) return;

    // Eligibility
    if (tier === 'silver' && tickets.silver === 0 && !canSpinSilverDaily) {
      toast.error(t('wheel_silver_cooldown'));
      return;
    }
    if ((tier === 'gold' || tier === 'platinum') && tickets[tier] === 0) {
      toast.error(t('wheel_no_tickets'));
      return;
    }

    setSpinning(tier);
    const prizes = PRIZES[tier];
    const { prize, index } = pickPrize(prizes);

    // Animate to land on chosen prize: pointer at top (0deg)
    const seg = 360 / prizes.length;
    const targetAngle = 360 - (index * seg + seg / 2); // align center of slice with top
    const fullSpins = 5;
    const finalRot = rotations[tier] + fullSpins * 360 + targetAngle - (rotations[tier] % 360);

    setRotations((r) => ({ ...r, [tier]: finalRot }));

    await new Promise((r) => setTimeout(r, 4600));

    // Award prize
    const updates: Record<string, number> = {
      points: profile.points + (prize.points ?? 0),
      silver_tickets: profile.silver_tickets + (prize.silver ?? 0),
      gold_tickets: profile.gold_tickets + (prize.gold ?? 0),
      platinum_tickets: profile.platinum_tickets + (prize.platinum ?? 0),
    };

    // Consume ticket / set silver cooldown
    if (tier === 'silver') {
      if (tickets.silver > 0) updates.silver_tickets = Math.max(0, updates.silver_tickets - 1);
      // also stamp daily cooldown if used the free daily
    } else if (tier === 'gold') {
      updates.gold_tickets = Math.max(0, updates.gold_tickets - 1);
    } else {
      updates.platinum_tickets = Math.max(0, updates.platinum_tickets - 1);
    }

    const profileUpdate: Record<string, unknown> = { ...updates };
    if (tier === 'silver' && tickets.silver === 0) {
      profileUpdate.last_silver_spin_at = new Date().toISOString();
    }

    await supabase.from('profiles').update(profileUpdate).eq('id', user.id);

    await supabase.from('wheel_spins').insert({
      user_id: user.id,
      wheel: tier,
      prize_label: prize.label,
      points_awarded: prize.points ?? 0,
      silver_tickets_awarded: prize.silver ?? 0,
      gold_tickets_awarded: prize.gold ?? 0,
      platinum_tickets_awarded: prize.platinum ?? 0,
    });

    // Add to inventory if non-points reward
    if (prize.silver || prize.gold || prize.platinum) {
      await supabase.from('inventory').insert({
        user_id: user.id,
        item_type: 'reward',
        item_label: prize.label,
        metadata: { wheel: tier },
      });
    }

    // Public winners feed (only for noteworthy wins)
    if ((prize.points ?? 0) >= 100 || prize.gold || prize.platinum) {
      await supabase.from('winners_feed').insert({
        display_name: profile.display_name ?? 'Player',
        wheel: tier,
        prize_label: prize.label,
      });
    }

    await refreshProfile();
    toast.success(`${t('wheel_won')} ${prize.label}`, { duration: 4000 });
    setSpinning(null);
  };

  const cards: { tier: WheelTier; title: string; sub: string; gradient: string; ringClass: string }[] = [
    { tier: 'silver', title: t('wheel_silver'), sub: lang === 'th' ? 'ฟรีรายวัน + ใช้ตั๋วเงิน' : 'Free daily + Silver tickets', gradient: 'from-slate-400 to-slate-600', ringClass: 'ring-silver/30' },
    { tier: 'gold', title: t('wheel_gold'), sub: lang === 'th' ? 'การันตีรางวัลทุกครั้ง' : 'Guaranteed wins', gradient: 'from-amber-400 to-orange-500', ringClass: 'ring-gold/40' },
    { tier: 'platinum', title: t('wheel_platinum'), sub: lang === 'th' ? 'แจ็คพอตสูงสุด VIP' : 'Maximum jackpot · VIP', gradient: 'from-cyan-400 via-fuchsia-400 to-rose-400', ringClass: 'ring-platinum/40' },
  ];

  return (
    <AppShell>
      <div className="container py-10">
        <div className="text-center mb-10">
          <Trophy className="h-10 w-10 mx-auto text-warning mb-3 animate-float" />
          <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient">{t('wheels_title')}</h1>
          <p className="text-muted-foreground mt-2">{t('wheels_sub')}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {cards.map((c) => (
            <div key={c.tier} className={cn('glass-strong rounded-3xl p-6 ring-2 transition-all hover:scale-[1.02]', c.ringClass)}>
              <div className="text-center mb-4">
                <div className={cn('inline-block text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-gradient-to-r text-background', c.gradient)}>
                  {c.tier}
                </div>
                <h3 className="font-display text-xl font-bold mt-2">{c.title}</h3>
                <p className="text-xs text-muted-foreground">{c.sub}</p>
              </div>

              <Wheel tier={c.tier} prizes={PRIZES[c.tier]} rotation={rotations[c.tier]} spinning={spinning === c.tier} />

              <div className="mt-6 flex items-center justify-between text-sm">
                <div className="flex items-center gap-1.5">
                  <Ticket className={cn('h-4 w-4', c.tier === 'silver' ? 'text-silver' : c.tier === 'gold' ? 'text-gold' : 'text-platinum')} />
                  <span>{tickets[c.tier]} {lang === 'th' ? 'ตั๋ว' : 'tickets'}</span>
                </div>
                {c.tier === 'silver' && tickets.silver === 0 && (
                  <span className="text-xs text-muted-foreground">
                    {canSpinSilverDaily ? (lang === 'th' ? '🎁 ฟรีรายวัน' : '🎁 Free daily') : t('wheel_silver_cooldown')}
                  </span>
                )}
              </div>

              <Button
                onClick={() => spin(c.tier)}
                disabled={spinning !== null}
                className={cn('w-full mt-4 h-12 font-bold text-base border-0 text-background bg-gradient-to-r', c.gradient)}
              >
                {spinning === c.tier ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t('wheel_spinning')}</>
                ) : (
                  t('wheel_spin')
                )}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export default Wheels;
