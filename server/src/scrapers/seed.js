import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = join(__dirname, '../../data/problems.json');

mkdirSync(join(__dirname, '../../data'), { recursive: true });

// ─── LeetCode problems (via public GraphQL API) ───────────────────────────
async function fetchLeetCode() {
  console.log('📡 Fetching LeetCode problems...');
  try {
    const res = await fetch('https://leetcode.com/api/problems/all/', {
      headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return (json.stat_status_pairs || []).map(item => ({
      id: `lc-${item.stat.question_id}`,
      title: item.stat.question__title,
      slug: item.stat.question__title_slug,
      difficulty: ['', 'Easy', 'Medium', 'Hard'][item.difficulty.level] || 'Medium',
      platform: 'LeetCode',
      url: `https://leetcode.com/problems/${item.stat.question__title_slug}/`,
      tags: [],
      isPaid: item.paid_only,
    })).filter(p => !p.isPaid);
  } catch (e) {
    console.warn('⚠️  LeetCode API failed:', e.message, '— using seed data');
    return null;
  }
}

// ─── Codeforces problems (official API) ───────────────────────────────────
async function fetchCodeforces() {
  console.log('📡 Fetching Codeforces problems...');
  try {
    const res = await fetch('https://codeforces.com/api/problemset.problems', {
      signal: AbortSignal.timeout(15000),
    });
    const json = await res.json();
    if (json.status !== 'OK') throw new Error(json.comment);
    return json.result.problems.map(p => {
      let difficulty = 'Medium';
      if (p.rating) {
        if (p.rating < 1400) difficulty = 'Easy';
        else if (p.rating < 2000) difficulty = 'Medium';
        else difficulty = 'Hard';
      }
      return {
        id: `cf-${p.contestId}-${p.index}`,
        title: p.name,
        slug: `${p.contestId}${p.index}`,
        difficulty,
        platform: 'Codeforces',
        url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
        tags: p.tags || [],
        rating: p.rating || null,
      };
    });
  } catch (e) {
    console.warn('⚠️  Codeforces API failed:', e.message, '— using seed data');
    return null;
  }
}

// ─── Fallback seed data ────────────────────────────────────────────────────
function generateSeedData() {
  const lcTitles = [
    ['Two Sum','array','Easy'],['Add Two Numbers','linked-list','Medium'],
    ['Longest Substring Without Repeating Characters','hash-table','Medium'],
    ['Median of Two Sorted Arrays','binary-search','Hard'],
    ['Longest Palindromic Substring','dynamic-programming','Medium'],
    ['Reverse Integer','math','Medium'],['Valid Parentheses','stack','Easy'],
    ['Merge Two Sorted Lists','linked-list','Easy'],['Jump Game','greedy','Medium'],
    ['Binary Tree Inorder Traversal','tree','Easy'],['Climbing Stairs','dynamic-programming','Easy'],
    ['Best Time to Buy and Sell Stock','array','Easy'],['Valid Palindrome','two-pointers','Easy'],
    ['Single Number','bit-manipulation','Easy'],['Maximum Depth of Binary Tree','tree','Easy'],
    ['House Robber','dynamic-programming','Medium'],['Number of Islands','graph','Medium'],
    ['Reverse Linked List','linked-list','Easy'],['Course Schedule','topological-sort','Medium'],
    ['Implement Queue using Stacks','stack','Easy'],['Word Search','backtracking','Medium'],
    ['Kth Largest Element in an Array','sorting','Medium'],['Find Minimum in Rotated Sorted Array','binary-search','Medium'],
    ['Search in Rotated Sorted Array','binary-search','Medium'],['3Sum','two-pointers','Medium'],
    ['Container With Most Water','two-pointers','Medium'],['Letter Combinations of a Phone Number','backtracking','Medium'],
    ['Remove Nth Node From End of List','linked-list','Medium'],['Merge K Sorted Lists','heap','Hard'],
    ['Trapping Rain Water','stack','Hard'],['Longest Common Subsequence','dynamic-programming','Medium'],
    ['Word Break','dynamic-programming','Medium'],['Decode Ways','dynamic-programming','Medium'],
    ['Unique Paths','dynamic-programming','Medium'],['Coin Change','dynamic-programming','Medium'],
    ['Maximum Subarray','dynamic-programming','Medium'],['Product of Array Except Self','array','Medium'],
    ['Find the Duplicate Number','binary-search','Medium'],['Longest Increasing Subsequence','dynamic-programming','Medium'],
    ['Pacific Atlantic Water Flow','graph','Medium'],['Non-overlapping Intervals','greedy','Medium'],
    ['Meeting Rooms II','heap','Medium'],['Graph Valid Tree','union-find','Medium'],
    ['Alien Dictionary','topological-sort','Hard'],['Serialize and Deserialize Binary Tree','tree','Hard'],
    ['Binary Tree Maximum Path Sum','tree','Hard'],['Regular Expression Matching','dynamic-programming','Hard'],
    ['Edit Distance','dynamic-programming','Hard'],['Minimum Window Substring','sliding-window','Hard'],
    ['Sliding Window Maximum','deque','Hard'],['Largest Rectangle in Histogram','stack','Hard'],
    ['Maximal Rectangle','dynamic-programming','Hard'],['Palindrome Partitioning','backtracking','Medium'],
    ['Subsets','backtracking','Medium'],['Permutations','backtracking','Medium'],
    ['Combination Sum','backtracking','Medium'],['N-Queens','backtracking','Hard'],
    ['Sudoku Solver','backtracking','Hard'],['Word Ladder','bfs','Hard'],
    ['Bus Routes','bfs','Hard'],['Shortest Path in Binary Matrix','bfs','Medium'],
    ['Rotting Oranges','bfs','Medium'],['Clone Graph','graph','Medium'],
    ['Detect Cycle in Directed Graph','graph','Medium'],
    ['Kth Smallest Element in BST','tree','Medium'],['Validate Binary Search Tree','tree','Medium'],
    ['Lowest Common Ancestor of BST','tree','Medium'],['Construct Binary Tree from Preorder','tree','Medium'],
    ['Flatten Binary Tree to Linked List','tree','Medium'],['Populating Next Right Pointers','tree','Medium'],
    ['Sum Root to Leaf Numbers','tree','Medium'],['Path Sum II','tree','Medium'],
    ['Count Complete Tree Nodes','binary-search','Medium'],['Symmetric Tree','tree','Easy'],
    ['Level Order Traversal','bfs','Medium'],['Zigzag Level Order Traversal','bfs','Medium'],
    ['Right Side View','bfs','Medium'],['Min Stack','stack','Medium'],
    ['Evaluate Reverse Polish Notation','stack','Medium'],['Daily Temperatures','monotonic-stack','Medium'],
    ['Next Greater Element I','monotonic-stack','Easy'],['Asteroid Collision','stack','Medium'],
    ['Basic Calculator','stack','Hard'],['Simplify Path','stack','Medium'],
    ['Design HashMap','hash-table','Easy'],['LRU Cache','design','Medium'],
    ['LFU Cache','design','Hard'],['Design Twitter','design','Medium'],
    ['Insert Delete GetRandom O(1)','design','Medium'],['Find Median from Data Stream','heap','Hard'],
    ['Top K Frequent Elements','heap','Medium'],['K Closest Points to Origin','heap','Medium'],
    ['Task Scheduler','greedy','Medium'],['Reorganize String','greedy','Medium'],
    ['Jump Game II','greedy','Medium'],['Gas Station','greedy','Medium'],
    ['Candy','greedy','Hard'],['Partition Labels','greedy','Medium'],
    ['Interval List Intersections','two-pointers','Medium'],
  ];

  const lcProblems = lcTitles.map(([title, tag, difficulty], i) => ({
    id: `lc-${i + 1}`,
    title,
    slug: title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    difficulty,
    platform: 'LeetCode',
    url: `https://leetcode.com/problems/${title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}/`,
    tags: [tag, 'algorithms'],
    rating: null,
  }));

  const cfProblems = [
    ['Watermelon', ['math'], 'Easy', 800, 4, 'A'],
    ['Way Too Long Words', ['strings'], 'Easy', 800, 71, 'A'],
    ['Beautiful Matrix', ['divide-and-conquer'], 'Medium', 1500, 278, 'B'],
    ['Sereja and Dima', ['greedy','two-pointers'], 'Easy', 1200, 381, 'C'],
    ['Berland Football', ['implementation'], 'Easy', 1000, 280, 'A'],
    ['Maximum Submatrix', ['dynamic-programming','matrices'], 'Hard', 2200, 364, 'E'],
    ['Powerful array', ['data-structures'], 'Hard', 2400, 365, 'D'],
    ['Towers', ['sortings','greedy'], 'Medium', 1500, 37, 'E'],
    ['Tourist', ['graphs','shortest-paths'], 'Hard', 2100, 1476, 'E'],
    ['Ants', ['graphs','trees'], 'Hard', 2200, 704, 'D'],
    ['Array game', ['dynamic-programming'], 'Medium', 1700, 1515, 'E'],
    ['New Year and Permutation', ['combinatorics'], 'Medium', 1600, 611, 'D'],
    ['Vacation', ['dynamic-programming'], 'Medium', 1600, 534, 'C'],
    ['Bear and Friendship', ['graphs'], 'Medium', 1700, 771, 'D'],
    ['Bikes', ['greedy','sortings'], 'Medium', 1500, 250, 'C'],
    ['Woodcutters', ['greedy'], 'Medium', 1500, 545, 'C'],
    ['Codeforces Round 1 - Max Median', ['binary-search'], 'Hard', 2000, 1201, 'C'],
    ['Glass Carving', ['binary-indexed-tree'], 'Hard', 2100, 660, 'E'],
    ['Coming Out', ['greedy'], 'Medium', 1600, 1399, 'C'],
    ['Pashmak and Garden', ['geometry'], 'Medium', 1700, 459, 'D'],
    ['Divide the Mixture', ['number-theory'], 'Easy', 1000, 1797, 'B'],
    ['Clique Building', ['trees','graphs'], 'Hard', 2300, 1635, 'F'],
    ['Balanced Lineup', ['data-structures'], 'Hard', 2100, 52, 'E'],
    ['Cut the Pie', ['binary-search','two-pointers'], 'Hard', 2200, 1868, 'E'],
    ['Palindromic Characteristics', ['strings','dynamic-programming'], 'Hard', 2100, 906, 'E'],
    ['Suffix Automaton', ['string-suffix-structures'], 'Hard', 2500, 1063, 'F'],
    ['Graph Coloring', ['graphs'], 'Medium', 1800, 600, 'D'],
    ['Nested Segments', ['data-structures'], 'Hard', 2000, 652, 'D'],
    ['Almost Arithmetic Progression', ['math'], 'Medium', 1400, 789, 'B'],
    ['Molly Coddle', ['binary-search'], 'Medium', 1800, 1060, 'D'],
  ].map(([title, tags, difficulty, rating, contestId, index]) => ({
    id: `cf-${contestId}-${index}`,
    title,
    slug: `${contestId}${index}`,
    difficulty,
    platform: 'Codeforces',
    url: `https://codeforces.com/problemset/problem/${contestId}/${index}`,
    tags,
    rating,
  }));

  return [...lcProblems, ...cfProblems];
}

// ─── Main ──────────────────────────────────────────────────────────────────
async function seed() {
  const [lc, cf] = await Promise.all([fetchLeetCode(), fetchCodeforces()]);

  let problems = [];
  if (lc && cf) {
    problems = [...lc, ...cf];
    console.log(`✅ Fetched: ${lc.length} LeetCode + ${cf.length} Codeforces`);
  } else if (lc) {
    problems = [...lc, ...generateSeedData().filter(p => p.platform === 'Codeforces')];
  } else if (cf) {
    problems = [...generateSeedData().filter(p => p.platform === 'LeetCode'), ...cf];
  } else {
    problems = generateSeedData();
    console.log('⚠️  Using static seed data');
  }

  writeFileSync(OUTPUT, JSON.stringify(problems, null, 2));
  console.log(`\n🎉 Saved ${problems.length} problems to data/problems.json`);
}

seed().catch(console.error);
