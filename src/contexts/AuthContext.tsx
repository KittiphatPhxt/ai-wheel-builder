import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface Profile {
  id: string;
  email: string | null;
  display_name: string | null;
  points: number;
  silver_tickets: number;
  gold_tickets: number;
  platinum_tickets: number;
  last_silver_spin_at: string | null;
  is_onboarded?: boolean | null;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const loadProfile = useCallback(async (uid: string) => {
    let { data: prof } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();

    if (!prof) {
      const { data: authData } = await supabase.auth.getUser();
      const u = authData?.user;
      if (u?.id === uid) {
        const display =
          (u.user_metadata as { display_name?: string })?.display_name ??
          u.email?.split('@')[0] ??
          'User';
        const { error: insErr } = await supabase.from('profiles').insert({
          id: uid,
          email: u.email ?? null,
          display_name: display,
          points: 150,
          silver_tickets: 1,
          gold_tickets: 0,
          platinum_tickets: 0,
        });
        if (insErr && insErr.code !== '23505') {
          console.error('Profile bootstrap failed:', insErr.message);
        }
        const again = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
        prof = again.data;
      }
    }

    const { data: roles } = await supabase.from('user_roles').select('role').eq('user_id', uid);
    setProfile((prof as Profile) ?? null);
    setIsAdmin((roles ?? []).some((r: { role: string }) => r.role === 'admin'));
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user?.id) await loadProfile(user.id);
  }, [user?.id, loadProfile]);

  // Realtime subscription to own profile (instant balance updates)
  useEffect(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    if (!user?.id) return;
    const ch = supabase
      .channel(`profile-${user.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
        (payload) => setProfile(payload.new as Profile),
      )
      .subscribe();
    channelRef.current = ch;
    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [user?.id]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        setTimeout(() => loadProfile(sess.user.id), 0);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
    });

    supabase.auth.getSession().then(({ data: { session: sess } }) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) loadProfile(sess.user.id);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, profile, isAdmin, loading, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
