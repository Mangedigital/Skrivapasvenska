import type { JobCategory } from '../App';

export interface TestResult {
  category: NonNullable<JobCategory>;
  difficulty: 'easy' | 'medium' | 'hard';
  wpm: number;
  accuracy: number;
  errors: Array<{ type: string; count: number }>;
  charErrors: Record<string, number>;
  timestamp: number;
}

const STORAGE_KEY = 'skrivapasvenska_progress';

export function saveResult(result: TestResult): void {
  const results = getResults();
  results.push(result);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

export function getResults(): TestResult[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function getResultsByCategory(category: NonNullable<JobCategory>): TestResult[] {
  return getResults().filter(r => r.category === category);
}

export function getBestWpm(category?: NonNullable<JobCategory>): number {
  const results = category ? getResultsByCategory(category) : getResults();
  if (results.length === 0) return 0;
  return Math.max(...results.map(r => r.wpm));
}

export function getAverageAccuracy(category?: NonNullable<JobCategory>): number {
  const results = category ? getResultsByCategory(category) : getResults();
  if (results.length === 0) return 0;
  return Math.round(results.reduce((sum, r) => sum + r.accuracy, 0) / results.length);
}

export function getCharErrorTotals(): Record<string, number> {
  const results = getResults();
  const totals: Record<string, number> = {};
  for (const result of results) {
    for (const [char, count] of Object.entries(result.charErrors)) {
      totals[char] = (totals[char] || 0) + count;
    }
  }
  return totals;
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
