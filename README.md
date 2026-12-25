# Premium DSA Search Engine

A full-stack, AI-powered search engine for Data Structures & Algorithms problems. It scrapes over 3,000 problems from LeetCode and Codeforces and ranks them instantly using a custom pure-JS TF-IDF algorithm.

## Features

- **Blazing Fast Search**: Custom zero-dependency TF-IDF algorithm running in-memory for instant results.
- **Premium UI**: Built with React, Tailwind CSS v3, Framer Motion, and Aceternity-inspired components (glassmorphism, 3D card tilt, animated backgrounds).
- **Data Scraper**: Built-in scraper that fetches live problem data from LeetCode GraphQL and Codeforces REST APIs.
- **Advanced Filtering**: Filter by platform (LeetCode/Codeforces), difficulty, and 100+ topic tags.
- **Bookmarks & Export**: Save problems to local storage and export your search results to CSV.
- **Autocomplete & Keyboard Navigation**: Press `/` to focus, use arrow keys for suggestions, and press `Esc` to clear.

## Tech Stack

- **Frontend**: Vite, React, TypeScript, Tailwind CSS, Framer Motion, Tabler Icons
- **Backend**: Node.js, Express, custom TF-IDF implementation

## Setup Instructions

### 1. Backend Setup

```bash
cd server
npm ci
npm start
```

The server starts on port 5000 and loads the bundled dataset from `server/data/problems.json`. Check that the API is running at `http://localhost:5000/api/health`. To refresh the dataset from LeetCode and Codeforces, run `npm run seed` in `server` and restart the API.

### 2. Frontend Setup

In a second terminal, from the repository root:

```bash
cd client
npm ci
# Start the Vite dev server on port 5173
npm run dev
```

Open `http://localhost:5173` in your browser.

## Project Structure

- `/server/src/search/tfidf.js` - Core search algorithm (Inverted Index + Cosine Similarity)
- `/server/src/scrapers/seed.js` - Data aggregation from external APIs
- `/client/src/components/ui/Aceternity.tsx` - Premium animated UI components
- `/client/src/hooks/useSearch.ts` - Main search hook with debounce and caching

## License

MIT
