import { Link } from 'react-router-dom';
import { useLang } from '@/contexts/LanguageContext';
import { Sparkles, Mail, Shield } from 'lucide-react';

export function Footer() {
  const { t } = useLang();

  return (
    <footer className="mt-24 border-t border-white/10">
      <div className="container py-12 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-hero flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-gradient">AI Web-Builder</span>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            {t('tagline')}
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <Shield className="h-3.5 w-3.5" />
            <span>Secured by Lovable Cloud · End-to-end encrypted</span>
          </div>
        </div>

        <div>
          <div className="text-sm font-semibold mb-3">{t('footer_legal')}</div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/terms" className="hover:text-foreground">{t('footer_terms')}</Link></li>
            <li><Link to="/privacy" className="hover:text-foreground">{t('footer_privacy')}</Link></li>
          </ul>
        </div>

        <div>
          <div className="text-sm font-semibold mb-3">{t('footer_support')}</div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">{t('footer_about')}</Link></li>
            <li><Link to="/guide" className="hover:text-foreground">{t('nav_guide')}</Link></li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" />
              <a href="mailto:support@aiwebbuilder.app" className="hover:text-foreground">support@aiwebbuilder.app</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-muted-foreground">
        {t('footer_copy')}
      </div>
    </footer>
  );
}
