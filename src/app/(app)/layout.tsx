'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { BottomNav } from '@/components/layout/bottom-nav';

import { guestStore } from '@/lib/guest-store';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    setIsGuest(guestStore.isGuestMode());
  }, []);

  const handleSignIn = () => {
    guestStore.setGuestMode(false);
    router.push('/login');
  };

  return (
    <div className="flex flex-col min-h-screen">
      {isGuest && (
        <div className="lg:hidden flex items-center justify-between px-4 py-2.5 bg-emerald-500/10 border-b border-emerald-500/20 text-xs shrink-0 select-none">
          <span className="font-medium text-emerald-400">Guest Mode · Local Demo</span>
          <button onClick={handleSignIn} className="font-semibold text-emerald-400 hover:underline cursor-pointer">
            Sign In
          </button>
        </div>
      )}
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 min-w-0">
          <div className="mx-auto max-w-5xl px-4 py-6 pb-24 lg:px-8 lg:py-8 lg:pb-8">
            {children}
          </div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
