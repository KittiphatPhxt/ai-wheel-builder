import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Disc3, Gift, Loader2, Trophy, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

type WheelTier = 'silver' | 'gold' | 'platinum';

interface Prize {
  id: string;
  wheel: WheelTier;
  label: string;
  weight: number;
  points_awarded: number;
  silver_tickets_awarded: number;
  gold_tickets_awarded: number;
  platinum_tickets_awarded: number;
  is_jackpot: boolean;
  color: string;
  sort_order: number;
}

interface SpinReward {
  id: string;
  wheel: WheelTier;
  prize_label: string;
  points_awarded: number;
  silver_tickets_awarded: number;
  gold_tickets_awarded: number;
  platinum_tickets_awarded: number;
  created_at: string;
}

function pickPrize(prizes: Prize[]): { prize: Prize; index: number } {
  const usable = prizes.filter((p) => p.weight > 0);
  const total = usable.reduce((s, p) => s + p.weight, 0);
  if (total === 0) return { prize: prizes[0], index: 0 };
  let r = Math.random() * total;
  for (let i = 0; i < usable.length; i++) {
    r -= usable[i].weight;
    if (r <= 0) {
      const idxInOriginal = prizes.findIndex((p) => p.id === usable[i].id);
      return { prize: usable[i], index: idxInOriginal === -1 ? i : idxInOriginal };
    }
  }
  return { prize: usable[0], index: 0 };
}

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function fireConfetti(big: boolean) {
  const burst = (origin: { x: number; y: number }) =>
    confetti({
      particleCount: big ? 160 : 90,
      spread: big ? 100 : 75,
      startVelocity: big ? 60 : 45,
      origin,
      colors: ['#a855f7', '#22d3ee', '#f59e0b', '#ec4899', '#10b981'],
    });
  burst({ x: 0.3, y: 0.4 });
  setTimeout(() => burst({ x: 0.7, y: 0.4 }), 180);
  if (big) {
    setTimeout(() => burst({ x: 0.5, y: 0.3 }), 360);
    setTimeout(() => burst({ x: 0.5, y: 0.6 }), 540);
  }
}

