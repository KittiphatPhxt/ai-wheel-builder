import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Eye, Trash2, Globe, Lock, Gift, Box } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface Site {
  id: string;
  title: string;
  description: string | null;
  html: string;
  mode: 'chat' | 'vision';
  is_public: boolean;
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

  const load = async () => {
    if (!user) return;
    const [s, i] = await Promise.all([
      supabase.from('sites').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('inventory').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]);
    if (s.data) setSites(s.data as Site[]);
    if (i.data) setItems(i.data as InventoryItem[]);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.id]);

  const togglePublic = async (s: Site) => {
    await supabase.from('sites').update({ is_public: !s.is_public }).eq('id', s.id);
    load();
  };
  const remove = async (s: Site) => {
    await supabase.from('sites').delete().eq('id', s.id);
    toast.success(lang === 'th' ? 'ลบแล้ว' : 'Deleted');
    load();
  };

  return (
    <AppShell>
      <div className="container py-10">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient mb-6">{t('inventory_title')}</h1>

        <Tabs defaultValue="sites">
          <TabsList className="glass">
            <TabsTrigger value="sites" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Box className="h-4 w-4 mr-2" /> {t('inventory_sites')}
            </TabsTrigger>
            <TabsTrigger value="rewards" className="data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground">
              <Gift className="h-4 w-4 mr-2" /> {t('inventory_rewards')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sites" className="mt-6">
            {sites.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center text-muted-foreground">{t('inventory_empty_sites')}</div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sites.map((s) => (
                  <div key={s.id} className="glass rounded-2xl overflow-hidden flex flex-col">
                    <div className="aspect-video bg-white overflow-hidden">
                      <iframe srcDoc={s.html} title={s.title} className="w-full h-full origin-top-left scale-[0.4] -translate-x-[30%] -translate-y-[30%] pointer-events-none" sandbox="" style={{ width: '250%', height: '250%' }} />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-sm line-clamp-1">{s.title}</h3>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.mode}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1 flex-1">{s.description}</p>
                      <div className="flex gap-1.5 mt-3">
                        <Button size="sm" variant="outline" className="flex-1" onClick={() => setPreviewHtml(s.html)}>
                          <Eye className="h-3.5 w-3.5 mr-1" /> {t('builder_preview')}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => togglePublic(s)} title={s.is_public ? 'Public' : 'Private'}>
                          {s.is_public ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => remove(s)} className="text-destructive hover:text-destructive">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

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
