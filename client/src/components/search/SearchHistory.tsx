import { motion } from 'framer-motion';
import { IconHistory, IconX } from '@tabler/icons-react';
import { getSearchHistory, removeFromHistory } from '../../utils';
import { useState } from 'react';

interface SearchHistoryProps {
  onSelect: (q: string) => void;
  currentQuery: string;
}

export function SearchHistory({ onSelect, currentQuery }: SearchHistoryProps) {
  const [history, setHistory] = useState<string[]>(getSearchHistory);

  const remove = (q: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromHistory(q);
    setHistory(getSearchHistory());
  };

  if (history.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1 text-xs text-muted shrink-0">
        <IconHistory size={12} /> Recent:
      </span>
      {history.map((q, i) => (
        <motion.button
          key={q}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.04 }}
          onClick={() => onSelect(q)}
          className={`flex items-center gap-1 px-3 py-1 rounded-full border text-xs transition-all ${
            q === currentQuery
              ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
              : 'border-border text-muted hover:border-brand-500/30 hover:text-brand-400 bg-surface/50'
          }`}
        >
          {q}
          <span onClick={e => remove(q, e)} className="ml-1 hover:text-rose-400 transition-colors">
            <IconX size={10} />
          </span>
        </motion.button>
      ))}
    </div>
  );
}
