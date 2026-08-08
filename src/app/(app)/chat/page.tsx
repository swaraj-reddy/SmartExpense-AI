'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import { PageTransition } from '@/components/page-transition';
import { ChatBubble, TypingIndicator } from '@/components/chat/chat-bubble';
import { SuggestedQuestions } from '@/components/chat/suggested-questions';
const SUGGESTED_QUESTIONS = [
  'How much did I spend this month?',
  'Where am I spending the most?',
  'Show my grocery expenses.',
  'Am I within my budget?',
  'Give me saving suggestions.',
] as const;
import { createClient } from '@/lib/supabase/client';
import type { ChatMessage } from '@/types';
import { guestStore } from '@/lib/guest-store';

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [hasReceipts, setHasReceipts] = useState<boolean>(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    const init = async () => {
      if (guestStore.isGuestMode()) {
        setUserId('guest');
        const history = localStorage.getItem('smartExpense.guest.chat');
        if (history) {
          try {
            setMessages(JSON.parse(history));
          } catch (e) {}
        }
        const receipts = guestStore.getGuestReceipts();
        setHasReceipts(receipts.length > 0);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      // Load previous messages
      const { data: history } = await supabase
        .from('chat_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (history && history.length > 0) {
        setMessages(history.map(h => ({
          id: h.id,
          role: h.role as 'user' | 'assistant',
          content: h.content,
          timestamp: h.created_at
        })));
      }

      // Load data to check if user has receipts
      const { data: receipts } = await supabase
        .from('receipts')
        .select('*')
        .eq('user_id', user.id);

      if (!receipts || receipts.length === 0) {
        setHasReceipts(false);
        return;
      }

      setHasReceipts(true);
    };
    
    init();
  }, [supabase]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || !userId) return;
    const userMsgContent = content.trim();

    if (!hasReceipts) {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: userMsgContent,
        timestamp: new Date().toISOString(),
      };
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: "I don't have enough financial data yet. Scan your first receipt and I'll start analysing your spending.",
        timestamp: new Date().toISOString(),
      };

      if (guestStore.isGuestMode()) {
        setMessages((prev) => {
          const next = [...prev, userMsg, aiMsg];
          localStorage.setItem('smartExpense.guest.chat', JSON.stringify(next));
          return next;
        });
        setInput('');
        return;
      }

      setMessages((prev) => [...prev, userMsg, aiMsg]);
      setInput('');
      return;
    }

    const optimisticUserMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userMsgContent,
      timestamp: new Date().toISOString(),
    };
    
    const updatedMessagesWithUser = [...messages, optimisticUserMsg];
    setMessages(updatedMessagesWithUser);
    
    if (guestStore.isGuestMode()) {
      localStorage.setItem('smartExpense.guest.chat', JSON.stringify(updatedMessagesWithUser));
    }
    
    setInput('');
    setIsTyping(true);

    try {
      if (guestStore.isGuestMode()) {
        const guestContext = {
          profile: guestStore.getGuestProfile(),
          receipts: guestStore.getGuestReceipts()
        };

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userMsgContent,
            guestContext,
            chatHistory: updatedMessagesWithUser
          })
        });

        const data = await res.json();
        const aiText = data.response || 'Sorry, I encountered an error.';

        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: aiText,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => {
          const next = [...prev, aiMsg];
          localStorage.setItem('smartExpense.guest.chat', JSON.stringify(next));
          return next;
        });
        return;
      }

      await supabase.from('chat_history').insert({
        user_id: userId,
        role: 'user',
        content: userMsgContent,
      });

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsgContent })
      });

      const data = await res.json();
      const aiText = data.response || 'Sorry, I encountered an error.';

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: aiText,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      await supabase.from('chat_history').insert({
        user_id: userId,
        role: 'assistant',
        content: aiText,
      });
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: 'assistant',
          content: 'An error occurred while connecting to the assistant.',
          timestamp: new Date().toISOString(),
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleSuggestedQuestion = (question: string) => {
    sendMessage(question);
  };

  return (
    <PageTransition className="flex flex-col h-[calc(100vh-theme(spacing.6)*2)] lg:h-[calc(100vh-theme(spacing.8)*2)]">
      {/* Header */}
      <div className="shrink-0 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/20">
            <Sparkles className="h-5 w-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
              AI Financial Assistant
            </h1>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Online</span>
            </div>
          </div>
        </div>
      </div>

      {!hasReceipts ? (
        <div className="flex flex-col flex-1 items-center justify-center text-center p-6">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
            <Sparkles className="h-7 w-7 text-[var(--text-tertiary)]" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
            No financial data yet.
          </h3>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm mb-6">
            Upload some receipts so the AI can help you understand your spending habits and finances.
          </p>
        </div>
      ) : (
        <>
          {/* Suggested Questions */}
      <div className="shrink-0 mb-6">
        <SuggestedQuestions
          questions={SUGGESTED_QUESTIONS}
          onSelect={handleSuggestedQuestion}
        />
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 pr-1 no-scrollbar"
      >
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 mt-6 flex items-center gap-3"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your finances..."
            className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-4 pl-5 pr-14 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:border-emerald-500/50 focus:bg-white/[0.04] focus:outline-none"
            aria-label="Chat message input"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={!input.trim() || isTyping}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white disabled:opacity-40 transition-opacity cursor-pointer"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </motion.button>
        </div>
      </form>
        </>
      )}
    </PageTransition>
  );
}
