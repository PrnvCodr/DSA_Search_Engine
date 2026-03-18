import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { GradientBackground } from '../components/ui/Aceternity';
import { Header } from '../components/layout/Header';
import { SearchBar } from '../components/search/SearchBar';
import { SearchHistory } from '../components/search/SearchHistory';
import { FilterSidebar } from '../components/filters/FilterSidebar';
import { ProblemGrid } from '../components/problems/ProblemGrid';
import { EmptyState, WelcomeState } from '../components/ui/EmptyState';
import { BookmarksPanel } from '../components/ui/BookmarksPanel';
import { useSearch } from '../hooks/useSearch';
import { useBookmarks } from '../hooks/useBookmarks';
import { exportToCsv } from '../utils';
import type { FilterOptions } from '../types';
import { IconDownload, IconTrendingUp, IconSparkles } from '@tabler/icons-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api';

export default function Home() {
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);
  const { bookmarks, toggle, isBookmarked } = useBookmarks();
  const {
    results, total, loading, error, query, setQuery,
    filters, setFilters, page, pages, setPage,
    trending, suggestions,
  } = useSearch();

  useEffect(() => {
    axios.get(`${API}/problems/filters`).then(r => setFilterOptions(r.data)).catch(() => {});
  }, []);

  const handleTagClick = (tag: string) => {
    setFilters({ ...filters, tags: filters.tags.includes(tag) ? filters.tags.filter(t => t !== tag) : [...filters.tags, tag] });
  };

  const showResults = query.trim() && !loading;
  const showEmpty = showResults && results.length === 0;
  const showPaging = pages > 1 && results.length > 0;

  return (
    <div className="min-h-screen">
      <GradientBackground />
      <Header bookmarkCount={bookmarks.length} onShowBookmarks={() => setShowBookmarks(true)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        {/* ── Hero Section ── */}
        <section className="pt-16 pb-10 text-center">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-medium mb-5">
              <IconSparkles size={13} /> TF-IDF Powered · 3000+ Problems
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-4 leading-tight">
              <span className="gradient-text">Find Any DSA</span>
              <br />
              <span className="text-[var(--text)]">Problem Instantly</span>
            </h1>
            <p className="text-muted text-base sm:text-lg max-w-xl mx-auto mb-8">
              Search across LeetCode & Codeforces with AI-powered TF-IDF ranking. Find exactly what you need to practice.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
            <SearchBar
              value={query}
              onChange={setQuery}
              suggestions={suggestions}
              onSelectSuggestion={setQuery}
              onClear={() => { setQuery(''); }}
            />
          </motion.div>

          {/* Trending chips */}
          {!query && trending.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
              className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="flex items-center gap-1 text-xs text-muted">
                <IconTrendingUp size={12} /> Trending:
              </span>
              {trending.slice(0, 6).map(t => (
                <button key={t.query} onClick={() => setQuery(t.query)}
                  className="px-3 py-1 rounded-full border border-border text-xs text-muted hover:text-brand-400 hover:border-brand-500/40 bg-surface/50 transition-all">
                  {t.query}
                </button>
              ))}
            </motion.div>
          )}

          {/* History */}
          {query.trim() === '' && (
            <div className="mt-4 flex justify-center">
              <SearchHistory onSelect={setQuery} currentQuery={query} />
            </div>
          )}
        </section>

        {/* ── Main Content ── */}
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <FilterSidebar filters={filters} onChange={setFilters} options={filterOptions} />
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            <div className="lg:hidden mb-4">
              <FilterSidebar filters={filters} onChange={setFilters} options={filterOptions} />
            </div>

            {/* Results toolbar */}
            {query.trim() && !loading && results.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex items-center justify-between mb-5 flex-wrap gap-3">
                <p className="text-sm text-muted">
                  <span className="font-semibold text-[var(--text)]">{total.toLocaleString()}</span> results for <span className="text-brand-400">"{query}"</span>
                </p>
                <button onClick={() => exportToCsv(results)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs text-muted hover:text-brand-400 hover:border-brand-500/40 transition-all">
                  <IconDownload size={13} /> Export CSV
                </button>
              </motion.div>
            )}

            {/* Error */}
            {error && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm mb-4">
                ⚠ {error} — Is the backend running on port 5000?
              </div>
            )}

            {/* States */}
            {!query.trim() && <WelcomeState />}
            {showEmpty && <EmptyState query={query} />}

            {/* Grid */}
            {(results.length > 0 || loading) && (
              <ProblemGrid
                problems={results}
                loading={loading}
                isBookmarked={isBookmarked}
                onBookmark={toggle}
                onTagClick={handleTagClick}
              />
            )}

            {/* Pagination */}
            {showPaging && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 rounded-xl border border-border text-sm text-muted hover:text-brand-400 hover:border-brand-500/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                  ← Prev
                </button>
                <span className="text-sm text-muted px-3">Page {page} of {pages}</span>
                <button disabled={page === pages}
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 rounded-xl border border-border text-sm text-muted hover:text-brand-400 hover:border-brand-500/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bookmarks Drawer */}
      {showBookmarks && (
        <BookmarksPanel
          bookmarks={bookmarks}
          isBookmarked={isBookmarked}
          onBookmark={toggle}
          onClose={() => setShowBookmarks(false)}
        />
      )}
    </div>
  );
}
