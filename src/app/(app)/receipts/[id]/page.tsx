'use client';

import { use, useState, useEffect, useRef } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, CreditCard, Tag, Receipt as ReceiptIcon, Loader, Sparkles, Send, Bot } from 'lucide-react';
import { PageTransition, FadeIn } from '@/components/page-transition';
import { formatCurrency, formatDate } from '@/lib/utils';
import { CATEGORIES } from '@/lib/constants';

import type { CategoryType, Receipt } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { guestStore } from '@/lib/guest-store';

export default function ReceiptDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userCurrency, setUserCurrency] = useState('INR');
  
  const [aiQuestion, setAiQuestion] = useState('');
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [aiError, setAiError] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', content: string}[]>([]);
  
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatHistory, isAskingAi]);

  const handleAskAi = async (overrideQuestion?: string) => {
    const questionToAsk = overrideQuestion || aiQuestion;
    if (!questionToAsk.trim() || isAskingAi) return;
    
    setIsAskingAi(true);
    setAiError('');
    setAiQuestion('');
    
    setChatHistory(prev => [...prev, { role: 'user', content: questionToAsk }]);
    
    try {
      const isGuest = guestStore.isGuestMode();
      const bodyPayload: any = { message: questionToAsk, receiptId: id };

      if (isGuest) {
        bodyPayload.guestContext = {
          profile: guestStore.getGuestProfile(),
          receipts: guestStore.getGuestReceipts()
        };
        bodyPayload.chatHistory = chatHistory.map(item => ({
          role: item.role === 'ai' ? 'assistant' : 'user',
          content: item.content
        }));
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get answer');
      
      setChatHistory(prev => [...prev, { role: 'ai', content: data.response }]);
    } catch (err: any) {
      setAiError(err.message);
    } finally {
      setIsAskingAi(false);
    }
  };

  useEffect(() => {
    async function loadReceiptDetail() {
      try {
        if (guestStore.isGuestMode()) {
          const profile = guestStore.getGuestProfile();
          if (profile) {
            setUserCurrency(profile.currency || 'INR');
          }

          const localReceipts = guestStore.getGuestReceipts();
          const data = localReceipts.find((r: any) => r.id === id);

          if (data) {
            const mappedItems = (data.items || []).map((item: any) => ({
              name: item.name || item.item_name || 'Item',
              quantity: item.quantity || 1,
              price: Number(item.price || item.total_price || 0),
            }));

            setReceipt({
              id: data.id,
              merchant: data.merchant || 'Processing...',
              amount: Number(data.amount || data.total_amount || 0),
              date: data.date || data.receipt_date || new Date().toISOString().split('T')[0],
              category: (data.category || 'other') as CategoryType,
              paymentMethod: data.paymentMethod || data.payment_method || 'Unknown',
              status: (data.status || 'processed') as Receipt['status'],
              imageUrl: data.imageUrl || data.image_url || undefined,
              items: mappedItems,
            });
          } else {
            console.error('Receipt not found in guest storage.');
          }
          return;
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return;

        const [receiptRes, profileRes] = await Promise.all([
          supabase
            .from('receipts')
            .select('*')
            .eq('id', id)
            .eq('user_id', user.id)
            .single(),
          supabase
            .from('profiles')
            .select('currency')
            .eq('id', user.id)
            .single()
        ]);

        const { data, error } = receiptRes;
        const { data: profileData } = profileRes;

        if (profileData) {
          setUserCurrency(profileData.currency || 'INR');
        }

        if (!error && data) {
          // Load items if any exist
          const { data: itemData } = await supabase
            .from('receipt_items')
            .select('*')
            .eq('receipt_id', id);

          const mappedItems = (itemData || []).map((item: any) => ({
            name: item.item_name,
            quantity: item.quantity,
            price: Number(item.total_price),
          }));

          setReceipt({
            id: data.id,
            merchant: data.merchant || 'Processing...',
            amount: Number(data.total_amount) || 0,
            date: data.receipt_date || new Date().toISOString().split('T')[0],
            category: (data.category || 'other') as CategoryType,
            paymentMethod: data.payment_method || 'Unknown',
            status: (data.status || 'pending') as Receipt['status'],
            imageUrl: data.image_url || undefined,
            items: mappedItems,
          });
        } else {
          console.error('Receipt not found or access denied.');
        }
      } catch (err) {
        console.error('Failed to load receipt details:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadReceiptDetail();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader className="h-7 w-7 text-emerald-400 animate-spin mb-3" />
        <p className="text-xs text-[var(--text-secondary)]">Retrieving receipt details...</p>
      </div>
    );
  }

  if (!receipt) {
    notFound();
  }

  const catKey = receipt.category && CATEGORIES[receipt.category] ? receipt.category : 'other';
  const category = CATEGORIES[catKey];

  return (
    <PageTransition>
      {/* Back Button */}
      <Link
        href="/receipts"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Receipts
      </Link>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Receipt */}
          <div className="lg:col-span-7 space-y-6">
            {/* Header */}
            <FadeIn>
              <div className="card-base p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
                      {receipt.merchant}
                    </h1>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(receipt.date)}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <CreditCard className="h-3.5 w-3.5" />
                        {receipt.paymentMethod}
                      </div>
                    </div>
                  </div>
                  <div
                    className="rounded-full px-3 py-1 text-xs font-medium"
                    style={{ backgroundColor: category.bgColor, color: category.color }}
                  >
                    {category.label}
                  </div>
                </div>

                {/* Total */}
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.04] p-6 text-center">
                  <p className="text-xs text-[var(--text-secondary)] mb-1">Total Amount</p>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    {formatCurrency(receipt.amount, userCurrency)}
                  </p>
                </div>
              </div>
            </FadeIn>

            {/* Receipt Image Preview if exists */}
            {receipt.imageUrl && (
              <FadeIn delay={0.1}>
                <div className="card-base p-6">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
                    Receipt Attachment
                  </h2>
                  <div className="relative aspect-[3/4] max-h-[400px] w-full overflow-hidden rounded-xl bg-black/20 border border-white/[0.06]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={receipt.imageUrl}
                      alt="Receipt attachment"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
              </FadeIn>
            )}

            {/* Items */}
            {receipt.items && receipt.items.length > 0 && (
              <FadeIn delay={0.15}>
                <div className="card-base p-6">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-6 flex items-center gap-2">
                    <ReceiptIcon className="h-4 w-4 text-emerald-400" />
                    Items
                  </h2>
                  <div className="space-y-3">
                    {receipt.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-[var(--text-primary)]">{item.name}</p>
                          {item.quantity > 1 && (
                            <p className="text-xs text-[var(--text-secondary)]">
                              Qty: {item.quantity}
                            </p>
                          )}
                        </div>
                        <p className="text-sm font-medium text-[var(--text-primary)] ml-4">
                          {formatCurrency(item.price, userCurrency)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal */}
                  <div className="mt-4 pt-3 border-t border-white/[0.06] flex justify-between">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">Total</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {formatCurrency(receipt.amount, userCurrency)}
                    </span>
                  </div>
                </div>
              </FadeIn>
            )}

            {/* Status Details */}
            <FadeIn delay={0.3}>
              <div className="card-base p-6 mb-8">
                <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-emerald-400" />
                  Details
                </h2>
                <div className="space-y-3">
                  {[
                    { label: 'Status', value: receipt.status === 'pending' ? 'Pending AI Analysis' : (receipt.status.charAt(0).toUpperCase() + receipt.status.slice(1)) },
                    { label: 'Category', value: category.label },
                    { label: 'Payment', value: receipt.paymentMethod },
                    { label: 'Date', value: formatDate(receipt.date) },
                    { label: 'Receipt ID', value: receipt.id.toUpperCase() },
                  ].map((detail) => (
                    <div key={detail.label} className="flex justify-between text-sm">
                      <span className="text-[var(--text-secondary)]">{detail.label}</span>
                      <span className="text-[var(--text-primary)] font-medium">{detail.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>

          {/* RIGHT COLUMN: AI Assistant */}
          <div className="lg:col-span-5 lg:sticky lg:top-8 mb-12 lg:mb-0">
            <FadeIn delay={0.4}>
               <div className="card-base flex flex-col h-[600px] max-h-[calc(100vh-100px)] overflow-hidden border-emerald-500/20 shadow-[0_0_40px_-15px_rgba(16,185,129,0.15)] bg-black/40 backdrop-blur-xl">
                  {/* AI Header */}
                  <div className="p-5 border-b border-white/[0.04] bg-emerald-500/[0.03]">
                     <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2 tracking-tight">
                        <Sparkles className="h-4 w-4 text-emerald-400" />
                        AI Assistant
                     </h2>
                     <p className="text-xs text-[var(--text-secondary)] mt-1.5">Ask anything about this receipt</p>
                  </div>
                  
                  {/* AI Scrollable Area */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-6" ref={chatScrollRef}>
                     {chatHistory.length === 0 && (
                        <div>
                           <p className="text-xs font-semibold text-[var(--text-secondary)] tracking-wide mb-3">Suggested Questions</p>
                           <div className="flex flex-col gap-2.5">
                              {['Which item cost the most?', 'How much tax did I pay?', 'Was this a large purchase?', 'List all items in this receipt'].map((q) => (
                                <button
                                  key={q}
                                  onClick={() => handleAskAi(q)}
                                  className="text-left px-4 py-3 text-sm rounded-xl bg-white/[0.03] border border-white/[0.06] text-[var(--text-secondary)] hover:text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all duration-200"
                                >
                                  {q}
                                </button>
                              ))}
                           </div>
                        </div>
                     )}

                     {chatHistory.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                           {msg.role === 'ai' && (
                              <div className="flex items-center gap-2 mb-1.5 ml-1">
                                 <Bot className="h-3.5 w-3.5 text-emerald-400" />
                                 <span className="text-xs font-medium text-[var(--text-secondary)]">AI</span>
                              </div>
                           )}
                           <div className={`px-4 py-3 rounded-2xl max-w-[88%] text-sm shadow-sm ${msg.role === 'user' ? 'bg-emerald-500/20 text-emerald-50 border border-emerald-500/30 rounded-tr-sm' : 'bg-white/[0.04] text-[var(--text-primary)] border border-white/[0.06] rounded-tl-sm'}`}>
                               <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                           </div>
                        </div>
                     ))}
                     
                     {isAskingAi && (
                        <div className="flex flex-col items-start">
                           <div className="flex items-center gap-2 mb-1.5 ml-1">
                              <Bot className="h-3.5 w-3.5 text-emerald-400" />
                              <span className="text-xs font-medium text-[var(--text-secondary)]">AI</span>
                           </div>
                           <div className="px-5 py-4 rounded-2xl bg-white/[0.04] border border-white/[0.06] rounded-tl-sm">
                              <Loader className="h-4 w-4 text-[var(--text-secondary)] animate-spin" />
                           </div>
                        </div>
                     )}
                     
                     {aiError && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                           {aiError}
                        </div>
                     )}
                  </div>
                  
                  {/* AI Input Area */}
                  <div className="p-4 border-t border-white/[0.04] bg-black/40">
                     <div className="relative">
                        <input
                           type="text"
                           placeholder="Ask about this receipt..."
                           value={aiQuestion}
                           onChange={(e) => setAiQuestion(e.target.value)}
                           onKeyDown={(e) => e.key === 'Enter' && handleAskAi()}
                           disabled={isAskingAi}
                           className="w-full bg-[#09090b] border border-white/[0.08] rounded-xl pl-4 pr-12 py-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50 transition-colors shadow-inner"
                        />
                        <button
                           onClick={() => handleAskAi()}
                           disabled={!aiQuestion.trim() || isAskingAi}
                           className="absolute right-1.5 top-1.5 bottom-1.5 w-10 flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-emerald-500 text-white rounded-lg transition-colors shadow-sm"
                        >
                           <Send className="h-4 w-4" />
                        </button>
                     </div>
                  </div>
               </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
