import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Check, X, Eye, Coins } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface Topup {
  id: string;
  user_id: string;
  package_id: string;
  amount_thb: number;
  points_awarded: number;
  gold_tickets_awarded: number;
  platinum_tickets_awarded: number;
  slip_url: string | null;
  ai_verification: { detected_amount?: number; detected_receiver?: string; confidence?: number; notes?: string } | null;
  status: string;
  created_at: string;
}
interface ProfileRow {
  id: string;
  email: string | null;
  display_name: string | null;
  points: number;
  silver_tickets: number;
  gold_tickets: number;
  platinum_tickets: number;
}
interface SiteRow {
  id: string;
  user_id: string;
  title: string;
  mode: string;
  created_at: string;
}

const Admin = () => {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [topups, setTopups] = useState<Topup[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [sites, setSites] = useState<SiteRow[]>([]);
  const [previewSlip, setPreviewSlip] = useState<string | null>(null);

  const load = async () => {
    const [tu, pr, st] = await Promise.all([
      supabase.from('topup_requests').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('profiles').select('id, email, display_name, points, silver_tickets, gold_tickets, platinum_tickets').order('created_at', { ascending: false }).limit(100),
      supabase.from('sites').select('id, user_id, title, mode, created_at').order('created_at', { ascending: false }).limit(100),
    ]);
    if (tu.data) setTopups(tu.data as Topup[]);
    if (pr.data) setProfiles(pr.data as ProfileRow[]);
    if (st.data) setSites(st.data as SiteRow[]);
  };
  useEffect(() => { load(); }, []);

  const viewSlip = async (path: string | null) => {
    if (!path) return;
    const { data } = await supabase.storage.from('slips').createSignedUrl(path, 60 * 5);
    if (data?.signedUrl) setPreviewSlip(data.signedUrl);
  };

  const approve = async (tu: Topup) => {
    if (!user) return;
    // Credit user
    const { data: target } = await supabase.from('profiles').select('points, gold_tickets, platinum_tickets').eq('id', tu.user_id).maybeSingle();
    if (!target) { toast.error('User profile not found'); return; }
    await supabase.from('profiles').update({
      points: target.points + tu.points_awarded,
      gold_tickets: target.gold_tickets + tu.gold_tickets_awarded,
      platinum_tickets: target.platinum_tickets + tu.platinum_tickets_awarded,
    }).eq('id', tu.user_id);
    await supabase.from('topup_requests').update({
      status: 'approved',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).eq('id', tu.id);
    toast.success(lang === 'th' ? 'อนุมัติแล้ว' : 'Approved');
    load();
  };
  const reject = async (tu: Topup) => {
    if (!user) return;
    await supabase.from('topup_requests').update({
      status: 'rejected',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).eq('id', tu.id);
    toast.success(lang === 'th' ? 'ปฏิเสธแล้ว' : 'Rejected');
    load();
  };

  const adjustPoints = async (p: ProfileRow, delta: number) => {
    await supabase.from('profiles').update({ points: Math.max(0, p.points + delta) }).eq('id', p.id);
    load();
  };

  return (
    <AppShell>
      <div className="container py-10">
        <h1 className="font-display text-3xl font-bold text-gradient flex items-center gap-3">
          <Shield className="h-7 w-7" /> {t('admin_title')}
        </h1>

        <Tabs defaultValue="topups" className="mt-6">
          <TabsList className="glass">
            <TabsTrigger value="topups">{t('admin_topups')}</TabsTrigger>
            <TabsTrigger value="users">{t('admin_users')}</TabsTrigger>
            <TabsTrigger value="sites">{t('admin_sites')}</TabsTrigger>
          </TabsList>

          <TabsContent value="topups" className="mt-4">
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'วันที่' : 'Date'}</th>
                    <th className="px-4 py-3 text-left">User ID</th>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'ยอด' : 'Amount'}</th>
                    <th className="px-4 py-3 text-left">AI</th>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'สถานะ' : 'Status'}</th>
                    <th className="px-4 py-3 text-right">{lang === 'th' ? 'จัดการ' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody>
                  {topups.map((tu) => (
                    <tr key={tu.id} className="border-t border-white/5">
                      <td className="px-4 py-3 whitespace-nowrap">{new Date(tu.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono text-xs">{tu.user_id.slice(0, 8)}…</td>
                      <td className="px-4 py-3 font-semibold">฿{tu.amount_thb}</td>
                      <td className="px-4 py-3 text-xs">
                        {tu.ai_verification?.confidence != null && (
                          <span className={cn(
                            'px-2 py-0.5 rounded-full',
                            tu.ai_verification.confidence >= 0.7 ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'
                          )}>
                            {Math.round(tu.ai_verification.confidence * 100)}%
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 capitalize">{tu.status}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {tu.slip_url && (
                            <Button size="sm" variant="ghost" onClick={() => viewSlip(tu.slip_url)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          )}
                          {tu.status !== 'approved' && tu.status !== 'rejected' && (
                            <>
                              <Button size="sm" className="bg-success text-success-foreground" onClick={() => approve(tu)}>
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => reject(tu)}>
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {topups.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">{lang === 'th' ? 'ยังไม่มีคำขอ' : 'No requests yet'}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="users" className="mt-4">
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">{t('auth_displayname')}</th>
                    <th className="px-4 py-3 text-left">{t('auth_email')}</th>
                    <th className="px-4 py-3 text-left">{t('points')}</th>
                    <th className="px-4 py-3 text-left">S / G / P</th>
                    <th className="px-4 py-3 text-right">{lang === 'th' ? 'แต้ม' : 'Adjust'}</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => (
                    <tr key={p.id} className="border-t border-white/5">
                      <td className="px-4 py-3">{p.display_name ?? '—'}</td>
                      <td className="px-4 py-3 text-xs">{p.email}</td>
                      <td className="px-4 py-3 font-semibold flex items-center gap-1"><Coins className="h-3.5 w-3.5 text-warning" />{p.points}</td>
                      <td className="px-4 py-3 text-xs">{p.silver_tickets} / {p.gold_tickets} / {p.platinum_tickets}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="outline" onClick={() => adjustPoints(p, 100)}>+100</Button>
                          <Button size="sm" variant="outline" onClick={() => adjustPoints(p, -100)}>-100</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="sites" className="mt-4">
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'วันที่' : 'Date'}</th>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'ชื่อ' : 'Title'}</th>
                    <th className="px-4 py-3 text-left">Mode</th>
                    <th className="px-4 py-3 text-left">User ID</th>
                  </tr>
                </thead>
                <tbody>
                  {sites.map((s) => (
                    <tr key={s.id} className="border-t border-white/5">
                      <td className="px-4 py-3 whitespace-nowrap">{new Date(s.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3">{s.title}</td>
                      <td className="px-4 py-3 uppercase text-xs">{s.mode}</td>
                      <td className="px-4 py-3 font-mono text-xs">{s.user_id.slice(0, 8)}…</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!previewSlip} onOpenChange={(v) => !v && setPreviewSlip(null)}>
        <DialogContent className="max-w-2xl glass-strong">
          {previewSlip && <img src={previewSlip} alt="slip" className="w-full rounded-xl" />}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default Admin;
