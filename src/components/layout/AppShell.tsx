import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { WinnersTicker } from '@/components/wheels/WinnersTicker';
import { AnnouncementBanner } from '@/components/AnnouncementBanner';

export function AppShell({ children, hideTicker }: { children: ReactNode; hideTicker?: boolean }) {
  const location = useLocation();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <AnnouncementBanner />
      {!hideTicker && <WinnersTicker />}
      <main className="flex-1">
        <div key={location.pathname} className="animate-page-enter min-h-full">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
