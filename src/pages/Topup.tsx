import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Wallet, Loader2, Upload, CheckCircle2, Sparkles, Crown, ShieldCheck, Zap, Clock, AlertCircle, RefreshCw, Ticket, QrCode, Building2, Copy, ChevronLeft, Timer } from 'lucide-react';
import { toast } from 'sonner';
import generatePromptPay from 'promptpay-qr';
import QRCode from 'qrcode';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

const PROMPTPAY_NUMBER = '0640297030';
const ACCOUNT_NAME = 'กิตติภัทร์ เพ็งน้ำคำ';
const BANK_ACCOUNT_NUMBER = '1863074505';
const BANK_NAME = 'กสิกรไทย (KBank)';

interface Pkg {
  id: 'p149' | 'p150' | 'p399' | 'p990';
  amount: number;
  points: number;
  gold: number;
  platinum: number;
  badgeKey: 'topup_test' | 'topup_starter' | 'topup_popular' | 'topup_pro' | 'topup_welcome';
  popular?: boolean;
  iconColor: string;
  perks: { key: string; th: string; en: string }[];
}

const PACKAGES: Pkg[] = [
  {
    id: 'p150', amount: 150, points: 500, gold: 1, platinum: 1,
    badgeKey: 'topup_welcome', iconColor: 'text-success',
    perks: [
      { key: 'p1', th: 'แพ็กเกจต้อนรับสำหรับไอดีใหม่', en: 'Welcome package for new accounts' },
      { key: 'p2', th: '500 แต้ม + 1 ทอง + 1 แพลทินัม', en: '500 points + 1 Gold + 1 Platinum' },
      { key: 'p3', th: 'จำกัด 1 ครั้งต่อบัญชี/เครื่อง', en: 'Limit 1 per account/device' },
    ],
  },
  {
    id: 'p149', amount: 149, points: 200, gold: 0, platinum: 0,
    badgeKey: 'topup_starter', iconColor: 'text-secondary',
    perks: [
      { key: 'p1', th: '200 แต้ม สำหรับ AI Builder', en: '200 points for AI Builder' },
      { key: 'p2', th: 'หมุนวงล้อเงินรายวัน', en: 'Daily Silver wheel spin' },
      { key: 'p3', th: 'เครดิตทันทีอัตโนมัติ', en: 'Instant auto-credit' },
    ],
  },
  {
    id: 'p399', amount: 399, points: 700, gold: 1, platinum: 0,
    badgeKey: 'topup_popular', popular: true, iconColor: 'text-warning',
    perks: [
      { key: 'p1', th: '700 แต้ม + ตั๋วทอง 1 ใบ', en: '700 points + 1 Gold Ticket' },
      { key: 'p2', th: 'การันตีรางวัลทุกครั้งที่หมุนทอง', en: 'Guaranteed wins on Gold wheel' },
      { key: 'p3', th: 'คุ้มที่สุด ประหยัด 30%', en: 'Best value · save 30%' },
      { key: 'p4', th: 'ซัพพอร์ตด่วน', en: 'Priority support' },
    ],
  },
  {
    id: 'p990', amount: 990, points: 2500, gold: 0, platinum: 3,
    badgeKey: 'topup_pro', iconColor: 'text-platinum',
    perks: [
      { key: 'p1', th: '2,500 แต้ม + ตั๋วแพลทินัม 3 ใบ', en: '2,500 points + 3 Platinum Tickets' },
      { key: 'p2', th: 'ลุ้น Jackpot สูงสุด 25,000 แต้ม', en: 'Jackpot up to 25,000 points' },
      { key: 'p3', th: 'เหมาะสำหรับธุรกิจ', en: 'Best for business' },
      { key: 'p4', th: 'ซัพพอร์ต VIP', en: 'VIP support' },
    ],
  },
];

interface TopupRow {
  id: string;
  package_id: string;
  amount_thb: number;
  status: string;
  created_at: string;
  auto_credited: boolean;
  ai_verification: any;
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const Topup = () => {
  const { t, lang } = useLang();
  const { user, refreshProfile } = useAuth();
  
  const [welcomeEligible, setWelcomeEligible] = useState<boolean>(false);
  const [welcomeTimeLeft, setWelcomeTimeLeft] = useState<number>(0);
  
  // Calculate remaining time for welcome package
  useEffect(() => {
    if (!user || !welcomeEligible) return;
    const createdAt = new Date(user.created_at).getTime();
    const endsAt = createdAt + 24 * 60 * 60 * 1000;
    
    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((endsAt - Date.now()) / 1000));
      setWelcomeTimeLeft(remaining);
      if (remaining === 0) setWelcomeEligible(false);
    };
    
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [user, welcomeEligible]);

