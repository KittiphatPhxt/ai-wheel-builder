import { useEffect, useRef, useState } from 'react';

interface LoadingGameProps {
  lang: 'th' | 'en';
  elapsed?: number;
  error?: string | null;
}

/**
 * Full-screen loading overlay during AI website generation
 */
export const LoadingGame = ({ lang, elapsed = 0, error }: LoadingGameProps) => {
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const isTimeout = elapsed > 85000; // Warn after 85 seconds

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-md flex flex-col items-center justify-center gap-6 z-50">
      {/* Animated spinner */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary border-r-primary animate-spin" />
        <div className="absolute inset-2 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10" />
      </div>

      {/* Status text */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gradient">
          {lang === 'th' ? '🚀 กำลังสร้างเว็บไซต์' : '🚀 Creating your website'}
        </h2>
        <p className="text-muted-foreground">
          {lang === 'th' 
            ? 'AI กำลังประมวลผลและสร้างเว็บไซต์ของคุณ...' 
            : 'AI is processing and building your website...'}
        </p>
      </div>

      {/* Timer and progress info */}
      <div className="space-y-3 w-full max-w-md">
        {/* Time elapsed */}
        <div className="flex items-center justify-between px-4 py-2 bg-primary/10 rounded-lg border border-primary/20">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">
            {lang === 'th' ? 'เวลา' : 'Time'}
          </span>
          <span className={`font-mono text-lg font-bold ${isTimeout ? 'text-warning animate-pulse' : 'text-primary'}`}>
            {formatTime(elapsed)}
          </span>
        </div>

        {/* Timeout warning */}
        {isTimeout && (
          <div className="px-4 py-3 bg-warning/10 border border-warning/30 rounded-lg space-y-1">
            <p className="text-xs font-semibold text-warning">
              {lang === 'th' ? '⏱️ กำลังใช้เวลานาน' : '⏱️ Taking longer than usual'}
            </p>
            <p className="text-xs text-warning/80">
              {lang === 'th'
                ? 'ระบบกำลังประมวลผลอย่างเต็มที่ กรุณารอ...'
                : 'System is processing at full capacity. Please wait...'}
            </p>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="px-4 py-3 bg-destructive/10 border border-destructive/30 rounded-lg space-y-1">
            <p className="text-xs font-semibold text-destructive">
              {lang === 'th' ? '⚠️ เกิดข้อผิดพลาด' : '⚠️ Error'}
            </p>
            <p className="text-xs text-destructive/80">
              {error}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {lang === 'th'
                ? 'กำลังลองใหม่...'
                : 'Retrying...'}
            </p>
          </div>
        )}
      </div>

      {/* Info text */}
      <p className="text-xs text-muted-foreground text-center max-w-md">
        {lang === 'th'
          ? 'โปรดอย่าปิดหน้านี้ AI กำลังทำงาน เมื่อเสร็จจะปิดอัตโนมัติ'
          : 'Please do not close this page. AI is working. Will auto-close when done.'}
      </p>
    </div>
  );
};
