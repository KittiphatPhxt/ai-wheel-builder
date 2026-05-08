import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLang } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import {
  Sparkles,
  ScanEye,
  Disc3,
  Wallet,
  ShieldCheck,
  Zap,
  ArrowRight,
  LayoutGrid,
  FolderOpen,
  BookOpen,
  Coins,
  Loader2,
  Shield,
  Receipt,
  Lock,
  BadgeCheck,
  Timer,
  Crown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SITE_TYPE_ROWS = [
  { pts: 150, th: 'ทั่วไป / Coming Soon', en: 'Standard / Coming Soon' },
  { pts: 200, th: 'เก็บข้อมูลลูกค้า', en: 'Lead Generation' },
  { pts: 250, th: 'โปรโมทอีเว้นท์ / ร้านอาหาร', en: 'Event / Restaurant' },
  { pts: 300, th: 'Personal Brand', en: 'Personal Brand' },
  { pts: 350, th: 'แสดงผลงาน (Portfolio)', en: 'Portfolio Showcase' },
  { pts: 400, th: 'หน้าขายสินค้า/บริการ', en: 'Product Sales' },
  { pts: 500, th: 'เปิดตัวแอป/ซอฟต์แวร์', en: 'App Launch' },
] as const;

const TOPUP_SUMMARY = [
  { amount: 149, points: 200, gold: 0, platinum: 0, popular: false, linesKey: 'home_pack_lines_149' as const },
  { amount: 399, points: 700, gold: 1, platinum: 0, popular: true, linesKey: 'home_pack_lines_399' as const },
  { amount: 990, points: 2500, gold: 0, platinum: 3, popular: false, linesKey: 'home_pack_lines_990' as const },
] as const;

function GuestLanding() {
  const { t, lang } = useLang();

  return (
    <>
      <section className="relative pt-20 pb-24 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-aurora opacity-80" />
        <div className="container text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs font-medium mb-6 animate-fade-in">
            <Zap className="h-3.5 w-3.5 text-warning" />
            {lang === 'th' ? 'ขับเคลื่อนโดย สุดยอดAIสุดอัจฉริยะ' : 'Powered by the Ultimate Intelligent AI'}
          </div>
          <h1 className="font-display font-extrabold text-5xl md:text-7xl tracking-tight animate-fade-up">
            <span className="text-gradient">{t('hero_title')}</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-up delay-100">
            {t('hero_sub')}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 animate-fade-up delay-200">
            <Button asChild size="lg" className="bg-gradient-hero text-primary-foreground border-0 hover:opacity-90 h-12 px-8 text-base glow-primary">
              <Link to="/auth">
                {t('hero_cta_primary')} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="glass border-white/15 h-12 px-8 text-base">
              <Link to="/guide">{t('hero_cta_secondary')}</Link>
            </Button>
          </div>
        </div>

        <div className="container mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl">
          {[
            { icon: Sparkles, title: t('builder_chat_title'), desc: t('builder_chat_desc'), color: 'text-primary-glow' },
            { icon: ScanEye, title: t('builder_vision_title'), desc: t('builder_vision_desc'), color: 'text-secondary' },
            { icon: Disc3, title: t('wheels_title'), desc: t('wheels_sub'), color: 'text-gold' },
          ].map((f, i) => (
            <div
              key={i}
              className="glass rounded-2xl p-6 animate-fade-up hover:translate-y-[-4px] transition-transform"
              style={{ animationDelay: `${300 + i * 100}ms` }}
            >
              <f.icon className={`h-8 w-8 ${f.color} mb-3`} />
              <h3 className="font-display font-semibold text-lg mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-4xl font-bold">
            {lang === 'th' ? 'ทุกอย่างที่ครีเอเตอร์ต้องการ' : 'Everything a creator needs'}
          </h2>
          <p className="text-muted-foreground mt-3">
            {lang === 'th' ? 'จากไอเดียสู่เว็บไซต์ พร้อมระบบเกมมิฟิเคชันครบครัน' : 'From idea to live site — gamified end-to-end'}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-fade-up">
          {[
            { icon: Sparkles, t: lang === 'th' ? 'AI Chat Builder' : 'AI Chat Builder', d: lang === 'th' ? 'พิมพ์ไอเดีย AI สร้างเว็บให้ทันที' : 'Type your idea, AI builds it live.' },
            { icon: ScanEye, t: lang === 'th' ? 'Visual AI Scanner' : 'Visual AI Scanner', d: lang === 'th' ? 'อัปโหลดภาพ → เลย์เอาต์ HTML/Tailwind' : 'Upload an image → HTML/Tailwind layout.' },
            { icon: Disc3, t: lang === 'th' ? 'วงล้อ 3 ระดับ' : '3-Tier Lucky Wheels', d: lang === 'th' ? 'เงิน · ทอง · แพลทินัม Jackpot' : 'Silver · Gold · Platinum Jackpot.' },
            { icon: Wallet, t: lang === 'th' ? 'PromptPay + AI Slip' : 'PromptPay + AI Slip', d: lang === 'th' ? 'AI ตรวจสลิปทันที ไม่ต้องรอ' : 'AI verifies your slip instantly.' },
            { icon: ShieldCheck, t: lang === 'th' ? 'ปลอดภัยระดับองค์กร' : 'Enterprise security', d: lang === 'th' ? 'RLS, Encrypted Storage, Admin Audit' : 'RLS, encrypted storage, admin audit.' },
            { icon: Zap, t: lang === 'th' ? 'รวดเร็วทันใจ' : 'Lightning fast', d: lang === 'th' ? 'Streaming AI, real-time preview' : 'Streaming AI, real-time preview.' },
          ].map((f, i) => (
            <div key={i} className="glass rounded-2xl p-6 hover:bg-white/5 transition-colors hover-lift">
              <div className="h-10 w-10 rounded-xl bg-gradient-hero flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-display font-semibold mb-1">{f.t}</h3>
              <p className="text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-20">
        <div className="glass-strong rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-hero opacity-10" />
          <div className="relative">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              {lang === 'th' ? 'พร้อมเริ่มสร้างหรือยัง?' : 'Ready to start creating?'}
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              {lang === 'th' ? 'สมัครฟรี รับ 150 แต้ม + ตั๋ววงล้อเงิน 1 ใบทันที' : 'Sign up free — get 150 points + 1 Silver wheel ticket instantly.'}
            </p>
            <Button asChild size="lg" className="bg-gradient-hero text-primary-foreground border-0 h-12 px-10 glow-primary">
              <Link to="/auth">
                {t('hero_cta_primary')} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function LoggedInDashboard() {
  const { t, lang } = useLang();
  const { profile, user, loading } = useAuth();
  const name = profile?.display_name?.trim() || profile?.email?.split('@')[0] || (lang === 'th' ? 'สมาชิก' : 'Member');

  const [welcomeEligible, setWelcomeEligible] = useState<boolean>(false);
  const [welcomeTimeLeft, setWelcomeTimeLeft] = useState<number>(0);

  // Check if eligible for welcome package
  useEffect(() => {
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

  return (
    <>
      <section className="relative pt-16 pb-12 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-aurora opacity-70" />
        <div className="container max-w-5xl">
          <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-2">{t('home_logged_kicker')}</p>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold text-center text-gradient mb-3">
            {lang === 'th' ? `สวัสดี ${name}` : `Hi, ${name}`}
          </h1>
          <p className="text-center text-muted-foreground max-w-2xl mx-auto text-base md:text-lg mb-3">
            {t('home_logged_sub')}
          </p>
          <p className="text-center text-sm text-muted-foreground/90 max-w-2xl mx-auto mb-8 leading-relaxed">
            {t('home_logged_sub2')}
          </p>

          {/* Welcome Package Prominent Banner */}
          {welcomeEligible && welcomeTimeLeft > 0 && (
            <div className="relative mb-10 group animate-fade-in slide-in-from-bottom-4">
              <div className="absolute -inset-1 bg-gradient-to-r from-success/40 via-primary/30 to-success/40 rounded-3xl blur-xl opacity-60 animate-pulse-glow" />
              <div className="relative glass-strong rounded-3xl p-6 md:p-8 border-2 border-success/50 flex flex-col md:flex-row items-center gap-6 justify-between overflow-hidden">
                {/* Background flare */}
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-success/20 rounded-full blur-3xl pointer-events-none" />
                
                <div className="flex-1 text-center md:text-left z-10">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider px-3 py-1 mb-2 rounded-full bg-destructive/10 text-destructive border border-destructive/30 animate-pulse">
                    <Sparkles className="h-3.5 w-3.5" />
                    {lang === 'th' ? '🔥 ด่วนพิเศษสำหรับลูกค้าใหม่!' : '🔥 Urgent Special for New Users!'}
                  </div>
                  <h3 className="font-display text-2xl md:text-4xl font-extrabold text-foreground mb-2 mt-1">
                    {lang === 'th' ? 'แพ็กเกจต้อนรับ 150 บาท' : '150 THB Welcome Package'}
                  </h3>
                  <p className="text-muted-foreground mb-4 md:mb-0 text-sm md:text-base leading-relaxed max-w-xl">
                    {lang === 'th' ? 'รับจุกๆ 500 แต้ม + ตั๋วทอง 1 ใบ + ตั๋วแพลทินัม 1 ใบ (คุ้มกว่านี้ไม่มีอีกแล้ว จำกัด 1 สิทธิ์ต่อคนเท่านั้น)' : 'Get 500 pts + 1 Gold + 1 Platinum (Best value guaranteed, limit 1 per account).'}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-3 shrink-0 z-10 w-full md:w-auto">
                  <div className="inline-flex items-center gap-2 text-xl font-mono font-bold tracking-widest px-5 py-2.5 rounded-xl bg-black/40 text-success border border-success/30 shadow-inner">
                    <Timer className="h-5 w-5 animate-pulse" />
                    {formatWelcomeCountdown(welcomeTimeLeft)}
                  </div>
                  <Button asChild size="lg" className="w-full bg-gradient-to-r from-success to-emerald-500 hover:from-success/90 hover:to-emerald-500/90 text-white border-0 shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] transition-all scale-100 hover:scale-105 h-12 text-base font-semibold">
                    <Link to="/topup?pkg=p150">
                      {lang === 'th' ? 'รับสิทธิ์ตอนนี้เลย!' : 'Claim Offer Now!'}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="glass-strong rounded-2xl p-5 md:p-6 mb-8 border border-white/10">
            {loading && !profile ? (
              <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('home_balance_loading')}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center stagger-fade-up">
                <div className="rounded-xl bg-white/5 py-3 px-2">
                  <div className="text-2xl md:text-3xl font-bold text-gradient">{(profile?.points ?? 0).toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t('home_balance_points')}</div>
                </div>
                <div className="rounded-xl bg-white/5 py-3 px-2">
                  <div className="text-2xl md:text-3xl font-bold text-silver">{profile?.silver_tickets ?? 0}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t('home_balance_silver')}</div>
                </div>
                <div className="rounded-xl bg-white/5 py-3 px-2">
                  <div className="text-2xl md:text-3xl font-bold text-gold">{profile?.gold_tickets ?? 0}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t('home_balance_gold')}</div>
                </div>
                <div className="rounded-xl bg-white/5 py-3 px-2">
                  <div className="text-2xl md:text-3xl font-bold text-platinum">{profile?.platinum_tickets ?? 0}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t('home_balance_platinum')}</div>
                </div>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 stagger-fade-up">
            {[
              { to: '/builder', label: t('home_quick_builder'), icon: Sparkles, primary: true },
              { to: '/topup', label: t('home_quick_topup'), icon: Wallet, primary: false },
              { to: '/wheels', label: t('home_quick_wheels'), icon: Disc3, primary: false },
              { to: '/projects', label: t('home_quick_projects'), icon: FolderOpen, primary: false },
            ].map((q) => (
              <Button
                key={q.to}
                asChild
                variant={q.primary ? 'default' : 'outline'}
                className={cn(
                  'h-auto min-h-[3.25rem] py-3 justify-center gap-2',
                  q.primary && 'bg-gradient-hero text-primary-foreground border-0 glow-primary',
                  !q.primary && 'glass border-white/15',
                )}
              >
                <Link to={q.to}>
                  <q.icon className="h-4 w-4 shrink-0" />
                  <span className="text-sm font-semibold">{q.label}</span>
                </Link>
              </Button>
            ))}
          </div>
          <div className="flex justify-center mt-3">
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5">
              <Link to="/guide">
                <BookOpen className="h-4 w-4" />
                {t('home_quick_guide')}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container py-12 max-w-5xl">
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold">{t('home_caps_title')}</h2>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto leading-relaxed">{t('home_caps_sub')}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 stagger-fade-up">
          {(
            [
              { Icon: Sparkles, title: t('home_cap_build_title'), body: t('home_cap_build_desc') },
              { Icon: FolderOpen, title: t('home_cap_projects_title'), body: t('home_cap_projects_desc') },
              { Icon: Disc3, title: t('home_cap_wheels_title'), body: t('home_cap_wheels_desc') },
              { Icon: Wallet, title: t('home_cap_topup_title'), body: t('home_cap_topup_desc') },
            ] as const
          ).map(({ Icon, title, body }) => (
            <div key={title} className="glass rounded-2xl p-6 border border-white/10 hover-lift">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary-glow mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-12 max-w-5xl">
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold">{t('home_ai_how_title')}</h2>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">{t('home_ai_how_sub')}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8 stagger-fade-up">
          <div className="glass rounded-2xl p-6 border border-white/10 hover-lift">
            <div className="flex items-center gap-2 text-primary-glow mb-3">
              <Sparkles className="h-6 w-6" />
              <h3 className="font-display font-semibold text-lg">{t('home_ai_mode_chat_title')}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{t('home_ai_mode_chat_desc')}</p>
          </div>
          <div className="glass rounded-2xl p-6 border border-white/10 hover-lift">
            <div className="flex items-center gap-2 text-secondary mb-3">
              <ScanEye className="h-6 w-6" />
              <h3 className="font-display font-semibold text-lg">{t('home_ai_mode_vision_title')}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{t('home_ai_mode_vision_desc')}</p>
          </div>
        </div>

        <div className="glass-strong rounded-2xl p-6 md:p-8 border border-white/10 mb-8">
          <div className="flex items-start gap-3 mb-4">
            <Coins className="h-6 w-6 text-warning shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-semibold text-lg">{t('home_ai_options_title')}</h3>
              <p className="text-xs text-muted-foreground mt-1">{t('home_ai_options_note')}</p>
            </div>
          </div>
          <ul className="space-y-2 text-sm">
            {SITE_TYPE_ROWS.map((row) => (
              <li key={row.en} className="flex justify-between gap-4 border-b border-white/5 pb-2 last:border-0 last:pb-0">
                <span>{lang === 'th' ? row.th : row.en}</span>
                <span className="font-mono text-warning shrink-0">{row.pts} {t('points')}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass rounded-2xl p-6 border border-primary/20 bg-primary/5">
          <div className="flex items-start gap-3">
            <LayoutGrid className="h-6 w-6 text-primary shrink-0" />
            <div>
              <h3 className="font-display font-semibold text-lg mb-2">{t('home_ai_output_title')}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t('home_ai_output_desc')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-12 max-w-5xl border-t border-white/10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-success/15 text-success mb-4 mx-auto">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold">{t('home_security_title')}</h2>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto leading-relaxed">{t('home_security_sub')}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 stagger-fade-up">
          {(
            [
              { Icon: Shield, title: t('home_sec_1_title'), body: t('home_sec_1_body') },
              { Icon: Receipt, title: t('home_sec_2_title'), body: t('home_sec_2_body') },
              { Icon: Lock, title: t('home_sec_3_title'), body: t('home_sec_3_body') },
              { Icon: BadgeCheck, title: t('home_sec_4_title'), body: t('home_sec_4_body') },
            ] as const
          ).map(({ Icon, title, body }) => (
            <div key={title} className="glass rounded-2xl p-6 border border-white/10 hover-lift">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/15 text-secondary mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display font-semibold text-base mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-12 pb-24 max-w-5xl">
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold">{t('home_promo_title')}</h2>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">{t('home_promo_sub')}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8 stagger-fade-up">
          {TOPUP_SUMMARY.map((p) => (
            <div
              key={p.amount}
              className={cn(
                'relative glass rounded-2xl p-6 border flex flex-col hover-lift',
                p.popular ? 'border-warning/40 bg-warning/5' : 'border-white/10',
              )}
            >
              {p.popular && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-warning text-warning-foreground">
                  {t('home_promo_popular')}
                </span>
              )}
              <div className="text-3xl font-bold text-gradient mb-1">
                ฿{p.amount}
                <span className="text-sm font-normal text-muted-foreground ml-1">{t('home_promo_baht')}</span>
              </div>
              <p className="text-sm font-semibold text-foreground/90 mt-2">
                {p.points.toLocaleString()} {t('points')}
                {p.gold > 0 && (
                  <span className="text-gold font-medium">
                    {' '}
                    · +{p.gold} {t('home_balance_gold')}
                  </span>
                )}
                {p.platinum > 0 && (
                  <span className="text-platinum font-medium">
                    {' '}
                    · +{p.platinum} {t('home_balance_platinum')}
                  </span>
                )}
              </p>
              <ul className="text-sm text-muted-foreground space-y-2 flex-1 mt-4 mb-2 text-left">
                {t(p.linesKey)
                  .split('|')
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <BadgeCheck className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                      <span className="leading-snug">{line}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild size="lg" className="bg-gradient-hero text-primary-foreground border-0 w-full sm:w-auto glow-primary">
            <Link to="/topup">
              {t('home_promo_cta')} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="glass border-white/15 w-full sm:w-auto">
            <Link to="/topup">{t('home_promo_more')}</Link>
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-10 max-w-xl mx-auto flex items-start justify-center gap-2">
          <Disc3 className="h-4 w-4 shrink-0 mt-0.5 text-gold" />
          {t('home_extra_wheels')}
        </p>
        <p className="text-center text-xs text-muted-foreground/80 mt-6 max-w-2xl mx-auto leading-relaxed border border-white/10 rounded-xl px-4 py-3 glass">
          {t('home_trust_note')}
        </p>
      </section>
    </>
  );
}

const Index = () => {
  const { user } = useAuth();

  return <AppShell>{user ? <LoggedInDashboard /> : <GuestLanding />}</AppShell>;
};

export default Index;
