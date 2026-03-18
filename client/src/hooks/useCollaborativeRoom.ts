import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export type WhiteboardDrawEvent =
  | { type: 'pen-start'; x: number; y: number; color: string; width: number }
  | { type: 'pen-point'; x: number; y: number; color: string; width: number }
  | { type: 'pen-stroke'; points: { x: number; y: number }[]; color: string; width: number }
  | { type: 'shape'; shape: 'line' | 'rect' | 'circle' | 'arrow'; startX: number; startY: number; endX: number; endY: number; color: string; width: number }
  | { type: 'erase-point'; x: number; y: number; width: number }
  | { type: 'text'; x: number; y: number; text: string; color: string; fontSize: number };

export interface RemoteCursor { id: string; x: number; y: number; }

type DrawHandler = (event: WhiteboardDrawEvent) => void;
type ClearHandler = () => void;
type CodeChangeHandler = (code: string, lang: string) => void;
type LangChangeHandler = (lang: string, starter: string) => void;
type InitHandler = (data: { drawHistory: WhiteboardDrawEvent[]; code: string; language: string }) => void;
type CursorsHandler = (cursors: RemoteCursor[]) => void;

// Singleton socket — one per app session to avoid duplicate connections under Strict Mode
let globalSocket: Socket | null = null;

function getSocket(): Socket {
  if (!globalSocket || !globalSocket.connected) {
    globalSocket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
  }
  return globalSocket;
}

export function useCollaborativeRoom(tool: 'whiteboard' | 'codepad') {
  const socketRef = useRef<Socket | null>(null);
  const [roomId, setRoomId] = useState('');
  const [userCount, setUserCount] = useState(1);
  const [connected, setConnected] = useState(false);
  const [pendingInput, setPendingInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const currentRoomRef = useRef(''); // track current room without re-renders

  // Stable callback refs — no stale closure issues
  const drawHandlerRef = useRef<DrawHandler | null>(null);
  const clearHandlerRef = useRef<ClearHandler | null>(null);
  const codeChangeHandlerRef = useRef<CodeChangeHandler | null>(null);
  const langChangeHandlerRef = useRef<LangChangeHandler | null>(null);
  const initHandlerRef = useRef<InitHandler | null>(null);
  const cursorHandlerRef = useRef<CursorsHandler | null>(null);
  const remoteCursorsRef = useRef<Map<string, RemoteCursor>>(new Map());

  const generateRoomId = () => Math.random().toString(36).substring(2, 8).toUpperCase();

  // ── Socket setup ──────────────────────────────────────────────────────────
  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    const onConnect = () => {
      setConnected(true);
      // Re-join room if we had one (reconnect scenario)
      if (currentRoomRef.current) {
        socket.emit('join-room', { roomId: currentRoomRef.current, tool });
      }
    };
    const onDisconnect = () => setConnected(false);

    const onRoomJoined = (data: { roomId: string; userCount: number; drawHistory: WhiteboardDrawEvent[]; code: string; language: string }) => {
      setUserCount(data.userCount);
      initHandlerRef.current?.(data);
    };

    const onRoomUsers = (count: number) => setUserCount(count);

    const onWbDraw = (event: WhiteboardDrawEvent) => drawHandlerRef.current?.(event);
    const onWbClear = () => clearHandlerRef.current?.();

    const onWbCursor = ({ id, x, y }: RemoteCursor) => {
      remoteCursorsRef.current.set(id, { id, x, y });
      cursorHandlerRef.current?.([...remoteCursorsRef.current.values()]);
    };
    const onWbCursorRemove = (id: string) => {
      remoteCursorsRef.current.delete(id);
      cursorHandlerRef.current?.([...remoteCursorsRef.current.values()]);
    };

    const onCodeChange = ({ code, language }: { code: string; language: string }) => {
      codeChangeHandlerRef.current?.(code, language);
    };
    const onCodeLang = ({ language, starter }: { language: string; starter: string }) => {
      langChangeHandlerRef.current?.(language, starter);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room-joined', onRoomJoined);
    socket.on('room-users', onRoomUsers);
    socket.on('whiteboard:draw', onWbDraw);
    socket.on('whiteboard:clear', onWbClear);
    socket.on('whiteboard:cursor', onWbCursor);
    socket.on('whiteboard:cursor-remove', onWbCursorRemove);
    socket.on('codepad:change', onCodeChange);
    socket.on('codepad:language', onCodeLang);

    if (socket.connected) setConnected(true);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room-joined', onRoomJoined);
      socket.off('room-users', onRoomUsers);
      socket.off('whiteboard:draw', onWbDraw);
      socket.off('whiteboard:clear', onWbClear);
      socket.off('whiteboard:cursor', onWbCursor);
      socket.off('whiteboard:cursor-remove', onWbCursorRemove);
      socket.off('codepad:change', onCodeChange);
      socket.off('codepad:language', onCodeLang);
    };
  }, [tool]);

  // ── Room join helpers ─────────────────────────────────────────────────────
  const doJoin = useCallback((id: string) => {
    const socket = socketRef.current;
    if (!socket) return;
    currentRoomRef.current = id;
    setRoomId(id);
    setJoinError('');
    socket.emit('join-room', { roomId: id, tool });
  }, [tool]);

  const createRoom = useCallback(() => {
    const id = generateRoomId();
    doJoin(id);
  }, [doJoin]);

  const joinExistingRoom = useCallback(() => {
    const id = pendingInput.trim().toUpperCase();
    if (id.length < 4) { setJoinError('Enter a valid Room ID'); return; }
    doJoin(id);
    setPendingInput('');
  }, [pendingInput, doJoin]);

  // ── Emitters ──────────────────────────────────────────────────────────────
  const emitDraw = useCallback((event: WhiteboardDrawEvent) => {
    socketRef.current?.emit('whiteboard:draw', event);
  }, []);

  const emitClear = useCallback(() => {
    socketRef.current?.emit('whiteboard:clear');
  }, []);

  const emitCursor = useCallback((x: number, y: number) => {
    if (currentRoomRef.current) socketRef.current?.emit('whiteboard:cursor', { x, y });
  }, []);

  const emitCodeChange = useCallback((code: string, language?: string) => {
    if (currentRoomRef.current) socketRef.current?.emit('codepad:change', { code, language });
  }, []);

  const emitLanguageChange = useCallback((language: string, starter: string) => {
    if (currentRoomRef.current) socketRef.current?.emit('codepad:language', { language, starter });
  }, []);

  // ── Handler setters ───────────────────────────────────────────────────────
  const onDraw = useCallback((fn: DrawHandler) => { drawHandlerRef.current = fn; }, []);
  const onClear = useCallback((fn: ClearHandler) => { clearHandlerRef.current = fn; }, []);
  const onCodeChange = useCallback((fn: CodeChangeHandler) => { codeChangeHandlerRef.current = fn; }, []);
  const onLanguageChange = useCallback((fn: LangChangeHandler) => { langChangeHandlerRef.current = fn; }, []);
  const onInit = useCallback((fn: InitHandler) => { initHandlerRef.current = fn; }, []);
  const onCursorsUpdate = useCallback((fn: CursorsHandler) => { cursorHandlerRef.current = fn; }, []);

  return {
    roomId, userCount, connected,
    pendingInput, setPendingInput, joinError,
    createRoom, joinExistingRoom,
    emitDraw, emitClear, emitCursor, emitCodeChange, emitLanguageChange,
    onDraw, onClear, onCodeChange, onLanguageChange, onInit, onCursorsUpdate,
  };
}
