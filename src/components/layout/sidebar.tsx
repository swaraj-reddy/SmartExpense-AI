'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ScanLine, Receipt, TrendingUp, MessageSquare,
  User, ChevronLeft, Sparkles, LogOut,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { guestStore } from '@/lib/guest-store';

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, ScanLine, Receipt, TrendingUp, MessageSquare, User,
};

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Scan', href: '/scan', icon: 'ScanLine' },
  { label: 'Receipts', href: '/receipts', icon: 'Receipt' },
  { label: 'Insights', href: '/insights', icon: 'TrendingUp' },
  { label: 'Chat', href: '/chat', icon: 'MessageSquare' },
];

export function Sidebar() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const [initials, setInitials] = useState('U');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    const isGuestMode = guestStore.isGuestMode();
    setIsGuest(isGuestMode);

    if (isGuestMode) {
      setInitials('GU');
      setAvatarUrl(null);
      return;
    }

    async function loadProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('full_name, avatar_url').eq('id', user.id).single();
        if (data) {
          const name = data.full_name || user.email?.split('@')[0] || 'User';
          setInitials(name.substring(0, 2).toUpperCase());
          setAvatarUrl(data.avatar_url);
        } else {
          setInitials((user.email?.split('@')[0] || 'User').substring(0, 2).toUpperCase());
        }
      }
    }
    loadProfile();
  }, []);

  return (
    <motion.aside
      animate={{ width: collapsed ? 80 : 272 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="hidden lg:flex flex-col h-screen sticky top-0 border-r border-white/[0.06] bg-[var(--bg-surface)] shrink-0"
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-5 border-b border-white/[0.04]">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/20">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={2} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              className="text-sm font-bold text-[var(--text-primary)] whitespace-nowrap"
            >
              SmartExpense
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-2" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileTap={{ scale: 0.97 }}
                className={`relative flex items-center ${
                  collapsed ? 'justify-center px-0' : 'px-4 gap-3'
                } rounded-xl py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-emerald-400 bg-emerald-500/[0.08]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="h-5 w-5 shrink-0 relative z-10" strokeWidth={1.8} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative z-10 whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/[0.04] space-y-2">
        {isGuest && !collapsed && (
          <div className="px-4 py-2 mx-1 mb-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center select-none shrink-0">
            <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Guest Mode</p>
            <p className="text-[9px] text-[var(--text-secondary)] mt-0.5">Local Demo</p>
          </div>
        )}

        <Link href="/profile">
          <motion.div
            whileTap={{ scale: 0.97 }}
            className={`flex items-center ${
              collapsed ? 'justify-center px-0' : 'px-4 gap-3'
            } rounded-xl py-3 text-sm font-medium transition-colors ${
              pathname === '/profile'
                ? 'text-emerald-400 bg-emerald-500/[0.08]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]'
            }`}
          >
            <div className="h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center relative z-10 overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <span className="text-xs font-bold text-white">{initials}</span>
              )}
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap"
                >
                  Profile
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </Link>

        {isGuest && (
          <button
            onClick={() => {
              guestStore.setGuestMode(false);
              router.push('/login');
            }}
            className={`flex items-center ${
              collapsed ? 'justify-center px-0' : 'px-4 gap-3'
            } rounded-xl py-3 text-sm font-medium text-emerald-400 hover:bg-emerald-500/[0.08] transition-colors w-full cursor-pointer`}
          >
            <LogOut className="h-5 w-5 shrink-0 rotate-180 text-emerald-400" strokeWidth={1.8} />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap font-semibold"
                >
                  Sign In
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`flex items-center ${
            collapsed ? 'justify-center px-0' : 'px-4 gap-3'
          } rounded-xl py-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] transition-colors w-full`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronLeft className="h-5 w-5 shrink-0" strokeWidth={1.8} />
          </motion.div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="whitespace-nowrap"
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
