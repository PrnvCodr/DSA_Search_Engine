import type { Problem } from '../types';

export function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(' ');
}

export function exportToCsv(problems: Problem[], filename = 'dsa-results.csv') {
  const headers = ['Title', 'Platform', 'Difficulty', 'Tags', 'URL'];
  const rows = problems.map(p => [
    `"${p.title}"`, p.platform, p.difficulty,
    `"${p.tags.join(', ')}"`, p.url,
  ]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename;
  a.click(); URL.revokeObjectURL(url);
}

export function getDifficultyColor(difficulty: string) {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' };
    case 'medium': return { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' };
    case 'hard': return { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30' };
    default: return { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/30' };
  }
}

export function getPlatformColor(platform: string) {
  return platform === 'LeetCode'
    ? { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' }
    : { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' };
}

const HISTORY_KEY = 'dsa-search-history';
export function getSearchHistory(): string[] {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
}
export function addToHistory(query: string) {
  const history = getSearchHistory().filter(h => h !== query);
  localStorage.setItem(HISTORY_KEY, JSON.stringify([query, ...history].slice(0, 8)));
}
export function removeFromHistory(query: string) {
  const history = getSearchHistory().filter(h => h !== query);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}
