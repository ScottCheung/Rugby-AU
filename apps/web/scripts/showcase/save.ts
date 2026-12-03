import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { closeDb } from '../../lib/db/client';
import { getPageByPath } from '../../lib/db/pages';

/**
 * Copies Rugby Australia's published /showcase, as edited in the manager,
 * into showcase.json, so `npm run seed` and `npm run showcase` (on a fresh
 * database, such as the deployed one) bring back this exact page.
 *
 *   npm run showcase:save
 */
async function saveShowcase() {
  const page = await getPageByPath('rugby-australia', '/showcase');
  if (!page?.published) throw new Error('/showcase is not published yet');
  const { title, description, nav, components } = page.published;
  const file = path.join(__dirname, 'showcase.json');
  writeFileSync(
    file,
    `${JSON.stringify({ path: page.path, title, description, nav, components }, null, 2)}\n`,
  );
  console.log(
    `Saved version ${page.published.version} (${components.length} sections) to scripts/showcase/showcase.json.`,
  );
}

saveShowcase()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
