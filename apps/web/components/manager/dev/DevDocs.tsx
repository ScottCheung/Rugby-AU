'use client';

import { BookMarked, BookOpen, Code2, Rocket } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { SegmentedControl } from '@scottcheung/ui/client';
import type { BlockDefinition } from '@/lib/components/blocks/defineBlock';
import type { SiteData } from '@/lib/components/blocks/siteData';
import { blockDefinitions } from '@/lib/components/registry';
import type { Fixture } from '@/lib/fixtures/types';
import { defaultTheme } from '@/lib/theme/defaultTheme';
import { looks } from '@/lib/theme/looks';
import { resolveTheme } from '@/lib/theme/resolveTheme';
import { themeToCssVars } from '@/lib/theme/themeToCssVars';
import { Sketch } from '../Sketch';
import { ComponentPlayground } from './ComponentPlayground';
import {
  AddBlock,
  AddLayout,
  AddLook,
  AddProp,
  AddSectionOption,
  Overview,
} from './guides';
import { DataFlow, Decisions, PageJson, Roadmap } from './reference';
import { Faq, RunLocally } from './start';

/**
 * DEV ONLY: the developer docs (app/manager/dev-docs). A docs nav on
 * the left, one topic at a time on the right: guides for each kind of
 * change, and a page per block with a live preview and its files. The open
 * topic is kept in the address (#add-prop, #component-stats).
 */

const blocks = blockDefinitions as unknown as BlockDefinition[];

type Topic = { id: string; label: string; render: () => ReactNode };

/** The written pages, in reading order. */
const groups: { label: string; icon: ReactNode; topics: Topic[] }[] = [
  {
    label: 'Getting started',
    icon: <Rocket className="size-3.5" />,
    topics: [
      { id: 'overview', label: 'Overview', render: Overview },
      { id: 'run-locally', label: 'Run it locally', render: RunLocally },
      { id: 'faq', label: 'FAQ', render: Faq },
    ],
  },
  {
    label: 'Guides',
    icon: <BookOpen className="size-3.5" />,
    topics: [
      { id: 'add-prop', label: 'Add a prop', render: AddProp },
      { id: 'add-block', label: 'Add a block', render: AddBlock },
      { id: 'add-layout', label: 'Add a layout', render: AddLayout },
      {
        id: 'add-section-option',
        label: 'Add a Section option',
        render: AddSectionOption,
      },
      { id: 'add-look', label: 'Add a theme (look)', render: AddLook },
    ],
  },
  {
    label: 'Reference',
    icon: <BookMarked className="size-3.5" />,
    topics: [
      { id: 'data-flow', label: 'Save, publish, versions', render: DataFlow },
      { id: 'page-json', label: 'Page JSON and folders', render: PageJson },
      { id: 'decisions', label: 'Decisions and trade-offs', render: Decisions },
      { id: 'roadmap', label: 'Roadmap', render: Roadmap },
    ],
  },
];
const topics = groups.flatMap((group) => group.topics);
const DEFAULT_TOPIC = topics[0].id;

function useTopic() {
  const [topic, setTopic] = useState(DEFAULT_TOPIC);
  useEffect(() => {
    const read = () => setTopic(window.location.hash.slice(1) || DEFAULT_TOPIC);
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  return topic;
}

export function DevDocs({
  fixtures,
  now,
}: {
  fixtures: Fixture[];
  now: string;
}) {
  const topic = useTopic();
  const [lookId, setLookId] = useState<keyof typeof looks>('official');
  const themeVars = useMemo(
    () =>
      themeToCssVars(
        resolveTheme(defaultTheme, looks[lookId].overrides),
      ) as CSSProperties,
    [lookId],
  );
  const data: SiteData = useMemo(
    () => ({
      articles: [],
      players: [],
      pagePath: '/',
      colors: {},
      fixtures,
      now,
    }),
    [fixtures, now],
  );

  const page = topics.find((one) => one.id === topic) ?? topics[0];
  const block = topic.startsWith('component-')
    ? blocks.find((one) => `component-${one.type}` === topic)
    : undefined;

  return (
    <div className="mx-auto flex w-full max-w-7xl gap-10 px-4 pt-10 pb-16 sm:px-8">
      <DocsNav topic={topic} />

      <main className="flex min-w-0 flex-1 flex-col gap-8">
        {block ? (
          <>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <span className="sc-ui-overline">Preview theme</span>
              <SegmentedControl
                ariaLabel="Preview theme"
                value={lookId}
                onValueChange={(value) =>
                  setLookId(value as keyof typeof looks)
                }
                options={Object.values(looks).map((look) => ({
                  value: look.id,
                  label: look.name,
                }))}
              />
            </div>
            <ComponentPlayground
              key={block.type}
              block={block}
              themeVars={themeVars}
              data={data}
            />
          </>
        ) : (
          page.render()
        )}
      </main>
    </div>
  );
}

function DocsNav({ topic }: { topic: string }) {
  return (
    <nav
      aria-label="Developer docs"
      className="sticky top-10 hidden h-fit max-h-[calc(100dvh-5rem)] w-56 shrink-0 flex-col gap-6 overflow-y-auto lg:flex"
    >
      <div className="flex flex-col gap-2 px-3">
        <span className="w-fit rounded-full bg-[var(--ui-glass)] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[var(--ui-muted)] uppercase">
          Dev only
        </span>
        <span className="text-lg font-bold">Developer docs</span>
      </div>

      {groups.map((group) => (
        <NavGroup key={group.label} label={group.label} icon={group.icon}>
          {group.topics.map((one) => (
            <NavLink key={one.id} href={`#${one.id}`} active={topic === one.id}>
              {one.label}
            </NavLink>
          ))}
        </NavGroup>
      ))}

      <NavGroup label="Components" icon={<Code2 className="size-3.5" />}>
        {blocks.map((block) => (
          <NavLink
            key={block.type}
            href={`#component-${block.type}`}
            active={topic === `component-${block.type}`}
          >
            <span className="w-7 shrink-0 opacity-70 [&_svg]:h-auto [&_svg]:w-full">
              <Sketch name={block.sketch} />
            </span>
            {block.label}
          </NavLink>
        ))}
      </NavGroup>
    </nav>
  );
}

function NavGroup({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="sc-ui-overline mb-1 flex items-center gap-1.5 px-3">
        {icon}
        {label}
      </span>
      {children}
    </div>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-2.5 rounded-full px-3 py-2 text-sm transition-colors ${
        active
          ? 'bg-[var(--ui-surface)] font-bold text-[var(--ui-fg)] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'font-medium text-[var(--ui-muted)] hover:bg-[var(--ui-bg-secondary)] hover:text-[var(--ui-fg)]'
      }`}
    >
      {children}
    </a>
  );
}
