import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Wallet, Loader2, Upload, CheckCircle2, AlertTriangle, Copy } from 'lucide-react';
import { toast } from 'sonner';
import generatePromptPay from 'promptpay-qr';
import QRCode from 'qrcode';
import { cn } from '@/lib/utils';

const PROMPTPAY_NUMBER = '0640297030';
const ACCOUNT_NAME = 'กิตติภัทร์ เพ็งน้ำคำ';

const PACKAGES = [
  { id: 'p149', amount: 149, points: 200, gold: 0, platinum: 0 },
  { id: 'p399', amount: 399, points: 700, gold: 1, platinum: 0 },
  { id: 'p990', amount: 990, points: 2500, gold: 0, platinum: 3 },
] as const;

interface TopupRow {
  id: string;
  package_id: string;
  amount_thb: number;
  status: string;
  created_at: string;
  ai_verification: { detected_amount?: number; detected_receiver?: string; detected_date?: string; confidence?: number; notes?: string } | null;
  admin_note: string | null;
}

const Topup = () => {
  const { t, lang } = useLang();
  const { user, profile } = useAuth();
  const [pkgId, setPkgId] = useState<typeof PACKAGES[number]['id']>('p149');
  const pkg = useMemo(() => PACKAGES.find((p) => p.id === pkgId)!, [pkgId]);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [aiResult, setAiResult] = useState<TopupRow['ai_verification']>(null);
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState<TopupRow[]>([]);

  // Generate QR for selected amount
  useEffect(() => {
    const payload = generatePromptPay(PROMPTPAY_NUMBER, { amount: pkg.amount });
    QRCode.toDataURL(payload, { width: 320, margin: 1, color: { dark: '#0c0a1a', light: '#ffffff' } })
      .then(setQrUrl)
      .catch(console.error);
  }, [pkg.amount]);

  const loadHistory = async () => {
    if (!user) return;
    const { data } = await supabase.from('topup_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10);
    if (data) setHistory(data as TopupRow[]);
  };
  useEffect(() => { loadHistory(); /* eslint-disable-next-line */ }, [user?.id]);

  const onSlipChange = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error(lang === 'th' ? 'ไฟล์ต้องเป็นรูปภาพ' : 'Must be an image');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error(lang === 'th' ? 'ไฟล์ใหญ่เกิน 8MB' : 'Max 8MB');
      return;
    }
    setSlipFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setSlipPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    // Run AI pre-check
    setAiResult(null);
    setVerifying(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result as string);
        r.onerror = reject;
        r.readAsDataURL(file);
      });
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-slip`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ imageBase64: base64, expectedAmount: pkg.amount, expectedReceiver: ACCOUNT_NAME }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        toast.error(data?.error || 'AI check failed');
      } else {
        setAiResult(data);
      }
    } catch (err) {
      console.error(err);
      toast.error(lang === 'th' ? 'ตรวจสลิปไม่สำเร็จ' : 'Slip check failed');
    } finally {
      setVerifying(false);
    }
  };

  const submit = async () => {
    if (!user || !slipFile) return;
    setSubmitting(true);
    try {
      const path = `${user.id}/${Date.now()}-${slipFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const { error: upErr } = await supabase.storage.from('slips').upload(path, slipFile);
      if (upErr) {
        toast.error(upErr.message);
        setSubmitting(false);
        return;
      }
      const { error } = await supabase.from('topup_requests').insert({
        user_id: user.id,
        package_id: pkg.id,
        amount_thb: pkg.amount,
        points_awarded: pkg.points,
        gold_tickets_awarded: pkg.gold,
        platinum_tickets_awarded: pkg.platinum,
        slip_url: path,
        ai_verification: aiResult ?? null,
        status: aiResult && aiResult.confidence && aiResult.confidence >= 0.7 ? 'ai_verified' : 'pending',
      });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(lang === 'th' ? 'ส่งคำขอแล้ว รอแอดมินตรวจสอบ' : 'Submitted! Awaiting admin review.');
        setSlipFile(null);
        setSlipPreview(null);
        setAiResult(null);
        loadHistory();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    toast.success(lang === 'th' ? 'คัดลอกแล้ว' : 'Copied');
  };

  const statusBadge = (s: string) => {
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
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient flex items-center gap-3">
            <Wallet className="h-8 w-8" /> {t('topup_title')}
          </h1>
          <p className="text-muted-foreground mt-1">{t('topup_sub')}</p>
        </div>

        {/* Packages */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {PACKAGES.map((p) => (
            <button
              key={p.id}
              onClick={() => setPkgId(p.id)}
              className={cn(
                'glass rounded-2xl p-5 text-left transition-all',
                pkgId === p.id ? 'ring-2 ring-primary glow-primary scale-[1.02]' : 'hover:bg-white/5'
              )}
            >
              <div className="text-3xl font-display font-bold text-gradient">฿{p.amount}</div>
              <div className="text-sm font-semibold mt-2">{p.points.toLocaleString()} {t('points')}</div>
              {p.gold > 0 && <div className="text-xs text-gold mt-0.5">+ {p.gold} {t('tickets_gold')}</div>}
              {p.platinum > 0 && <div className="text-xs text-platinum mt-0.5">+ {p.platinum} {t('tickets_platinum')}</div>}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* QR side */}
          <div className="glass-strong rounded-2xl p-6 text-center">
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{t('topup_promptpay')}</div>
            {qrUrl && (
              <img src={qrUrl} alt="PromptPay QR" className="mx-auto rounded-xl bg-white p-3 max-w-[280px]" />
            )}
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-center gap-2">
                <span className="text-muted-foreground">{t('topup_account_name')}:</span>
                <span className="font-semibold">{ACCOUNT_NAME}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-muted-foreground">{t('topup_account_number')}:</span>
                <span className="font-mono font-semibold">{PROMPTPAY_NUMBER}</span>
                <button onClick={() => copy(PROMPTPAY_NUMBER)} className="text-muted-foreground hover:text-foreground">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="text-2xl font-display font-bold text-gradient mt-2">฿{pkg.amount}</div>
            </div>
          </div>

          {/* Slip upload */}
          <div className="glass-strong rounded-2xl p-6 space-y-4">
            <label className="block">
              <div className={cn(
                'glass border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition',
                slipPreview ? 'border-success/30' : 'border-white/15 hover:bg-white/5'
              )}>
                {slipPreview ? (
                  <img src={slipPreview} alt="slip" className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-9 w-9 mx-auto text-muted-foreground" />
                    <div className="text-sm font-medium">{t('topup_upload_slip')}</div>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onSlipChange(e.target.files?.[0])} />
            </label>

            {verifying && (
              <div className="glass rounded-xl p-4 flex items-center gap-3 text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                {t('topup_verifying')}
              </div>
            )}

            {aiResult && !verifying && (
              <div className="glass rounded-xl p-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 font-semibold">
                  {(aiResult.confidence ?? 0) >= 0.7 ? (
                    <><CheckCircle2 className="h-4 w-4 text-success" /> AI Verified ({Math.round((aiResult.confidence ?? 0) * 100)}%)</>
                  ) : (
                    <><AlertTriangle className="h-4 w-4 text-warning" /> Low confidence — admin will review</>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><span className="text-muted-foreground">{lang === 'th' ? 'ยอด' : 'Amount'}:</span> <strong>฿{aiResult.detected_amount ?? '?'}</strong></div>
                  <div><span className="text-muted-foreground">{lang === 'th' ? 'วันที่' : 'Date'}:</span> <strong>{aiResult.detected_date ?? '?'}</strong></div>
                  <div className="col-span-2"><span className="text-muted-foreground">{lang === 'th' ? 'ผู้รับ' : 'Receiver'}:</span> <strong>{aiResult.detected_receiver ?? '?'}</strong></div>
                </div>
                {aiResult.notes && <div className="text-xs text-muted-foreground italic">{aiResult.notes}</div>}
              </div>
            )}

            <Button onClick={submit} disabled={!slipFile || submitting || verifying} className="w-full bg-gradient-hero text-primary-foreground border-0 h-12">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : t('topup_submit')}
            </Button>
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
                    <th className="px-4 py-3">{lang === 'th' ? 'แพ็กเกจ' : 'Package'}</th>
                    <th className="px-4 py-3">{lang === 'th' ? 'สถานะ' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-t border-white/5">
                      <td className="px-4 py-3">{new Date(h.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3">฿{h.amount_thb}</td>
                      <td className="px-4 py-3">{statusBadge(h.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default Topup;
