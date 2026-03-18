import { useState } from 'react';
import { IconFilter, IconX } from '@tabler/icons-react';
import type { SearchFilters, FilterOptions } from '../../types';

interface FilterSidebarProps {
  filters: SearchFilters;
  onChange: (f: SearchFilters) => void;
  options: FilterOptions | null;
}

export function FilterSidebar({ filters, onChange, options }: FilterSidebarProps) {
  const [tagSearch, setTagSearch] = useState('');
  const [open, setOpen] = useState(false);

  const filteredTags = (options?.tags || []).filter(t =>
    tagSearch ? t.toLowerCase().includes(tagSearch.toLowerCase()) : true
  ).slice(0, 30);

  const update = (key: keyof SearchFilters, value: any) => onChange({ ...filters, [key]: value });
  const toggleTag = (tag: string) => {
    const cur = filters.tags;
    update('tags', cur.includes(tag) ? cur.filter(t => t !== tag) : [...cur, tag]);
  };

  return (
    <>
      {/* Mobile toggle */}
      <button onClick={() => setOpen(!open)}
        className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm text-muted hover:border-brand-500/40 hover:text-brand-400 transition-colors mb-4">
        <IconFilter size={16} /> Filters {filters.tags.length + (filters.platform !== 'all' ? 1 : 0) + (filters.difficulty !== 'all' ? 1 : 0) > 0 && <span className="ml-1 px-1.5 py-0.5 bg-brand-500 text-white rounded-full text-xs">{filters.tags.length + (filters.platform !== 'all' ? 1 : 0) + (filters.difficulty !== 'all' ? 1 : 0)}</span>}
      </button>
      <div className={`lg:block ${open ? 'block' : 'hidden'}`}>
        <div className="space-y-6 p-5 rounded-2xl border border-border bg-surface/60 backdrop-blur-sm sticky top-24">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-[var(--text)] flex items-center gap-2"><IconFilter size={15} /> Filters</h3>
            {(filters.platform !== 'all' || filters.difficulty !== 'all' || filters.tags.length > 0) && (
              <button onClick={() => onChange({ platform: 'all', difficulty: 'all', tags: [], sort: filters.sort })}
                className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors">
                <IconX size={12} /> Clear
              </button>
            )}
          </div>

          {/* Platform */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Platform</p>
            <div className="space-y-1">
              {[{ value: 'all', label: 'All Platforms' }, ...(options?.platforms || []).map(p => ({ value: p.value, label: `${p.label} (${p.count})` }))].map(opt => (
                <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                  <input type="radio" name="platform" value={opt.value}
                    checked={filters.platform === opt.value}
                    onChange={() => update('platform', opt.value)}
                    className="accent-brand-500" />
                  <span className={`text-sm transition-colors ${filters.platform === opt.value ? 'text-brand-400 font-medium' : 'text-muted group-hover:text-[var(--text)]'}`}>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Difficulty</p>
            <div className="flex flex-wrap gap-2">
              {['all', 'easy', 'medium', 'hard'].map(d => {
                const colors: Record<string, string> = { all: 'border-border text-muted', easy: 'border-emerald-500/50 text-emerald-400', medium: 'border-amber-500/50 text-amber-400', hard: 'border-rose-500/50 text-rose-400' };
                const active: Record<string, string> = { all: 'bg-white/10', easy: 'bg-emerald-500/10', medium: 'bg-amber-500/10', hard: 'bg-rose-500/10' };
                return (
                  <button key={d} onClick={() => update('difficulty', d)}
                    className={`px-3 py-1 rounded-full border text-xs font-medium transition-all ${colors[d]} ${filters.difficulty === d ? active[d] : 'hover:bg-white/5'}`}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Sort By</p>
            <div className="space-y-1">
              {(['relevance', 'difficulty', 'title'] as const).map(s => (
                <label key={s} className="flex items-center gap-2.5 cursor-pointer group">
                  <input type="radio" name="sort" value={s}
                    checked={filters.sort === s}
                    onChange={() => update('sort', s)}
                    className="accent-brand-500" />
                  <span className={`text-sm transition-colors capitalize ${filters.sort === s ? 'text-brand-400 font-medium' : 'text-muted group-hover:text-[var(--text)]'}`}>{s}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Topics</p>
            <input
              value={tagSearch} onChange={e => setTagSearch(e.target.value)}
              placeholder="Search topics..."
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-border bg-white/5 text-[var(--text)] placeholder:text-muted focus:outline-none focus:border-brand-500/50 mb-2 transition-colors"
            />
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
              {filteredTags.map(tag => (
                <button key={tag} onClick={() => toggleTag(tag)}
                  className={`tag-pill border text-xs transition-all ${filters.tags.includes(tag) ? 'bg-brand-500/15 text-brand-400 border-brand-500/40' : 'border-border text-muted hover:border-brand-500/30 hover:text-brand-400'}`}>
                  {tag}
                </button>
              ))}
            </div>
            {filters.tags.length > 0 && (
              <div className="mt-2 pt-2 border-t border-border">
                <p className="text-xs text-muted mb-1">Active:</p>
                <div className="flex flex-wrap gap-1">
                  {filters.tags.map(t => (
                    <button key={t} onClick={() => toggleTag(t)}
                      className="tag-pill bg-brand-500/15 text-brand-400 border border-brand-500/40 text-xs">
                      {t} <IconX size={10} className="ml-1" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
