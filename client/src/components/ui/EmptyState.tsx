import { motion } from 'framer-motion';
import { IconSearch, IconMoodEmpty } from '@tabler/icons-react';

export function EmptyState({ query }: { query: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 text-center">
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-600/20 border border-brand-500/20 flex items-center justify-center">
          <IconMoodEmpty size={36} className="text-brand-400" />
        </div>
        <div className="absolute -top-1 -right-2 w-6 h-6 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
          <span className="text-xs">?</span>
        </div>
      </div>
      <h3 className="text-xl font-bold text-[var(--text)] mb-2">No results found</h3>
      <p className="text-muted text-sm max-w-sm">
        We couldn't find any problems matching <strong className="text-brand-400">"{query}"</strong>.<br />
        Try different keywords or adjust your filters.
      </p>
      <div className="mt-6 flex flex-wrap gap-2 justify-center text-xs text-muted">
        {['dynamic programming', 'binary search', 'graph', 'tree'].map(q => (
          <span key={q} className="px-3 py-1 rounded-full border border-border bg-surface/50">{q}</span>
        ))}
      </div>
    </motion.div>
  );
}

export function WelcomeState() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500/20 to-blue-500/20 border border-brand-500/20 flex items-center justify-center mb-4">
        <IconSearch size={28} className="text-brand-400" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--text)] mb-1">Search 3000+ DSA Problems</h3>
      <p className="text-muted text-sm max-w-sm">Start typing to search across LeetCode and Codeforces problems ranked by TF-IDF relevance.</p>
    </motion.div>
  );
}
