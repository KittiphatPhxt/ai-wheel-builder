import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Sparkles, Coins, Ticket, Menu, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function Header() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('nav_home') },
    { to: '/builder', label: t('nav_builder') },
    { to: '/wheels', label: t('nav_wheels') },
    { to: '/inventory', label: t('nav_inventory') },
    { to: '/topup', label: t('nav_topup') },
    { to: '/guide', label: t('nav_guide') },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
      isActive ? 'text-primary-glow bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
    );

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-strong border-b border-white/10">
        <div className="container flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="relative h-9 w-9 rounded-xl bg-gradient-hero flex items-center justify-center glow-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <div className="font-display font-bold text-base leading-tight text-gradient">AI-Builder</div>
              {/* <div className="text-[10px] text-muted-foreground tracking-wider uppercase">smart AI</div> */}
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                {t('nav_admin')}
              </NavLink>
            )}
          </nav>

          {/* Right cluster */}
          <div className="flex items-center gap-2">
            {/* Lang toggle - always visible next to hamburger */}
            <div className="flex glass rounded-full p-0.5 text-xs font-medium">
              <button
                onClick={() => setLang('th')}
                className={cn('px-3 py-1 rounded-full transition', lang === 'th' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
              >
                TH
              </button>
              <button
                onClick={() => setLang('en')}
                className={cn('px-3 py-1 rounded-full transition', lang === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
              >
                EN
              </button>
            </div>

            {user && profile ? (
              <>
                {/* Persistent HUD: visible on xl and above */}
                <div className="hidden xl:flex items-center gap-2 glass rounded-full px-2.5 py-1.5 sm:px-3" title={`${profile.points} pts · S${profile.silver_tickets} G${profile.gold_tickets} P${profile.platinum_tickets}`}>
                  <div className="flex items-center gap-1 text-sm font-semibold">
                    <Coins className="h-4 w-4 text-warning shrink-0" />
                    <span>{profile.points}</span>
                  </div>
                  <div className="h-4 w-px bg-border" />
                  <div className="flex items-center gap-0.5 text-xs sm:text-sm font-medium">
                    <Ticket className="h-3.5 w-3.5 text-silver shrink-0" />
                    <span className="text-silver">{profile.silver_tickets}</span>
                    <span className="text-gold ml-1">{profile.gold_tickets}</span>
                    <span className="text-platinum ml-1">{profile.platinum_tickets}</span>
                  </div>
                </div>
                <Button className="hidden xl:flex" size="icon" variant="ghost" onClick={() => signOut()} title={t('nav_signout')}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate('/auth')} className="hidden xl:flex bg-gradient-hero text-primary-foreground border-0 hover:opacity-90">
                {t('nav_signin')}
              </Button>
            )}

            <Button size="icon" variant="ghost" className="xl:hidden" onClick={() => setOpen((v) => !v)}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="xl:hidden border-t border-white/10 px-4 py-3 flex flex-col gap-1 animate-fade-in absolute top-full left-0 right-0 bg-background/95 backdrop-blur-md shadow-lg border-b pb-4">
            {/* HUD inside menu for smaller screens */}
            {user && profile && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 mb-2 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Coins className="h-4 w-4 text-warning shrink-0" />
                  <span>{profile.points} Points</span>
                </div>
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span className="flex items-center gap-1 text-silver"><Ticket className="h-3.5 w-3.5" />{profile.silver_tickets}</span>
                  <span className="flex items-center gap-1 text-gold"><Ticket className="h-3.5 w-3.5" />{profile.gold_tickets}</span>
                  <span className="flex items-center gap-1 text-platinum"><Ticket className="h-3.5 w-3.5" />{profile.platinum_tickets}</span>
                </div>
              </div>
            )}
            
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
                {t('nav_admin')}
              </NavLink>
            )}

            {/* Auth actions inside menu */}
            <div className="pt-3 mt-1 border-t border-white/10">
              {user ? (
                <Button variant="ghost" className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => { signOut(); setOpen(false); }}>
                  <LogOut className="h-4 w-4 mr-2" />
                  {t('nav_signout')}
                </Button>
              ) : (
                <Button onClick={() => { navigate('/auth'); setOpen(false); }} className="w-full bg-gradient-hero text-primary-foreground border-0">
                  {t('nav_signin')}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
