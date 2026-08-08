'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SignInRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName?: string;
}

export default function SignInRequiredModal({ isOpen, onClose, featureName }: SignInRequiredModalProps) {
  const router = useRouter();

  const handleSignIn = () => {
    onClose();
    router.push('/login');
  };

  const handleSignUp = () => {
    onClose();
    router.push('/signup');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md p-6 bg-[#09090b] border border-white/10 shadow-2xl rounded-2xl relative overflow-hidden"
          >
            {/* Emerald ambient glow */}
            <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-1.5 rounded-lg hover:bg-white/[0.04]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center mt-2">
              {/* Icon container */}
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-4">
                <Lock className="h-5 w-5" strokeWidth={2} />
              </div>

              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">
                Sign in required
              </h3>
              
              <p className="text-sm text-[var(--text-secondary)] mb-6 px-2">
                {featureName ? (
                  <>To use <span className="text-[var(--text-primary)] font-semibold">{featureName}</span>, you need to sign in. Create an account to securely save your data and access account-only features.</>
                ) : (
                  "Create an account to securely save your data and access account-only features."
                )}
              </p>
            </div>

            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleSignIn}
                className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-600 cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                Sign In
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleSignUp}
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.02] py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-white/[0.04] cursor-pointer"
              >
                Create Account
              </motion.button>

              <button
                onClick={onClose}
                className="w-full text-center py-2 text-xs font-semibold text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
              >
                Continue as Guest
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
