import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLang } from '@/contexts/LanguageContext';
import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Coins, Ticket } from 'lucide-react';

interface WelcomeDialogProps {
  open: boolean;
  onClose: () => void;
}

export function WelcomeDialog({ open, onClose }: WelcomeDialogProps) {
  const { t, lang } = useLang();

  useEffect(() => {
    if (!open) return;
    const fire = (origin: { x: number; y: number }) =>
      confetti({
        particleCount: 80,
        spread: 70,
        startVelocity: 45,
        origin,
        colors: ['#a855f7', '#22d3ee', '#f59e0b', '#ec4899'],
      });
    fire({ x: 0.2, y: 0.4 });
    setTimeout(() => fire({ x: 0.8, y: 0.4 }), 200);
    setTimeout(() => fire({ x: 0.5, y: 0.3 }), 400);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="glass-strong border-white/10 max-w-md">
        <DialogHeader>
          <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-hero flex items-center justify-center mb-2 animate-pulse-glow">
            <Sparkles className="h-8 w-8 text-primary-foreground" />
          </div>
          <DialogTitle className="text-center font-display text-2xl text-gradient">
            {t('welcome_title')}
          </DialogTitle>
          <DialogDescription className="text-center text-base pt-2">
            {t('welcome_body')}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="glass rounded-xl p-4 text-center">
            <Coins className="h-6 w-6 text-warning mx-auto mb-2" />
            <div className="text-2xl font-bold">150</div>
            <div className="text-xs text-muted-foreground">{t('points')}</div>
          </div>
          <div className="glass rounded-xl p-4 text-center">
            <Ticket className="h-6 w-6 text-silver mx-auto mb-2" />
            <div className="text-2xl font-bold">1</div>
            <div className="text-xs text-muted-foreground">{t('tickets_silver')}</div>
          </div>
        </div>

        <div className="mb-4 p-3 rounded-xl bg-success/10 border border-success/20 text-center animate-pulse-glow">
          <p className="text-sm font-semibold text-success">
            {lang === 'th' ? '💡 พิเศษ! แพ็กเกจต้อนรับ 150 บาท' : '💡 Special! 150 THB Welcome Package'}
          </p>
          <p className="text-xs text-success/80 mt-1">
            {lang === 'th' ? 'รับ 500 แต้ม + ตั๋วทอง 1 ใบ + ตั๋วแพลทินัม 1 ใบ (มีเวลา 24 ชม. และอยู่หน้าเติมเครดิต)' : 'Get 500 pts + 1 Gold + 1 Platinum (Valid for 24h in Top-up page)'}
          </p>
        </div>

        <Button onClick={onClose} className="w-full bg-gradient-hero text-primary-foreground border-0">
          {t('welcome_cta')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
