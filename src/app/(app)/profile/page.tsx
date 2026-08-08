'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  Moon, Sun, ChevronRight, LogOut, Sparkles, Crown, Wallet,
  Lock, Download, HelpCircle, Mail, Info, UploadCloud, ChevronDown, X
} from 'lucide-react';
import { PageTransition, FadeIn } from '@/components/page-transition';
import { createClient } from '@/lib/supabase/client';
import { getCurrencySymbol } from '@/lib/utils';
import { guestStore } from '@/lib/guest-store';
import SignInRequiredModal from '@/components/auth/sign-in-required-modal';

interface SettingItemProps {
  icon: React.ElementType;
  label: string;
  description?: string;
  trailing?: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
}

function SettingItem({ icon: Icon, label, description, trailing, onClick, danger }: SettingItemProps) {
  if (trailing) {
    return (
      <div
        onClick={onClick}
        className="flex w-full items-center gap-4 rounded-xl px-6 py-4 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
      >
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          danger ? 'bg-red-500/10' : 'bg-white/[0.04]'
        }`}>
          <Icon className={`h-5 w-5 ${danger ? 'text-red-400' : 'text-[var(--text-secondary)]'}`} strokeWidth={1.8} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${danger ? 'text-red-400' : 'text-[var(--text-primary)]'}`}>
            {label}
          </p>
          {description && (
            <p className="text-xs text-[var(--text-secondary)] mt-1">{description}</p>
          )}
        </div>
        {trailing}
      </div>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-xl px-6 py-4 text-left transition-colors hover:bg-white/[0.03]"
    >
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        danger ? 'bg-red-500/10' : 'bg-white/[0.04]'
      }`}>
        <Icon className={`h-5 w-5 ${danger ? 'text-red-400' : 'text-[var(--text-secondary)]'}`} strokeWidth={1.8} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${danger ? 'text-red-400' : 'text-[var(--text-primary)]'}`}>
          {label}
        </p>
        {description && (
          <p className="text-xs text-[var(--text-secondary)] mt-1">{description}</p>
        )}
      </div>
      <ChevronRight className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
    </motion.button>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        enabled ? 'bg-emerald-500' : 'bg-white/[0.1]'
      }`}
      role="switch"
      aria-checked={enabled}
    >
      <motion.div
        animate={{ x: enabled ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm"
      />
    </button>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();
  
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [profile, setProfile] = useState<{ name: string; email: string; initials: string; avatar_url: string | null } | null>(null);
  
  const [profileBudget, setProfileBudget] = useState<number | null>(null);
  const [newBudget, setNewBudget] = useState('');
  const [isSavingBudget, setIsSavingBudget] = useState(false);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');

  const [isExporting, setIsExporting] = useState(false);
  const [showRequiredModal, setShowRequiredModal] = useState(false);
  const [requiredModalFeature, setRequiredModalFeature] = useState('');

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackType, setFeedbackType] = useState('Bug');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackStatusMessage, setFeedbackStatusMessage] = useState<{text: string; type: 'success' | 'error'} | null>(null);

  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved) {
        setDarkMode(saved === 'dark');
      } else {
        const isDark = document.documentElement.classList.contains('dark');
        setDarkMode(isDark);
      }
    } catch (e) {
      const isDark = document.documentElement.classList.contains('dark');
      setDarkMode(isDark);
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !darkMode;
    setDarkMode(newDark);
    try {
      localStorage.setItem('theme', newDark ? 'dark' : 'light');
    } catch (e) {}

    if (newDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    async function loadProfile() {
      if (guestStore.isGuestMode()) {
        const profileData = guestStore.getGuestProfile();
        const name = profileData?.full_name || 'Guest User';
        const initials = name.substring(0, 2).toUpperCase();
        setProfile({
          name,
          email: profileData?.email || 'guest@smartexpense.ai',
          initials,
          avatar_url: null,
        });
        setProfileBudget(profileData?.monthly_budget !== null && profileData?.monthly_budget !== undefined ? Number(profileData.monthly_budget) : null);
        setNewBudget(profileData?.monthly_budget !== null && profileData?.monthly_budget !== undefined ? String(profileData.monthly_budget) : '');
        
        setEditName(name);
        setEditEmail(profileData?.email || 'guest@smartexpense.ai');
        setEditAvatarUrl('');
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        let { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        
        if (error || !data) {
          const fallbackName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User';
          const { data: upsertedData } = await supabase
            .from('profiles')
            .upsert({
              id: user.id,
              full_name: fallbackName,
              email: user.email,
              avatar_url: user.user_metadata?.avatar_url || null,
            })
            .select()
            .single();
            
          if (upsertedData) {
            data = upsertedData;
          }
        }

        if (data) {
          const name = data.full_name || user.email?.split('@')[0] || 'User';
          const initials = name.substring(0, 2).toUpperCase();
          setProfile({ name, email: data.email || user.email || '', initials, avatar_url: data.avatar_url });
          setProfileBudget(data.monthly_budget !== null && data.monthly_budget !== undefined ? Number(data.monthly_budget) : null);
          setNewBudget(data.monthly_budget !== null && data.monthly_budget !== undefined ? String(data.monthly_budget) : '');
          
          setEditName(data.full_name || '');
          setEditEmail(data.email || user.email || '');
          setEditAvatarUrl(data.avatar_url || '');
        } else {
          const fallbackName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User';
          const initials = fallbackName.substring(0, 2).toUpperCase();
          setProfile({ name: fallbackName, email: user.email || '', initials, avatar_url: user.user_metadata?.avatar_url || null });
          setProfileBudget(null);
          setNewBudget('');
          setEditName(fallbackName);
          setEditEmail(user.email || '');
          setEditAvatarUrl(user.user_metadata?.avatar_url || '');
        }
      }
    }
    loadProfile();
  }, [supabase]);

  const handleLogout = async () => {
    if (guestStore.isGuestMode()) {
      guestStore.setGuestMode(false);
      router.push('/login');
      return;
    }
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const url = URL.createObjectURL(file);
    setEditAvatarUrl(url);
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      if (guestStore.isGuestMode()) {
        guestStore.updateGuestProfile({
          full_name: editName,
          email: editEmail,
        });

        const initials = editName.substring(0, 2).toUpperCase();
        setProfile({
          name: editName,
          email: editEmail,
          initials,
          avatar_url: null,
        });
        setShowProfileModal(false);
        setAvatarFile(null);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let finalAvatarUrl = editAvatarUrl;

      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${user.id}/avatar-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('receipts')
          .upload(fileName, avatarFile, { upsert: true });

        if (uploadError) {
          console.error("Error uploading avatar:", uploadError);
        } else {
          const { data: publicUrlData } = supabase.storage
            .from('receipts')
            .getPublicUrl(fileName);
          finalAvatarUrl = publicUrlData.publicUrl;
        }
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: editName,
          email: editEmail,
          avatar_url: finalAvatarUrl || null,
        })
        .eq('id', user.id);

      if (error) {
        console.error(error);
        return;
      }

      const initials = editName.substring(0, 2).toUpperCase();
      setProfile({
        name: editName,
        email: editEmail,
        initials,
        avatar_url: finalAvatarUrl || null,
      });
      setShowProfileModal(false);
      setAvatarFile(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveBudget = async () => {
    const budget = Number(newBudget);
    if (isNaN(budget) || budget < 0) return;
    
    setIsSavingBudget(true);
    try {
      if (guestStore.isGuestMode()) {
        guestStore.updateGuestProfile({
          monthly_budget: budget === 0 ? null : budget,
        });
        setProfileBudget(budget === 0 ? null : budget);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("profiles")
        .update({ monthly_budget: budget === 0 ? null : budget })
        .eq("id", user.id);

      if (error) {
        console.error(error);
        return;
      }

      setProfileBudget(budget === 0 ? null : budget);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSavingBudget(false);
    }
  };


  const handleSubmitFeedback = async () => {
    const trimmedMessage = feedbackMessage.trim();
    if (!trimmedMessage) {
      setFeedbackStatusMessage({ text: 'Message is required', type: 'error' });
      return;
    }
    
    setIsSubmittingFeedback(true);
    setFeedbackStatusMessage(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setFeedbackStatusMessage({ text: 'Not authenticated', type: 'error' });
        return;
      }
      
      const { error } = await supabase
        .from('feedback')
        .insert({
          user_id: user.id,
          user_name: profile?.name || user.email?.split('@')[0] || 'User',
          user_email: profile?.email || user.email || '',
          type: feedbackType,
          message: trimmedMessage
        });
        
      if (error) {
        setFeedbackStatusMessage({ text: error.message || 'Failed to submit feedback', type: 'error' });
      } else {
        setFeedbackMessage('');
        setFeedbackStatusMessage({ text: 'Thanks! Your feedback has been submitted.', type: 'success' });
        setTimeout(() => {
          setShowFeedbackModal(false);
          setFeedbackStatusMessage(null);
        }, 2000);
      }
    } catch (err: any) {
      setFeedbackStatusMessage({ text: err.message || 'An unexpected error occurred', type: 'error' });
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (newPassword !== confirmPassword) {
      setPasswordMessage('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage('Password must be at least 6 characters');
      return;
    }
    setIsSavingPassword(true);
    setPasswordMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordMessage(error.message);
      } else {
        setPasswordMessage('Password updated successfully!');
        setTimeout(() => {
          setShowPasswordModal(false);
          setNewPassword('');
          setConfirmPassword('');
          setPasswordMessage('');
        }, 1500);
      }
    } catch (error) {
      console.error(error);
      setPasswordMessage('An unexpected error occurred');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      let data: any[] = [];
      const isGuest = guestStore.isGuestMode();

      if (isGuest) {
        const localReceipts = guestStore.getGuestReceipts();
        data = localReceipts.map((r: any) => ({
          id: r.id,
          merchant: r.merchant || '',
          receipt_date: r.date || r.receipt_date || '',
          category: r.category || '',
          payment_method: r.paymentMethod || r.payment_method || '',
          currency: r.currency || 'INR',
          total_amount: r.amount || r.total_amount || 0,
          tax_amount: r.tax_amount || 0,
          ai_summary: r.ai_summary || ''
        }));
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        const { data: supabaseData, error } = await supabase
          .from('receipts')
          .select('*')
          .eq('user_id', user.id);
          
        if (error) throw error;
        data = supabaseData || [];
      }

      const headers = ['receipt_id', 'merchant', 'date', 'category', 'payment_method', 'currency', 'total_amount', 'tax', 'ai_summary'];
      const rows: string[] = [headers.join(',')];

      data.forEach((r: any) => {
        const row = [
          r.id,
          `"${(r.merchant || '').replace(/"/g, '""')}"`,
          r.receipt_date || '',
          r.category || '',
          r.payment_method || '',
          r.currency || '',
          r.total_amount || 0,
          r.tax_amount || 0,
          `"${(r.ai_summary || '').replace(/"/g, '""')}"`
        ];
        rows.push(row.join(','));
      });
      
      const csvString = rows.join('\n');
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `smartexpense-data-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <PageTransition>
      {/* Profile Card */}
      <FadeIn>
        <div className="card-base p-6 mb-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] to-transparent pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center sm:flex-row sm:items-start sm:gap-5">
            {/* Avatar */}
            <div className="mb-4 sm:mb-0">
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-xl shadow-emerald-500/20 overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-2xl font-bold text-white">{profile?.initials || 'U'}</span>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-surface)] border-2 border-emerald-500">
                  <Crown className="h-3 w-3 text-emerald-400" />
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
                {profile?.name || 'Loading...'}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">{profile?.email || 'Loading...'}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1">
                <Sparkles className="h-3 w-3 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-400">Pro Plan</span>
              </div>
            </div>

            {/* Edit button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowProfileModal(true)}
              className="mt-3 sm:mt-0 rounded-lg border border-white/[0.06] bg-white/[0.03] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-white/[0.06] hover:text-[var(--text-primary)]"
            >
              Edit Profile
            </motion.button>
          </div>
        </div>
      </FadeIn>

      {/* Settings Sections */}
      <div className="space-y-6">
        
        {/* Account Settings */}
        <FadeIn delay={0.05}>
          <div className="card-base overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.04]">
              <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                Financial Settings
              </h2>
            </div>
            
            <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.04]">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                  <Wallet className="h-5 w-5 text-[var(--text-secondary)]" strokeWidth={1.8} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Monthly Budget</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    {profileBudget !== null ? `Current: ${getCurrencySymbol()}${profileBudget}` : 'No budget set yet'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="number"
                  placeholder="Enter budget (e.g. 1000)"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none w-full sm:w-32"
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSaveBudget}
                  disabled={isSavingBudget}
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {isSavingBudget ? 'Saving...' : 'Save'}
                </motion.button>
              </div>
            </div>

            <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                  <span className="text-[var(--text-secondary)] font-bold">₹</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Currency</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">Indian Rupee (₹)</p>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Security & Data */}
        <FadeIn delay={0.1}>
          <div className="card-base overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.04]">
              <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                Security & Data
              </h2>
            </div>
            <SettingItem
              icon={Lock}
              label="Change Password"
              description="Update your account password"
              onClick={() => {
                if (guestStore.isGuestMode()) {
                  setRequiredModalFeature('change account password');
                  setShowRequiredModal(true);
                } else {
                  setShowPasswordModal(true);
                }
              }}
            />
            <SettingItem
              icon={Download}
              label="Export My Data"
              description="Download your receipts and items as JSON"
              onClick={handleExportData}
              trailing={isExporting ? <span className="text-xs text-[var(--text-secondary)]">Exporting...</span> : undefined}
            />
          </div>
        </FadeIn>

        {/* Preferences / Theme Toggle */}
        <FadeIn delay={0.15}>
          <div className="card-base overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.04]">
              <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                Preferences
              </h2>
            </div>
            <SettingItem
              icon={darkMode ? Moon : Sun}
              label="Dark Mode"
              description={darkMode ? "Always use dark theme" : "Use light theme"}
              trailing={<Toggle enabled={darkMode} onChange={toggleTheme} />}
              onClick={toggleTheme}
            />
          </div>
        </FadeIn>

        {/* Support & About */}
        <FadeIn delay={0.2}>
          <div className="card-base overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.04]">
              <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                Support
              </h2>
            </div>
            <SettingItem
              icon={HelpCircle}
              label="Help & FAQ"
              description="Ask AI about how SmartExpense works"
              onClick={() => router.push('/chat')}
            />

            <SettingItem
              icon={Mail}
              label="Send Feedback"
              description="Report a bug or suggest a feature"
              onClick={() => {
                if (guestStore.isGuestMode()) {
                  setRequiredModalFeature('submit feedback');
                  setShowRequiredModal(true);
                } else {
                  setShowFeedbackModal(true);
                }
              }}
            />
            <SettingItem
              icon={Info}
              label="About SmartExpense AI"
              description="v1.6.0"
              onClick={() => {}}
              trailing={<span className="text-xs text-[var(--text-secondary)]">v1.6.0</span>}
            />
          </div>
        </FadeIn>

        {/* Logout */}
        <FadeIn delay={0.25}>
          <div className="card-base overflow-hidden">
            <SettingItem
              icon={LogOut}
              label="Log Out"
              description="Sign out of your account"
              danger
              onClick={() => setShowLogoutConfirm(true)}
            />
          </div>
        </FadeIn>
      </div>

      {/* Logout Confirmation */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6"
            onClick={() => setShowLogoutConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-white/[0.06] bg-[var(--bg-surface)] p-6 shadow-2xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
                <LogOut className="h-6 w-6 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">Log Out?</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                Are you sure you want to sign out of your account?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 rounded-xl border border-white/[0.06] bg-white/[0.03] py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 rounded-xl bg-red-500 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-red-600 cursor-pointer"
                >
                  Log Out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showProfileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowProfileModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card-base w-full max-w-md p-6 bg-[#09090b] border border-white/10 shadow-2xl rounded-2xl relative"
            >
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Edit Profile</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                Update your personal information and avatar below.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Avatar Image</label>
                  <div className="flex items-center gap-4">
                    {editAvatarUrl && (
                      <div className="h-12 w-12 rounded-full overflow-hidden shrink-0 border border-white/10">
                        <img src={editAvatarUrl} alt="Avatar preview" className="h-full w-full object-cover" />
                      </div>
                    )}
                    <label
                      htmlFor={guestStore.isGuestMode() ? undefined : "avatar-upload"}
                      onClick={(e) => {
                        if (guestStore.isGuestMode()) {
                          e.preventDefault();
                          setRequiredModalFeature('cloud avatar upload');
                          setShowRequiredModal(true);
                        }
                      }}
                      className="flex-1 cursor-pointer flex items-center justify-center gap-2 rounded-xl border border-white/[0.06] border-dashed bg-white/[0.02] p-3 text-sm text-[var(--text-secondary)] transition-colors hover:bg-white/[0.04]"
                    >
                      <UploadCloud className="h-4 w-4" />
                      <span>{avatarFile ? avatarFile.name : 'Choose image...'}</span>
                      <input 
                        type="file" 
                        id="avatar-upload"
                        accept="image/jpeg,image/png,image/webp" 
                        onChange={handleAvatarChange} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                        setShowProfileModal(false);
                        setAvatarFile(null);
                        setEditAvatarUrl(profile?.avatar_url || '');
                    }}
                    className="flex-1 rounded-xl border border-white/[0.06] bg-transparent py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-white/[0.03]"
                    disabled={isSavingProfile}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
                    disabled={isSavingProfile || !editName || !editEmail}
                  >
                    {isSavingProfile ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Change Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowPasswordModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card-base w-full max-w-md p-6 bg-[#09090b] border border-white/10 shadow-2xl rounded-2xl relative"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                <Lock className="h-6 w-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Change Password</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                Enter your new password below.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
                  />
                </div>
                
                {passwordMessage && (
                  <p className={`text-xs ${passwordMessage.includes('success') ? 'text-emerald-400' : 'text-red-400'}`}>
                    {passwordMessage}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                        setShowPasswordModal(false);
                        setNewPassword('');
                        setConfirmPassword('');
                        setPasswordMessage('');
                    }}
                    className="flex-1 rounded-xl border border-white/[0.06] bg-transparent py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-white/[0.03]"
                    disabled={isSavingPassword}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdatePassword}
                    className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
                    disabled={isSavingPassword || !newPassword || !confirmPassword}
                  >
                    {isSavingPassword ? 'Updating...' : 'Update'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedbackModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => !isSubmittingFeedback && setShowFeedbackModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card-base w-full max-w-md p-6 bg-[#09090b] border border-white/10 shadow-2xl rounded-2xl relative"
            >
              <button
                onClick={() => !isSubmittingFeedback && setShowFeedbackModal(false)}
                className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                disabled={isSubmittingFeedback}
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Send Feedback</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                We'd love to hear your thoughts, bugs, or suggestions!
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Feedback Type</label>
                  <select
                    value={feedbackType}
                    onChange={(e) => setFeedbackType(e.target.value)}
                    disabled={isSubmittingFeedback}
                    className="w-full rounded-xl border border-white/[0.06] bg-[#09090b] p-3 text-[var(--text-primary)] focus:border-emerald-500/50 focus:outline-none text-sm"
                  >
                    <option value="Bug">Bug</option>
                    <option value="Suggestion">Suggestion</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Message</label>
                  <textarea
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    disabled={isSubmittingFeedback}
                    placeholder="Tell us what you think..."
                    rows={4}
                    className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none text-sm resize-none"
                  />
                </div>

                {feedbackStatusMessage && (
                  <div className={`p-3 rounded-lg text-sm ${feedbackStatusMessage.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                    {feedbackStatusMessage.text}
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowFeedbackModal(false)}
                  disabled={isSubmittingFeedback}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-white/[0.03] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitFeedback}
                  disabled={isSubmittingFeedback || !feedbackMessage.trim()}
                  className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-50 flex items-center justify-center min-w-[120px]"
                >
                  {isSubmittingFeedback ? 'Sending...' : 'Send Feedback'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SignInRequiredModal
        isOpen={showRequiredModal}
        onClose={() => setShowRequiredModal(false)}
        featureName={requiredModalFeature}
      />
    </PageTransition>
  );
}
