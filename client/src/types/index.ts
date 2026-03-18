export interface Problem {
  id: string;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  platform: 'LeetCode' | 'Codeforces';
  url: string;
  tags: string[];
  rating?: number | null;
  score?: number;
}

export interface SearchFilters {
  platform: string;
  difficulty: string;
  tags: string[];
  sort: 'relevance' | 'difficulty' | 'title';
}

export interface SearchResponse {
  results: Problem[];
  total: number;
  page: number;
  limit: number;
  pages: number;
  query: string;
}

export interface FilterOptions {
  platforms: { value: string; label: string; count: number }[];
  difficulties: { value: string; label: string; count: number }[];
  tags: string[];
  total: number;
}
