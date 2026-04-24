import type { ReactNode } from 'react';
import Navbar from './Navbar';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #fff8f8 0%, #fff3e0 50%, #f0fff4 100%)' }}>
      {/* Decorative snowflakes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {['top-10 left-8', 'top-24 right-16', 'top-40 left-1/3', 'top-60 right-1/4', 'bottom-20 left-12', 'bottom-32 right-10'].map((pos, i) => (
          <span key={i} className={`absolute text-red-200 select-none ${pos}`} style={{ fontSize: `${14 + (i % 3) * 8}px`, opacity: 0.4 }}>
            {['❄️', '⭐', '🎄', '✨', '❄️', '⭐'][i]}
          </span>
        ))}
      </div>
      <Navbar />
      <main className="relative max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}

