'use client';

import { motion } from 'framer-motion';

interface SuggestedQuestionsProps {
  questions: readonly string[];
  onSelect: (question: string) => void;
}

export function SuggestedQuestions({ questions, onSelect }: SuggestedQuestionsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar py-1 px-1">
      {questions.map((question, index) => (
        <motion.button
          key={question}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onSelect(question)}
          className="shrink-0 rounded-full border border-white/[0.06] bg-white/[0.03] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-emerald-500/30 hover:bg-emerald-500/[0.06] hover:text-emerald-400"
        >
          {question}
        </motion.button>
      ))}
    </div>
  );
}
