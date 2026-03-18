// ProblemGrid component
import { ProblemCard } from './ProblemCard';
import { SkeletonCard } from '../ui/SkeletonCard';
import type { Problem } from '../../types';

interface ProblemGridProps {
  problems: Problem[];
  loading: boolean;
  isBookmarked: (id: string) => boolean;
  onBookmark: (p: Problem) => void;
  onTagClick: (tag: string) => void;
}

export function ProblemGrid({ problems, loading, isBookmarked, onBookmark, onTagClick }: ProblemGridProps) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {problems.map((p, i) => (
        <ProblemCard
          key={p.id} problem={p} index={i}
          isBookmarked={isBookmarked(p.id)}
          onBookmark={onBookmark} onTagClick={onTagClick}
        />
      ))}
    </div>
  );
}
