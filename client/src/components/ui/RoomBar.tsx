import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconUsers, IconCopy, IconCheck, IconPlug, IconPlugOff,
  IconDoorEnter, IconSparkles,
} from '@tabler/icons-react';

interface RoomBarProps {
  roomId: string;
  userCount: number;
  connected: boolean;
  pendingInput: string;
  setPendingInput: (v: string) => void;
  joinError: string;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
}

export function RoomBar({
  roomId, userCount, connected, pendingInput, setPendingInput,
  joinError, onCreateRoom, onJoinRoom,
}: RoomBarProps) {
  const [copied, setCopied] = useState(false);

  const copyRoom = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-2xl border border-border bg-surface/70 backdrop-blur-md text-sm"
    >
      {/* Connection status */}
      <div className={`flex items-center gap-1.5 text-xs font-medium ${connected ? 'text-emerald-400' : 'text-muted'}`}>
        {connected
          ? <IconPlug size={13} className="text-emerald-400" />
          : <IconPlugOff size={13} />}
        {connected ? 'Live' : 'Offline'}
      </div>

      <div className="w-px h-4 bg-border" />

      {/* Room ID display OR join UI */}
      {roomId ? (
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted">Room:</span>
          <span className="px-2 py-0.5 rounded-lg bg-brand-500/10 text-brand-400 font-mono text-xs font-bold border border-brand-500/20 tracking-widest">
            {roomId}
          </span>
          <button onClick={copyRoom}
            className="flex items-center gap-1 text-xs text-muted hover:text-brand-400 transition-colors">
            {copied ? <IconCheck size={13} className="text-emerald-400" /> : <IconCopy size={13} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <input
            value={pendingInput}
            onChange={e => setPendingInput(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && onJoinRoom()}
            placeholder="ROOM ID"
            maxLength={6}
            className="w-24 px-2 py-1 text-xs font-mono rounded-lg bg-white/5 border border-border text-[var(--text)] placeholder:text-muted/50 focus:outline-none focus:border-brand-500/50 tracking-widest"
          />
          {joinError && <span className="text-xs text-rose-400">{joinError}</span>}
          <button onClick={onJoinRoom}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs text-muted hover:text-brand-400 hover:border-brand-500/40 transition-all">
            <IconDoorEnter size={13} /> Join
          </button>
        </div>
      )}

      {/* Create room (always shown if no room yet, or as "leave/new") */}
      {!roomId && (
        <>
          <span className="text-xs text-muted">or</span>
          <button onClick={onCreateRoom}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/30 text-xs text-brand-400 hover:bg-brand-500/20 transition-all">
            <IconSparkles size={13} /> Create Room
          </button>
        </>
      )}

      {/* User count */}
      <AnimatePresence>
        {roomId && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="ml-auto flex items-center gap-1.5 text-xs text-muted">
            <IconUsers size={13} />
            <span>{userCount} online</span>
            {/* Live pulsing indicator when >1 user */}
            {userCount > 1 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
