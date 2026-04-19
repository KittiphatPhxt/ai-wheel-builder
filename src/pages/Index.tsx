import { Link } from 'react-router-dom';
import { useLang } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Sparkles, ScanEye, Disc3, Wallet, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WelcomeDialog } from '@/components/WelcomeDialog';

const Index = () => {
  const { t, lang } = useLang();
  const { user, profile, refreshProfile } = useAuth();
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  // Show welcome popup ONLY ONCE after account creation.
  // Conditions: user + profile loaded, not admin, profile.is_onboarded === false, no localStorage flag.
  useEffect(() => {
    if (!user || !profile) return;
    if (user.email === 'kittiphat.pnk@gmail.com') return; // admin exclusion
    const key = `welcome_shown_${user.id}`;
    if (localStorage.getItem(key) === 'true') return;
    if ((profile as { is_onboarded?: boolean }).is_onboarded === true) return;
    setWelcomeOpen(true);
  }, [user, profile]);

  const handleWelcomeClose = async () => {
    setWelcomeOpen(false);
    if (!user) return;
    localStorage.setItem(`welcome_shown_${user.id}`, 'true');
    try {
      await import('@/integrations/supabase/client').then(({ supabase }) =>
        supabase.from('profiles').update({ is_onboarded: true }).eq('id', user.id),
      );
      await refreshProfile();
    } catch (e) {
      console.error('onboard update failed', e);
    }
  };

  return (
    <AppShell>
      <WelcomeDialog open={welcomeOpen} onClose={handleWelcomeClose} />

      {/* Hero */}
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
              <Link to={user ? '/builder' : '/auth'}>
                {t('hero_cta_primary')} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="glass border-white/15 h-12 px-8 text-base">
              <Link to="/guide">{t('hero_cta_secondary')}</Link>
            </Button>
          </div>
        </div>

        {/* Floating preview cards */}
        <div className="container mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl">
          {[
            { icon: Sparkles, title: t('builder_chat_title'), desc: t('builder_chat_desc'), color: 'text-primary-glow' },
            { icon: ScanEye, title: t('builder_vision_title'), desc: t('builder_vision_desc'), color: 'text-secondary' },
            { icon: Disc3, title: t('wheels_title'), desc: t('wheels_sub'), color: 'text-gold' },
          ].map((f, i) => (
            <div key={i} className="glass rounded-2xl p-6 animate-fade-up hover:translate-y-[-4px] transition-transform" style={{ animationDelay: `${300 + i * 100}ms` }}>
              <f.icon className={`h-8 w-8 ${f.color} mb-3`} />
              <h3 className="font-display font-semibold text-lg mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section className="container py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-4xl font-bold">
            {lang === 'th' ? 'ทุกอย่างที่ครีเอเตอร์ต้องการ' : 'Everything a creator needs'}
          </h2>
          <p className="text-muted-foreground mt-3">
            {lang === 'th' ? 'จากไอเดียสู่เว็บไซต์ พร้อมระบบเกมมิฟิเคชันครบครัน' : 'From idea to live site — gamified end-to-end'}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: Sparkles, t: lang === 'th' ? 'AI Chat Builder' : 'AI Chat Builder', d: lang === 'th' ? 'พิมพ์ไอเดีย AI สร้างเว็บให้ทันที' : 'Type your idea, AI builds it live.' },
            { icon: ScanEye, t: lang === 'th' ? 'Visual AI Scanner' : 'Visual AI Scanner', d: lang === 'th' ? 'อัปโหลดภาพ → เลย์เอาต์ HTML/Tailwind' : 'Upload an image → HTML/Tailwind layout.' },
            { icon: Disc3, t: lang === 'th' ? 'วงล้อ 3 ระดับ' : '3-Tier Lucky Wheels', d: lang === 'th' ? 'เงิน · ทอง · แพลทินัม Jackpot' : 'Silver · Gold · Platinum Jackpot.' },
            { icon: Wallet, t: lang === 'th' ? 'PromptPay + AI Slip' : 'PromptPay + AI Slip', d: lang === 'th' ? 'AI ตรวจสลิปทันที ไม่ต้องรอ' : 'AI verifies your slip instantly.' },
            { icon: ShieldCheck, t: lang === 'th' ? 'ปลอดภัยระดับองค์กร' : 'Enterprise security', d: lang === 'th' ? 'RLS, Encrypted Storage, Admin Audit' : 'RLS, encrypted storage, admin audit.' },
            { icon: Zap, t: lang === 'th' ? 'รวดเร็วทันใจ' : 'Lightning fast', d: lang === 'th' ? 'Streaming AI, real-time preview' : 'Streaming AI, real-time preview.' },
          ].map((f, i) => (
            <div key={i} className="glass rounded-2xl p-6 hover:bg-white/5 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-gradient-hero flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-display font-semibold mb-1">{f.t}</h3>
              <p className="text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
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
              <Link to={user ? '/builder' : '/auth'}>
                {t('hero_cta_primary')} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </AppShell>
  );
};

export default Index;
