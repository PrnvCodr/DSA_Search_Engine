import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconSearch, IconX, IconCommand } from '@tabler/icons-react';
import { addToHistory } from '../../utils';

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  suggestions: string[];
  onSelectSuggestion: (s: string) => void;
  onClear: () => void;
}

export function SearchBar({ value, onChange, suggestions, onSelectSuggestion, onClear }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [sugIdx, setSugIdx] = useState(-1);
  const showDropdown = focused && suggestions.length > 0 && value.length >= 2;

  // Keyboard shortcut: / to focus
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape') { onClear(); inputRef.current?.blur(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClear]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSugIdx(i => Math.min(i + 1, suggestions.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSugIdx(i => Math.max(i - 1, -1)); }
    if (e.key === 'Enter' && sugIdx >= 0) {
      onSelectSuggestion(suggestions[sugIdx]);
      addToHistory(suggestions[sugIdx]);
      setSugIdx(-1);
    } else if (e.key === 'Enter' && value.trim()) {
      addToHistory(value.trim());
    }
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      {/* Animated glow ring */}
      <AnimatePresence>
        {focused && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 rounded-2xl -z-10"
            style={{ background: 'linear-gradient(135deg, #6952f5, #8b5cf6, #3b82f6)', filter: 'blur(12px)', opacity: 0.5 }}
          />
        )}
      </AnimatePresence>

      <div className={`relative flex items-center rounded-2xl border transition-all duration-300 overflow-hidden ${
        focused
          ? 'border-brand-500 bg-surface shadow-glow'
          : 'border-border bg-surface/80 dark:bg-surface/50'
      }`}>
        <IconSearch className="ml-5 shrink-0 text-muted" size={20} />
        <input
          ref={inputRef}
          value={value}
          onChange={e => { onChange(e.target.value); setSugIdx(-1); }}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={handleKeyDown}
          placeholder="Search problems... (Press / to focus)"
          className="flex-1 bg-transparent px-4 py-4 text-base text-[var(--text)] placeholder:text-muted focus:outline-none"
          aria-label="Search DSA problems"
          autoComplete="off"
        />
        {value && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={onClear}
            className="mr-3 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            aria-label="Clear search"
          >
            <IconX size={16} className="text-muted" />
          </motion.button>
        )}
        <div className="mr-4 hidden sm:flex items-center gap-1 text-xs text-muted border border-border rounded-lg px-2 py-1">
          <IconCommand size={12} /> <span>/</span>
        </div>
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full left-0 right-0 mt-2 z-50 rounded-xl border border-border bg-surface shadow-card-dark overflow-hidden"
          >
            {suggestions.map((s, i) => (
              <button
                key={s}
                onMouseDown={() => { onSelectSuggestion(s); addToHistory(s); }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors ${
                  i === sugIdx ? 'bg-brand-500/10 text-brand-400' : 'hover:bg-white/5 text-[var(--text)]'
                }`}
              >
                <IconSearch size={14} className="text-muted shrink-0" />
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
