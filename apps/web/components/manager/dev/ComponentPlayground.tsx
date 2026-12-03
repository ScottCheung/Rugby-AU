'use client';

import { RotateCcw } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { SegmentedControl } from '@scottcheung/ui/client';
import { RenderTree } from '@/components/site/RenderTree';
import type { BlockDefinition } from '@/lib/components/blocks/defineBlock';
import type { Item } from '@/lib/components/blocks/roles';
import type { SiteData } from '@/lib/components/blocks/siteData';
import { getDefinition } from '@/lib/components/registry';
import { describeField, type FieldDescriptor } from '@/lib/forms/describe';
import type { ComponentNode } from '@/lib/types';
import { SchemaForm } from '../SchemaForm';
import { DocHeader, FilePath, SectionTitle } from './docsParts';

/**
 * DEV ONLY. One block of the library: drawn by the real renderer with
 * sample items, next to the manager's own Style / Layout form, plus the
 * files that define and draw it and a reference of its style props.
 */

/** Where each block lives (paths inside apps/web). */
export const blockFiles: Record<string, { schema: string; renderer: string }> =
  {
    text: {
      schema: 'lib/components/blocks/text.ts',
      renderer: 'components/site/blocks/TextItem.tsx',
    },
    story: {
      schema: 'lib/components/blocks/story.ts',
      renderer: 'components/site/blocks/StoryItem.tsx',
    },
    hero: {
      schema: 'lib/components/blocks/hero.ts',
      renderer: 'components/site/blocks/HeroItem.tsx',
    },
    cards: {
      schema: 'lib/components/blocks/cards.ts',
      renderer: 'components/site/blocks/CardItem.tsx',
    },
    photos: {
      schema: 'lib/components/blocks/photos.ts',
      renderer: 'components/site/blocks/PhotoItem.tsx',
    },
    stats: {
      schema: 'lib/components/blocks/stats.ts',
      renderer: 'components/site/blocks/StatItem.tsx',
    },
    people: {
      schema: 'lib/components/blocks/people.ts',
      renderer: 'components/site/blocks/PersonItem.tsx',
    },
    matches: {
      schema: 'lib/components/blocks/matches.ts',
      renderer: 'components/site/blocks/MatchItem.tsx',
    },
  };

const player = (slug: string, name: string, role: string): Item => ({
  title: name,
  subtitle: role,
  cutout: { url: `/players/wallabies/${slug}.webp`, alt: name },
  background: {
    url: `/players/wallabies/${slug}-bg.webp`,
    alt: `${name} background`,
  },
});

/** Sample items, so every block has something to show. */
const samples: Record<string, Item[]> = {
  text: [
    {
      title: 'About us',
      text: 'Rugby in Australia since 1899. A few sentences about the club go here.',
      link: { label: 'Read more', href: '/' },
    },
  ],
  hero: [
    {
      image: { url: '/showcase/hero-1.svg', alt: 'Hero image' },
      title: 'Welcome to Rugby AU',
      text: 'One component library, every site.',
      link: { label: 'Get started', href: '/' },
    },
    {
      image: { url: '/showcase/hero-2.svg', alt: 'Hero image' },
      title: 'Match day',
      text: 'The second slide.',
    },
  ],
  cards: ['cards', 'photos', 'people'].map((name) => ({
    image: { url: `/showcase/cover-${name}.svg`, alt: name },
    title: `A card about ${name}`,
    text: 'A short line of text under the heading.',
    link: { label: 'Open', href: '/' },
  })),
  photos: ['hero', 'stats', 'story'].map((name) => ({
    image: { url: `/showcase/cover-${name}.svg`, alt: name },
    title: `A photo of ${name}`,
  })),
  people: [
    player('allan-alaalatoa', 'Allan Alaalatoa', 'Prop'),
    player('angus-bell', 'Angus Bell', 'Prop'),
    player('ben-donaldson', 'Ben Donaldson', 'Fly-half'),
  ],
};

/** The block's default props, with sample items where it takes written items. */
function startingProps(block: BlockDefinition): Record<string, unknown> {
  const props = structuredClone(block.defaultProps) as Record<string, unknown>;
  const content = props.content as { from: string };
  if (content.from === 'items' && samples[block.type])
    props.content = { from: 'items', items: samples[block.type] };
  return props;
}

type Tab = 'style' | 'layout';

