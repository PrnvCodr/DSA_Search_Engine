import { motion, AnimatePresence } from 'framer-motion';
import { IconX, IconExternalLink, IconBookmarkFilled, IconBookmark } from '@tabler/icons-react';
import type { Problem } from '../../types';
import { getDifficultyColor, getPlatformColor, cn } from '../../utils';

interface BookmarksPanelProps {
  bookmarks: Problem[];
  isBookmarked: (id: string) => boolean;
  onBookmark: (p: Problem) => void;
  onClose: () => void;
}

export function BookmarksPanel({ bookmarks, isBookmarked, onBookmark, onClose }: BookmarksPanelProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex justify-end"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <motion.div
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={e => e.stopPropagation()}
          className="relative w-full max-w-sm h-full bg-[#0f0f1f] border-l border-border shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div>
              <h2 className="font-bold text-[var(--text)]">Saved Problems</h2>
              <p className="text-xs text-muted">{bookmarks.length} bookmarked</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-muted hover:text-[var(--text)] transition-colors">
              <IconX size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {bookmarks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted">
                <IconBookmark size={40} className="mb-3 opacity-30" />
                <p className="text-sm">No saved problems yet.</p>
                <p className="text-xs mt-1">Hover a card and click the bookmark icon.</p>
              </div>
            ) : bookmarks.map(p => {
              const diff = getDifficultyColor(p.difficulty);
              const plat = getPlatformColor(p.platform);
              return (
                <div key={p.id} className="p-3 rounded-xl border border-border bg-white/5 group">
                  <div className="flex items-start gap-2 mb-2">
                    <span className={cn('tag-pill border text-[10px]', plat.bg, plat.text, plat.border)}>{p.platform}</span>
                    <span className={cn('tag-pill border text-[10px]', diff.bg, diff.text, diff.border)}>{p.difficulty}</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--text)] line-clamp-2 mb-2">{p.title}</p>
                  <div className="flex items-center justify-between">
                    <a href={p.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
                      Open <IconExternalLink size={11} />
                    </a>
                    <button onClick={() => onBookmark(p)}
                      className="p-1 rounded-lg hover:bg-rose-500/10 text-brand-400 hover:text-rose-400 transition-colors">
                      <IconBookmarkFilled size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
