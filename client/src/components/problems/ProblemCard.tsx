import { motion } from 'framer-motion';
import { IconBookmark, IconBookmarkFilled, IconExternalLink, IconTag } from '@tabler/icons-react';
import type { Problem } from '../../types';
import { getDifficultyColor, getPlatformColor, cn } from '../../utils';

interface ProblemCardProps {
  problem: Problem;
  index: number;
  isBookmarked: boolean;
  onBookmark: (p: Problem) => void;
  onTagClick: (tag: string) => void;
}

export function ProblemCard({ problem, index, isBookmarked, onBookmark, onTagClick }: ProblemCardProps) {
  const diff = getDifficultyColor(problem.difficulty);
  const plat = getPlatformColor(problem.platform);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.6) }}
      className="group relative rounded-2xl border border-border bg-surface/80 dark:bg-[#0f0f1f]/80 backdrop-blur-sm p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-[0_8px_30px_rgba(105,82,245,0.15)] overflow-hidden"
    >
      {/* Glow on hover */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'radial-gradient(300px circle at 50% 0%, rgba(105,82,245,0.06), transparent)' }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex flex-wrap gap-1.5">
          {/* Platform badge */}
          <span className={cn('tag-pill border', plat.bg, plat.text, plat.border)}>
            {problem.platform === 'LeetCode' ? '⚡' : '☁'} {problem.platform}
          </span>
          {/* Difficulty badge */}
          <span className={cn('tag-pill border font-semibold', diff.bg, diff.text, diff.border)}>
            {problem.difficulty}
          </span>
          {problem.rating && (
            <span className="tag-pill bg-purple-500/10 text-purple-400 border border-purple-500/30">
              ★ {problem.rating}
            </span>
          )}
        </div>
        {/* Bookmark */}
        <button
          onClick={() => onBookmark(problem)}
          className="shrink-0 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-brand-500/10 transition-all duration-200"
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          {isBookmarked
            ? <IconBookmarkFilled size={16} className="text-brand-400" />
            : <IconBookmark size={16} className="text-muted" />}
        </button>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-[var(--text)] leading-snug mb-3 line-clamp-2 group-hover:text-brand-400 transition-colors">
        {problem.title}
      </h3>

      {/* Tags */}
      {problem.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {problem.tags.slice(0, 4).map(tag => (
            <button
              key={tag}
              onClick={() => onTagClick(tag)}
              className="tag-pill bg-white/5 dark:bg-white/5 hover:bg-brand-500/10 hover:text-brand-400 text-muted border border-border hover:border-brand-500/30 transition-all"
            >
              <IconTag size={10} className="mr-0.5" /> {tag}
            </button>
          ))}
          {problem.tags.length > 4 && (
            <span className="tag-pill text-muted bg-white/5">+{problem.tags.length - 4}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="font-mono text-xs text-muted">{problem.slug || problem.id}</span>
        <a
          href={problem.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-medium text-brand-400 hover:text-brand-300 transition-colors group/link"
        >
          Open <IconExternalLink size={12} className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
        </a>
      </div>
    </motion.div>
  );
}
