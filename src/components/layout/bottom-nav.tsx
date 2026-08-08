'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, Receipt, ScanLine, TrendingUp, User } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Receipts', href: '/receipts', icon: Receipt },
  { label: 'Scan', href: '/scan', icon: ScanLine, isFab: true },
  { label: 'Insights', href: '/insights', icon: TrendingUp },
  { label: 'Profile', href: '/profile', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 lg:hidden border-t border-white/[0.06] bg-[var(--bg-surface)]/95 backdrop-blur-xl safe-area-bottom"
      aria-label="Bottom navigation"
    >
      <div className="flex items-end justify-around px-2 pb-1 pt-1.5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          if (item.isFab) {
            return (
              <Link key={item.href} href={item.href} className="relative -mt-5">
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30"
                >
                  <item.icon className="h-6 w-6 text-white" strokeWidth={2} />
                </motion.div>
              </Link>
            );
          }

          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <motion.div
                whileTap={{ scale: 0.9 }}
                className="flex flex-col items-center gap-0.5 py-2"
              >
                <div className="relative">
                  <item.icon
                    className={`h-5 w-5 ${
                      isActive ? 'text-emerald-400' : 'text-[var(--text-tertiary)]'
                    }`}
                    strokeWidth={isActive ? 2 : 1.5}
                  />
                  {isActive && (
                    <motion.div
                      layoutId="bottomnav-dot"
                      className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-emerald-400"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    isActive ? 'text-emerald-400' : 'text-[var(--text-tertiary)]'
                  }`}
                >
                  {item.label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
