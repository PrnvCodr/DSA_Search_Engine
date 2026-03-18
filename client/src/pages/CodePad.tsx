import { useState, useEffect, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import { GradientBackground } from '../components/ui/Aceternity';
import { Header } from '../components/layout/Header';
import { RoomBar } from '../components/ui/RoomBar';
import { useCollaborativeRoom } from '../hooks/useCollaborativeRoom';
import { useTheme } from '../context/ThemeContext';
import {
  IconCopy, IconCheck, IconPlus, IconTrash, IconDeviceFloppy,
  IconPlayerPlay, IconPlayerPause, IconPlayerStop, IconClock,
  IconCode, IconChevronRight, IconBook2, IconUsers,
} from '@tabler/icons-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Snippet { id: string; name: string; language: string; code: string; createdAt: number; }
const SNIPPETS_KEY = 'dsa-snippets';

const LANGUAGES = [
  { id: 'javascript', label: 'JS', starter: '// JavaScript\nfunction solve(n) {\n  // your solution\n}\n' },
  { id: 'typescript', label: 'TS', starter: '// TypeScript\nfunction solve(n: number): number {\n  return 0;\n}\n' },
  { id: 'python', label: 'Python', starter: '# Python\nclass Solution:\n    def solve(self, n: int) -> int:\n        pass\n' },
  { id: 'cpp', label: 'C++', starter: '#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solve(int n) {\n        return 0;\n    }\n};\n' },
  { id: 'java', label: 'Java', starter: 'class Solution {\n    public int solve(int n) {\n        return 0;\n    }\n}\n' },
  { id: 'go', label: 'Go', starter: 'package main\n\nfunc solve(n int) int {\n    return 0\n}\n' },
  { id: 'rust', label: 'Rust', starter: 'fn solve(n: i32) -> i32 {\n    0\n}\n' },
  { id: 'sql', label: 'SQL', starter: '-- SQL\nSELECT *\nFROM table_name\nWHERE condition;\n' },
];

// ─── Problem Timer ────────────────────────────────────────────────────────────
function ProblemTimer() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [customMin, setCustomMin] = useState(25);
  const [editing, setEditing] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds(s => s > 0 ? s - 1 : 0), 1000);
    } else clearInterval(intervalRef.current);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  useEffect(() => { if (seconds === 0) setRunning(false); }, [seconds]);

  const reset = () => { setRunning(false); setSeconds(customMin * 60); };
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const pct = (seconds / (customMin * 60)) * 100;
  const urgent = seconds < 60 && running;

  return (
    <div className="rounded-2xl border border-border bg-surface/60 backdrop-blur-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <IconClock size={16} className="text-brand-400" />
        <span className="text-sm font-semibold text-[var(--text)]">Problem Timer</span>
      </div>
      <div className="flex justify-center mb-3">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle cx="50" cy="50" r="42" fill="none"
              stroke={urgent ? '#f87171' : '#6952f5'} strokeWidth="8" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 42}`}
              strokeDashoffset={`${2 * Math.PI * 42 * (1 - pct / 100)}`}
              className="transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-mono text-xl font-bold transition-colors ${urgent ? 'text-rose-400 animate-pulse' : 'text-[var(--text)]'}`}>
              {fmt(seconds)}
            </span>
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-2 mb-3">
        <button onClick={() => setRunning(r => !r)}
          className={`p-2 rounded-xl border transition-all ${running ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-brand-500/30 bg-brand-500/10 text-brand-400'}`}>
          {running ? <IconPlayerPause size={16} /> : <IconPlayerPlay size={16} />}
        </button>
        <button onClick={reset} className="p-2 rounded-xl border border-border text-muted hover:text-[var(--text)] hover:bg-white/5 transition-all">
          <IconPlayerStop size={16} />
        </button>
      </div>
      {editing ? (
        <div className="flex items-center gap-2">
          <input type="number" min={1} max={120} value={customMin}
            onChange={e => setCustomMin(Number(e.target.value))}
            className="w-16 px-2 py-1 text-xs rounded-lg bg-white/5 border border-border text-[var(--text)] focus:outline-none focus:border-brand-500/50 text-center" />
          <span className="text-xs text-muted">min</span>
          <button onClick={() => { reset(); setEditing(false); }} className="text-xs text-brand-400 hover:text-brand-300">Set</button>
        </div>
      ) : (
        <button onClick={() => setEditing(true)} className="text-xs text-muted hover:text-brand-400 transition-colors">
          {customMin} min · Customize
        </button>
      )}
    </div>
  );
}

