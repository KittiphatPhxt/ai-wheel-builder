import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Eye, Trash2, Globe, Lock, Gift, Box, Copy, Download, ExternalLink, Loader2 } from 'lucide-react';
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
}
interface InventoryItem {
  id: string;
  item_type: string;
  item_label: string;
  created_at: string;
}

const Inventory = () => {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [sites, setSites] = useState<Site[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const [s, i] = await Promise.all([
      supabase.from('sites').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('inventory').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]);
    if (s.data) setSites(s.data as unknown as Site[]);
    if (i.data) setItems(i.data as InventoryItem[]);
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

  const publicUrl = (id: string) => `${window.location.origin}/view/${id}`;

  const copyLink = async (s: Site) => {
    await navigator.clipboard.writeText(publicUrl(s.id));
    toast.success(lang === 'th' ? '📋 คัดลอกลิงก์แล้ว' : '📋 Link copied');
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
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sites.map((s) => (
          <div key={s.id} className="glass rounded-2xl overflow-hidden flex flex-col group hover:border-primary/30 border border-transparent transition">
            <div className="relative aspect-video bg-white overflow-hidden">
              <iframe
                srcDoc={renderHtml(s)}
                title={s.title}
                className="w-full h-full origin-top-left scale-[0.4] -translate-x-[30%] -translate-y-[30%] pointer-events-none"
                sandbox=""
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

              <div className="grid grid-cols-2 gap-1.5 mt-3">
                <Button size="sm" variant="outline" onClick={() => setPreviewHtml(renderHtml(s))}>
                  <Eye className="h-3.5 w-3.5 mr-1" /> {t('builder_preview')}
                </Button>
                <Button
                  size="sm"
                  onClick={() => togglePublic(s)}
                  disabled={busy === s.id}
                  className={s.is_public ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground'}
                >
                  {busy === s.id
                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    : s.is_public
                      ? <><Globe className="h-3.5 w-3.5 mr-1" /> {t('project_unpublish')}</>
                      : <><Lock className="h-3.5 w-3.5 mr-1" /> {t('project_publish')}</>}
                </Button>
              </div>

              {s.is_public && (
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  <Button size="sm" variant="outline" onClick={() => copyLink(s)}>
                    <Copy className="h-3.5 w-3.5 mr-1" /> {t('project_copy_link')}
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <a href={publicUrl(s.id)} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5 mr-1" /> {t('project_open')}
                    </a>
                  </Button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                <Button size="sm" variant="outline" onClick={() => download(s)} disabled={busy === s.id}>
                  <Download className="h-3.5 w-3.5 mr-1" /> ZIP
                </Button>
                <Button size="sm" variant="outline" onClick={() => remove(s)} className="text-destructive hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5 mr-1" /> {t('project_delete')}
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

        <Tabs defaultValue="sites">
          <TabsList className="glass">
            <TabsTrigger value="sites" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Box className="h-4 w-4 mr-2" /> {t('inventory_sites')}
            </TabsTrigger>
            <TabsTrigger value="rewards" className="data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground">
              <Gift className="h-4 w-4 mr-2" /> {t('inventory_rewards')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sites" className="mt-6">{renderSitesGrid()}</TabsContent>

          <TabsContent value="rewards" className="mt-6">
            {items.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center text-muted-foreground">{t('inventory_empty_rewards')}</div>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {items.map((i) => (
                  <div key={i.id} className="glass rounded-xl p-4 text-center">
                    <Gift className="h-7 w-7 text-warning mx-auto mb-2" />
                    <div className="font-semibold text-sm">{i.item_label}</div>
                    <div className="text-xs text-muted-foreground mt-1">{new Date(i.created_at).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!previewHtml} onOpenChange={(v) => !v && setPreviewHtml(null)}>
        <DialogContent className="max-w-5xl h-[80vh] p-0 overflow-hidden glass-strong">
          {previewHtml && <iframe srcDoc={previewHtml} title="preview" className="w-full h-full bg-white" sandbox="allow-scripts" />}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default Inventory;
