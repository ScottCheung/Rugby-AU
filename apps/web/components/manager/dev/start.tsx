'use client';

import {
  Code,
  DocHeader,
  FilePath,
  QA,
  SectionTitle,
  Table,
} from './docsParts';

/**
 * DEV ONLY. Getting started: running the project, and answers to the
 * questions new developers usually ask first.
 */

export function RunLocally() {
  return (
    <>
      <DocHeader overline="Getting started" title="Run it locally">
        Node 22+, npm and Docker. From the repository root:
      </DocHeader>
      <Code>{`
cp .env.example .env.local
docker compose up -d   # MongoDB on localhost:27017
npm install
npm run seed           # drops and recreates the sample sites
npm run dev
`}</Code>
      <section className="flex flex-col gap-4">
        <SectionTitle>Where to look</SectionTitle>
        <Table
          rows={[
            ['localhost:3000/manager', 'The manager: sites, pages, the editor'],
            ['localhost:3000/sites/wallabies', 'A public site'],
            [
              'localhost:3000/manager/dev-docs',
              'These docs (development only)',
            ],
          ]}
        />
      </section>
      <section className="flex flex-col gap-4">
        <SectionTitle>Before you push</SectionTitle>
        <Code>{`
npm run typecheck
npm run lint
npm test
`}</Code>
      </section>
    </>
  );
}

export function Faq() {
  return (
    <>
      <DocHeader overline="Getting started" title="FAQ">
        The questions that come up in the first week.
      </DocHeader>

      <div className="flex flex-col gap-3">
        <QA q="How does the manager know which form to show?">
          <p>
            <code>describeSchema()</code> in{' '}
            <FilePath path="lib/forms/describe.ts" /> turns a Zod schema into
            field descriptions; <code>SchemaForm</code> draws them. Labels,
            hints, thumbnails and the tab a field sits on come from{' '}
            <code>.meta()</code>. A new prop never needs form code.
          </p>
        </QA>
        <QA q="Why are schemas and React kept apart?">
          <p>
            Saving, the seed and migrations only need the data definition, so
            they don&apos;t pull in UI code. The two stay linked by types:
            renderer props are inferred from the schema, and a registered type
            without a renderer fails the build.
          </p>
        </QA>
        <QA q="I added a prop. What happens to pages already saved?">
          <p>
            Make it <code>.optional()</code> and they render as before. If a
            stored component ever fails its schema, <code>RenderTree</code>{' '}
            skips just that component on the live page and the editor shows why.
            Bigger changes go in a migration (
            <FilePath path="lib/migrate/" />, <code>npm run migrate</code>).
          </p>
        </QA>
        <QA q="Where is data validated?">
          <p>
            On the server when a draft is saved (<code>savePageAction</code> →{' '}
            <code>validateTree()</code>), again on publish, and with{' '}
            <code>safeParse</code> when rendering. The client is not trusted.
          </p>
        </QA>
        <QA q="How does the live preview work?">
          <p>
            It is an iframe of a real page route using the same{' '}
            <code>SitePage</code> as the public site. The editor posts the draft
            to it with <code>postMessage</code>, so the preview cannot drift
            from what visitors see.
          </p>
        </QA>
        <QA q="Two people edit the same page. What happens?">
          <p>
            The last save wins today: a page is one document. See Roadmap for
            the fix.
          </p>
        </QA>
        <QA q="Why Zod, and why the plain MongoDB driver?">
          <p>
            One Zod schema gives the type, runtime validation and the form.
            Since Zod already validates, Mongoose would be a second copy; the
            driver is thin, and every call lives in <FilePath path="lib/db/" />.
          </p>
        </QA>
      </div>
    </>
  );
}
