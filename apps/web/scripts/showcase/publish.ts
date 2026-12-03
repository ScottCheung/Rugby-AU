import { validateTree } from '../../lib/components/validateTree';
import { closeDb } from '../../lib/db/client';
import {
  createPage,
  getPageByPath,
  publishPage,
  saveDraft,
} from '../../lib/db/pages';
import { showcasePage } from './page';

/**
 * Writes Rugby Australia's /showcase into the running database and
 * publishes it, without reseeding anything else. An existing showcase is
 * replaced, and its earlier versions stay in its history.
 *
 *   npm run showcase
 */
const SITE = 'rugby-australia';

async function publishShowcase() {
  const page = showcasePage();
  const checked = validateTree(page.tree);
  if (!checked.ok)
    throw new Error(
      `The showcase is invalid:\n${JSON.stringify(checked.issues, null, 2)}`,
    );

  let existing = await getPageByPath(SITE, page.path);
  if (!existing) {
    const created = await createPage({
      siteSlug: SITE,
      path: page.path,
      title: page.title,
    });
    if (!created.ok) throw new Error(`Could not create ${page.path}`);
    existing = created.page;
  }

  const saved = await saveDraft(existing.id, {
    path: page.path,
    draft: {
      ...existing.draft,
      title: page.title,
      description: page.description,
      components: checked.tree,
    },
  });
  if (!saved.ok) throw new Error(`Could not save the draft: ${saved.reason}`);
  const published = await publishPage(existing.id);
  if (!published.ok)
    throw new Error(`Could not publish: ${JSON.stringify(published)}`);
  console.log(
    `Published /sites/${SITE}${page.path} (version ${published.page.published?.version}).`,
  );
}

publishShowcase()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