  const formatWelcomeCountdown = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };
  
  const displayedPackages = useMemo(() => {
    return PACKAGES.filter(p => p.id !== 'p150' || welcomeEligible);
  }, [welcomeEligible]);

  const [searchParams] = useSearchParams();
  const [pkgId, setPkgId] = useState<Pkg['id']>(() => {
    const pkgQuery = searchParams.get('pkg') as Pkg['id'];
    return (pkgQuery === 'p149' || pkgQuery === 'p150' || pkgQuery === 'p399' || pkgQuery === 'p990') ? pkgQuery : 'p399';
  });
  const pkg = useMemo(() => PACKAGES.find((p) => p.id === pkgId) || PACKAGES.find((p) => p.id === 'p399')!, [pkgId]);
  
  const [qrUrl, setQrUrl] = useState<string>('');
  const [history, setHistory] = useState<TopupRow[]>([]);
  const [showBetaAlert, setShowBetaAlert] = useState(false);

  // New Payment Dialog States
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'method-selection' | 'payment'>('method-selection');
  const [paymentMethod, setPaymentMethod] = useState<'promptpay' | 'bank'>('promptpay');
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'verifying' | 'success' | 'expired' | 'error'>('idle');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [slipPreview, setSlipPreview] = useState<string | null>(null);

  useEffect(() => {
    setShowBetaAlert(true);
    
    // Check if eligible for welcome package
    const checkWelcome = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase.functions.invoke('check-welcome');
        if (!error && data?.isEligible) {
          setWelcomeEligible(true);
        }
      } catch (err) {
        console.error("Failed to check welcome package eligibility", err);
      }
    };
    checkWelcome();
  }, [user]);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('topup_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10);
    if (data) setHistory(data as TopupRow[]);
  }, [user]);

  // Generate QR Code when package changes
  useEffect(() => {
    const payload = generatePromptPay(PROMPTPAY_NUMBER, { amount: pkg.amount });
    QRCode.toDataURL(payload, { width: 320, margin: 1, color: { dark: '#0c0a1a', light: '#ffffff' } })
      .then(setQrUrl)
      .catch(console.error);
  }, [pkg.amount]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Countdown Timer Logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showPaymentDialog && paymentStep === 'payment' && paymentMethod === 'promptpay' && (paymentStatus === 'idle' || paymentStatus === 'error') && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setPaymentStatus('expired');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [showPaymentDialog, paymentStep, paymentStatus, timeLeft]);

  const handleBuyClick = () => {
    setPaymentStep('method-selection');
    setPaymentStatus('idle');
    setSlipPreview(null);
    setShowPaymentDialog(true);
  };

  const handleSelectMethod = (method: 'promptpay' | 'bank') => {
    setPaymentMethod(method);
    setPaymentStep('payment');
    setTimeLeft(300); // Start 5 mins timer here
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(lang === 'th' ? 'คัดลอกเลขบัญชีแล้ว!' : 'Account number copied!');
    } catch (err) {
      toast.error(lang === 'th' ? 'ไม่สามารถคัดลอกได้' : 'Failed to copy');
    }
  };

  const fireWinConfetti = () => {
    const fire = (origin: { x: number; y: number }) =>
      confetti({ particleCount: 90, spread: 80, startVelocity: 50, origin, colors: ['#a855f7', '#22d3ee', '#f59e0b', '#10b981'] });
    fire({ x: 0.3, y: 0.5 });
    setTimeout(() => fire({ x: 0.7, y: 0.5 }), 180);
  };

  const onSlipChange = async (file: File | undefined) => {
    if (!file || !user) return;
    if (!file.type.startsWith('image/')) { toast.error(lang === 'th' ? 'ไฟล์ต้องเป็นรูปภาพ' : 'Must be an image'); return; }
    if (file.size > 8 * 1024 * 1024) { toast.error(lang === 'th' ? 'ไฟล์ใหญ่เกิน 8MB' : 'Max 8MB'); return; }

    const r1 = new FileReader();
    r1.onload = (e) => setSlipPreview(e.target?.result as string);
    r1.readAsDataURL(file);

    setPaymentStatus('verifying');

    try {
      const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const { error: upErr } = await supabase.storage.from('slips').upload(path, file);
      
      if (upErr) {
        toast.error(upErr.message);
        setPaymentStatus('error');
        return;
      }

      const base64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result as string);
        r.onerror = reject;
        r.readAsDataURL(file);
      });

      const { data, error } = await supabase.functions.invoke('verify-slip', {
        body: { imageBase64: base64, packageId: pkg.id },
      });

      if (error) {
        const isRateLimited = error.message?.includes('Rate limited') || error.status === 429;
        if (isRateLimited) {
          toast.error(t('topup_rate_limited'));
        } else {
          toast.error(lang === 'th' ? 'เกิดข้อผิดพลาดในการตรวจสอบสลิป' : 'Slip verification failed');
        }
        setPaymentStatus('error');
        return;
      }

      if (data?.duplicate) {
        toast.error(lang === 'th' ? 'สลิปนี้ถูกใช้ไปแล้ว ไม่สามารถใช้ซ้ำได้' : 'This slip has already been used.');
        setPaymentStatus('error');
      } else if (data?.auto_credited) {
        fireWinConfetti();
        setPaymentStatus('success');
        refreshProfile();
        if (data.hash) {
          await supabase.from('topup_requests').update({ slip_url: path }).eq('user_id', user.id).eq('slip_hash', data.hash);
        }
      } else {
        toast.warning(
          lang === 'th'
            ? 'สลิปถูกส่งเข้าคิวแอดมิน เนื่องจาก AI ตรวจพบความเสี่ยง'
            : 'Sent to admin review queue. AI confidence was too low.'
        );
        setShowPaymentDialog(false);
        if (data?.hash) {
          await supabase.from('topup_requests').update({ slip_url: path }).eq('user_id', user.id).eq('slip_hash', data.hash);
        }
      }

      loadHistory();
    } catch (err) {
      console.error(err);
      toast.error(lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Something went wrong');
      setPaymentStatus('error');
    }
  };

  const statusBadge = (s: string, auto: boolean) => {
    if (auto) return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-success/20 text-success">{t('topup_auto_credited')}</span>;
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: t('topup_pending'), cls: 'bg-warning/20 text-warning' },
      ai_verified: { label: 'AI ✓', cls: 'bg-secondary/20 text-secondary' },
      approved: { label: t('topup_approved'), cls: 'bg-success/20 text-success' },
      rejected: { label: t('topup_rejected'), cls: 'bg-destructive/20 text-destructive' },
    };
    const m = map[s] ?? map.pending;
    return <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', m.cls)}>{m.label}</span>;
  };

  const renderPackageCard = (p: Pkg) => {
    const selected = pkgId === p.id;
    const cardGlow =
      p.id === 'p150' ? 'from-success/40 to-success/0'
      : p.id === 'p149' ? 'from-secondary/30 to-secondary/0'
      : p.id === 'p399' ? 'from-warning/40 to-warning/0'
      : 'from-platinum/40 to-platinum/0';
    return (
      <div
        key={p.id}
        onClick={() => setPkgId(p.id)}
        role="button"
        tabIndex={0}
        className={cn(
          'relative text-left rounded-3xl p-6 transition-all overflow-hidden group flex flex-col h-full cursor-pointer',
          'glass-strong border',
          selected
            ? 'ring-2 ring-primary glow-primary scale-[1.03] border-primary/40'
            : p.id === 'p150' 
              ? 'ring-2 ring-success/40 animate-pulse-glow border-success/40 scale-[1.02]'
              : 'border-white/10 hover:scale-[1.02] hover:border-white/20',
          (p.popular || p.id === 'p150') && 'md:-translate-y-2',
        )}
      >
        <div className={cn('absolute -inset-1 bg-gradient-to-br opacity-30 blur-2xl pointer-events-none', cardGlow)} />
        <div className="relative flex-1">
          {p.id === 'p150' ? (
            <div className="flex flex-col gap-2 mb-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold tracking-wider px-3 py-1 rounded-full bg-destructive/15 text-destructive border border-destructive/40 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse w-fit">
                {lang === 'th' ? '🔥 ด่วนพิเศษสำหรับลูกค้าใหม่!' : '🔥 Special for New Users!'}
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider px-3 py-1 rounded-full bg-gradient-to-r from-success/20 to-primary/20 text-success border border-success/30 shadow-[0_0_15px_rgba(34,197,94,0.3)] w-fit">
                <Timer className="h-3.5 w-3.5 animate-pulse" />
                {formatWelcomeCountdown(welcomeTimeLeft)}
              </div>
            </div>
          ) : p.popular ? (
            <div className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-gradient-to-r from-warning to-orange-500 text-warning-foreground shadow-lg animate-pulse-glow">
              <Crown className="h-3 w-3" /> {t('topup_popular')}
            </div>
          ) : (
            <div className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
              {p.badgeKey === 'topup_welcome' ? (lang === 'th' ? 'แพ็กเกจต้อนรับ' : 'Welcome') : t(p.badgeKey)}
            </div>
          )}
          <div className={cn("flex items-baseline gap-1", p.id !== 'p150' && "mt-4")}>
            <span className={cn("font-display font-extrabold text-gradient", p.id === 'p150' ? "text-5xl md:text-6xl drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" : "text-4xl md:text-5xl")}>
              ฿{p.amount}
            </span>
          </div>
          <div className="mt-2 text-base font-semibold flex items-center gap-1.5">
            <Sparkles className={cn('h-4 w-4', p.iconColor)} />
            {p.points.toLocaleString()} {t('points')}
          </div>
          {p.gold > 0 && <div className="text-xs text-gold mt-1">+ {p.gold} {t('tickets_gold')}</div>}
          {p.platinum > 0 && <div className="text-xs text-platinum mt-1">+ {p.platinum} {t('tickets_platinum')}</div>}
          <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
            {p.perks.map((perk) => (
              <li key={perk.key} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                <span>{lang === 'th' ? perk.th : perk.en}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {selected ? (
          <Button 
            onClick={(e) => { e.stopPropagation(); handleBuyClick(); }}
            className="w-full mt-6 bg-gradient-hero text-primary-foreground font-semibold shadow-lg hover:shadow-primary/50 transition-shadow rounded-xl h-12"
          >
            {lang === 'th' ? 'กดซื้อแพ็กเกจนี้' : 'Buy Now'}
          </Button>
        ) : (
          <div className="w-full mt-6 text-center text-sm font-semibold py-3 rounded-xl border border-white/15 group-hover:border-primary/40 transition">
            {lang === 'th' ? 'เลือกแพ็กเกจ' : 'Select Plan'}
          </div>
        )}
      </div>
    );
  };

  return (
    <AppShell>
      <div className="container py-10 max-w-6xl">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-gradient flex items-center justify-center gap-3">
            <Wallet className="h-8 w-8 md:h-10 md:w-10" /> {t('topup_title')}
          </h1>
          <p className="text-muted-foreground mt-2">{t('topup_sub')}</p>
          <div className="mt-4 inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs font-medium">
            <ShieldCheck className="h-4 w-4 text-success" />
            {t('topup_secure_badge')}
          </div>
        </div>

        {/* Welcome Package (Standalone if eligible) */}
        {displayedPackages.some(p => p.id === 'p150') && (
          <div className="flex justify-center mb-10 stagger-fade-up">
            <div className="w-full max-w-sm relative z-10">
              {displayedPackages.filter(p => p.id === 'p150').map(p => renderPackageCard(p))}
            </div>
          </div>
        )}

        {/* Regular Packages */}
        <div className={cn("grid gap-5 mb-10 stagger-fade-up", displayedPackages.some(p => p.id === 'p150') ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4")}>
          {displayedPackages.filter(p => p.id !== 'p150').map(p => renderPackageCard(p))}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-10">
            <h2 className="font-display text-xl font-semibold mb-3">{lang === 'th' ? 'ประวัติการเติม' : 'Top-up history'}</h2>
            <div className="glass rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-sm min-w-[400px]">
                <thead className="bg-white/5">
                  <tr className="text-left text-xs uppercase text-muted-foreground">
                    <th className="px-4 py-3">{lang === 'th' ? 'วันที่' : 'Date'}</th>
                    <th className="px-4 py-3">{lang === 'th' ? 'ยอด' : 'Amount'}</th>
                    <th className="px-4 py-3">{lang === 'th' ? 'สถานะ' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-t border-white/5">
                      <td className="px-4 py-3">{new Date(h.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3 font-semibold">฿{h.amount_thb}</td>
                      <td className="px-4 py-3">{statusBadge(h.status, h.auto_credited)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={(open) => !open && paymentStatus !== 'verifying' && setShowPaymentDialog(false)}>
        <DialogContent className="sm:max-w-md glass-strong border-primary/20 overflow-hidden">
          
          {/* STEP 1: Select Method */}
          {paymentStep === 'method-selection' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <DialogHeader>
                <DialogTitle className="text-2xl text-center font-display mb-4">
                  {lang === 'th' ? 'เลือกช่องทางชำระเงิน' : 'Select Payment Method'}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <button
                  onClick={() => handleSelectMethod('promptpay')}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl border border-white/10 hover:border-primary/50 hover:bg-white/5 transition-all text-left group"
                >
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <QrCode className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-lg">PromptPay</div>
                    <div className="text-sm text-muted-foreground">{lang === 'th' ? 'สแกนคิวอาร์โค้ด โอนเข้าอัตโนมัติ' : 'Scan QR code, auto verified'}</div>
                  </div>
                </button>
                <button
                  onClick={() => handleSelectMethod('bank')}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl border border-white/10 hover:border-primary/50 hover:bg-white/5 transition-all text-left group"
                >
                  <div className="h-12 w-12 rounded-full bg-success/20 flex items-center justify-center group-hover:scale-110 transition-transform overflow-hidden">
                    <img src="/logo/logo.png" alt="bank logo" className="h-8 w-8 object-contain drop-shadow-md" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-lg">{lang === 'th' ? 'โอนผ่านบัญชีธนาคาร' : 'Bank Transfer'}</div>
                    <div className="text-sm text-muted-foreground">{lang === 'th' ? 'ธนาคารกสิกรไทย' : 'Kasikorn Bank (KBank)'}</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Verifying State */}
          {paymentStep === 'payment' && paymentStatus === 'verifying' && (
            <div className="py-12 flex flex-col items-center justify-center space-y-6 animate-in fade-in zoom-in duration-500">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                <Loader2 className="h-16 w-16 animate-spin text-primary relative z-10" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-display font-semibold text-gradient">
                  {lang === 'th' ? 'AI กำลังสแกนสลิป...' : 'AI is verifying slip...'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {lang === 'th' ? 'กรุณารอสักครู่ ระบบกำลังตรวจสอบยอดเงินอัตโนมัติ' : 'Please wait, checking transfer details.'}
                </p>
              </div>
            </div>
          )}

          {/* STEP 2: Success State */}
          {paymentStep === 'payment' && paymentStatus === 'success' && (
            <div className="py-8 flex flex-col items-center justify-center space-y-6 animate-in fade-in zoom-in duration-500">
              <div className="h-20 w-20 rounded-full bg-success/20 flex items-center justify-center ring-4 ring-success/30 shadow-[0_0_40px_rgba(34,197,94,0.4)]">
                <CheckCircle2 className="h-10 w-10 text-success" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-display font-bold text-success">
                  {lang === 'th' ? 'เติมเงินสำเร็จ!' : 'Top-up Successful!'}
                </h3>
                <p className="text-sm text-foreground/80">
                  {lang === 'th' ? 'ขอบคุณที่สนับสนุน ระบบได้เพิ่มรางวัลเข้าบัญชีคุณเรียบร้อยแล้ว' : 'Thank you! Rewards have been added to your account.'}
                </p>
              </div>
              
              <div className="w-full glass bg-black/40 rounded-xl p-4 mt-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><Sparkles className={cn('h-5 w-5', pkg.iconColor)} /> <span className="font-medium">{t('points')}</span></div>
                  <span className="font-bold text-lg text-gradient">+{pkg.points.toLocaleString()}</span>
                </div>
                {pkg.gold > 0 && (
                  <div className="flex items-center justify-between border-t border-white/5 pt-3">
                    <div className="flex items-center gap-2"><Ticket className="h-5 w-5 text-gold" /> <span className="font-medium">{t('tickets_gold')}</span></div>
                    <span className="font-bold text-lg text-gold">+{pkg.gold}</span>
                  </div>
                )}
                {pkg.platinum > 0 && (
                  <div className="flex items-center justify-between border-t border-white/5 pt-3">
                    <div className="flex items-center gap-2"><Ticket className="h-5 w-5 text-platinum" /> <span className="font-medium">{t('tickets_platinum')}</span></div>
                    <span className="font-bold text-lg text-platinum">+{pkg.platinum}</span>
                  </div>
                )}
              </div>

              <Button onClick={() => setShowPaymentDialog(false)} className="w-full bg-primary text-primary-foreground mt-4 h-12">
                {lang === 'th' ? 'ตกลง' : 'Close'}
              </Button>
            </div>
          )}

          {/* STEP 2: Payment Execution State */}
          {paymentStep === 'payment' && (paymentStatus === 'idle' || paymentStatus === 'error' || paymentStatus === 'expired') && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <DialogHeader className="relative">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setPaymentStep('method-selection')}
                  className="absolute -left-2 -top-2 h-8 w-8 text-muted-foreground hover:text-foreground"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <DialogTitle className="text-xl text-center font-display flex items-center justify-center gap-2 mt-1">
                  {paymentMethod === 'promptpay' ? <QrCode className="h-5 w-5 text-primary" /> : <Building2 className="h-5 w-5 text-success" />}
                  {paymentMethod === 'promptpay' ? (lang === 'th' ? 'ชำระเงินผ่าน PromptPay' : 'Pay via PromptPay') : (lang === 'th' ? 'โอนผ่านบัญชีธนาคาร' : 'Bank Transfer')}
                </DialogTitle>
                {paymentMethod === 'promptpay' && (
                  <div className="flex justify-center mt-2">
                    <div className={cn(
                      "inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border transition-colors",
                      paymentStatus === 'expired' ? "bg-destructive/10 text-destructive border-destructive/30" :
                      timeLeft <= 60 ? "bg-warning/10 text-warning border-warning/30 animate-pulse" : "bg-primary/10 text-primary border-primary/30"
                    )}>
                      <Clock className="h-4 w-4" />
                      {paymentStatus === 'expired' ? (lang === 'th' ? 'หมดเวลาทำรายการ' : 'Time Expired') : formatTime(timeLeft)}
                    </div>
                  </div>
                )}
              </DialogHeader>

              <div className="space-y-6 mt-4 relative">
                
                {/* Payment Detail Section */}
                <div className={cn("transition-all", paymentStatus === 'expired' && "blur-md opacity-50 pointer-events-none")}>
                  {paymentMethod === 'promptpay' ? (
                    // PromptPay QR View
                    <div className="text-center">
                      {qrUrl && <img src={qrUrl} alt="PromptPay QR" className="mx-auto rounded-xl bg-white p-3 max-w-[220px] shadow-xl" />}
                      <div className="mt-4">
                        <div className="text-3xl font-display font-bold text-gradient mt-2">฿{pkg.amount}</div>
                      </div>
                    </div>
                  ) : (
                    // Bank Account View
                    <div className="glass rounded-xl p-5 text-center space-y-5">
                      <div className="mx-auto h-16 w-16 bg-white rounded-full flex items-center justify-center p-2 shadow-lg ring-4 ring-success/20">
                         <img src="/logo/logo.png" alt="bank logo" className="h-10 w-10 object-contain" />
                      </div>
                      <div className="space-y-2">
                        <div className="font-semibold text-lg text-foreground">{BANK_NAME}</div>
                        <div className="inline-flex items-center gap-2 bg-black/20 border border-white/5 px-4 py-2 rounded-full shadow-inner">
                          <span className="text-muted-foreground text-xs uppercase tracking-wider">{lang === 'th' ? 'ชื่อบัญชี' : 'Account Name'}</span>
                          <div className="w-px h-3 bg-border" />
                          <span className="text-foreground font-medium text-sm">{ACCOUNT_NAME}</span>
                        </div>
                      </div>
                      
                      <div className="bg-background/50 rounded-lg p-3 flex items-center justify-between border border-white/10 group hover:border-primary/30 transition-colors mt-2">
                        <div className="text-xl font-mono font-bold tracking-widest pl-2">{BANK_ACCOUNT_NUMBER}</div>
                        <Button variant="ghost" size="icon" onClick={() => copyToClipboard(BANK_ACCOUNT_NUMBER)} className="text-primary hover:bg-primary/20">
                          <Copy className="h-5 w-5" />
                        </Button>
                      </div>

                      <div className="text-3xl font-display font-bold text-gradient mt-2">฿{pkg.amount}</div>
                    </div>
                  )}
                </div>

                {/* Expired Overlay (PromptPay Only) */}
                {paymentStatus === 'expired' && paymentMethod === 'promptpay' && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/50 backdrop-blur-sm rounded-xl">
                    <AlertCircle className="h-10 w-10 text-destructive mb-2" />
                    <p className="font-semibold mb-4 text-center">{lang === 'th' ? 'หมดเวลาทำรายการ' : 'Session Expired'}</p>
                    <Button onClick={() => handleSelectMethod(paymentMethod)} className="bg-primary text-primary-foreground shadow-lg shadow-primary/30">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      {lang === 'th' ? 'สร้างรายการใหม่' : 'Regenerate'}
                    </Button>
                  </div>
                )}

                {/* Upload Section */}
                <div className="border-t border-white/10 pt-5">
                  <label className="block">
                    <div className={cn(
                      'glass border-2 border-dashed rounded-xl p-5 text-center transition cursor-pointer',
                      slipPreview ? 'border-primary/40 bg-primary/5' : 'border-white/15 hover:bg-white/5',
                      paymentStatus === 'expired' && 'opacity-50 pointer-events-none'
                    )}>
                      {slipPreview ? (
                        <div className="space-y-3">
                          <img src={slipPreview} alt="slip" className="max-h-32 mx-auto rounded-lg shadow-md" />
                          <div className="text-xs text-primary font-medium">{lang === 'th' ? 'เปลี่ยนรูปภาพ' : 'Change Image'}</div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                          <div className="text-sm font-semibold">{t('topup_upload_slip')}</div>
                          <div className="text-xs text-muted-foreground">PNG / JPG (Max 8MB)</div>
                        </div>
                      )}
                    </div>
                    <input type="file" accept="image/*" className="hidden" disabled={paymentStatus === 'expired'} onChange={(e) => onSlipChange(e.target.files?.[0])} />
                  </label>
                  
                  <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1.5"><CheckCircle2 className="h-3 w-3 text-success" /> {lang === 'th' ? 'อัปโหลดสลิปจริงเท่านั้น' : 'Real slips only'}</div>
                    <div className="flex items-center gap-1.5"><Zap className="h-3 w-3 text-warning" /> {lang === 'th' ? 'แบนถาวรหากปลอมแปลง' : 'Ban if forged'}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Beta Warning Dialog */}
      <Dialog open={showBetaAlert} onOpenChange={setShowBetaAlert}>
        <DialogContent className="glass-strong border-warning/20">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-warning">
              <ShieldCheck className="h-5 w-5" />
              {lang === "th" ? "ระบบเติมเงินช่วงเบต้า (Beta) 🛡️" : "Top-up System in Beta 🛡️"}
            </DialogTitle>
            <DialogDescription asChild className="text-foreground/80 pt-2 space-y-2">
              <div>
                <p>
                  {lang === "th" 
                    ? "ระบบเติมเงินและตรวจสอบสลิปด้วย AI กำลังอยู่ในช่วงพัฒนาและทดสอบประสิทธิภาพ อาจมีความล่าช้าในการตรวจสอบสลิปในบางช่วงเวลา" 
                    : "The top-up and AI slip verification system is in active development. You might experience occasional delays in verification."}
                </p>
                <div className="bg-warning/10 p-3 rounded-lg border border-warning/20 mt-2">
                  <span className="font-semibold text-warning">{lang === "th" ? "💡 คำแนะนำสำหรับการเติมเงิน:" : "💡 Top-up Recommendations:"}</span>
                  <ul className="list-disc pl-4 mt-1 space-y-1 text-xs text-foreground/80">
                    <li>{lang === "th" ? "กรุณาอัปโหลดสลิปที่เห็นข้อมูลชัดเจน (ไม่เบลอ ไม่ตัดต่อ)" : "Please upload clear, unedited transfer slips."}</li>
                    <li>{lang === "th" ? "หาก AI ตรวจสอบไม่ผ่าน แอดมินจะทำการตรวจสอบและปรับยอดให้แบบ Manual ในภายหลัง" : "If AI verification fails, an admin will review and credit your account manually."}</li>
                    <li>{lang === "th" ? "แต้มที่เติมในช่วง Beta จะไม่มีวันหมดอายุ" : "Points purchased during Beta will never expire."}</li>
                  </ul>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button onClick={() => setShowBetaAlert(false)} className="bg-warning text-warning-foreground hover:bg-warning/90">
              {lang === "th" ? "รับทราบ" : "I understand"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default Topup;
