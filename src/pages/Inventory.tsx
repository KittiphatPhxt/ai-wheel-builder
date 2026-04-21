import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Eye, Trash2, Globe, Lock, Copy, Download, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { downloadSiteZip, mergeFiles, type SiteFiles } from '@/lib/zip';

interface Site {
  id: string;
  title: string;
  description: string | null;
  html: string;
  files: SiteFiles | null;
  mode: 'chat' | 'vision';
  is_public: boolean;
  published_at: string | null;
  created_at: string;
  subdomain: string | null;
}

const Inventory = () => {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [sites, setSites] = useState<Site[]>([]);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  
  const [domainSite, setDomainSite] = useState<Site | null>(null);
  const [subdomainInput, setSubdomainInput] = useState("");
  const [savingDomain, setSavingDomain] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase.from('sites').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (data) setSites(data as unknown as Site[]);
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.id]);

  const togglePublic = async (s: Site) => {
    setBusy(s.id);
    const next = !s.is_public;
    const { error } = await supabase
      .from('sites')
      .update({ is_public: next, published_at: next ? new Date().toISOString() : null })
      .eq('id', s.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(
        next
          ? (lang === 'th' ? '🚀 เผยแพร่แล้ว — เว็บของคุณ Live แล้ว' : '🚀 Published — your site is now live')
          : (lang === 'th' ? 'หยุดเผยแพร่แล้ว' : 'Unpublished'),
      );
      load();
    }
    setBusy(null);
  };

  const remove = async (s: Site) => {
    if (!confirm(lang === 'th' ? `ลบ "${s.title}" ?` : `Delete "${s.title}"?`)) return;
    const { error } = await supabase.from('sites').delete().eq('id', s.id);
    if (error) toast.error(error.message);
    else { toast.success(lang === 'th' ? 'ลบแล้ว' : 'Deleted'); load(); }
  };

  const publicUrl = (s: Site) => {
    if (s.subdomain) {
      const protocol = window.location.protocol;
      let host = window.location.host;
      if (host.startsWith('www.')) host = host.substring(4);
      return `${protocol}//${s.subdomain}.${host}`;
    }
    return `${window.location.origin}/view/${s.id}`;
  };

  const copyLink = async (s: Site) => {
    await navigator.clipboard.writeText(publicUrl(s));
    toast.success(lang === 'th' ? '📋 คัดลอกลิงก์แล้ว' : '📋 Link copied');
  };

  const saveDomain = async () => {
    if (!domainSite) return;
    if (subdomainInput && !/^[a-z0-9-]+$/.test(subdomainInput)) {
      toast.error(lang === 'th' ? 'โดเมนต้องเป็นตัวพิมพ์เล็ก ตัวเลข และขีดกลางเท่านั้น' : 'Domain must be lowercase letters, numbers, and hyphens only');
      return;
    }
    
    setSavingDomain(true);
    
    if (subdomainInput && subdomainInput !== domainSite.subdomain) {
      const { data: existing } = await supabase
        .from('sites')
        .select('id')
        .eq('subdomain', subdomainInput)
        .neq('id', domainSite.id)
        .maybeSingle();
        
      if (existing) {
        toast.error(lang === 'th' ? 'โดเมนนี้มีผู้ใช้งานแล้ว โปรดเลือกชื่ออื่น' : 'This domain is already taken');
        setSavingDomain(false);
        return;
      }
    }

    const { error } = await supabase
      .from('sites')
      .update({ subdomain: subdomainInput || null })
      .eq('id', domainSite.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(lang === 'th' ? 'บันทึกโดเมนสำเร็จ' : 'Domain saved successfully');
      load();
      setDomainSite(null);
    }
    setSavingDomain(false);
  };

  const copyCode = async (s: Site) => {
    try {
      const html = renderHtml(s);
      await navigator.clipboard.writeText(html);
      toast.success(lang === 'th' ? '📋 คัดลอกโค้ด HTML แล้ว' : '📋 Copied merged HTML');
    } catch (e) {
      console.error(e);
      toast.error(lang === 'th' ? 'คัดลอกไม่สำเร็จ' : 'Copy failed');
    }
  };

  const download = async (s: Site) => {
    setBusy(s.id);
    try {
      // Prefer split files when available; fall back to legacy single-html sites
      await downloadSiteZip(s.title, s.files ?? s.html);
      toast.success(lang === 'th' ? '⬇️ กำลังดาวน์โหลด ZIP' : '⬇️ Downloading ZIP');
    } catch (e) {
      console.error(e);
      toast.error(lang === 'th' ? 'ดาวน์โหลดไม่สำเร็จ' : 'Download failed');
    }
    setBusy(null);
  };

  // Render-ready HTML for previews (merges split files when present, else legacy html)
  const renderHtml = (s: Site) => (s.files ? mergeFiles(s.files) : s.html);

  const renderSitesGrid = () => {
    if (loading) {
      return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-fade-up">
          {[0, 1, 2].map((i) => (
            <div key={i} className="glass rounded-2xl overflow-hidden">
              <Skeleton className="aspect-video w-full" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-9 w-full mt-3" />
              </div>
            </div>
          ))}
        </div>
      );
    }
    if (sites.length === 0) {
      return <div className="glass rounded-2xl p-10 text-center text-muted-foreground">{t('inventory_empty_sites')}</div>;
    }
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-fade-up">
        {sites.map((s) => (
          <div key={s.id} className="glass rounded-2xl overflow-hidden flex flex-col group hover:border-primary/30 border border-transparent transition hover-lift">
            <div className="relative aspect-video bg-white overflow-hidden">
              <iframe
                srcDoc={renderHtml(s)}
                title={s.title}
                className="w-full h-full origin-top-left scale-[0.4] pointer-events-none"
                sandbox="allow-scripts allow-same-origin"
                style={{ width: '250%', height: '250%' }}
              />
              {s.is_public && (
                <div className="absolute top-2 left-2 flex items-center gap-1 bg-success text-success-foreground text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded-full shadow-lg">
                  <span className="h-1.5 w-1.5 rounded-full bg-success-foreground animate-pulse" />
                  {t('project_live')}
                </div>
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-sm line-clamp-1">{s.title}</h3>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.mode}</span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2 mt-1 flex-1">{s.description}</p>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <Button size="sm" variant="outline" className="bg-white/5 hover:bg-white/10 border-white/10" onClick={() => setPreviewHtml(renderHtml(s))}>
                  <Eye className="h-3.5 w-3.5 mr-1.5" /> {t('builder_preview')}
                </Button>
                <Button size="sm" variant="outline" className="bg-primary/10 hover:bg-primary/20 border-primary/20 text-primary" asChild>
                  <a href={publicUrl(s)} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> {t('project_open')}
                  </a>
                </Button>
                <Button size="sm" variant="outline" className="bg-white/5 hover:bg-white/10 border-white/10" onClick={() => copyLink(s)}>
                  <Copy className="h-3.5 w-3.5 mr-1.5" /> {t('project_copy_link')}
                </Button>
                <Button size="sm" variant="outline" className="bg-white/5 hover:bg-white/10 border-white/10" onClick={() => download(s)} disabled={busy === s.id}>
                  <Download className="h-3.5 w-3.5 mr-1.5" /> {t('project_download')}
                </Button>
              </div>
              <div className="mt-2">
                <Button size="sm" variant="outline" className="w-full bg-destructive/10 hover:bg-destructive/20 border-destructive/20 text-destructive hover:text-destructive" onClick={() => remove(s)}>
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" /> {t('project_delete')}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <AppShell>
      <div className="container py-10">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient mb-1">{t('inventory_title')}</h1>
        <p className="text-muted-foreground mb-6 text-sm">
          {lang === 'th' ? 'จัดการ เผยแพร่ ดาวน์โหลด และแชร์เว็บที่คุณสร้างด้วย AI' : 'Manage, publish, download and share your AI-generated sites'}
        </p>

        <div className="mt-6">{renderSitesGrid()}</div>
      </div>

      <Dialog open={!!previewHtml} onOpenChange={(v) => !v && setPreviewHtml(null)}>
        <DialogContent className="max-w-5xl h-[80vh] p-0 overflow-hidden glass-strong border-white/10">
          {previewHtml && <iframe srcDoc={previewHtml} title="preview" className="w-full h-full bg-white" sandbox="allow-scripts allow-same-origin" />}
        </DialogContent>
      </Dialog>

      <Dialog open={!!domainSite} onOpenChange={(v) => !v && setDomainSite(null)}>
        <DialogContent className="glass-strong border-primary/20 max-w-[95vw] sm:max-w-md p-5 sm:p-6 rounded-2xl">
          <div className="space-y-5 sm:space-y-6">
            <div className="flex flex-col items-center text-center space-y-2 mt-2">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(var(--primary),0.3)]">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-2xl font-bold font-display text-gradient">
                {lang === 'th' ? 'ตั้งค่า Subdomain' : 'Set Subdomain'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {lang === 'th' 
                  ? 'สร้างลิงก์เว็บไซต์ที่จำง่ายด้วยซับโดเมนของคุณเอง (ตัวพิมพ์เล็ก ตัวเลข และ - เท่านั้น)' 
                  : 'Create a memorable link with your own subdomain (lowercase, numbers, and - only).'}
              </p>
            </div>
            
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs text-muted-foreground ml-1 uppercase tracking-wider font-semibold">
                {lang === 'th' ? 'ชื่อลิงก์ของคุณ' : 'Your Link Name'}
              </label>
              <div className="relative flex items-center overflow-hidden rounded-xl border border-white/10 bg-black/40 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
                <div className="pl-3 sm:pl-4 pr-1 py-3.5 flex items-center pointer-events-none bg-white/5 border-r border-white/10">
                  <span className="text-muted-foreground sm:text-sm text-xs font-mono">https://</span>
                </div>
                <input 
                  type="text" 
                  value={subdomainInput} 
                  onChange={(e) => setSubdomainInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="my-store"
                  className="bg-transparent border-none outline-none flex-1 font-mono text-primary text-base sm:text-sm w-full min-w-[60px] px-3 py-3.5"
                />
                <div className="pr-3 sm:pr-4 pl-2 py-3.5 flex items-center pointer-events-none bg-white/5 border-l border-white/10">
                  <span className="text-muted-foreground sm:text-sm text-xs font-mono truncate max-w-[80px] sm:max-w-[150px]">
                    .{window.location.host.replace(/^www\./, '')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button variant="ghost" className="flex-1 border border-white/10 hover:bg-white/5" onClick={() => setDomainSite(null)} disabled={savingDomain}>
                {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
              </Button>
              <Button onClick={saveDomain} disabled={savingDomain} className="flex-1 bg-gradient-hero text-primary-foreground border-0 shadow-lg shadow-primary/20">
                {savingDomain && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {lang === 'th' ? 'บันทึกโดเมน' : 'Save Domain'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default Inventory;
