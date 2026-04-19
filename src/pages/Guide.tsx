import { useLang } from '@/contexts/LanguageContext';
import { AppShell } from '@/components/layout/AppShell';
import { UserPlus, Sparkles, Disc3, Wallet, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const Guide = () => {
  const { t, lang } = useLang();

  const steps = [
    { icon: UserPlus, title: t('guide_step1_title'), body: t('guide_step1_body'), grad: 'from-primary to-secondary' },
    { icon: Sparkles, title: t('guide_step2_title'), body: t('guide_step2_body'), grad: 'from-secondary to-accent' },
    { icon: Disc3, title: t('guide_step3_title'), body: t('guide_step3_body'), grad: 'from-amber-400 to-orange-500' },
    { icon: Wallet, title: t('guide_step4_title'), body: t('guide_step4_body'), grad: 'from-cyan-400 via-fuchsia-400 to-rose-400' },
  ];

  return (
    <AppShell>
      <div className="container py-12 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl font-bold text-gradient">{t('guide_title')}</h1>
          <p className="text-muted-foreground mt-2">
            {lang === 'th' ? 'เริ่มต้นได้ใน 4 ขั้นตอนง่ายๆ' : '4 simple steps to get started'}
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((s, i) => (
            <div key={i} className="glass-strong rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start gap-6 animate-fade-up hover-lift" style={{ animationDelay: `${i * 100}ms` }}>
              {/* Illustrated step number + icon */}
              <div className="shrink-0 relative">
                <div className={`h-24 w-24 rounded-2xl bg-gradient-to-br ${s.grad} flex items-center justify-center shadow-2xl`}>
                  <s.icon className="h-10 w-10 text-background" />
                </div>
                <div className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-background border-2 border-foreground/20 flex items-center justify-center font-display font-bold text-sm">
                  {i + 1}
                </div>
              </div>
              <div className="flex-1">
                <h2 className="font-display text-2xl font-bold mb-2">{s.title}</h2>
                <p className="text-muted-foreground leading-relaxed">{s.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button asChild size="lg" className="bg-gradient-hero text-primary-foreground border-0 h-12 px-8 glow-primary">
            <Link to="/builder">
              {t('hero_cta_primary')} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
};

export default Guide;
