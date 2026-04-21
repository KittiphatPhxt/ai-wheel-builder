import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useLang } from '@/contexts/LanguageContext';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2, Mail, CircleCheck, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const signupSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(72),
  display_name: z.string().trim().min(1).max(60),
});
const signinSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});
const resetSchema = z.object({
  email: z.string().trim().email().max(255),
});
const updatePasswordSchema = z.object({
  password: z.string().min(6).max(72),
});

const AuthPage = () => {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset' | 'updatePassword'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  /** Set when signUp succeeds but Supabase requires email confirmation (no session yet). */
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);
  const [lastEmailSent, setLastEmailSent] = useState<number | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [emailSendCount, setEmailSendCount] = useState<number>(0);

  useEffect(() => {
    // Check if user is coming from password reset link
    const accessToken = searchParams.get('access_token');
    const refreshToken = searchParams.get('refresh_token');
    const type = searchParams.get('type');

    if (accessToken && refreshToken && type === 'recovery') {
      setMode('updatePassword');
    }
  }, [searchParams]);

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

        if (!checkEmailCooldown()) {
          if (emailSendCount >= 5) {
            toast.error(lang === 'th' ? 'คุณได้ส่งอีเมลยืนยันเกินขีดจำกัดแล้ว กรุณาติดต่อฝ่ายสนับสนุน' : 'You have exceeded the email sending limit. Please contact support.');
          } else {
            toast.error(lang === 'th' ? `กรุณารอ ${cooldownRemaining} วินาทีก่อนส่งอีเมลใหม่` : `Please wait ${cooldownRemaining} seconds before sending another email`);
          }
          setLoading(false);
          return;
        }

        const redirectUrl = `${window.location.origin}/`;
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: redirectUrl,
            data: { display_name: parsed.data.display_name },
          },
        });
        if (error) {
          handleAuthError(error);
        } else if (data.user && !data.session) {
          setLastEmailSent(Date.now());
          setEmailSendCount(prev => prev + 1);
          setRetryCount(0); // Reset retry count on success
          setPassword('');
          const addr = data.user.email ?? parsed.data.email;
          setPendingVerifyEmail(addr);
          toast.info(t('auth_signup_verify_toast'), { duration: 14000 });
        } else {
          setPendingVerifyEmail(null);
          setRetryCount(0); // Reset retry count on success
          toast.success(t('auth_signup_success_direct'));
          navigate('/');
        }
      } else if (mode === 'reset') {
        const parsed = resetSchema.safeParse({ email });
        if (!parsed.success) {
          toast.error(lang === 'th' ? 'ข้อมูลไม่ถูกต้อง' : 'Invalid input');
          setLoading(false);
          return;
        }

        if (!checkEmailCooldown()) {
          if (emailSendCount >= 5) {
            toast.error(lang === 'th' ? 'คุณได้ส่งอีเมลรีเซ็ตรหัสผ่านเกินขีดจำกัดแล้ว กรุณาติดต่อฝ่ายสนับสนุน' : 'You have exceeded the password reset email limit. Please contact support.');
          } else {
            toast.error(lang === 'th' ? `กรุณารอ ${cooldownRemaining} วินาทีก่อนส่งอีเมลใหม่` : `Please wait ${cooldownRemaining} seconds before sending another email`);
          }
          setLoading(false);
          return;
        }

        const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
          redirectTo: `${window.location.origin}/auth`,
        });
        if (error) {
          handleAuthError(error);
        } else {
          setLastEmailSent(Date.now());
          setEmailSendCount(prev => prev + 1);
          setRetryCount(0); // Reset retry count on success
          toast.success(t('auth_reset_password_success'));
          setMode('signin');
        }
      } else if (mode === 'updatePassword') {
        const parsed = updatePasswordSchema.safeParse({ password });
        if (!parsed.success) {
          toast.error(lang === 'th' ? 'ข้อมูลไม่ถูกต้อง' : 'Invalid input');
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.updateUser({
          password: parsed.data.password,
        });
        if (error) {
          handleAuthError(error);
        } else {
          toast.success(t('auth_update_password_success'));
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
          handleAuthError(error);
        } else {
          navigate('/');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const goToSignInAfterVerify = () => {
    if (pendingVerifyEmail) setEmail(pendingVerifyEmail);
    setPendingVerifyEmail(null);
    setPassword('');
    setMode('signin');
  };

  const handleAuthError = (error: any) => {
    if (error.message?.includes('rate limit') || error.message?.includes('Rate limit') || error.status === 429) {
      setRetryCount(prev => prev + 1);
      const waitTime = Math.min(Math.pow(2, retryCount + 1), 60); // Exponential backoff in minutes
      toast.error(t('auth_rate_limit_error').replace('1 hour', `${waitTime} minute${waitTime > 1 ? 's' : ''}`), { duration: 10000 });
    } else if (error.message?.includes('email') || error.message?.includes('Email')) {
      toast.error(t('auth_email_error') + ': ' + error.message);
      // Reset email send count on email-related errors (like invalid email)
      setEmailSendCount(0);
    } else if (error.message?.includes('network') || error.message?.includes('Network')) {
      toast.error(lang === 'th' ? 'ปัญหาเครือข่าย กรุณาลองใหม่' : 'Network error, please try again');
    } else if (error.message?.includes('timeout') || error.message?.includes('Timeout')) {
      toast.error(lang === 'th' ? 'การเชื่อมต่อหมดเวลา กรุณาลองใหม่' : 'Connection timeout, please try again');
    } else {
      toast.error(error.message);
      // Reset retry count and email send count on non-rate-limit errors
      setRetryCount(0);
      setEmailSendCount(0);
    }
  };

  const checkEmailCooldown = () => {
    // Hard limit: block after 5 attempts
    if (emailSendCount >= 5) {
      return false;
    }

    if (!lastEmailSent) return true;
    const now = Date.now();
    // Exponential backoff: base 1 minute, multiply by 2^retryCount, max 60 minutes
    const baseCooldownMs = 60 * 1000; // 1 minute base
    const multiplier = Math.min(Math.pow(2, retryCount), 60); // Max 60x multiplier (60 minutes)
    const cooldownMs = baseCooldownMs * multiplier;
    const remaining = cooldownMs - (now - lastEmailSent);
    if (remaining > 0) {
      setCooldownRemaining(Math.ceil(remaining / 1000));
      return false;
    }
    setCooldownRemaining(0);
    return true;
  };

  const switchMode = (newMode: 'signin' | 'signup' | 'reset' | 'updatePassword') => {
    setMode(newMode);
    setPendingVerifyEmail(null);
    setEmailSendCount(0); // Reset email send count when switching modes
    if (newMode !== 'signup') setDisplayName('');
    if (newMode === 'reset') setPassword('');
  };

  // Countdown timer for cooldown display
  useEffect(() => {
    if (cooldownRemaining > 0) {
      const timer = setTimeout(() => {
        setCooldownRemaining(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldownRemaining]);

  return (
    <AppShell hideTicker>
      <div className="container max-w-md py-16">
        <div className="glass-strong rounded-3xl p-8 animate-scale-in">
          {pendingVerifyEmail ? (
            <>
              <div className="flex items-center justify-center mb-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-success/30 to-success/5 border border-success/25 flex items-center justify-center">
                  <CircleCheck className="h-8 w-8 text-success" strokeWidth={2} />
                </div>
              </div>
              <h1 className="font-display text-2xl font-bold text-center mb-1">
                {t('auth_signup_done_title')}
              </h1>
              <p className="text-sm text-muted-foreground text-center mb-6">{t('auth_signup_done_sub')}</p>

              <Alert className="mb-6 border-primary/35 bg-primary/10 text-foreground [&>svg]:text-primary">
                <Mail className="h-4 w-4" />
                <AlertTitle className="text-base">{t('auth_signup_verify_title')}</AlertTitle>
                <AlertDescription className="mt-2 space-y-3 text-foreground/90">
                  <p>{t('auth_signup_verify_intro')}</p>
                  <p className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 font-mono text-sm font-medium break-all">
                    {pendingVerifyEmail}
                  </p>
                  <p className="text-xs text-muted-foreground">{t('auth_signup_verify_spam')}</p>
                </AlertDescription>
              </Alert>

              <Button
                type="button"
                className="w-full bg-gradient-hero text-primary-foreground border-0"
                onClick={goToSignInAfterVerify}
              >
                {t('auth_go_signin')}
              </Button>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center mb-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-hero flex items-center justify-center glow-primary">
                  <Sparkles className="h-7 w-7 text-primary-foreground" />
                </div>
              </div>
              <h1 className="font-display text-2xl font-bold text-center mb-1">
                {mode === 'signin'
                  ? t('auth_signin_title')
                  : mode === 'signup'
                    ? t('auth_signup_title')
                    : mode === 'reset'
                      ? t('auth_reset_password_title')
                      : t('auth_update_password_title')}
              </h1>
              <p className="text-sm text-muted-foreground text-center mb-6">
                {mode === 'signup'
                  ? lang === 'th'
                    ? 'รับ 150 แต้มต้อนรับเมื่อสมัคร'
                    : 'Get 150 welcome points on signup'
                  : mode === 'reset'
                    ? t('auth_reset_password_desc')
                    : mode === 'updatePassword'
                      ? t('auth_update_password_desc')
                      : lang === 'th'
                        ? 'ยินดีต้อนรับกลับมา'
                        : 'Welcome back'}
              </p>

              <form onSubmit={submit} className="space-y-4">
                {mode === 'signup' && (
                  <div className="space-y-1.5">
                    <Label htmlFor="dn">{t('auth_displayname')}</Label>
                    <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required maxLength={60} />
                  </div>
                )}
                {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
                  <div className="space-y-1.5">
                    <Label htmlFor="em">{t('auth_email')}</Label>
                    <Input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={255} />
                  </div>
                )}
                {(mode === 'signin' || mode === 'signup' || mode === 'updatePassword') && (
                  <div className="space-y-1.5">
                    <Label htmlFor="pw">{t('auth_password')}</Label>
                    <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} maxLength={72} />
                  </div>
                )}

                {(mode === 'signup' && (emailSendCount > 0 || cooldownRemaining > 0)) && (
                  <Alert className={`border-amber-500/50 bg-amber-500/10 text-foreground [&>svg]:text-amber-500 ${cooldownRemaining > 0 ? 'border-red-500/50 bg-red-500/10 [&>svg]:text-red-500' : ''} ${emailSendCount >= 5 ? 'border-red-500/50 bg-red-500/10 [&>svg]:text-red-500' : ''}`}>
                    <Mail className="h-4 w-4" />
                    <AlertTitle className="text-sm">
                      {emailSendCount >= 5
                        ? (lang === 'th' ? 'เกินขีดจำกัด' : 'Limit exceeded')
                        : cooldownRemaining > 0
                          ? (lang === 'th' ? 'กรุณารอ' : 'Please wait')
                          : emailSendCount >= 3
                            ? (lang === 'th' ? 'ใกล้ถึงขีดจำกัด' : 'Approaching limit')
                            : (lang === 'th' ? 'คำแนะนำ' : 'Hint')
                      }
                    </AlertTitle>
                    <AlertDescription className="mt-1 text-xs text-muted-foreground">
                      {emailSendCount >= 5
                        ? (lang === 'th' ? 'คุณได้ส่งอีเมลยืนยันเกินขีดจำกัดแล้ว กรุณาติดต่อฝ่ายสนับสนุน' : 'You have exceeded the email sending limit. Please contact support.')
                        : cooldownRemaining > 0
                          ? (lang === 'th'
                              ? `กรุณารอ ${cooldownRemaining} วินาทีก่อนส่งอีเมลใหม่`
                              : `Please wait ${cooldownRemaining} seconds before sending another email`
                            )
                          : emailSendCount >= 3
                            ? (lang === 'th'
                                ? `คุณได้ส่งอีเมลไปแล้ว ${emailSendCount}/5 ครั้ง กรุณาอย่าส่งซ้ำถ้าไม่จำเป็น`
                                : `You have sent ${emailSendCount}/5 emails. Please avoid sending duplicates if possible.`
                              )
                            : (lang === 'th'
                                ? 'กรุณาตรวจสอบอีเมลของคุณหลังจากส่ง รวมถึงโฟลเดอร์สแปม'
                                : 'Please check your email after sending, including the spam folder'
                              )
                      }
                    </AlertDescription>
                  </Alert>
                )}

                {(mode === 'reset' && (emailSendCount > 0 || cooldownRemaining > 0)) && (
                  <Alert className={`border-amber-500/50 bg-amber-500/10 text-foreground [&>svg]:text-amber-500 ${cooldownRemaining > 0 ? 'border-red-500/50 bg-red-500/10 [&>svg]:text-red-500' : ''} ${emailSendCount >= 5 ? 'border-red-500/50 bg-red-500/10 [&>svg]:text-red-500' : ''}`}>
                    <Mail className="h-4 w-4" />
                    <AlertTitle className="text-sm">
                      {emailSendCount >= 5
                        ? (lang === 'th' ? 'เกินขีดจำกัด' : 'Limit exceeded')
                        : cooldownRemaining > 0
                          ? (lang === 'th' ? 'กรุณารอ' : 'Please wait')
                          : emailSendCount >= 3
                            ? (lang === 'th' ? 'ใกล้ถึงขีดจำกัด' : 'Approaching limit')
                            : t('auth_reset_hint_title')
                      }
                    </AlertTitle>
                    <AlertDescription className="mt-1 text-xs text-muted-foreground">
                      {emailSendCount >= 5
                        ? (lang === 'th' ? 'คุณได้ส่งอีเมลรีเซ็ตรหัสผ่านเกินขีดจำกัดแล้ว กรุณาติดต่อฝ่ายสนับสนุน' : 'You have exceeded the password reset email limit. Please contact support.')
                        : cooldownRemaining > 0
                          ? (lang === 'th'
                              ? `กรุณารอ ${cooldownRemaining} วินาทีก่อนส่งอีเมลใหม่`
                              : `Please wait ${cooldownRemaining} seconds before sending another email`
                            )
                          : emailSendCount >= 3
                            ? (lang === 'th'
                                ? `คุณได้ส่งอีเมลไปแล้ว ${emailSendCount}/5 ครั้ง กรุณาอย่าส่งซ้ำถ้าไม่จำเป็น`
                                : `You have sent ${emailSendCount}/5 emails. Please avoid sending duplicates if possible.`
                              )
                            : t('auth_reset_hint_desc')
                      }
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={loading || (mode === 'reset' && cooldownRemaining > 0) || (mode === 'signup' && cooldownRemaining > 0) || emailSendCount >= 5}
                  className="w-full bg-gradient-hero text-primary-foreground border-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : emailSendCount >= 5 ? (
                    lang === 'th' ? 'ติดต่อฝ่ายสนับสนุน' : 'Contact Support'
                  ) : cooldownRemaining > 0 ? (
                    t('auth_cooldown_message').replace('%d', cooldownRemaining.toString())
                  ) : mode === 'signin' ? (
                    t('auth_signin_btn')
                  ) : mode === 'signup' ? (
                    t('auth_signup_btn')
                  ) : mode === 'reset' ? (
                    t('auth_reset_password_btn')
                  ) : (
                    t('auth_update_password_btn')
                  )}
                </Button>
              </form>

              {mode === 'signin' && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="w-full text-sm text-muted-foreground hover:text-foreground transition"
                  >
                    {t('auth_switch_to_signup')}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="w-full text-sm text-muted-foreground hover:text-foreground transition"
                  >
                    {t('auth_forgot_password')}
                  </button>
                </div>
              )}

              {mode === 'signup' && (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="w-full mt-4 text-sm text-muted-foreground hover:text-foreground transition"
                >
                  {t('auth_switch_to_signin')}
                </button>
              )}

              {(mode === 'reset' || mode === 'updatePassword') && (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="w-full mt-4 text-sm text-muted-foreground hover:text-foreground transition flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t('auth_reset_password_back')}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default AuthPage;