function Wheel({ tier, prizes, rotation, spinning }: { tier: WheelTier; prizes: Prize[]; rotation: number; spinning: boolean }) {
  const seg = prizes.length > 0 ? 360 / prizes.length : 360;
  const tierGradient = tier === 'silver' ? 'from-slate-300 to-slate-500'
    : tier === 'gold' ? 'from-amber-400 to-orange-500'
    : 'from-cyan-400 via-fuchsia-400 to-rose-400';

  return (
    <div className="relative aspect-square w-full max-w-[280px] mx-auto">
      <div className={cn('absolute inset-0 rounded-full bg-gradient-to-br opacity-50 blur-2xl', tierGradient)} />
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20">
        <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-foreground drop-shadow-lg" />
      </div>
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
              <g key={p.id}>
                <path d={`M0,0 L${x1},${y1} A100,100 0 ${large} 1 ${x2},${y2} Z`} fill={p.color} stroke="rgba(0,0,0,0.2)" strokeWidth="0.5" />
                <text
                  x={lx}
                  y={ly}
                  fill="#0c0a1a"
                  fontSize="6.5"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${labelAngle} ${lx} ${ly})`}
                >
                  {p.label.length > 14 ? p.label.slice(0, 14) : p.label}
                </text>
              </g>
            );
          })}
        </svg>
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
  const [prizes, setPrizes] = useState<Record<WheelTier, Prize[]>>({ silver: [], gold: [], platinum: [] });
  const [loadingPrizes, setLoadingPrizes] = useState(true);
  const [spinning, setSpinning] = useState<WheelTier | null>(null);
  const [rotations, setRotations] = useState<Record<WheelTier, number>>({ silver: 0, gold: 0, platinum: 0 });
  const [silverCooldownRemaining, setSilverCooldownRemaining] = useState(0);
  const [rewards, setRewards] = useState<SpinReward[]>([]);

  const tickets: Record<WheelTier, number> = {
    silver: profile?.silver_tickets ?? 0,
    gold: profile?.gold_tickets ?? 0,
    platinum: profile?.platinum_tickets ?? 0,
  };

  const silverLastFreeSpinAt = profile?.last_silver_spin_at ? Date.parse(profile.last_silver_spin_at) : null;
  const silverNextFreeSpinAt = silverLastFreeSpinAt ? silverLastFreeSpinAt + 24 * 60 * 60 * 1000 : null;
  const silverDailyAvailable = silverNextFreeSpinAt === null || silverCooldownRemaining === 0;
  const hasSilverTicket = tickets.silver > 0;

  const loadRewards = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('wheel_spins')
      .select('id, wheel, prize_label, points_awarded, silver_tickets_awarded, gold_tickets_awarded, platinum_tickets_awarded, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setRewards(data as SpinReward[]);
  };

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase.from('wheel_prizes').select('*').order('sort_order', { ascending: true });
      if (!alive || !data) return;
      const grouped: Record<WheelTier, Prize[]> = { silver: [], gold: [], platinum: [] };
      (data as Prize[]).forEach((p) => grouped[p.wheel].push(p));
      setPrizes(grouped);
      setLoadingPrizes(false);
    };
    load();
    const ch = supabase
      .channel('wheel-prizes-watch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wheel_prizes' }, load)
      .subscribe();
    return () => { alive = false; supabase.removeChannel(ch); };
  }, []);

  useEffect(() => {
    if (!silverNextFreeSpinAt) {
      setSilverCooldownRemaining(0);
      return;
    }

    const tick = () => {
      const remaining = silverNextFreeSpinAt - Date.now();
      setSilverCooldownRemaining(Math.max(0, remaining));
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [silverNextFreeSpinAt]);

  useEffect(() => {
    loadRewards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const spin = async (tier: WheelTier) => {
    if (!user || !profile) return;
    if (spinning) return;
    if (prizes[tier].length === 0) return;

    if (tier === 'silver' && tickets.silver === 0 && !silverDailyAvailable) {
      toast.error(t('wheel_silver_cooldown'));
      return;
    }
    if ((tier === 'gold' || tier === 'platinum') && tickets[tier] === 0) {
      toast.error(t('wheel_no_tickets'));
      return;
    }

    setSpinning(tier);
    const { prize, index } = pickPrize(prizes[tier]);
    const seg = 360 / prizes[tier].length;
    const targetAngle = 360 - (index * seg + seg / 2);
    const fullSpins = 5;
    const finalRot = rotations[tier] + fullSpins * 360 + targetAngle - (rotations[tier] % 360);
    setRotations((r) => ({ ...r, [tier]: finalRot }));

    await new Promise((r) => setTimeout(r, 4600));

    const updates: Record<string, number> = {
      points: profile.points + prize.points_awarded,
      silver_tickets: profile.silver_tickets + prize.silver_tickets_awarded,
      gold_tickets: profile.gold_tickets + prize.gold_tickets_awarded,
      platinum_tickets: profile.platinum_tickets + prize.platinum_tickets_awarded,
    };

    if (tier === 'silver') {
      if (tickets.silver > 0) updates.silver_tickets = Math.max(0, updates.silver_tickets - 1);
    } else if (tier === 'gold') {
      updates.gold_tickets = Math.max(0, updates.gold_tickets - 1);
    } else {
      updates.platinum_tickets = Math.max(0, updates.platinum_tickets - 1);
    }

    const profileUpdate = {
      ...updates,
      ...(tier === 'silver' && tickets.silver === 0 ? { last_silver_spin_at: new Date().toISOString() } : {}),
    };

    await supabase.from('profiles').update(profileUpdate).eq('id', user.id);

    await supabase.from('wheel_spins').insert({
      user_id: user.id,
      wheel: tier,
      prize_label: prize.label,
      points_awarded: prize.points_awarded,
      silver_tickets_awarded: prize.silver_tickets_awarded,
      gold_tickets_awarded: prize.gold_tickets_awarded,
      platinum_tickets_awarded: prize.platinum_tickets_awarded,
    });

    await supabase.from('winners_feed').insert({
      display_name: profile.display_name ?? 'Player',
      wheel: tier,
      prize_label: prize.label,
    });

    const bigWin = prize.is_jackpot || tier === 'platinum' || prize.points_awarded >= 500;
    if (bigWin) fireConfetti(true);
    else if (prize.points_awarded >= 50 || prize.silver_tickets_awarded || prize.gold_tickets_awarded) fireConfetti(false);

    await refreshProfile();
    await loadRewards();
    toast.success(`${prize.is_jackpot ? '🎰 ' : ''}${t('wheel_won')} ${prize.label}`, {
      duration: prize.is_jackpot ? 6000 : 4000,
    });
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

        <div className="grid lg:grid-cols-3 gap-6 stagger-fade-up">
          {cards.map((c) => (
            <div key={c.tier} className={cn('glass-strong rounded-3xl p-6 ring-2 transition-all hover:scale-[1.02]', c.ringClass)}>
              <div className="text-center mb-4">
                <div className={cn('inline-block text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-gradient-to-r text-background', c.gradient)}>
                  {c.tier}
                </div>
                <h3 className="font-display text-xl font-bold mt-2">{c.title}</h3>
                <p className="text-xs text-muted-foreground">{c.sub}</p>
              </div>

              {loadingPrizes ? (
                <div className="aspect-square max-w-[280px] mx-auto flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <Wheel tier={c.tier} prizes={prizes[c.tier]} rotation={rotations[c.tier]} spinning={spinning === c.tier} />
              )}

              <div className="mt-6 flex items-center justify-between text-sm">
                <div className="flex items-center gap-1.5">
                  <Ticket className={cn('h-4 w-4', c.tier === 'silver' ? 'text-silver' : c.tier === 'gold' ? 'text-gold' : 'text-platinum')} />
                  <span>{tickets[c.tier]} {lang === 'th' ? 'ตั๋ว' : 'tickets'}</span>
                </div>
                {c.tier === 'silver' && (
                  <span className="text-xs text-muted-foreground">
                    {hasSilverTicket
                      ? (lang === 'th' ? '🎫 มีตั๋วเงินพร้อมใช้งาน' : '🎫 Silver ticket available')
                      : silverDailyAvailable
                        ? (lang === 'th' ? '🎁 ฟรีรายวัน' : '🎁 Free daily')
                        : (lang === 'th' ? `รออีก ${formatDuration(silverCooldownRemaining)} เพื่อหมุนฟรีใหม่` : `Next free spin in ${formatDuration(silverCooldownRemaining)}`)
                    }
                  </span>
                )}
              </div>

              <Button
                onClick={() => spin(c.tier)}
                disabled={spinning !== null || loadingPrizes || (c.tier === 'silver' && tickets.silver === 0 && !silverDailyAvailable)}
                className={cn('w-full mt-4 h-12 font-bold text-base border-0 text-background bg-gradient-to-r', c.gradient)}
              >
                {spinning === c.tier ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t('wheel_spinning')}</>
                ) : c.tier === 'silver' && tickets.silver === 0 && !silverDailyAvailable ? (
                  lang === 'th'
                    ? `รออีก ${formatDuration(silverCooldownRemaining)} เพื่อหมุนฟรีใหม่`
                    : `Next free spin in ${formatDuration(silverCooldownRemaining)}`
                ) : (
                  t('wheel_spin')
                )}
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-3xl font-bold text-gradient">{t('inventory_rewards')}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {rewards.length > 0
                  ? (lang === 'th' ? 'รางวัลที่คุณได้รับจากการหมุนวงล้อ' : 'Prizes you have collected from wheel spins')
                  : (lang === 'th' ? 'ยังไม่มีรางวัลในคลัง' : 'No rewards yet')}
              </p>
            </div>
            <div className="text-xs text-muted-foreground">
              {rewards.length} {lang === 'th' ? 'รางวัล' : 'rewards'}
            </div>
          </div>

          {rewards.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center text-muted-foreground">
              {t('inventory_empty_rewards')}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {rewards.map((item) => (
                <div key={item.id} className="glass rounded-3xl p-3 hover-lift border border-white/10">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 text-warning">
                      <Gift className="h-4 w-4" />
                      <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{lang === 'th' ? 'รางวัล' : 'Reward'}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="font-semibold text-sm text-center leading-tight">{item.prize_label}</div>
                  <div className="mt-2 text-[11px] text-muted-foreground text-center space-y-1">
                    {item.points_awarded > 0 && <div>+{item.points_awarded} pts</div>}
                    {item.silver_tickets_awarded > 0 && <div>+{item.silver_tickets_awarded} Silver</div>}
                    {item.gold_tickets_awarded > 0 && <div>+{item.gold_tickets_awarded} Gold</div>}
                    {item.platinum_tickets_awarded > 0 && <div>+{item.platinum_tickets_awarded} Platinum</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default Wheels;