// ─── Snippet Vault ────────────────────────────────────────────────────────────
function SnippetVault({ currentCode, currentLanguage, onLoad }: {
  currentCode: string; currentLanguage: string; onLoad: (code: string, lang: string) => void;
}) {
  const [snippets, setSnippets] = useState<Snippet[]>(() => {
    try { return JSON.parse(localStorage.getItem(SNIPPETS_KEY) || '[]'); } catch { return []; }
  });
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);

  const persist = (updated: Snippet[]) => { setSnippets(updated); localStorage.setItem(SNIPPETS_KEY, JSON.stringify(updated)); };
  const save = () => {
    if (!saveName.trim()) return;
    persist([{ id: Date.now().toString(), name: saveName.trim(), language: currentLanguage, code: currentCode, createdAt: Date.now() }, ...snippets].slice(0, 20));
    setSaveName(''); setSaving(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-surface/60 backdrop-blur-sm p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <IconBook2 size={16} className="text-brand-400" />
          <span className="text-sm font-semibold text-[var(--text)]">Snippet Vault</span>
        </div>
        <button onClick={() => setSaving(s => !s)}
          className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
          <IconPlus size={14} /> Save
        </button>
      </div>
      <AnimatePresence>
        {saving && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="flex gap-2 overflow-hidden">
            <input value={saveName} onChange={e => setSaveName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && save()} placeholder="Snippet name…" autoFocus
              className="flex-1 px-2 py-1.5 text-xs rounded-lg bg-white/5 border border-border text-[var(--text)] placeholder:text-muted focus:outline-none focus:border-brand-500/50 transition-colors" />
            <button onClick={save} className="px-2 py-1.5 rounded-lg bg-brand-500 text-white text-xs hover:bg-brand-600 transition-colors">
              <IconDeviceFloppy size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
        {snippets.length === 0 ? (
          <p className="text-xs text-muted text-center py-4">No saved snippets yet.</p>
        ) : snippets.map(s => (
          <div key={s.id}
            className="flex items-center gap-2 p-2 rounded-xl border border-border hover:border-brand-500/30 group transition-all cursor-pointer"
            onClick={() => onLoad(s.code, s.language)}>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-[var(--text)] truncate">{s.name}</p>
              <p className="text-[10px] text-muted">{LANGUAGES.find(l => l.id === s.language)?.label || s.language}</p>
            </div>
            <button onClick={e => { e.stopPropagation(); persist(snippets.filter(x => x.id !== s.id)); }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-500/10 hover:text-rose-400 text-muted transition-all">
              <IconTrash size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Code Pad Page ───────────────────────────────────────────────────────
export default function CodePad() {
  const { theme } = useTheme();
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].starter);
  const [copied, setCopied] = useState(false);
  const editorRef = useRef<unknown>(null);
  const codeChangeDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const collab = useCollaborativeRoom('codepad');

  // Register collaborative handlers
  useEffect(() => {
    collab.onCodeChange((remoteCode, remoteLang) => {
      setCode(remoteCode);
      const found = LANGUAGES.find(l => l.id === remoteLang);
      if (found) setLanguage(found);
    });
    collab.onLanguageChange((remoteLang, remoteStarter) => {
      const found = LANGUAGES.find(l => l.id === remoteLang);
      if (found) setLanguage(found);
      setCode(remoteStarter);
    });
    collab.onInit(({ code: initCode, language: initLang }) => {
      if (initCode) {
        setCode(initCode);
        const found = LANGUAGES.find(l => l.id === initLang);
        if (found) setLanguage(found);
      }
    });
  }, [collab]);

  const handleCodeChange = useCallback((val: string) => {
    setCode(val);
    // Debounce broadcast to avoid flooding on every keystroke
    clearTimeout(codeChangeDebounce.current);
    codeChangeDebounce.current = setTimeout(() => {
      collab.emitCodeChange(val, language.id);
    }, 150);
  }, [collab, language.id]);

  const handleLangChange = (langId: string) => {
    const found = LANGUAGES.find(l => l.id === langId);
    if (!found) return;
    setLanguage(found);
    setCode(found.starter);
    collab.emitLanguageChange(langId, found.starter);
  };

  const handleLoadSnippet = (snippetCode: string, snippetLang: string) => {
    const found = LANGUAGES.find(l => l.id === snippetLang);
    if (found) setLanguage(found);
    setCode(snippetCode);
    collab.emitCodeChange(snippetCode, snippetLang);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <GradientBackground />
      <Header />
      <main className="flex-1 flex flex-col p-4 gap-3">

        {/* Collaboration Room Bar */}
        <RoomBar
          roomId={collab.roomId} userCount={collab.userCount} connected={collab.connected}
          pendingInput={collab.pendingInput} setPendingInput={collab.setPendingInput}
          joinError={collab.joinError} onCreateRoom={collab.createRoom} onJoinRoom={collab.joinExistingRoom}
        />

        {/* Top bar */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-2xl border border-border bg-surface/70 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <IconCode size={18} className="text-brand-400" />
            <span className="font-semibold text-sm text-[var(--text)]">Code Pad</span>
          </div>
          <IconChevronRight size={14} className="text-muted" />

          {/* Language selector */}
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGES.map(l => (
              <button key={l.id} onClick={() => handleLangChange(l.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${language.id === l.id
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                  : 'text-muted border border-transparent hover:border-border hover:text-[var(--text)]'}`}>
                {l.label}
              </button>
            ))}
          </div>

          {/* Collaboration indicator */}
          {collab.roomId && (
            <div className="flex items-center gap-1.5 text-xs text-muted border-l border-border pl-3">
              <IconUsers size={13} className="text-emerald-400" />
              <span>{collab.userCount} collaborating</span>
            </div>
          )}

          <button onClick={copyCode}
            className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border text-sm text-muted hover:text-brand-400 hover:border-brand-500/40 transition-all">
            {copied ? <><IconCheck size={15} className="text-emerald-400" /> Copied!</> : <><IconCopy size={15} /> Copy</>}
          </button>
        </motion.div>

        {/* Editor + Sidebar */}
        <div className="flex-1 flex gap-4" style={{ minHeight: '480px' }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            className="flex-1 rounded-2xl border border-border overflow-hidden">
            <Editor
              height="100%"
              language={language.id}
              value={code}
              onChange={v => handleCodeChange(v || '')}
              onMount={e => { editorRef.current = e; }}
              theme={theme === 'dark' ? 'vs-dark' : 'light'}
              options={{
                fontSize: 14,
                fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                fontLigatures: true,
                lineNumbers: 'on',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                padding: { top: 20, bottom: 20 },
                renderLineHighlight: 'gutter',
                smoothScrolling: true,
                cursorSmoothCaretAnimation: 'on',
                tabSize: 2,
                wordWrap: 'on',
                bracketPairColorization: { enabled: true },
              }}
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="w-64 shrink-0 flex flex-col gap-4">
            <ProblemTimer />
            <SnippetVault currentCode={code} currentLanguage={language.id} onLoad={handleLoadSnippet} />
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-muted">
          {[['Ctrl+Z', 'Undo'], ['Ctrl+Y', 'Redo'], ['Ctrl+/', 'Comment'], ['Alt+Shift+F', 'Format']].map(([k, v]) => (
            <span key={k} className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-border font-mono">{k}</kbd>
              {v}
            </span>
          ))}
        </div>
      </main>
    </div>
  );
}
