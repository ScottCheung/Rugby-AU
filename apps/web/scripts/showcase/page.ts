import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { SeedPage } from '../../lib/db/reset';
import type { ComponentNode } from '../../lib/types';

/**
 * Rugby Australia's /showcase: every component, in most of its layouts
 * and styles, telling the story of the project itself, in the order of a
 * ten-minute talk. For demos.
 *
 * The page is edited in the manager; showcase.json is its published copy,
 * saved with `npm run showcase:save`. The pictures are drawn by
 * ./images.ts into public/showcase.
 */
type Saved = {
  path: string;
  title: string;
  description?: string;
  components: ComponentNode[];
};

export function showcasePage(): Omit<SeedPage, 'siteSlug'> {
  const saved = JSON.parse(
    readFileSync(path.join(__dirname, 'showcase.json'), 'utf8'),
  ) as Saved;
  return {
    path: saved.path,
    title: saved.title,
    description: saved.description,
    tree: saved.components,
  };
}
