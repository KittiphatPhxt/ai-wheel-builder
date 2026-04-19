import { useLang } from '@/contexts/LanguageContext';
import { AppShell } from '@/components/layout/AppShell';
import { Sparkles, Mail, MessageCircle, Shield } from 'lucide-react';

const About = () => {
  const { lang } = useLang();
  const isTh = lang === 'th';

  return (
    <AppShell>
      <div className="container max-w-3xl py-12">
        <div className="text-center mb-10">
          <div className="inline-flex h-16 w-16 rounded-2xl bg-gradient-hero items-center justify-center glow-primary mb-4">
            <Sparkles className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-gradient">
            {isTh ? 'เกี่ยวกับ AI Web-Builder' : 'About AI Web-Builder'}
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
            {isTh
              ? 'แพลตฟอร์มสร้างเว็บไซต์ด้วย AI พร้อมระบบเกมมิฟิเคชันที่สนุกและตอบแทนคุณทุกครั้งที่ใช้งาน'
              : 'An AI-powered website builder with a gamification layer that rewards you every time you use it.'}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 stagger-fade-up">
          <div className="glass rounded-2xl p-6 hover-lift">
            <Mail className="h-7 w-7 text-secondary mb-3" />
            <h3 className="font-semibold mb-1">{isTh ? 'อีเมล' : 'Email'}</h3>
            <a href="mailto:support@aiwebbuilder.app" className="text-sm text-muted-foreground hover:text-foreground">
              support@aiwebbuilder.app
            </a>
          </div>
          <div className="glass rounded-2xl p-6 hover-lift">
            <MessageCircle className="h-7 w-7 text-primary mb-3" />
            <h3 className="font-semibold mb-1">{isTh ? 'เวลาทำการ' : 'Hours'}</h3>
            <p className="text-sm text-muted-foreground">{isTh ? 'จันทร์–ศุกร์ 09:00–18:00 (GMT+7)' : 'Mon–Fri 09:00–18:00 (GMT+7)'}</p>
          </div>
          <div className="glass rounded-2xl p-6 sm:col-span-2 hover-lift">
            <Shield className="h-7 w-7 text-warning mb-3" />
            <h3 className="font-semibold mb-1">{isTh ? 'รายงานปัญหา / ละเมิด' : 'Report abuse'}</h3>
            <p className="text-sm text-muted-foreground">
              {isTh
                ? 'พบเว็บไซต์ที่ละเมิดข้อกำหนด? แจ้งที่ abuse@aiwebbuilder.app — เราจะดำเนินการภายใน 24 ชม.'
                : 'Spotted a violating site? Report to abuse@aiwebbuilder.app — we act within 24 hours.'}
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default About;