export function ComponentPlayground({
  block,
  themeVars,
  data,
}: {
  block: BlockDefinition;
  themeVars: CSSProperties;
  data: SiteData;
}) {
  const [props, setProps] = useState(() => startingProps(block));
  const [tab, setTab] = useState<Tab>('style');
  const where = blockFiles[block.type];

  const styleField = describeField('style', block.schema.shape.style);
  const layoutField = describeField('layout', block.schema.shape.layout);
  const styleFields: FieldDescriptor[] =
    styleField.kind === 'object' ? styleField.fields : [];

  // A Section around the block, as on a real page.
  const section = getDefinition('section')!;
  const nodes: ComponentNode[] = [
    {
      id: `docs-${block.type}-section`,
      type: 'section',
      props: structuredClone(section.defaultProps) as Record<string, unknown>,
      children: [{ id: `docs-${block.type}`, type: block.type, props }],
    },
  ];
  const parsed = block.schema.safeParse(props);

  return (
    <>
      <DocHeader
        overline="Components"
        title={
          <>
            {block.label}
            <code className="rounded-full bg-[var(--ui-bg-secondary)] px-3 py-1 text-sm font-medium">
              {block.type}
            </code>
          </>
        }
      >
        {block.description}
      </DocHeader>

      {where && (
        <section className="grid gap-3 sm:grid-cols-2">
          <FileCard
            n={1}
            title="Schema · add a prop here"
            hint="Zod. The form is built from it."
            path={where.schema}
          />
          <FileCard
            n={2}
            title="Renderer · use the prop here"
            hint="React. Gets style.yourProp."
            path={where.renderer}
          />
        </section>
      )}

      {/* The block and its form, like the editor. */}
      <section className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="overflow-hidden rounded-3xl bg-[var(--ui-surface)] shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          <div
            style={themeVars}
            className="@container/page bg-background font-site text-[1.0625rem] leading-[1.65] text-text"
          >
            <RenderTree
              nodes={nodes}
              siteSlug="docs"
              data={data}
              animate={false}
            />
          </div>
        </div>

        <aside className="flex flex-col gap-4 rounded-3xl bg-[var(--ui-surface)] p-5 xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <SegmentedControl
              ariaLabel="Props"
              value={tab}
              onValueChange={(value) => setTab(value as Tab)}
              options={[
                { value: 'style', label: 'Style' },
                { value: 'layout', label: 'Layout' },
              ]}
            />
            <button
              type="button"
              title="Reset props"
              aria-label="Reset props"
              onClick={() => setProps(startingProps(block))}
              className="grid size-9 place-items-center rounded-full text-[var(--ui-muted)] transition-colors hover:bg-[var(--ui-bg-secondary)] hover:text-[var(--ui-fg)]"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>
          {tab === 'style' ? (
            styleFields.length > 0 ? (
              <SchemaForm
                key={`${block.type}:style`}
                fields={styleFields}
                value={(props.style ?? {}) as Record<string, unknown>}
                onChange={(style) => setProps({ ...props, style })}
              />
            ) : (
              <p className="m-0 text-sm text-[var(--ui-muted)]">
                No style props yet. Add one in step 1.
              </p>
            )
          ) : (
            <SchemaForm
              key={`${block.type}:layout`}
              fields={[layoutField]}
              value={props}
              onChange={setProps}
            />
          )}
          {!parsed.success && (
            <ul className="sc-ui-error m-0 flex flex-col gap-1 pl-4 text-sm">
              {parsed.error.issues.slice(0, 4).map((issue, index) => (
                <li key={index}>
                  <code>{issue.path.join('.')}</code>: {issue.message}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Style props</SectionTitle>
        <div className="overflow-hidden rounded-2xl bg-[var(--ui-surface)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="text-xs tracking-wide text-[var(--ui-muted)] uppercase">
                <th className="px-4 py-3 font-semibold">Prop</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">In the form</th>
                <th className="px-4 py-3 font-semibold">Now</th>
              </tr>
            </thead>
            <tbody>
              {styleFields.map((field) => (
                <tr
                  key={field.key}
                  className="border-t border-[var(--ui-bg-secondary)] align-top"
                >
                  <td className="px-4 py-3">
                    <code>{field.key}</code>
                    {field.optional && (
                      <span className="text-[var(--ui-muted)]">
                        {' '}
                        (optional)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[var(--ui-muted)]">
                    {field.kind === 'enum'
                      ? field.options
                          .map((option) => `'${option.value}'`)
                          .join(' | ')
                      : field.kind}
                  </td>
                  <td className="px-4 py-3">{field.label}</td>
                  <td className="px-4 py-3">
                    <code>
                      {JSON.stringify(
                        (props.style as Record<string, unknown> | undefined)?.[
                          field.key
                        ],
                      ) ?? '—'}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function FileCard({
  n,
  title,
  hint,
  path,
}: {
  n: number;
  title: string;
  hint: string;
  path: string;
}) {
  return (
    <div className="flex min-w-0 gap-3 rounded-2xl bg-[var(--ui-surface)] p-4">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[image:var(--ui-primary-gradient)] text-xs font-bold text-[var(--ui-on-primary)]">
        {n}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-col">
          <span className="text-sm font-bold">{title}</span>
          <span className="text-xs text-[var(--ui-muted)]">{hint}</span>
        </div>
        <FilePath path={path} />
      </div>
    </div>
  );
}
