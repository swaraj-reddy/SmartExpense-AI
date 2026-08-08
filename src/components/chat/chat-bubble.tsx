'use client';

import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import type { ChatMessage } from '@/types';

interface ChatBubbleProps {
  message: ChatMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser
            ? 'bg-gradient-to-br from-emerald-500 to-emerald-600'
            : 'bg-white/[0.06] border border-white/[0.08]'
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-white" strokeWidth={2} />
        ) : (
          <Bot className="h-4 w-4 text-emerald-400" strokeWidth={2} />
        )}
      </div>

      {/* Message */}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 border border-emerald-500/20'
            : 'bg-white/[0.04] border border-white/[0.06]'
        }`}
      >
        <div className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
          {message.content.split(/(\*\*.*?\*\*)/g).map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <span key={i} className="font-semibold text-emerald-400">
                  {part.slice(2, -2)}
                </span>
              );
            }
            return part;
          })}
        </div>
        <p className="mt-1.5 text-[10px] text-[var(--text-tertiary)]">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </motion.div>
  );
}

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] border border-white/[0.08]">
        <Bot className="h-4 w-4 text-emerald-400" strokeWidth={2} />
      </div>
      <div className="rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3">
        <div className="flex gap-1.5">
          <div className="typing-dot h-2 w-2 rounded-full bg-[var(--text-secondary)]" />
          <div className="typing-dot h-2 w-2 rounded-full bg-[var(--text-secondary)]" />
          <div className="typing-dot h-2 w-2 rounded-full bg-[var(--text-secondary)]" />
        </div>
      </div>
    </motion.div>
  );
}
