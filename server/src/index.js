import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, existsSync } from 'fs';
import dotenv from 'dotenv';
import searchRouter from './routes/search.js';
import problemsRouter from './routes/problems.js';
import { initializeTFIDF } from './search/tfidf.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// ─── Socket.io ───────────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// In-memory state per room
const rooms = new Map(); // roomId -> { users: Set, code: string, language: string, drawEvents: [] }

function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      users: new Set(),
      code: '',
      language: 'javascript',
      drawEvents: [], // stores committed draw events for new joiners
    });
  }
  return rooms.get(roomId);
}

io.on('connection', (socket) => {
  let currentRoom = null;
  let currentTool = 'whiteboard'; // 'whiteboard' | 'codepad'

  console.log(`🔌 Socket connected: ${socket.id}`);

  // ── Room join ──────────────────────────────────────────────────────────────
  socket.on('join-room', ({ roomId, tool }) => {
    if (currentRoom) {
      socket.leave(currentRoom);
      const prev = getRoom(currentRoom);
      prev.users.delete(socket.id);
      io.to(currentRoom).emit('room-users', prev.users.size);
    }

    currentRoom = roomId;
    currentTool = tool || 'whiteboard';
    socket.join(roomId);

    const room = getRoom(roomId);
    room.users.add(socket.id);

    // Send current state to the newly joined user
    socket.emit('room-joined', {
      roomId,
      userCount: room.users.size,
      // Send existing draw events so new users see current whiteboard
      drawHistory: room.drawEvents,
      // Send current code and language
      code: room.code,
      language: room.language,
    });

    // Notify others of new user count
    socket.to(roomId).emit('room-users', room.users.size);
    console.log(`📌 ${socket.id} joined room "${roomId}" (${room.users.size} users)`);
  });

  // ── Whiteboard events ──────────────────────────────────────────────────────
  socket.on('whiteboard:draw', (event) => {
    if (!currentRoom) return;
    const room = getRoom(currentRoom);
    // Store committed events (shapes + pen strokes + text, not previews)
    if (event.type === 'shape' || event.type === 'pen-stroke' || event.type === 'text') {
      room.drawEvents.push(event);
      // Limit history to 500 events to avoid memory bloat
      if (room.drawEvents.length > 500) room.drawEvents.shift();
    }
    // Broadcast to everyone else in the room
    socket.to(currentRoom).emit('whiteboard:draw', event);
  });

  socket.on('whiteboard:clear', () => {
    if (!currentRoom) return;
    getRoom(currentRoom).drawEvents = [];
    socket.to(currentRoom).emit('whiteboard:clear');
  });

  socket.on('whiteboard:undo', (snapshot) => {
    if (!currentRoom) return;
    socket.to(currentRoom).emit('whiteboard:undo', snapshot);
  });

  // ── Code Pad events ────────────────────────────────────────────────────────
  socket.on('codepad:change', ({ code, language }) => {
    if (!currentRoom) return;
    const room = getRoom(currentRoom);
    room.code = code;
    if (language) room.language = language;
    socket.to(currentRoom).emit('codepad:change', { code, language: room.language });
  });

  socket.on('codepad:language', ({ language, starter }) => {
    if (!currentRoom) return;
    const room = getRoom(currentRoom);
    room.language = language;
    room.code = starter;
    socket.to(currentRoom).emit('codepad:language', { language, starter });
  });

  // ── Cursor position (whiteboard) ───────────────────────────────────────────
  socket.on('whiteboard:cursor', ({ x, y }) => {
    if (!currentRoom) return;
    socket.to(currentRoom).emit('whiteboard:cursor', { id: socket.id, x, y });
  });

  // ── Disconnect ─────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    if (currentRoom) {
      const room = getRoom(currentRoom);
      room.users.delete(socket.id);
      io.to(currentRoom).emit('room-users', room.users.size);
      io.to(currentRoom).emit('whiteboard:cursor-remove', socket.id);
      // Cleanup empty rooms
      if (room.users.size === 0) rooms.delete(currentRoom);
    }
    console.log(`❌ Socket disconnected: ${socket.id}`);
  });
});

// ─── Express Middleware ───────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));

// Load problems data
const dataPath = join(__dirname, '../data/problems.json');
let problems = [];

if (existsSync(dataPath)) {
  console.log('📦 Loading problems from dataset...');
  problems = JSON.parse(readFileSync(dataPath, 'utf-8'));
  console.log(`✅ Loaded ${problems.length} problems`);
} else {
  console.warn('⚠️  problems.json not found. Run: npm run seed');
}

// Initialize TF-IDF index
const searchEngine = initializeTFIDF(problems);
app.locals.problems = problems;
app.locals.searchEngine = searchEngine;

// Routes
app.use('/api/search', searchRouter);
app.use('/api/problems', problemsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', problems: problems.length, rooms: rooms.size });
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 DSA Search Engine API running on http://localhost:${PORT}`);
  console.log(`🔗 Socket.io collaborative server ready`);
});
