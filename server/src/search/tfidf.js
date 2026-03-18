// Pure-JS TF-IDF Search Engine (no external NLP library needed)
// Implements: tokenization, stopword removal, TF-IDF scoring, cosine similarity

const STOPWORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','is','are','was','were','be','been','being','have','has',
  'had','do','does','did','will','would','could','should','may','might',
  'this','that','these','those','it','its','i','you','he','she','we',
  'they','what','which','who','when','where','why','how','all','any',
  'each','every','no','not','so','than','then','there','also','as',
]);

function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 1 && !STOPWORDS.has(t));
}

function buildDocument(problem) {
  const parts = [
    problem.title || '',
    problem.title?.replace(/-/g, ' ') || '',
    problem.difficulty || '',
    problem.platform || '',
    ...(problem.tags || []),
    ...(problem.tags || []).map(t => t.replace(/-/g, ' ')),
  ];
  return tokenize(parts.join(' '));
}

let problemIndex = [];
let invertedIndex = new Map(); // token -> Map(docIdx -> tf)
let docFreq = new Map(); // token -> number of docs containing it
let totalDocs = 0;

export function initializeTFIDF(problems) {
  console.log('🔍 Building TF-IDF index...');
  problemIndex = problems;
  totalDocs = problems.length;
  invertedIndex = new Map();
  docFreq = new Map();

  problems.forEach((problem, docIdx) => {
    const tokens = buildDocument(problem);
    const freq = new Map();
    tokens.forEach(t => freq.set(t, (freq.get(t) || 0) + 1));

    freq.forEach((count, token) => {
      const tf = count / tokens.length;
      if (!invertedIndex.has(token)) invertedIndex.set(token, new Map());
      invertedIndex.get(token).set(docIdx, tf);
      docFreq.set(token, (docFreq.get(token) || 0) + 1);
    });
  });

  console.log(`✅ Indexed ${problems.length} documents, ${invertedIndex.size} unique tokens`);
  return { search, getAll };
}

function tfidfScore(tf, df, N) {
  const idf = Math.log((N + 1) / (df + 1)) + 1;
  return tf * idf;
}

function search(query, filters = {}, limit = 20, offset = 0) {
  if (!query?.trim()) return { results: [], total: 0 };

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return { results: [], total: 0 };

  const scores = new Float64Array(totalDocs);

  queryTokens.forEach(token => {
    const postings = invertedIndex.get(token);
    const df = docFreq.get(token) || 0;
    if (!postings || df === 0) return;
    const idf = Math.log((totalDocs + 1) / (df + 1)) + 1;
    postings.forEach((tf, docIdx) => {
      scores[docIdx] += tf * idf;
    });
  });

  let ranked = [];
  for (let i = 0; i < totalDocs; i++) {
    if (scores[i] > 0) ranked.push({ ...problemIndex[i], score: scores[i] });
  }

  // Apply filters
  if (filters.platform && filters.platform !== 'all') {
    ranked = ranked.filter(p => p.platform?.toLowerCase() === filters.platform.toLowerCase());
  }
  if (filters.difficulty && filters.difficulty !== 'all') {
    ranked = ranked.filter(p => p.difficulty?.toLowerCase() === filters.difficulty.toLowerCase());
  }
  if (filters.tags?.length > 0) {
    ranked = ranked.filter(p =>
      filters.tags.some(tag => p.tags?.some(t => t.toLowerCase().includes(tag.toLowerCase())))
    );
  }

  // Sort
  if (filters.sort === 'difficulty') {
    const order = { easy: 0, medium: 1, hard: 2 };
    ranked.sort((a, b) => (order[a.difficulty?.toLowerCase()] ?? 3) - (order[b.difficulty?.toLowerCase()] ?? 3));
  } else if (filters.sort === 'title') {
    ranked.sort((a, b) => a.title?.localeCompare(b.title));
  } else {
    ranked.sort((a, b) => b.score - a.score);
  }

  return { results: ranked.slice(offset, offset + limit), total: ranked.length };
}

function getAll(filters = {}, limit = 20, offset = 0) {
  let filtered = [...problemIndex];
  if (filters.platform && filters.platform !== 'all') {
    filtered = filtered.filter(p => p.platform?.toLowerCase() === filters.platform.toLowerCase());
  }
  if (filters.difficulty && filters.difficulty !== 'all') {
    filtered = filtered.filter(p => p.difficulty?.toLowerCase() === filters.difficulty.toLowerCase());
  }
  if (filters.tags?.length > 0) {
    filtered = filtered.filter(p =>
      filters.tags.some(tag => p.tags?.some(t => t.toLowerCase().includes(tag.toLowerCase())))
    );
  }
  return { results: filtered.slice(offset, offset + limit), total: filtered.length };
}
