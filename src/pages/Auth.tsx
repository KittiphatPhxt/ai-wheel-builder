import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useLang } from '@/contexts/LanguageContext';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const signupSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(72),
  display_name: z.string().trim().min(1).max(60),
});
const signinSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});

const AuthPage = () => {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'signup') {
        const parsed = signupSchema.safeParse({ email, password, display_name: displayName });
        if (!parsed.success) {
          toast.error(lang === 'th' ? 'ข้อมูลไม่ถูกต้อง' : 'Invalid input');
          setLoading(false);
          return;
        }
        const redirectUrl = `${window.location.origin}/`;
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: redirectUrl,
            data: { display_name: parsed.data.display_name },
          },
        });
        if (error) {
          toast.error(error.message);
        } else {
          toast.success(lang === 'th' ? 'สมัครสำเร็จ! เข้าสู่ระบบให้คุณแล้ว' : 'Signed up! Logging you in.');
          navigate('/');
        }
      } else {
        const parsed = signinSchema.safeParse({ email, password });
        if (!parsed.success) {
          toast.error(lang === 'th' ? 'ข้อมูลไม่ถูกต้อง' : 'Invalid input');
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          toast.error(error.message);
        } else {
          navigate('/');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell hideTicker>
      <div className="container max-w-md py-16">
        <div className="glass-strong rounded-3xl p-8 animate-scale-in">
          <div className="flex items-center justify-center mb-6">
            <div className="h-14 w-14 rounded-2xl bg-gradient-hero flex items-center justify-center glow-primary">
              <Sparkles className="h-7 w-7 text-primary-foreground" />
            </div>
          </div>
          <h1 className="font-display text-2xl font-bold text-center mb-1">
            {mode === 'signin' ? t('auth_signin_title') : t('auth_signup_title')}
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-6">
            {lang === 'th' ? 'รับ 150 แต้มต้อนรับเมื่อสมัคร' : 'Get 150 welcome points on signup'}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <Label htmlFor="dn">{t('auth_displayname')}</Label>
                <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required maxLength={60} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="em">{t('auth_email')}</Label>
              <Input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={255} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pw">{t('auth_password')}</Label>
              <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} maxLength={72} />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-hero text-primary-foreground border-0">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === 'signin' ? t('auth_signin_btn') : t('auth_signup_btn')}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => setMode((m) => (m === 'signin' ? 'signup' : 'signin'))}
            className="w-full mt-4 text-sm text-muted-foreground hover:text-foreground transition"
          >
            {mode === 'signin' ? t('auth_switch_to_signup') : t('auth_switch_to_signin')}
          </button>
        </div>
      </div>
    </AppShell>
  );
};

export default AuthPage;
