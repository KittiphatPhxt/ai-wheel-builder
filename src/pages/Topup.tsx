import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Wallet, Loader2, Upload, CheckCircle2, Sparkles, Crown, ShieldCheck, Zap, Clock } from 'lucide-react';
import { toast } from 'sonner';
import generatePromptPay from 'promptpay-qr';
import QRCode from 'qrcode';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

const PROMPTPAY_NUMBER = '0640297030';
const ACCOUNT_NAME = 'กิตติภัทร์ เพ็งน้ำคำ';

interface Pkg {
  id: 'p1' | 'p149' | 'p399' | 'p990';
  amount: number;
  points: number;
  gold: number;
  platinum: number;
  badgeKey: 'topup_test' | 'topup_starter' | 'topup_popular' | 'topup_pro';
  popular?: boolean;
  iconColor: string;
  perks: { key: string; th: string; en: string }[];
}

const PACKAGES: Pkg[] = [
  {
    id: 'p1', amount: 1, points: 99, gold: 0, platinum: 0,
    badgeKey: 'topup_test', iconColor: 'text-secondary',
    perks: [
      { key: 'p1', th: 'ทดลองระบบ PromptPay', en: 'Test the PromptPay flow' },
      { key: 'p2', th: 'รับ 99 แต้มทันที', en: 'Instant 99 points' },
      { key: 'p3', th: 'ปลอดภัยสำหรับทดสอบ', en: 'Safe test payment' },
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
  ai_verification: { detected_amount?: number; detected_receiver?: string; detected_date?: string; confidence?: number; notes?: string } | null;
}

const Topup = () => {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [pkgId, setPkgId] = useState<Pkg['id']>('p399');
  const pkg = useMemo(() => PACKAGES.find((p) => p.id === pkgId)!, [pkgId]);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [history, setHistory] = useState<TopupRow[]>([]);
  const [showBetaAlert, setShowBetaAlert] = useState(false);

  useEffect(() => {
    setShowBetaAlert(true);
  }, []);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('topup_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10);
    if (data) setHistory(data as TopupRow[]);
  }, [user]);

  useEffect(() => {
    const payload = generatePromptPay(PROMPTPAY_NUMBER, { amount: pkg.amount });
    QRCode.toDataURL(payload, { width: 320, margin: 1, color: { dark: '#0c0a1a', light: '#ffffff' } })
      .then(setQrUrl)
      .catch(console.error);
  }, [pkg.amount]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);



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

    setVerifying(true);
    const verifyToast = toast.loading(lang === 'th' ? 'AI กำลังตรวจสลิป...' : 'AI is verifying your slip...');

    try {
      // 1) upload to storage (for admin audit trail)
      const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const { error: upErr } = await supabase.storage.from('slips').upload(path, file);
      if (upErr) {
        toast.dismiss(verifyToast);
        toast.error(upErr.message);
        setVerifying(false);
        return;
      }

      // 2) base64 + call verify-slip edge fn (auto-credit happens server-side)
      const base64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result as string);
        r.onerror = reject;
        r.readAsDataURL(file);
      });

      const { data, error } = await supabase.functions.invoke('verify-slip', {
        body: { imageBase64: base64, packageId: pkg.id },
      });

      toast.dismiss(verifyToast);

      if (error) {
        // Check if it's an AI server error
        const isAiError = error.message?.includes('AI') || error.message?.includes('Rate limited') || error.message?.includes('Credits exhausted') || error.message?.includes('verify failed');
        const isRateLimited = error.message?.includes('Rate limited') || error.status === 429;

        if (isRateLimited) {
          toast.error(t('topup_rate_limited'));
        } else if (isAiError) {
          toast.error(lang === 'th' ? 'การตรวจสอบสลิปมีข้อผิดพลาด — ลองใหม่' : 'Slip verification failed — try again');
        } else {
          toast.error(error.message || (lang === 'th' ? 'ตรวจสลิปไม่สำเร็จ' : 'Verification failed'));
        }
        setVerifying(false);
        return;
      }

      if (data?.duplicate) {
        toast.error(lang === 'th' ? 'สลิปนี้ถูกใช้ไปแล้ว ไม่สามารถใช้ซ้ำได้' : 'This slip has already been used.');
      } else if (data?.auto_credited) {
        fireWinConfetti();
        toast.success(
          lang === 'th'
            ? `✓ ยืนยันสำเร็จ! เครดิต ${pkg.points} แต้มแล้ว`
            : `✓ Verification Successful! ${pkg.points} points credited.`,
          { duration: 5000 },
        );
        // attach hash to slip_url for admin
        if (data.hash) {
          await supabase.from('topup_requests').update({ slip_url: path }).eq('user_id', user.id).eq('slip_hash', data.hash);
        }
      } else {
        toast.warning(
          lang === 'th'
            ? 'AI ตรวจสอบไม่ผ่านมาตรฐานความเข้มงวด — แอดมินจะตรวจสอบให้ทันที'
            : 'Could not auto-verify — admin will review shortly.',
        );
        if (data?.hash) {
          await supabase.from('topup_requests').update({ slip_url: path }).eq('user_id', user.id).eq('slip_hash', data.hash);
        }
      }

      setSlipPreview(null);
      loadHistory();
    } catch (err) {
      toast.dismiss(verifyToast);
      console.error(err);
      toast.error(lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Something went wrong');
    } finally {
      setVerifying(false);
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

        {/* Sales-optimized package cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10 stagger-fade-up">
          {PACKAGES.map((p) => {
            const selected = pkgId === p.id;
            const cardGlow =
              p.id === 'p149' ? 'from-secondary/30 to-secondary/0'
              : p.id === 'p399' ? 'from-warning/40 to-warning/0'
              : 'from-platinum/40 to-platinum/0';
            return (
              <button
                key={p.id}
                onClick={() => setPkgId(p.id)}
                className={cn(
                  'relative text-left rounded-3xl p-6 transition-all overflow-hidden group',
                  'glass-strong border',
                  selected
                    ? 'ring-2 ring-primary glow-primary scale-[1.03] border-primary/40'
                    : 'border-white/10 hover:scale-[1.02] hover:border-white/20',
                  p.popular && 'md:-translate-y-2',
                )}
              >
                {/* glow */}
                <div className={cn('absolute -inset-1 bg-gradient-to-br opacity-30 blur-2xl pointer-events-none', cardGlow)} />

                {/* badge */}
                <div className="relative">
                  {p.popular ? (
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-gradient-to-r from-warning to-orange-500 text-warning-foreground shadow-lg animate-pulse-glow">
                      <Crown className="h-3 w-3" /> {t('topup_popular')}
                    </div>
                  ) : (
                    <div className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                      {t(p.badgeKey)}
                    </div>
                  )}

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl md:text-5xl font-display font-extrabold text-gradient">฿{p.amount}</span>
                  </div>
                  <div className="mt-2 text-base font-semibold flex items-center gap-1.5">
                    <Sparkles className={cn('h-4 w-4', p.iconColor)} />
                    {p.points.toLocaleString()} {t('points')}
                  </div>
                  {p.gold > 0 && (
                    <div className="text-xs text-gold mt-1">+ {p.gold} {t('tickets_gold')}</div>
                  )}
                  {p.platinum > 0 && (
                    <div className="text-xs text-platinum mt-1">+ {p.platinum} {t('tickets_platinum')}</div>
                  )}

                  <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    {p.perks.map((perk) => (
                      <li key={perk.key} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                        <span>{lang === 'th' ? perk.th : perk.en}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={cn(
                    'mt-5 text-center text-sm font-semibold py-2 rounded-xl border transition',
                    selected ? 'bg-primary text-primary-foreground border-primary' : 'border-white/15 group-hover:border-primary/40',
                  )}>
                    {selected ? (lang === 'th' ? '✓ เลือกแล้ว' : '✓ Selected') : (lang === 'th' ? 'เลือกแพ็กเกจนี้' : 'Choose plan')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 stagger-fade-up">
          {/* QR side */}
          <div className="glass-strong rounded-2xl p-6 text-center hover-lift">
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{t('topup_promptpay')}</div>
            {qrUrl && <img src={qrUrl} alt="PromptPay QR" className="mx-auto rounded-xl bg-white p-3 max-w-[260px]" />}
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-center gap-2">
                <span className="text-muted-foreground">{t('topup_account_name')}:</span>
                <span className="font-semibold">{ACCOUNT_NAME}</span>
              </div>
              <div className="text-3xl font-display font-bold text-gradient mt-3">฿{pkg.amount}</div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-5 text-[10px] text-muted-foreground">
              <div className="glass rounded-lg p-2 flex flex-col items-center gap-1"><Zap className="h-4 w-4 text-warning" />{t('topup_value_instant')}</div>
              <div className="glass rounded-lg p-2 flex flex-col items-center gap-1"><Clock className="h-4 w-4 text-secondary" />{t('topup_value_priority')}</div>
              <div className="glass rounded-lg p-2 flex flex-col items-center gap-1"><ShieldCheck className="h-4 w-4 text-success" />{t('topup_value_security')}</div>
            </div>
          </div>

          {/* Slip upload */}
          <div className="glass-strong rounded-2xl p-6 space-y-4 hover-lift">
            <h2 className="font-display font-semibold text-lg flex items-center gap-2">
              <Upload className="h-5 w-5" /> {t('topup_upload_slip')}
            </h2>

            <label className="block">
              <div className={cn(
                'glass border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition',
                slipPreview ? 'border-success/40' : 'border-white/15 hover:bg-white/5',
                verifying && 'opacity-60 pointer-events-none',
              )}>
                {slipPreview ? (
                  <img src={slipPreview} alt="slip" className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-9 w-9 mx-auto text-muted-foreground" />
                    <div className="text-sm font-medium">{t('topup_upload_slip')}</div>
                    <div className="text-xs text-muted-foreground">PNG / JPG · &lt; 8MB</div>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" className="hidden" disabled={verifying} onChange={(e) => onSlipChange(e.target.files?.[0])} />
            </label>

            {verifying && (
              <div className="glass rounded-xl p-4 flex items-center gap-3 text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <div className="flex-1">
                  <div className="font-medium">{t('topup_verifying')}</div>
                  <div className="h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-gradient-hero animate-shimmer" style={{ width: '60%' }} />
                  </div>
                </div>
              </div>
            )}

            <div className="text-xs text-muted-foreground space-y-1.5">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-success mt-0.5 shrink-0" />
                <span>{lang === 'th' ? 'อัปโหลดสลิปจริงเท่านั้น — สลิปซ้ำจะถูกตรวจจับและปฏิเสธทันที' : 'Real slips only — duplicates are detected and rejected.'}</span>
              </div>
              <div className="flex items-start gap-2">
                <Zap className="h-3.5 w-3.5 text-warning mt-0.5 shrink-0" />
                <span>{lang === 'th' ? 'การโอนปลอมหรือสลิปปลอม → แบนถาวร ไม่คืนเงิน' : 'Fake transfers / fake slips → permanent ban, no refund.'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-10">
            <h2 className="font-display text-xl font-semibold mb-3">{lang === 'th' ? 'ประวัติการเติม' : 'Top-up history'}</h2>
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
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

      {/* Beta Warning Dialog */}
      <Dialog open={showBetaAlert} onOpenChange={setShowBetaAlert}>
        <DialogContent className="glass-strong border-warning/20">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-warning">
              <ShieldCheck className="h-5 w-5" />
              {lang === "th" ? "ระบบเติมเงินช่วงเบต้า (Beta) 🛡️" : "Top-up System in Beta 🛡️"}
            </DialogTitle>
            <DialogDescription className="text-foreground/80 pt-2 space-y-2">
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
