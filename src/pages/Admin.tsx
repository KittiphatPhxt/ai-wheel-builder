import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Shield, Check, X, Eye, Coins, Search, Megaphone, Disc3, Loader2, Globe, Lock } from 'lucide-react';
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
  auto_credited: boolean;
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
  is_public: boolean;
  created_at: string;
}
interface Prize {
  id: string;
  wheel: 'silver' | 'gold' | 'platinum';
  label: string;
  weight: number;
  points_awarded: number;
  is_jackpot: boolean;
  sort_order: number;
}
interface Announcement {
  id: string;
  message_th: string;
  message_en: string;
  variant: string;
  is_active: boolean;
  created_at: string;
}

function AdjustControls({
  profile,
  onAdjustPoints,
  onAdjustTickets,
  lang,
}: {
  profile: ProfileRow;
  onAdjustPoints: (p: ProfileRow, delta: number) => void;
  onAdjustTickets: (p: ProfileRow, k: 'silver' | 'gold' | 'platinum', delta: number) => void;
  lang: string;
}) {
  const [pts, setPts] = useState('');
  const [tk, setTk] = useState('');
  const [kind, setKind] = useState<'silver' | 'gold' | 'platinum'>('silver');
  return (
    <div className="flex flex-wrap justify-end gap-1.5 items-center">
      <Input
        type="number"
        placeholder="±pts"
        value={pts}
        onChange={(e) => setPts(e.target.value)}
        className="h-8 w-20 text-sm"
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() => { const n = Number(pts); if (n) { onAdjustPoints(profile, n); setPts(''); } }}
      >
        {lang === 'th' ? 'ใช้' : 'Apply'}
      </Button>
      <select
        value={kind}
        onChange={(e) => setKind(e.target.value as 'silver' | 'gold' | 'platinum')}
        className="glass rounded-md px-2 h-8 text-xs bg-input"
      >
        <option value="silver">S</option>
        <option value="gold">G</option>
        <option value="platinum">P</option>
      </select>
      <Input
        type="number"
        placeholder="±"
        value={tk}
        onChange={(e) => setTk(e.target.value)}
        className="h-8 w-16 text-sm"
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() => { const n = Number(tk); if (n) { onAdjustTickets(profile, kind, n); setTk(''); } }}
      >
        {lang === 'th' ? 'ใช้' : 'Apply'}
      </Button>
    </div>
  );
}

