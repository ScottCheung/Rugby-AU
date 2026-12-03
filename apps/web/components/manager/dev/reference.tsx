'use client';

import {
  Code,
  DocHeader,
  Note,
  SectionTitle,
  Step,
  Steps,
  Table,
} from './docsParts';

/**
 * DEV ONLY. Reference pages: how a page moves from the editor to the
 * public site, where things live, and the main trade-offs.
 */

export function DataFlow() {
  return (
    <>
      <DocHeader overline="Reference" title="Save, publish and versions">
        From a click in the editor to the public site.
      </DocHeader>
      <Steps>
        <Step
          n={1}
          title="Edit"
          file="components/manager/editor/editorReducer.ts"
        >
          <p>
            Edits change the page tree in memory (with undo). The preview iframe
            gets each change by <code>postMessage</code> and redraws.
          </p>
        </Step>
        <Step n={2} title="Save draft" file="app/manager/actions.ts">
          <p>
            <code>savePageAction</code> runs <code>validateTree()</code> on the
            server and writes <code>draft</code> only. Visitors see nothing new.
          </p>
        </Step>
        <Step n={3} title="Publish" file="lib/db/pages.ts">
          <p>
            <code>publishPage()</code> validates the stored draft again, copies
            it to <code>published</code> with <code>version + 1</code>, inserts
            a version record (a unique index stops racing publishes) and applies
            retention.
          </p>
        </Step>
        <Step n={4} title="Render" file="components/site/RenderTree.tsx">
          <p>
            <code>/sites/&lt;site&gt;/&lt;path&gt;</code> reads only{' '}
            <code>published</code>. Each node is <code>safeParse</code>d and
            drawn by its renderer; a bad one is skipped, not the page.
          </p>
        </Step>
      </Steps>
      <section className="flex flex-col gap-4">
        <SectionTitle>Versions</SectionTitle>
        <Table
          rows={[
            ['History', 'View any kept version in the preview, read-only.'],
            [
              'Restore to draft',
              'Copies it into the draft; publish as usual. Disabled with unsaved changes.',
            ],
            ['Discard changes', 'The draft goes back to the published copy.'],
            [
              'Retention',
              'Latest 10, plus all from the last 30 days (lib/versions/retention.ts).',
            ],
          ]}
        />
      </section>
    </>
  );
}

export function PageJson() {
  return (
    <>
      <DocHeader overline="Reference" title="Page JSON and folders">
        A page is plain JSON: a tree of{' '}
        <code>{'{ id, type, props, children }'}</code>. It renders without the
        manager running.
      </DocHeader>
      <Code>{`
{
  "path": "/news",
  "draft": {
    "title": "News",
    "components": [
      {
        "id": "59c4…",
        "type": "section",
        "props": { "columns": "1", "padding": "md" },
        "children": [
          {
            "id": "a1b2…",
            "type": "stats",
            "props": {
              "content": { "from": "items", "items": [{ "value": "2", "title": "World Cups" }] },
              "layout": { "arrange": "grid" },
              "style": { "size": "l" }
            }
          }
        ]
      }
    ]
  },
  "published": { "version": 3, "...": "same shape" }
}
`}</Code>
      <section className="flex flex-col gap-4">
        <SectionTitle>Where things live (apps/web)</SectionTitle>
        <Table
          rows={[
            [
              'lib/components/',
              'Definitions: Zod schemas, registry, validateTree. No React.',
            ],
            [
              'components/site/',
              'Renderers: RenderTree, Section, block items.',
            ],
            [
              'components/manager/',
              'The manager UI: editor, SchemaForm, sidebar.',
            ],
            ['lib/forms/', 'describeSchema(): schema → form fields.'],
            [
              'lib/theme/',
              'Default theme, looks, resolveTheme(), themeToCssVars().',
            ],
            ['lib/db/', 'Every MongoDB call: sites, pages, versions, entries.'],
            [
              'app/manager/actions.ts',
              'Server Actions: save, publish, restore, delete.',
            ],
            [
              'app/sites/, app/preview/',
              'Public pages, and the editor’s preview iframe.',
            ],
            [
              'packages/ui/',
              'My own generic UI kit used by the manager (@scottcheung/ui).',
            ],
          ]}
        />
      </section>
    </>
  );
}

export function Decisions() {
  return (
    <>
      <DocHeader overline="Reference" title="Decisions and trade-offs">
        Why things are the way they are, and what each choice cost.
      </DocHeader>
      <Table
        rows={[
          [
            'Blocks = item type × layout × data source',
            'Each part defined once, so they multiply. Cost: nested props (content / layout / style).',
          ],
          [
            'Only a Section has a heading',
            'One place for headings, no competing levels.',
          ],
          [
            'Preview is an iframe of the real renderer',
            'Cannot drift from the live site. Cost: a postMessage protocol; no drag on the page itself.',
          ],
          [
            'Whole page is one document',
            'Simple and portable. Cost: no shared Sections yet; last save wins.',
          ],
          [
            'Zod over JSON Schema',
            'Types + validation + form from one source.',
          ],
          [
            'MongoDB driver over Mongoose',
            'Zod already validates; the driver is thin.',
          ],
          [
            'Path routing /sites/<slug>',
            'Works locally with no DNS; custom domains later via middleware.',
          ],
          ['No auth', 'Not built yet; see Roadmap.'],
        ]}
      />
      <Note title="Full write-up">
        <p>docs/design-notes.md, sections 3, 6 and 8.</p>
      </Note>
    </>
  );
}

export function Roadmap() {
  return (
    <>
      <DocHeader overline="Reference" title="Roadmap">
        Known gaps, and how each would fit the current design.
      </DocHeader>
      <Table
        rows={[
          [
            'Shared Sections',
            "A reference node ({ type: 'shared', props: { ref } }) edited in one place, with “detach” for a page’s own copy.",
          ],
          [
            'Section templates',
            'A saved subtree; inserting it gives each node a new id and runs the same validation.',
          ],
          [
            'Roles and review',
            'Auth.js or SSO with per-site roles; publishPageAction checks the role.',
          ],
          [
            'Concurrent edits',
            'Send updatedAt with each save and reject stale ones.',
          ],
          [
            'Version diff',
            'Compare two versions by component id and highlight changed props.',
          ],
          [
            'Image upload',
            'Store uploads; clean up by mark-and-sweep with a grace period.',
          ],
          [
            'Drafts for articles and players',
            'The same draft / publish model as pages.',
          ],
          [
            'Visual tests',
            'Screenshot tests per block, using the component pages here.',
          ],
        ]}
      />
    </>
  );
}
