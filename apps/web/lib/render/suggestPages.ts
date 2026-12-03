import type { Page } from '../types';

export type PageSuggestion = {
  id: string;
  path: string;
  title: string;
  description?: string;
};

export type Suggestions = {
  /** A page whose address is close to the one asked for (a typo, an old link). */
  likely?: PageSuggestion;
  /** Other pages worth a look, best first; never the home page. */
  pages: PageSuggestion[];
};

const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** Edit distance, a swapped pair counting as one: "/abuot" → "/about". */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0,
    ),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

/** How alike two words are, 0 (nothing) to 1 (the same). */
function likeness(a: string, b: string): number {
  if (a === b) return 1;
  // "/compet" → "/competitions"; never a short word such as "a".
  if (Math.min(a.length, b.length) >= 3 && (b.startsWith(a) || a.startsWith(b)))
    return 0.8;
  const longest = Math.max(a.length, b.length);
  const score = 1 - distance(a, b) / longest;
  return score >= 0.6 ? score : 0;
}

/** How well a page answers the address asked for, 0 or more. */
function score(asked: string[], page: PageSuggestion): number {
  if (asked.length === 0) return 0;
  const own = [...words(page.path), ...words(page.title)];
  if (own.length === 0) return 0;
  const total = asked.reduce(
    (sum, word) =>
      sum + Math.max(...own.map((candidate) => likeness(word, candidate))),
    0,
  );
  return total / asked.length;
}

/**
 * Pages of the site to offer on its 404: the closest match to the address
 * that was asked for (when it is close enough to be what the visitor
 * meant), then the site's other pages, menu pages first. Only published
 * pages that have an address of their own are offered.
 */
export function suggestPages(
  pages: Page[],
  askedPath: string,
  limit = 6,
): Suggestions {
  const candidates = pages.flatMap((page) =>
    page.published && !page.template && page.path !== '/'
      ? [
          {
            suggestion: {
              id: page.id,
              path: page.path,
              title: page.published.nav?.label || page.published.title,
              description: page.published.description || undefined,
            },
            inMenu:
              !page.published.nav?.hidden && page.path.split('/').length === 2,
          },
        ]
      : [],
  );
  const asked = words(askedPath);
  const ranked = candidates
    .map((candidate) => ({
      ...candidate,
      score: score(asked, candidate.suggestion),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.inMenu) - Number(a.inMenu) ||
        a.suggestion.path.localeCompare(b.suggestion.path),
    );

  const best = ranked[0];
  const likely = best && best.score >= 0.75 ? best.suggestion : undefined;
  const rest = ranked.filter((one) => one.suggestion !== likely);
  return {
    likely,
    pages: rest.slice(0, limit).map((one) => one.suggestion),
  };
}
