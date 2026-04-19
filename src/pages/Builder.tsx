import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, ScanEye, Loader2, Save, Eye, Code2, Upload, Image as ImageIcon, Coins } from 'lucide-react';
import { toast } from 'sonner';

const CHAT_COST = 100;
const VISION_COST = 150;

const Builder = () => {
  const { t, lang } = useLang();
  const { profile, refreshProfile, user } = useAuth();
  const [mode, setMode] = useState<'chat' | 'vision'>('chat');
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [html, setHtml] = useState('');
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [title, setTitle] = useState('');
  const codeRef = useRef('');

  useEffect(() => { codeRef.current = html; }, [html]);

  const cost = mode === 'chat' ? CHAT_COST : VISION_COST;
  const hasEnough = (profile?.points ?? 0) >= cost;

  const handleImage = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error(lang === 'th' ? 'ไฟล์ต้องเป็นรูปภาพ' : 'Must be an image');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error(lang === 'th' ? 'ไฟล์ใหญ่เกิน 8MB' : 'Max 8MB');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    if (!user || !profile) return;
    if (!hasEnough) {
      toast.error(t('builder_insufficient'));
      return;
    }
    if (mode === 'chat' && !prompt.trim()) {
      toast.error(lang === 'th' ? 'กรุณาพิมพ์คำอธิบาย' : 'Please enter a description');
      return;
    }
    if (mode === 'vision' && !imageFile) {
      toast.error(lang === 'th' ? 'กรุณาอัปโหลดภาพ' : 'Please upload an image');
      return;
    }

    setGenerating(true);
    setHtml('');
    setTitle(prompt.slice(0, 60) || (lang === 'th' ? 'เว็บไซต์ใหม่' : 'New site'));

    try {
      // Convert image to base64 if needed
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
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ mode, prompt, imageBase64, lang }),
      });

      if (resp.status === 402) {
        toast.error(lang === 'th' ? 'เครดิต AI หมด กรุณาเติม' : 'AI credits exhausted. Please top up.');
        setGenerating(false);
        return;
      }
      if (resp.status === 429) {
        toast.error(lang === 'th' ? 'ใช้งานบ่อยเกินไป โปรดลองใหม่อีกครั้ง' : 'Rate limited. Try again shortly.');
        setGenerating(false);
        return;
      }
      if (!resp.ok || !resp.body) {
        const errText = await resp.text();
        toast.error(errText || 'Failed');
        setGenerating(false);
        return;
      }

      // Stream parsing
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let collected = '';
      let done = false;
      while (!done) {
        const { value, done: d } = await reader.read();
        if (d) break;
        buf += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf('\n')) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') { done = true; break; }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              collected += delta;
              setHtml(collected);
            }
          } catch {
            buf = line + '\n' + buf;
            break;
          }
        }
      }

      // Strip code fences if present
      let cleaned = collected.replace(/^```html\n?/i, '').replace(/```\s*$/i, '').trim();
      // Auto-wrap if AI returned a fragment without <html>
      if (cleaned && !/<html[\s>]/i.test(cleaned)) {
        cleaned = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script src="https://cdn.tailwindcss.com"></script></head><body>${cleaned}</body></html>`;
      }
      // Final safety: empty/invalid response → fallback minimal SaaS template
      if (!cleaned || cleaned.length < 80) {
        cleaned = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-slate-950 text-white p-10 text-center font-sans"><h1 class="text-4xl font-bold">${(prompt || 'Your SaaS').slice(0,60)}</h1><p class="mt-4 text-slate-400">AI returned an empty response — using fallback template. Please try again.</p></body></html>`;
        toast.error(lang === 'th' ? 'AI ตอบกลับว่าง — ใช้เทมเพลตสำรอง' : 'Empty AI response — using fallback template');
      }
      setHtml(cleaned);

      // Deduct points
      await supabase.from('profiles').update({ points: profile.points - cost }).eq('id', user.id);
      await refreshProfile();
      toast.success(lang === 'th' ? 'สร้างเสร็จแล้ว!' : 'Generation complete!');
    } catch (err) {
      console.error(err);
      toast.error(lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Something went wrong');
    } finally {
      setGenerating(false);
    }
  };

  const save = async () => {
    if (!user || !html) return;
    const { error } = await supabase.from('sites').insert({
      user_id: user.id,
      title: title || (lang === 'th' ? 'เว็บไซต์ใหม่' : 'New site'),
      description: prompt.slice(0, 200),
      html,
      mode,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(lang === 'th' ? 'บันทึกแล้ว' : 'Saved to inventory');
    }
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
              <span className="ml-2 flex items-center gap-1 text-xs">
                <Coins className="h-3 w-3" />{CHAT_COST}
              </span>
            </TabsTrigger>
            <TabsTrigger value="vision" className="data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground">
              <ScanEye className="h-4 w-4 mr-2" /> {t('builder_vision_title')}
              <span className="ml-2 flex items-center gap-1 text-xs">
                <Coins className="h-3 w-3" />{VISION_COST}
              </span>
            </TabsTrigger>
          </TabsList>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Input panel */}
            <div className="glass-strong rounded-2xl p-6 space-y-4">
              <TabsContent value="chat" className="m-0 space-y-3">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t('builder_prompt_placeholder')}
                  rows={8}
                  maxLength={2000}
                  className="resize-none"
                />
                <div className="text-xs text-muted-foreground text-right">{prompt.length}/2000</div>
              </TabsContent>

              <TabsContent value="vision" className="m-0 space-y-3">
                <label className="block">
                  <div className="glass border-2 border-dashed border-white/15 rounded-xl p-8 text-center cursor-pointer hover:bg-white/5 transition">
                    {imagePreview ? (
                      <img src={imagePreview} alt="preview" className="max-h-64 mx-auto rounded-lg" />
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
            <div className="glass-strong rounded-2xl overflow-hidden flex flex-col min-h-[500px]">
              <div className="flex items-center justify-between p-3 border-b border-white/10">
                <div className="flex gap-1">
                  <Button size="sm" variant={view === 'preview' ? 'default' : 'ghost'} onClick={() => setView('preview')}>
                    <Eye className="h-4 w-4 mr-1.5" /> {t('builder_preview')}
                  </Button>
                  <Button size="sm" variant={view === 'code' ? 'default' : 'ghost'} onClick={() => setView('code')}>
                    <Code2 className="h-4 w-4 mr-1.5" /> {t('builder_code')}
                  </Button>
                </div>
                {html && !generating && (
                  <Button size="sm" onClick={save} className="bg-success text-success-foreground hover:opacity-90">
                    <Save className="h-4 w-4 mr-1.5" /> {t('builder_save')}
                  </Button>
                )}
              </div>

              <div className="flex-1 overflow-auto bg-background/50 relative">
                {generating && !html && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-hero animate-pulse-glow flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div className="text-sm text-muted-foreground animate-pulse">{t('builder_generating')}</div>
                  </div>
                )}
                {!html && !generating && (
                  <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                    {lang === 'th' ? 'พรีวิวจะแสดงที่นี่' : 'Preview will appear here'}
                  </div>
                )}
                {html && view === 'preview' && (
                  <iframe srcDoc={html} title="preview" className="w-full h-full min-h-[500px] bg-white" sandbox="allow-scripts" />
                )}
                {html && view === 'code' && (
                  <pre className="p-4 text-xs font-mono text-foreground/80 whitespace-pre-wrap break-words">{html}</pre>
                )}
                {generating && html && (
                  <div className="absolute top-2 right-2 glass rounded-full px-3 py-1 text-xs flex items-center gap-1.5">
                    <Loader2 className="h-3 w-3 animate-spin" /> {t('builder_generating')}
                  </div>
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
