import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import type { Problem, SearchFilters } from '../types';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api';

interface UseSearchReturn {
  results: Problem[];
  total: number;
  loading: boolean;
  error: string | null;
  query: string;
  setQuery: (q: string) => void;
  filters: SearchFilters;
  setFilters: (f: SearchFilters) => void;
  page: number;
  pages: number;
  setPage: (p: number) => void;
  trending: { query: string; count: number }[];
  suggestions: string[];
  search: (q: string) => void;
}

const DEFAULT_FILTERS: SearchFilters = { platform: 'all', difficulty: 'all', tags: [], sort: 'relevance' };

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [results, setResults] = useState<Problem[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trending, setTrending] = useState<{ query: string; count: number }[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Fetch trending on mount
  useEffect(() => {
    axios.get(`${API}/search/trending`).then(r => setTrending(r.data.trending)).catch(() => {});
  }, []);

  // Autocomplete suggestions
  useEffect(() => {
    if (query.length < 2) { setSuggestions([]); return; }
    const t = setTimeout(() => {
      axios.get(`${API}/search/suggest?q=${encodeURIComponent(query)}`)
        .then(r => setSuggestions(r.data.suggestions))
        .catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  const search = useCallback((q: string) => {
    if (!q.trim()) { setResults([]); setTotal(0); return; }
    setLoading(true);
    setError(null);
    const cacheKey = `search:${q}:${JSON.stringify(filters)}:${page}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const data = JSON.parse(cached);
      setResults(data.results); setTotal(data.total); setPages(data.pages);
      setLoading(false); return;
    }
    axios.post(`${API}/search`, { query: q, filters, page, limit: 20 })
      .then(r => {
        setResults(r.data.results);
        setTotal(r.data.total);
        setPages(r.data.pages);
        sessionStorage.setItem(cacheKey, JSON.stringify(r.data));
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [filters, page]);

  // Debounce search
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 350);
    return () => clearTimeout(debounceRef.current);
  }, [query, filters, page, search]);

  return { results, total, loading, error, query, setQuery, filters, setFilters, page, pages, setPage, trending, suggestions, search };
}
