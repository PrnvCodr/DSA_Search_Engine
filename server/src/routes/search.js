import express from 'express';

const router = express.Router();

// In-memory analytics
const searchHistory = new Map(); // query -> count
const recentSearches = []; // [{query, timestamp}]
const MAX_RECENT = 100;

// POST /api/search
router.post('/', (req, res) => {
  try {
    const { query, filters = {}, page = 1, limit = 20 } = req.body;
    const { searchEngine } = req.app.locals;

    if (!query?.trim()) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const offset = (page - 1) * limit;
    const { results, total } = searchEngine.search(query, filters, parseInt(limit), offset);

    // Track analytics
    const q = query.toLowerCase().trim();
    searchHistory.set(q, (searchHistory.get(q) || 0) + 1);
    recentSearches.unshift({ query: q, timestamp: Date.now() });
    if (recentSearches.length > MAX_RECENT) recentSearches.pop();

    res.json({
      results,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
      query,
    });
  } catch (err) {
    console.error('[Search Error]', err);
    res.status(500).json({ error: 'Search failed' });
  }
});

// GET /api/search/trending
router.get('/trending', (req, res) => {
  const trending = Array.from(searchHistory.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([query, count]) => ({ query, count }));
  res.json({ trending });
});

// GET /api/search/suggest?q=...
router.get('/suggest', (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json({ suggestions: [] });

  const { problems } = req.app.locals;
  const lower = q.toLowerCase();

  const tagSet = new Set();
  const titleMatches = [];

  problems.forEach(p => {
    if (p.title?.toLowerCase().startsWith(lower) && titleMatches.length < 5) {
      titleMatches.push(p.title);
    }
    p.tags?.forEach(tag => {
      if (tag.toLowerCase().includes(lower)) tagSet.add(tag);
    });
  });

  const suggestions = [
    ...titleMatches.slice(0, 3),
    ...Array.from(tagSet).slice(0, 4),
  ].slice(0, 7);

  res.json({ suggestions });
});

export default router;
