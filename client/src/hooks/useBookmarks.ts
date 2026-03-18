import { useState, useEffect } from 'react';
import type { Problem } from '../types';

const KEY = 'dsa-bookmarks';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Problem[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(bookmarks));
  }, [bookmarks]);

  const toggle = (problem: Problem) => {
    setBookmarks(prev =>
      prev.some(b => b.id === problem.id)
        ? prev.filter(b => b.id !== problem.id)
        : [...prev, problem]
    );
  };

  const isBookmarked = (id: string) => bookmarks.some(b => b.id === id);
  return { bookmarks, toggle, isBookmarked };
}
