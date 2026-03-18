import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import {
  IconCode, IconBookmark, IconSun, IconMoon,
  IconBrandGithub, IconSearch, IconPencil, IconTerminal2,
} from '@tabler/icons-react';

interface HeaderProps { bookmarkCount?: number; onShowBookmarks?: () => void; }

export function Header({ bookmarkCount = 0, onShowBookmarks }: HeaderProps) {
  const { theme, toggle } = useTheme();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
        : 'text-muted hover:text-[var(--text)] hover:bg-white/5 border border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border backdrop-blur-xl bg-surface/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
            <IconCode size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight hidden sm:block">
            <span className="gradient-text">DSA</span>
            <span className="text-[var(--text)]"> Tools</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="flex items-center gap-1.5">
          <NavLink to="/" end className={navLinkClass}>
            <IconSearch size={15} /> <span className="hidden sm:inline">Search</span>
          </NavLink>
          <NavLink to="/whiteboard" className={navLinkClass}>
            <IconPencil size={15} /> <span className="hidden sm:inline">Whiteboard</span>
          </NavLink>
          <NavLink to="/codepad" className={navLinkClass}>
            <IconTerminal2 size={15} /> <span className="hidden sm:inline">Code Pad</span>
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {onShowBookmarks && (
            <button onClick={onShowBookmarks}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-sm text-muted hover:text-brand-400 hover:border-brand-500/40 transition-all">
              <IconBookmark size={15} />
              <span className="hidden sm:inline">Saved</span>
              {bookmarkCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {bookmarkCount}
                </span>
              )}
            </button>
          )}
          <a href="https://github.com/PrnvCodr/DSA_Search_Engine" target="_blank" rel="noopener noreferrer"
            className="p-2 rounded-xl border border-border text-muted hover:text-[var(--text)] hover:border-brand-500/40 transition-all">
            <IconBrandGithub size={17} />
          </a>
          <button onClick={toggle}
            className="p-2 rounded-xl border border-border text-muted hover:text-brand-400 hover:border-brand-500/40 transition-all"
            aria-label="Toggle dark mode">
            {theme === 'dark' ? <IconSun size={17} /> : <IconMoon size={17} />}
          </button>
        </div>
      </div>
    </header>
  );
}
