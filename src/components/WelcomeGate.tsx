import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { WelcomeDialog } from '@/components/WelcomeDialog';

/** One-time welcome modal driven by profiles.is_onboarded (DB), not localStorage. */
export function WelcomeGate() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading || !user || !profile) return;
    if (profile.is_onboarded === true) return;
    if (user.email?.toLowerCase() === 'kittiphat.pnk@gmail.com') return;
    setOpen(true);
  }, [loading, user, profile]);

  const handleClose = async () => {
    setOpen(false);
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ is_onboarded: true }).eq('id', user.id);
    if (error) console.error('WelcomeGate onboard update failed', error);
    await refreshProfile();
  };

  return <WelcomeDialog open={open} onClose={handleClose} />;
}
