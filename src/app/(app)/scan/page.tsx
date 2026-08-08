'use client';

import { PageTransition, FadeIn } from '@/components/page-transition';
import { PageHeader } from '@/components/layout/page-header';
import { UploadZone } from '@/components/upload-zone';
import { ScanLine, FileText, Clock, CheckCircle2, Loader } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { formatRelativeDate } from '@/lib/utils';

export default function ScanPage() {
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [loadingScans, setLoadingScans] = useState(true);

  useEffect(() => {
    async function loadRecentScans() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('receipts')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(3);

          if (!error && data) {
            setRecentScans(data);
          }
        }
      } catch (err) {
        console.error('Error loading recent scans:', err);
      } finally {
        setLoadingScans(false);
      }
    }
    loadRecentScans();
  }, []);

  return (
    <PageTransition>
      <PageHeader
        title="Scan Receipt"
        subtitle="Upload a receipt to extract spending details with AI"
      />

      <div className="max-w-lg mx-auto">
        <FadeIn delay={0.1}>
          <UploadZone />
        </FadeIn>

        {/* How it works */}
        <FadeIn delay={0.3}>
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 text-center">
              How it works
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: ScanLine, label: 'Upload', desc: 'Take a photo or upload' },
                { icon: FileText, label: 'Extract', desc: 'AI reads every detail' },
                { icon: CheckCircle2, label: 'Done', desc: 'Automatically categorized' },
              ].map((step, i) => (
                <div key={step.label} className="text-center">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06]">
                    <step.icon className="h-5 w-5 text-emerald-400" strokeWidth={1.5} />
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">{step.label}</p>
                  <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">{step.desc}</p>
                </div>
              ))}
            </div>

            {/* Progress connector */}
            <div className="relative mt-4 mx-8">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-emerald-500/30 via-emerald-400/50 to-emerald-500/30" />
            </div>
          </div>
        </FadeIn>

        {/* Recent Scans */}
        {!loadingScans && recentScans.length > 0 && (
          <FadeIn delay={0.5}>
            <div className="mt-10">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
                Recent Scans
              </h3>
              <div className="space-y-3">
                {recentScans.map((scan) => (
                  <div
                    key={scan.id}
                    className="flex items-center gap-4 rounded-xl border border-white/[0.04] bg-white/[0.02] p-4 hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
                      <FileText className="h-5 w-5 text-emerald-400" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {scan.merchant || 'Processing...'}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <Clock className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                        <p className="text-xs text-[var(--text-secondary)]">
                          {formatRelativeDate(scan.receipt_date || scan.created_at)}
                        </p>
                      </div>
                    </div>
                    {scan.status === 'processed' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    ) : scan.status === 'failed' ? (
                      <div className="text-red-400 text-xs font-semibold shrink-0">Failed</div>
                    ) : (
                      <Loader className="h-5 w-5 text-amber-400 animate-spin shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        )}
      </div>
    </PageTransition>
  );
}
