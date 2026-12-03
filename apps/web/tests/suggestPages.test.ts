import { describe, expect, it } from 'vitest';
import { suggestPages } from '../lib/render/suggestPages';
import type { Page } from '../lib/types';

const page = (path: string, title: string, extra: Partial<Page> = {}): Page => {
  const content = { title, components: [] };
  return {
    id: path,
    siteSlug: 'site',
    path,
    draft: content,
    published: { ...content, version: 1, publishedAt: '2026-01-01' },
    updatedAt: '2026-01-01',
    ...extra,
  };
};

const site = [
  page('/', 'Home'),
  page('/about', 'About us'),
  page('/clubs', 'Find a club'),
  page('/competitions', 'Competitions'),
  page('/news', 'News'),
  page('/news/2026', 'News 2026'),
  page('/draft', 'Draft', { published: null }),
  page('/news/article', 'Article', { template: 'news' }),
];

describe('suggestPages', () => {
  it('finds the page a mistyped address meant', () => {
    expect(suggestPages(site, '/abuot').likely?.path).toBe('/about');
    expect(suggestPages(site, '/competitons').likely?.path).toBe(
      '/competitions',
    );
    expect(suggestPages(site, '/compet').likely?.path).toBe('/competitions');
  });

  it('offers no likely page when nothing is close', () => {
    const { likely, pages } = suggestPages(site, '/zzzz');
    expect(likely).toBeUndefined();
    // Menu pages first.
    expect(pages.map((one) => one.path)).toEqual([
      '/about',
      '/clubs',
      '/competitions',
      '/news',
      '/news/2026',
    ]);
  });

  it('never offers home, drafts or templates, nor the likely page twice', () => {
    const { likely, pages } = suggestPages(site, '/abuot');
    const paths = pages.map((one) => one.path);
    expect(paths).not.toContain('/');
    expect(paths).not.toContain('/draft');
    expect(paths).not.toContain('/news/article');
    expect(paths).not.toContain(likely?.path);
  });

  it('keeps to the limit', () => {
    expect(suggestPages(site, '/x', 2).pages).toHaveLength(2);
  });
});
