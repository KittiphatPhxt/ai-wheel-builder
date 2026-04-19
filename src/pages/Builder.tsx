import { useEffect, useMemo, useState } from 'react';
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/functions-js';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Sparkles, ScanEye, Loader2, Save, Eye, Code2, Image as ImageIcon, Coins, Database, FileCode } from 'lucide-react';
import { toast } from 'sonner';
import { mergeFiles, type SiteFiles } from '@/lib/zip';

type SiteType = 'landing' | 'business' | 'saas' | 'ecommerce';

const VISION_SURCHARGE = 50;
const DB_SURCHARGE = 80;

const SITE_TYPES: { id: SiteType; price: number; th: string; en: string }[] = [
  { id: 'landing', price: 120, th: 'แลนดิ้งเพจ', en: 'Landing Page' },
  { id: 'business', price: 150, th: 'เว็บธุรกิจ', en: 'Business Website' },
  { id: 'saas', price: 200, th: 'SaaS App', en: 'SaaS App' },
  { id: 'ecommerce', price: 300, th: 'อีคอมเมิร์ซ', en: 'E-commerce' },
];

const Builder = () => {
  const { t, lang } = useLang();
  const { profile, refreshProfile, user, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<'chat' | 'vision'>('chat');
  const [siteType, setSiteType] = useState<SiteType>('landing');
  const [dbEnabled, setDbEnabled] = useState(false);
  const [dbNote, setDbNote] = useState('');
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [files, setFiles] = useState<SiteFiles | null>(null);
  const [view, setView] = useState<'preview' | 'html' | 'css' | 'js'>('preview');
  const [title, setTitle] = useState('');
  const [previewKey, setPreviewKey] = useState(0);
  const [showAiError, setShowAiError] = useState(false);

  const cost = useMemo(() => {
    const base = SITE_TYPES.find((s) => s.id === siteType)?.price ?? 120;
    return base + (mode === 'vision' ? VISION_SURCHARGE : 0) + (dbEnabled ? DB_SURCHARGE : 0);
  }, [siteType, mode, dbEnabled]);

  const hasEnough = (profile?.points ?? 0) >= cost;
  const inputReady =
    mode === 'chat' ? prompt.trim().length > 0 : !!imageFile;
  const canGenerate = hasEnough && inputReady && !generating;
  const mergedHtml = useMemo(() => (files ? mergeFiles(files) : ''), [files]);

  // Show AI error popup on page load
  useEffect(() => {
    setShowAiError(true);
  }, []);

  const handleImage = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error(lang === 'th' ? 'ไฟล์ต้องเป็นรูปภาพ' : 'Must be an image'); return; }
    if (file.size > 8 * 1024 * 1024) { toast.error(lang === 'th' ? 'ไฟล์ใหญ่เกิน 8MB' : 'Max 8MB'); return; }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    if (!user || !profile || authLoading) return;
    if (!hasEnough) { toast.error(t('builder_insufficient')); return; }
    if (mode === 'chat' && !prompt.trim()) { toast.error(lang === 'th' ? 'กรุณาพิมพ์คำอธิบาย' : 'Please enter a description'); return; }
    if (mode === 'vision' && !imageFile) { toast.error(lang === 'th' ? 'กรุณาอัปโหลดภาพ' : 'Please upload an image'); return; }

    const { error: authUserErr } = await supabase.auth.getUser();
    if (authUserErr) {
      toast.error(lang === 'th' ? 'เซสชันหมดอายุ — เข้าสู่ระบบใหม่' : 'Session expired — sign in again');
      return;
    }
    const { data: sessWrap } = await supabase.auth.getSession();
    if (!sessWrap.session?.access_token) {
      toast.error(lang === 'th' ? 'เซสชันหมดอายุ — เข้าสู่ระบบใหม่' : 'Session expired — sign in again');
      return;
    }

    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    setGenerating(true);
    setFiles(null);
    const projectTitle =
      title.trim() || prompt.slice(0, 60) || (lang === 'th' ? 'เว็บไซต์ใหม่' : 'New site');

    try {
      let imageBase64: string | undefined;
      if (mode === 'vision' && imageFile) {
        imageBase64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result as string);
          r.onerror = reject;
          r.readAsDataURL(imageFile);
        });
      }

      const invokeOnce = async () => {
        const { data: s } = await supabase.auth.getSession();
        const token = s.session?.access_token;
        if (!token) {
          return { data: null, error: new FunctionsHttpError({ status: 401 }) };
        }
        return supabase.functions.invoke('build-site', {
          body: { mode, prompt, imageBase64, lang, siteType, dbEnabled, dbNote },
          timeout: 90_000,
          headers: {
            Authorization: `Bearer ${token}`,
            apikey: publishableKey,
          },
        });
      };

      let { data: aiData, error: fnError } = await invokeOnce();
      if (fnError instanceof FunctionsHttpError && fnError.context?.status === 401) {
        await supabase.auth.refreshSession();
        const retry = await invokeOnce();
        aiData = retry.data;
        fnError = retry.error;
      }

      if (fnError) {
        if (fnError instanceof FunctionsHttpError) {
          const status = fnError.context?.status ?? 0;
          let serverDetail = '';
          try {
            const body = await fnError.context.clone().json() as {
              message?: string;
              error?: string;
            };
            serverDetail =
              body?.message ||
              (body?.error && body.error !== 'build_site_failed' ? body.error : '') ||
              '';
          } catch {
            /* ignore */
          }
          if (status === 402) {
            toast.error(lang === 'th' ? 'เครดิต AI หมด กรุณาเติม' : 'AI credits exhausted. Top up.');
            return;
          }
          if (status === 429) {
            toast.error(lang === 'th' ? 'ใช้งานบ่อยเกินไป โปรดลองใหม่' : 'Rate limited. Try again shortly.');
            return;
          }
          if (status === 401) {
            toast.error(lang === 'th' ? 'เข้าสู่ระบบใหม่แล้วลองอีกครั้ง' : 'Please sign in again and retry');
            return;
          }
          if (status >= 500) {
            setShowAiError(true);
            return;
          }
        }
        if (fnError instanceof FunctionsFetchError) {
          toast.error(lang === 'th' ? 'เครือข่ายมีปัญหา — ลองใหม่' : 'Network error — try again');
          return;
        }
        toast.error(fnError.message || (lang === 'th' ? 'คำขอล้มเหลว' : 'Request failed'));
        return;
      }

      const payload = aiData as {
        files?: SiteFiles;
        fallback?: boolean;
        error?: string;
        message?: string;
      } | null;

      if (payload?.error && !String(payload?.files?.['index.html'] ?? '').trim()) {
        setShowAiError(true);
        return;
      }

      const f: SiteFiles | undefined = payload?.files;
      if (!f || !String(f['index.html'] ?? '').trim()) {
        toast.error(
          lang === 'th'
            ? 'ไม่ได้รับไฟล์เว็บจาก AI — ลองใหม่'
            : 'No site files from AI — try again',
        );
        return;
      }

      const nextFiles: SiteFiles = {
        'index.html': f['index.html'],
        'styles.css': f['styles.css'] ?? '',
        'script.js': f['script.js'] ?? '',
      };
      setFiles(nextFiles);
      setPreviewKey((k) => k + 1);
      const usedAiFallback = !!payload?.fallback;

      const merged = mergeFiles(nextFiles);

      const { data: deductData, error: deductErr } = await supabase.rpc('deduct_builder_points', {
        p_amount: cost,
      });
      if (!deductErr) {
        const d = deductData as { ok?: boolean; error?: string } | null;
        if (!d?.ok) {
          toast.error(t('builder_insufficient'));
          return;
        }
      } else {
        const { data: row } = await supabase.from('profiles').select('points').eq('id', user.id).single();
        if (!row || row.points < cost) {
          toast.error(t('builder_insufficient'));
          return;
        }
        const { data: updated, error: upErr } = await supabase
          .from('profiles')
          .update({ points: row.points - cost })
          .eq('id', user.id)
          .eq('points', row.points)
          .select('id')
          .maybeSingle();
        if (upErr || !updated) {
          toast.error(lang === 'th' ? 'แต้มเปลี่ยนแล้ว ลองใหม่' : 'Balance changed — try again');
          await refreshProfile();
          return;
        }
      }

      const { error: insertErr } = await supabase.from('sites').insert({
        user_id: user.id,
        title: projectTitle,
        description: prompt.slice(0, 200),
        html: merged,
        files: nextFiles as unknown as Record<string, string>,
        mode,
      });
      if (insertErr) {
        console.error(insertErr);
        toast.error(
          lang === 'th'
            ? 'สร้างแล้ว แต่บันทึกโปรเจกต์ไม่สำเร็จ — กดบันทึกด้านขวา'
            : 'Generated, but save failed — use Save on the right',
        );
      } else if (usedAiFallback) {
        toast.warning(
          lang === 'th'
            ? 'บันทึกแล้ว แต่ได้เทมเพลตสำรอง — AI ไม่ส่งโครงสร้างไฟล์ครบ ลองสร้างอีกครั้ง'
            : 'Saved with placeholder — AI did not return full site files. Try generating again.',
        );
      } else {
        toast.success(lang === 'th' ? '✨ สร้างและบันทึกใน My Projects แล้ว!' : '✨ Saved to My Projects!');
      }

      await refreshProfile();
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error && err.name === 'AbortError'
        ? (lang === 'th' ? 'หมดเวลา ลองใหม่อีกครั้ง' : 'Timed out — try again')
        : (lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Something went wrong');
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const save = async () => {
    if (!user || !files) return;
    const { error } = await supabase.from('sites').insert({
      user_id: user.id,
      title: title.trim() || (lang === 'th' ? 'เว็บไซต์ใหม่' : 'New site'),
      description: prompt.slice(0, 200),
      html: mergedHtml,
      files: files as unknown as Record<string, string>,
      mode,
    });
    if (error) toast.error(error.message);
    else toast.success(lang === 'th' ? '💾 บันทึกใน My Projects แล้ว' : '💾 Saved to My Projects');
  };

  if (authLoading || (user && !profile)) {
    return (
      <AppShell>
        <div className="container py-24 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm">{lang === 'th' ? 'กำลังโหลดโปรไฟล์...' : 'Loading your profile...'}</p>
        </div>
      </AppShell>
    );
  }

  if (!user || !profile) {
    return null;
  }

  return (
    <AppShell>
      <div className="container py-10 max-w-7xl">
        <div className="mb-6">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient">{t('builder_title')}</h1>
          <p className="text-muted-foreground mt-1">{t('tagline')}</p>
        </div>

        <Tabs value={mode} onValueChange={(v) => setMode(v as 'chat' | 'vision')}>
          <TabsList className="glass mb-6">
            <TabsTrigger value="chat" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Sparkles className="h-4 w-4 mr-2" /> {t('builder_chat_title')}
            </TabsTrigger>
            <TabsTrigger value="vision" className="data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground">
              <ScanEye className="h-4 w-4 mr-2" /> {t('builder_vision_title')}
              <span className="ml-2 text-xs opacity-80">+{VISION_SURCHARGE}</span>
            </TabsTrigger>
          </TabsList>

          <div className="grid lg:grid-cols-2 gap-6 stagger-fade-up">
            {/* Input panel */}
            <div className="glass-strong rounded-2xl p-6 space-y-4">
              {/* Site type selector */}
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                  {lang === 'th' ? 'ประเภทเว็บไซต์' : 'Website Type'}
                </div>
                <div className="grid grid-cols-2 gap-2 stagger-fade-up">
                  {SITE_TYPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSiteType(s.id)}
                      className={`hover-lift text-left p-3 rounded-xl border transition ${
                        siteType === s.id
                          ? 'border-primary/50 bg-primary/10'
                          : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                      }`}
                    >
                      <div className="font-semibold text-sm">{lang === 'th' ? s.th : s.en}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <Coins className="h-3 w-3" /> {s.price} {t('points')}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* DB toggle */}
              <div className="flex items-center justify-between glass rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <Database className="h-5 w-5 text-secondary" />
                  <div>
                    <div className="text-sm font-semibold">
                      {lang === 'th' ? 'รวม Mock Database' : 'Include Mock Database'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      +{DB_SURCHARGE} {t('points')} · {lang === 'th' ? 'CRUD localStorage + คู่มือ API' : 'CRUD localStorage + API guide'}
                    </div>
                  </div>
                </div>
                <Switch checked={dbEnabled} onCheckedChange={setDbEnabled} />
              </div>

              {dbEnabled && (
                <Input
                  value={dbNote}
                  onChange={(e) => setDbNote(e.target.value)}
                  placeholder={lang === 'th' ? 'คำอธิบาย schema / API (ไม่บังคับ)' : 'Database schema / API instructions (optional)'}
                  maxLength={500}
                  className="text-sm"
                />
              )}

              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                  {lang === 'th' ? 'ชื่อโปรเจกต์' : 'Project name'}
                </div>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={lang === 'th' ? 'จะใช้เป็นชื่อใน My Projects' : 'Shown in My Projects'}
                  maxLength={120}
                  className="text-sm"
                />
              </div>

              <TabsContent value="chat" className="m-0 space-y-2">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t('builder_prompt_placeholder')}
                  rows={6}
                  maxLength={2000}
                  className="resize-none"
                />
                <div className="text-xs text-muted-foreground text-right">{prompt.length}/2000</div>
              </TabsContent>

              <TabsContent value="vision" className="m-0 space-y-3">
                <label className="block">
                  <div className="glass border-2 border-dashed border-white/15 rounded-xl p-6 text-center cursor-pointer hover:bg-white/5 transition">
                    {imagePreview ? (
                      <img src={imagePreview} alt="preview" className="max-h-56 mx-auto rounded-lg" />
                    ) : (
                      <div className="space-y-2">
                        <ImageIcon className="h-10 w-10 mx-auto text-muted-foreground" />
                        <div className="text-sm font-medium">{t('builder_upload_image')}</div>
                        <div className="text-xs text-muted-foreground">{t('builder_drop_hint')}</div>
                      </div>
                    )}
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])} />
                </label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={lang === 'th' ? 'คำอธิบายเพิ่มเติม (ไม่บังคับ)' : 'Optional extra notes'}
                  rows={3}
                  maxLength={500}
                  className="resize-none"
                />
              </TabsContent>

              <Button
                onClick={generate}
                disabled={!canGenerate}
                className="w-full bg-gradient-hero text-primary-foreground border-0 h-12 text-base"
              >
                {generating ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t('builder_generating')}</>
                ) : !hasEnough ? (
                  t('builder_insufficient')
                ) : !inputReady ? (
                  lang === 'th' ? 'กรอกข้อมูลให้ครบ' : 'Fill in required fields'
                ) : (
                  <><Sparkles className="h-4 w-4 mr-2" /> {t('builder_generate')} ({cost} {t('points')})</>
                )}
              </Button>
            </div>

            {/* Output panel */}
            <div className="glass-strong rounded-2xl overflow-hidden flex flex-col min-h-[600px] hover-lift">
              <div className="flex items-center justify-between p-3 border-b border-white/10 gap-2 flex-wrap">
                <Tabs value={view} onValueChange={(v) => setView(v as typeof view)} className="flex-1 min-w-0">
                  <TabsList className="glass h-8">
                    <TabsTrigger value="preview" className="h-6 px-2 text-xs"><Eye className="h-3.5 w-3.5 mr-1" />Preview</TabsTrigger>
                    <TabsTrigger value="html" className="h-6 px-2 text-xs"><FileCode className="h-3.5 w-3.5 mr-1" />HTML</TabsTrigger>
                    <TabsTrigger value="css" className="h-6 px-2 text-xs"><Code2 className="h-3.5 w-3.5 mr-1" />CSS</TabsTrigger>
                    <TabsTrigger value="js" className="h-6 px-2 text-xs"><Code2 className="h-3.5 w-3.5 mr-1" />JS</TabsTrigger>
                  </TabsList>
                </Tabs>
                {files && !generating && (
                  <Button size="sm" onClick={save} className="bg-success text-success-foreground hover:opacity-90">
                    <Save className="h-4 w-4 mr-1.5" /> {t('builder_save')}
                  </Button>
                )}
              </div>

              <div className="flex-1 overflow-auto bg-background/50 relative">
                {generating && !files && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-hero animate-pulse-glow flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div className="text-sm text-muted-foreground animate-pulse">{t('builder_generating')}</div>
                  </div>
                )}
                {!files && !generating && (
                  <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                    {lang === 'th' ? 'พรีวิวจะแสดงที่นี่' : 'Preview will appear here'}
                  </div>
                )}
                {files && view === 'preview' && (
                  <iframe
                    key={previewKey}
                    srcDoc={mergedHtml}
                    title="preview"
                    className="w-full h-full min-h-[600px] bg-white"
                    sandbox="allow-scripts allow-forms allow-popups allow-downloads"
                  />
                )}
                {files && view === 'html' && (
                  <pre className="p-4 text-xs font-mono text-foreground/80 whitespace-pre-wrap break-words">{files['index.html']}</pre>
                )}
                {files && view === 'css' && (
                  <pre className="p-4 text-xs font-mono text-foreground/80 whitespace-pre-wrap break-words">{files['styles.css'] || `/* No custom CSS */`}</pre>
                )}
                {files && view === 'js' && (
                  <pre className="p-4 text-xs font-mono text-foreground/80 whitespace-pre-wrap break-words">{files['script.js'] || `// No JS`}</pre>
                )}
              </div>
            </div>
          </div>
        </Tabs>
      </div>

      <AlertDialog open={showAiError} onOpenChange={setShowAiError}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-warning" />
              {lang === 'th' ? 'บริการ AI ชั่วคราวไม่พร้อมใช้งาน' : 'AI Service Temporarily Unavailable'}
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                {lang === 'th'
                  ? 'ขณะนี้บริการสร้างเว็บไซต์ด้วย AI อยู่ในช่วงทดสอบและปรับปรุง ไม่สามารถใช้งานได้ชั่วคราว'
                  : 'The AI website generation service is currently in testing and maintenance mode, temporarily unavailable.'}
              </p>
              <p className="text-sm text-muted-foreground">
                {lang === 'th'
                  ? 'เรากำลังพัฒนาบริการให้ดีขึ้น โปรดติดตามข่าวสารและลองใหม่อีกครั้งในภายหลัง'
                  : 'We are improving the service. Please follow our updates and try again later.'}
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowAiError(false)}>
              {lang === 'th' ? 'เข้าใจแล้ว' : 'Understood'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
};

export default Builder;