const Admin = () => {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [topups, setTopups] = useState<Topup[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [sites, setSites] = useState<SiteRow[]>([]);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [previewSlip, setPreviewSlip] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');

  // Announcement form
  const [annTH, setAnnTH] = useState('');
  const [annEN, setAnnEN] = useState('');
  const [annVariant, setAnnVariant] = useState('info');
  const [annPosting, setAnnPosting] = useState(false);

  const load = async () => {
    const [tu, pr, st, wp, an] = await Promise.all([
      supabase.from('topup_requests').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('profiles').select('id, email, display_name, points, silver_tickets, gold_tickets, platinum_tickets').order('created_at', { ascending: false }).limit(200),
      supabase.from('sites').select('id, user_id, title, mode, is_public, created_at').order('created_at', { ascending: false }).limit(100),
      supabase.from('wheel_prizes').select('*').order('wheel').order('sort_order'),
      supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(20),
    ]);
    if (tu.data) setTopups(tu.data as Topup[]);
    if (pr.data) setProfiles(pr.data as ProfileRow[]);
    if (st.data) setSites(st.data as SiteRow[]);
    if (wp.data) setPrizes(wp.data as Prize[]);
    if (an.data) setAnnouncements(an.data as Announcement[]);
  };
  useEffect(() => { load(); }, []);

  const filteredProfiles = useMemo(() => {
    if (!userSearch.trim()) return profiles;
    const q = userSearch.toLowerCase();
    return profiles.filter((p) => (p.email ?? '').toLowerCase().includes(q) || (p.display_name ?? '').toLowerCase().includes(q));
  }, [profiles, userSearch]);

  const viewSlip = async (path: string | null) => {
    if (!path) return;
    const { data } = await supabase.storage.from('slips').createSignedUrl(path, 60 * 5);
    if (data?.signedUrl) setPreviewSlip(data.signedUrl);
  };

  const approve = async (tu: Topup) => {
    if (!user) return;
    const { data: target } = await supabase.from('profiles').select('points, gold_tickets, platinum_tickets').eq('id', tu.user_id).maybeSingle();
    if (!target) { toast.error('User profile not found'); return; }
    await supabase.from('profiles').update({
      points: target.points + tu.points_awarded,
      gold_tickets: target.gold_tickets + tu.gold_tickets_awarded,
      platinum_tickets: target.platinum_tickets + tu.platinum_tickets_awarded,
    }).eq('id', tu.user_id);
    await supabase.from('topup_requests').update({
      status: 'approved', reviewed_by: user.id, reviewed_at: new Date().toISOString(),
    }).eq('id', tu.id);
    toast.success(lang === 'th' ? 'อนุมัติและเครดิตแล้ว' : 'Approved & credited');
    load();
  };
  const reject = async (tu: Topup) => {
    if (!user) return;
    await supabase.from('topup_requests').update({
      status: 'rejected', reviewed_by: user.id, reviewed_at: new Date().toISOString(),
    }).eq('id', tu.id);
    toast.success(lang === 'th' ? 'ปฏิเสธแล้ว' : 'Rejected');
    load();
  };

  const adjustPoints = async (p: ProfileRow, delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    await supabase.from('profiles').update({ points: Math.max(0, p.points + delta) }).eq('id', p.id);
    toast.success(`${p.display_name ?? p.email}: ${delta > 0 ? '+' : ''}${delta} pts`);
    load();
  };
  const adjustTickets = async (p: ProfileRow, kind: 'silver' | 'gold' | 'platinum', delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    const current = (p[`${kind}_tickets` as keyof ProfileRow] as number) ?? 0;
    const next = Math.max(0, current + delta);
    const patch =
      kind === 'silver' ? { silver_tickets: next }
      : kind === 'gold' ? { gold_tickets: next }
      : { platinum_tickets: next };
    await supabase.from('profiles').update(patch).eq('id', p.id);
    toast.success(`${p.display_name ?? p.email}: ${delta > 0 ? '+' : ''}${delta} ${kind}`);
    load();
  };

  const resetLiveFeed = async () => {
    if (!confirm(lang === 'th' ? 'ล้างประวัติผู้ชนะทั้งหมด?' : 'Clear ALL winner history?')) return;
    const { error } = await supabase.from('winners_feed').delete().not('id', 'is', null);
    if (error) toast.error(error.message);
    else toast.success(lang === 'th' ? '🔄 ล้างฟีดแล้ว' : '🔄 Live feed cleared');
  };

  const updatePrizeWeight = async (id: string, weight: number) => {
    const w = Math.max(0, Math.floor(weight));
    await supabase.from('wheel_prizes').update({ weight: w }).eq('id', id);
    setPrizes((prev) => prev.map((p) => (p.id === id ? { ...p, weight: w } : p)));
  };

  const postAnnouncement = async () => {
    if (!annTH.trim() || !annEN.trim()) { toast.error('Both TH and EN required'); return; }
    setAnnPosting(true);
    // deactivate prior actives
    await supabase.from('announcements').update({ is_active: false }).eq('is_active', true);
    const { error } = await supabase.from('announcements').insert({
      message_th: annTH.trim(), message_en: annEN.trim(), variant: annVariant, is_active: true, created_by: user?.id,
    });
    setAnnPosting(false);
    if (error) toast.error(error.message);
    else { toast.success(lang === 'th' ? '📢 ประกาศแล้ว' : '📢 Announcement posted'); setAnnTH(''); setAnnEN(''); load(); }
  };
  const toggleAnnouncement = async (a: Announcement) => {
    await supabase.from('announcements').update({ is_active: !a.is_active }).eq('id', a.id);
    load();
  };
  const deleteAnnouncement = async (a: Announcement) => {
    await supabase.from('announcements').delete().eq('id', a.id);
    toast.success(lang === 'th' ? 'ลบแล้ว' : 'Deleted');
    load();
  };

  const toggleSitePublic = async (s: SiteRow) => {
    await supabase.from('sites').update({ is_public: !s.is_public }).eq('id', s.id);
    toast.success(s.is_public ? (lang === 'th' ? 'ปิดการเผยแพร่' : 'Site disabled') : (lang === 'th' ? 'เปิดการเผยแพร่' : 'Site enabled'));
    load();
  };

  const prizesByWheel = useMemo(() => {
    const grouped: Record<string, Prize[]> = { silver: [], gold: [], platinum: [] };
    prizes.forEach((p) => grouped[p.wheel].push(p));
    return grouped;
  }, [prizes]);

  return (
    <AppShell>
      <div className="container py-10">
        <h1 className="font-display text-3xl font-bold text-gradient flex items-center gap-3">
          <Shield className="h-7 w-7" /> {t('admin_title')}
        </h1>

        <Tabs defaultValue="topups" className="mt-6">
          <TabsList className="glass flex-wrap h-auto">
            <TabsTrigger value="topups">{t('admin_topups')}</TabsTrigger>
            <TabsTrigger value="users">{t('admin_users')}</TabsTrigger>
            <TabsTrigger value="sites">{t('admin_sites')}</TabsTrigger>
            <TabsTrigger value="odds">{t('admin_odds')}</TabsTrigger>
            <TabsTrigger value="announce">{t('admin_announcements')}</TabsTrigger>
          </TabsList>

          {/* TOPUPS */}
          <TabsContent value="topups" className="mt-4">
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'วันที่' : 'Date'}</th>
                    <th className="px-4 py-3 text-left">User</th>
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
                            tu.ai_verification.confidence >= 0.9 ? 'bg-success/20 text-success'
                              : tu.ai_verification.confidence >= 0.7 ? 'bg-warning/20 text-warning'
                              : 'bg-destructive/20 text-destructive',
                          )}>
                            {Math.round(tu.ai_verification.confidence * 100)}%
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'capitalize text-xs px-2 py-0.5 rounded-full',
                          tu.status === 'approved' ? 'bg-success/20 text-success'
                            : tu.status === 'rejected' ? 'bg-destructive/20 text-destructive'
                            : 'bg-warning/20 text-warning',
                        )}>
                          {tu.status}{tu.auto_credited && ' · auto'}
                        </span>
                      </td>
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

          {/* USER MANAGER */}
          <TabsContent value="users" className="mt-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('admin_search_user')}
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-9 glass"
              />
            </div>
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="w-full text-sm min-w-[900px]">
                <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">{t('auth_displayname')}</th>
                    <th className="px-4 py-3 text-left">{t('auth_email')}</th>
                    <th className="px-4 py-3 text-left">{t('points')}</th>
                    <th className="px-4 py-3 text-left">S / G / P</th>
                    <th className="px-4 py-3 text-right">{lang === 'th' ? 'ปรับ' : 'Adjust'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProfiles.map((p) => (
                    <tr key={p.id} className="border-t border-white/5">
                      <td className="px-4 py-3">{p.display_name ?? '—'}</td>
                      <td className="px-4 py-3 text-xs">{p.email}</td>
                      <td className="px-4 py-3 font-semibold flex items-center gap-1"><Coins className="h-3.5 w-3.5 text-warning" />{p.points}</td>
                      <td className="px-4 py-3 text-xs">{p.silver_tickets} / {p.gold_tickets} / {p.platinum_tickets}</td>
                      <td className="px-4 py-3">
                        <AdjustControls profile={p} onAdjustPoints={adjustPoints} onAdjustTickets={adjustTickets} lang={lang} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* SITE OVERSIGHT */}
          <TabsContent value="sites" className="mt-4">
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'วันที่' : 'Date'}</th>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'ชื่อ' : 'Title'}</th>
                    <th className="px-4 py-3 text-left">Mode</th>
                    <th className="px-4 py-3 text-left">User</th>
                    <th className="px-4 py-3 text-left">Visibility</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sites.map((s) => (
                    <tr key={s.id} className="border-t border-white/5">
                      <td className="px-4 py-3 whitespace-nowrap">{new Date(s.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3">{s.title}</td>
                      <td className="px-4 py-3 uppercase text-xs">{s.mode}</td>
                      <td className="px-4 py-3 font-mono text-xs">{s.user_id.slice(0, 8)}…</td>
                      <td className="px-4 py-3 text-xs">
                        {s.is_public
                          ? <span className="inline-flex items-center gap-1 text-success"><Globe className="h-3 w-3" /> public</span>
                          : <span className="inline-flex items-center gap-1 text-muted-foreground"><Lock className="h-3 w-3" /> private</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {s.is_public && (
                            <Button size="sm" variant="ghost" asChild>
                              <a href={`/view/${s.id}`} target="_blank" rel="noopener noreferrer"><Eye className="h-4 w-4" /></a>
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant={s.is_public ? 'destructive' : 'outline'}
                            onClick={() => toggleSitePublic(s)}
                          >
                            {s.is_public ? (lang === 'th' ? 'ปิด' : 'Disable') : (lang === 'th' ? 'เปิด' : 'Enable')}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* ODDS CONTROLLER */}
          <TabsContent value="odds" className="mt-4 space-y-6">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Disc3 className="h-4 w-4" />
              {lang === 'th' ? 'ปรับ weight เพื่อเพิ่ม/ลดโอกาสออก รางวัลที่ weight=0 จะไม่มีโอกาสออก' : 'Adjust weight to tune odds. Weight 0 means the prize cannot be won.'}
            </div>
            {(['silver', 'gold', 'platinum'] as const).map((wheel) => {
              const list = prizesByWheel[wheel] ?? [];
              const total = list.reduce((s, p) => s + p.weight, 0) || 1;
              return (
                <div key={wheel} className="glass-strong rounded-2xl p-4">
                  <h3 className="font-display font-semibold uppercase tracking-wider text-sm mb-3">{wheel}</h3>
                  <div className="space-y-2">
                    {list.map((p) => {
                      const pct = ((p.weight / total) * 100).toFixed(1);
                      return (
                        <div key={p.id} className="grid grid-cols-12 gap-3 items-center">
                          <div className="col-span-5 sm:col-span-4 text-sm flex items-center gap-2">
                            {p.is_jackpot && <span className="text-[10px] bg-warning/20 text-warning px-1.5 py-0.5 rounded">JACKPOT</span>}
                            <span className="font-medium">{p.label}</span>
                          </div>
                          <div className="col-span-3 sm:col-span-2">
                            <Input
                              type="number"
                              min={0}
                              value={p.weight}
                              onChange={(e) => updatePrizeWeight(p.id, Number(e.target.value))}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div className="col-span-4 sm:col-span-6 flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                              <div className="h-full bg-gradient-hero" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground w-12 text-right">{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </TabsContent>

          {/* ANNOUNCEMENTS */}
          <TabsContent value="announce" className="mt-4 space-y-4">
            <div className="flex justify-end">
              <Button variant="destructive" size="sm" onClick={resetLiveFeed}>
                <X className="h-4 w-4 mr-1.5" /> {lang === 'th' ? 'ล้าง Live Feed ผู้ชนะ' : 'Reset Live Feed'}
              </Button>
            </div>
            <div className="glass-strong rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-semibold flex items-center gap-2"><Megaphone className="h-5 w-5" /> {lang === 'th' ? 'โพสต์ประกาศใหม่' : 'Post new announcement'}</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <Textarea placeholder="ข้อความภาษาไทย" value={annTH} onChange={(e) => setAnnTH(e.target.value)} rows={2} />
                <Textarea placeholder="English message" value={annEN} onChange={(e) => setAnnEN(e.target.value)} rows={2} />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={annVariant}
                  onChange={(e) => setAnnVariant(e.target.value)}
                  className="glass rounded-lg px-3 py-2 text-sm bg-input"
                >
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="danger">Danger</option>
                </select>
                <Button onClick={postAnnouncement} disabled={annPosting} className="bg-gradient-hero text-primary-foreground border-0">
                  {annPosting ? <Loader2 className="h-4 w-4 animate-spin" /> : (lang === 'th' ? 'เผยแพร่' : 'Publish')}
                </Button>
                <span className="text-xs text-muted-foreground">{lang === 'th' ? 'การเผยแพร่ใหม่จะปิดประกาศเก่า' : 'Publishing deactivates previous active ones'}</span>
              </div>
            </div>

            <div className="glass rounded-2xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">{lang === 'th' ? 'วันที่' : 'Date'}</th>
                    <th className="px-4 py-3 text-left">TH</th>
                    <th className="px-4 py-3 text-left">EN</th>
                    <th className="px-4 py-3 text-left">Variant</th>
                    <th className="px-4 py-3 text-left">Active</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.map((a) => (
                    <tr key={a.id} className="border-t border-white/5">
                      <td className="px-4 py-3 whitespace-nowrap text-xs">{new Date(a.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3">{a.message_th}</td>
                      <td className="px-4 py-3">{a.message_en}</td>
                      <td className="px-4 py-3 text-xs uppercase">{a.variant}</td>
                      <td className="px-4 py-3">
                        <span className={cn('text-xs px-2 py-0.5 rounded-full', a.is_active ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground')}>
                          {a.is_active ? 'LIVE' : 'off'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="outline" onClick={() => toggleAnnouncement(a)}>
                            {a.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => deleteAnnouncement(a)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {announcements.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">No announcements yet</td></tr>
                  )}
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
