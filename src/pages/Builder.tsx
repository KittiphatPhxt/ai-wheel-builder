import { useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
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
  const { profile, refreshProfile, user } = useAuth();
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

  const cost = useMemo(() => {
    const base = SITE_TYPES.find((s) => s.id === siteType)?.price ?? 120;
    return base + (mode === 'vision' ? VISION_SURCHARGE : 0) + (dbEnabled ? DB_SURCHARGE : 0);
  }, [siteType, mode, dbEnabled]);

  const hasEnough = (profile?.points ?? 0) >= cost;
  const mergedHtml = useMemo(() => (files ? mergeFiles(files) : ''), [files]);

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
    if (!user || !profile) return;
    if (!hasEnough) { toast.error(t('builder_insufficient')); return; }
    if (mode === 'chat' && !prompt.trim()) { toast.error(lang === 'th' ? 'กรุณาพิมพ์คำอธิบาย' : 'Please enter a description'); return; }
    if (mode === 'vision' && !imageFile) { toast.error(lang === 'th' ? 'กรุณาอัปโหลดภาพ' : 'Please upload an image'); return; }

    setGenerating(true);
    setFiles(null);
    setTitle(prompt.slice(0, 60) || (lang === 'th' ? 'เว็บไซต์ใหม่' : 'New site'));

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

      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/build-site`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 90_000);

      const resp = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ mode, prompt, imageBase64, lang, siteType, dbEnabled, dbNote }),
      }).finally(() => clearTimeout(timeout));

      if (resp.status === 402) { toast.error(lang === 'th' ? 'เครดิต AI หมด กรุณาเติม' : 'AI credits exhausted. Top up.'); setGenerating(false); return; }
      if (resp.status === 429) { toast.error(lang === 'th' ? 'ใช้งานบ่อยเกินไป โปรดลองใหม่' : 'Rate limited. Try again shortly.'); setGenerating(false); return; }
      if (!resp.ok) { toast.error(`Failed (${resp.status})`); setGenerating(false); return; }

      const data = await resp.json();
      const f: SiteFiles | undefined = data?.files;
      if (!f || !f['index.html']) {
        toast.error(lang === 'th' ? 'AI ตอบกลับไม่ถูกต้อง — ใช้เทมเพลตสำรอง' : 'Invalid AI response — using fallback template');
      }
      setFiles({
        'index.html': f?.['index.html'] ?? '<!DOCTYPE html><html><body><h1>Fallback</h1></body></html>',
        'styles.css': f?.['styles.css'] ?? '',
        'script.js': f?.['script.js'] ?? '',
      });
      if (data?.fallback) {
        toast.warning(lang === 'th' ? 'AI ใช้เทมเพลตสำรอง — ลองอีกครั้ง' : 'AI returned fallback — please retry');
      }

      // Deduct points
      await supabase.from('profiles').update({ points: profile.points - cost }).eq('id', user.id);
      await refreshProfile();
      toast.success(lang === 'th' ? '✨ สร้างเสร็จแล้ว!' : '✨ Generation complete!');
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
      title: title || (lang === 'th' ? 'เว็บไซต์ใหม่' : 'New site'),
      description: prompt.slice(0, 200),
      html: mergedHtml,
      files: files as unknown as Record<string, string>,
      mode,
    });
    if (error) toast.error(error.message);
    else toast.success(lang === 'th' ? '💾 บันทึกใน My Projects แล้ว' : '💾 Saved to My Projects');
  };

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

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Input panel */}
            <div className="glass-strong rounded-2xl p-6 space-y-4">
              {/* Site type selector */}
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                  {lang === 'th' ? 'ประเภทเว็บไซต์' : 'Website Type'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {SITE_TYPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSiteType(s.id)}
                      className={`text-left p-3 rounded-xl border transition ${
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
                disabled={generating || !hasEnough}
                className="w-full bg-gradient-hero text-primary-foreground border-0 h-12 text-base"
              >
                {generating ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t('builder_generating')}</>
                ) : !hasEnough ? (
                  t('builder_insufficient')
                ) : (
                  <><Sparkles className="h-4 w-4 mr-2" /> {t('builder_generate')} ({cost} {t('points')})</>
                )}
              </Button>
            </div>

            {/* Output panel */}
            <div className="glass-strong rounded-2xl overflow-hidden flex flex-col min-h-[600px]">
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
                    srcDoc={mergedHtml}
                    title="preview"
                    className="w-full h-full min-h-[600px] bg-white"
                    sandbox="allow-scripts allow-forms allow-popups"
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
    </AppShell>
  );
};

export default Builder;
