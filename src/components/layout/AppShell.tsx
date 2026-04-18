import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { WinnersTicker } from '@/components/wheels/WinnersTicker';
import { AnnouncementBanner } from '@/components/AnnouncementBanner';

export function AppShell({ children, hideTicker }: { children: ReactNode; hideTicker?: boolean }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <AnnouncementBanner />
      {!hideTicker && <WinnersTicker />}
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
