import express from 'express';

const router = express.Router();

// GET /api/problems
router.get('/', (req, res) => {
  try {
    const { searchEngine } = req.app.locals;
    const { platform, difficulty, tags, sort, page = 1, limit = 20 } = req.query;

    const filters = {
      platform: platform || 'all',
      difficulty: difficulty || 'all',
      tags: tags ? tags.split(',') : [],
      sort: sort || 'relevance',
    };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { results, total } = searchEngine.getAll(filters, parseInt(limit), offset);

    res.json({
      results,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    console.error('[Problems Error]', err);
    res.status(500).json({ error: 'Failed to fetch problems' });
  }
});

// GET /api/problems/filters - available filter options
router.get('/filters', (req, res) => {
  const { problems } = req.app.locals;

  const tagSet = new Set();
  let leetcodeCount = 0;
  let codeforcesCount = 0;
  let easyCount = 0, mediumCount = 0, hardCount = 0;

  problems.forEach(p => {
    p.tags?.forEach(t => tagSet.add(t));
    if (p.platform === 'LeetCode') leetcodeCount++;
    if (p.platform === 'Codeforces') codeforcesCount++;
    if (p.difficulty?.toLowerCase() === 'easy') easyCount++;
    if (p.difficulty?.toLowerCase() === 'medium') mediumCount++;
    if (p.difficulty?.toLowerCase() === 'hard') hardCount++;
  });

  res.json({
    platforms: [
      { value: 'leetcode', label: 'LeetCode', count: leetcodeCount },
      { value: 'codeforces', label: 'Codeforces', count: codeforcesCount },
    ],
    difficulties: [
      { value: 'easy', label: 'Easy', count: easyCount },
      { value: 'medium', label: 'Medium', count: mediumCount },
      { value: 'hard', label: 'Hard', count: hardCount },
    ],
    tags: Array.from(tagSet).sort(),
    total: problems.length,
  });
});

export default router;
