'use client';

import {
  Code,
  DocHeader,
  FilePath,
  Note,
  SectionTitle,
  Step,
  Steps,
  Table,
} from './docsParts';

/**
 * DEV ONLY. The written guides of the developer docs: how the library fits
 * together, and the files to change for each kind of change.
 */

export function Overview() {
  return (
    <>
      <DocHeader overline="Getting started" title="Overview">
        A component is described once, as data. The manager&apos;s form, the
        validation and the types all come from that description; React only
        draws it.
      </DocHeader>

      <section className="flex flex-col gap-4">
        <SectionTitle>The three parts</SectionTitle>
        <Table
          rows={[
            [
              <>
                <b>Definition</b> · what a component has
                <br />
                <FilePath path="lib/components/blocks/*.ts" />
              </>,
              'A Zod schema: its props, defaults and editor hints (.meta). No React, so the server, the validator and the seed can import it.',
            ],
            [
              <>
                <b>Registry</b> · which components exist
                <br />
                <FilePath path="lib/components/registry.ts" />
              </>,
              'The list of definitions. Only changes when a component is added.',
            ],
            [
              <>
                <b>Renderer</b> · what it looks like
                <br />
                <FilePath path="components/site/blocks/*Item.tsx" />
              </>,
              'React. Gets props already checked against the schema. Mapped to its type in components/site/siteComponents.ts.',
            ],
          ]}
        />
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>One schema, used four times</SectionTitle>
        <Table
          rows={[
            [
              'Manager form',
              'describeSchema() turns the schema into fields; SchemaForm draws them. A new prop needs no form code.',
            ],
            [
              'Saving',
              'validateTree() checks every component against its schema before it is stored.',
            ],
            [
              'Rendering',
              'RenderTree runs safeParse: a component with bad props is hidden on the live page (with a note in the editor), never the whole page.',
            ],
            [
              'Types',
              "Renderer props are inferred from the schema (ItemProps<'stats'>). A registered type without a renderer fails the build.",
            ],
          ]}
        />
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>A block has three parts, one per editor tab</SectionTitle>
        <Table
          rows={[
            [
              'content · Content tab',
              'Where the items come from: written here, or News, Players, Matches.',
            ],
            [
              'layout · Layout tab',
              'How they are arranged: grid, list, featured, wall, carousel, slider. Shared by every block.',
            ],
            [
              'style · Style tab',
              "What one item looks like: this block's own options. Most new props go here.",
            ],
          ]}
        />
      </section>

      <Note title="In one sentence">
        <p>
          <code>lib/components</code> says what a component has,{' '}
          <code>components/site</code> says how it looks, and the manager reads
          the first to edit it.
        </p>
      </Note>
    </>
  );
}

export function AddProp() {
  return (
    <>
      <DocHeader overline="Guides" title="Add a prop">
        Two files. The control appears in the manager by itself, because the
        form is generated from the schema. Example: an “Uppercase labels” switch
        on the Numbers block.
      </DocHeader>
      <Steps>
        <Step
          n={1}
          title="Add the field to the schema"
          file="lib/components/blocks/stats.ts"
        >
          <p>
            Inside <code>style: z.object(&#123; … &#125;)</code>. Make it{' '}
            <code>.optional()</code>: pages saved before it have no value and
            must stay valid.
          </p>
          <Code>{`
style: z.object({
  size: z.enum(['m', 'l']).meta({ ... }),
  uppercaseLabels: z
    .boolean()
    .optional()
    .meta({ label: 'Uppercase labels' }),
  surface: surfaceSchema,
}),
`}</Code>
          <p>Save: the switch is now in the Style tab, and in this gallery.</p>
        </Step>
        <Step
          n={2}
          title="Use it in the renderer"
          file="components/site/blocks/StatItem.tsx"
        >
          <p>
            Read it from <code>style</code> and change what is drawn. It is
            typed from the schema, so autocomplete knows it.
          </p>
          <Code>{`
<p className={\`m-0 text-sm opacity-80 \${style.uppercaseLabels ? 'uppercase' : ''}\`}>
  {item.title}
</p>
`}</Code>
        </Step>
        <Step n={3} title="Check it">
          <p>
            Open the block under Components on the left and flip the new
            control, or edit a page in the manager. Then run the checks:
          </p>
          <Code>{`
npm run typecheck
npm test
`}</Code>
        </Step>
      </Steps>

      <section className="flex flex-col gap-4">
        <SectionTitle>Zod cheat sheet</SectionTitle>
        <Table
          rows={[
            [<code key="b">z.boolean()</code>, 'A switch: on / off'],
            [
              <code key="e">z.enum([&apos;a&apos;, &apos;b&apos;])</code>,
              'One of a few options (cards in the form)',
            ],
            [<code key="s">z.string()</code>, 'Text'],
            [
              <code key="o">.optional()</code>,
              'May be missing: old data stays valid',
            ],
            [
              <code key="l">.meta(&#123; label, hint &#125;)</code>,
              'Name and help text in the form',
            ],
            [<code key="ol">optionLabels</code>, 'A name for each enum option'],
            [
              <code key="ei">emptyIs: &apos;center&apos;</code>,
              'Which option a missing value means',
            ],
            [
              <code key="os">optionSketches</code>,
              'A thumbnail per option, by name from components/manager/Sketch.tsx (e.g. align-start, align-center, align-end)',
            ],
          ]}
        />
      </section>
      <Note title="No need to touch">
        <p>
          <code>registry.ts</code>, the form code or the database. Copy a field
          next to yours and rename it: every block file has examples.
        </p>
      </Note>
    </>
  );
}

export function AddBlock() {
  return (
    <>
      <DocHeader overline="Guides" title="Add a block">
        A new kind of block, e.g. “Quotes”. Four files. Content sources, every
        layout and the whole form come with it.
      </DocHeader>
      <Steps>
        <Step n={1} title="Define it" file="lib/components/blocks/quotes.ts">
          <p>
            Declare only what is its own: the item fields it reads (roles), its
            style options and defaults. Copy <code>stats.ts</code> as a start.
          </p>
          <Code>{`
export const quotes = defineBlock({
  type: 'quotes',
  label: 'Quotes',
  description: 'Short quotes with who said them.',
  itemLabel: 'Quote',
  itemsLabel: 'Quotes',
  sketch: 'item-text',
  roles: {
    text: required('Quote'),
    title: optional('Who said it'),
  },
  style: z.object({
    size: z.enum(['m', 'l']).meta({ label: 'Size' }),
  }),
  defaults: {
    layout: { arrange: 'slider' },
    style: { size: 'l' },
    items: [{ text: 'Rugby is a game for all.', title: 'A fan' }],
  },
});
`}</Code>
        </Step>
        <Step n={2} title="Register it" file="lib/components/registry.ts">
          <Code>{`
export const blockDefinitions = [
  text, story, hero, cards, photos, stats, people, matches,
  quotes,
] as const;
`}</Code>
        </Step>
        <Step
          n={3}
          title="Draw one item"
          file="components/site/blocks/QuoteItem.tsx"
        >
          <p>
            Draw a single item. The arrangement (grid, slider…) is done for you.
          </p>
          <Code>{`
export function QuoteItem({ item, style }: ItemProps<'quotes'>) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      <blockquote className={style.size === 'l' ? 'text-2xl' : 'text-lg'}>
        {item.text}
      </blockquote>
      {item.title && <figcaption>{item.title}</figcaption>}
    </figure>
  );
}
`}</Code>
        </Step>
        <Step
          n={4}
          title="Map the type to the renderer"
          file="components/site/siteComponents.ts"
        >
          <p>
            If you forget this, the build fails: the map is typed by every
            registered type.
          </p>
          <Code>{`quotes: blockRenderer('quotes', QuoteItem),`}</Code>
        </Step>
        <Step
          n={5}
          title="Give it its own thumbnail"
          file="components/manager/Sketch.tsx"
          optional
        >
          <p>
            Add an <code>item-quote</code> sketch and point <code>sketch</code>{' '}
            at it. Until then reuse an existing one.
          </p>
        </Step>
      </Steps>
      <Note title="Comes for free">
        <p>
          “Add a block” lists it, the Content / Layout / Style tabs work, saving
          validates it, and it shows up in this gallery.
        </p>
      </Note>
    </>
  );
}

export function AddLayout() {
  return (
    <>
      <DocHeader overline="Guides" title="Add a layout">
        A new arrangement, e.g. “Masonry”. Every block type can use it at once,
        because items never know how they are arranged.
      </DocHeader>
      <Steps>
        <Step
          n={1}
          title="Add its shape to the layout schema"
          file="lib/components/blocks/layout.ts"
        >
          <p>
            Each arrangement is its own object with only its own options, so
            switching never leaves another&apos;s options behind.
          </p>
          <Code>{`
const masonry = z.object({
  arrange: z.literal('masonry'),
  gap: z.enum(['sm', 'md']).optional().meta({ label: 'Gap', emptyIs: 'sm' }),
});

export const arrangements = { ..., masonry: 'Masonry' } as const;

export const layoutSchema = z.discriminatedUnion('arrange', [
  grid, list, featured, wall, carousel, slider, masonry,
])
`}</Code>
        </Step>
        <Step
          n={2}
          title="Add a case to the arrangement"
          file="components/site/blocks/Arrangement.tsx"
        >
          <p>The only place that lays out items. One case per arrangement.</p>
          <Code>{`
case 'masonry':
  body = all('arrange-masonry');
  break;
`}</Code>
        </Step>
        <Step n={3} title="Style it" file="app/styles/site/arrangements.css">
          <Code>{`
.arrange-masonry {
  columns: 3 16rem;
  column-gap: var(--spacing-site-md);
}
`}</Code>
        </Step>
        <Step
          n={4}
          title="Add its picture"
          file="components/manager/Sketch.tsx"
          optional
        >
          <p>
            The picker looks for a sketch named <code>arrange-masonry</code>.
          </p>
        </Step>
      </Steps>
    </>
  );
}

export function AddSectionOption() {
  return (
    <>
      <DocHeader overline="Guides" title="Add a Section option">
        A Section is the band holding blocks: heading, columns, width, padding,
        background. Same two steps as a block prop.
      </DocHeader>
      <Steps>
        <Step n={1} title="Add the field" file="lib/components/section.ts">
          <p>
            Put it in the Section schema with a <code>group</code> so it lands
            on the right tab.
          </p>
          <Code>{`
divider: z.boolean().optional().meta({
  label: 'Line above',
  group: 'style',
}),
`}</Code>
        </Step>
        <Step n={2} title="Use it" file="components/site/Section.tsx">
          <Code>{`
<section className={\`... \${divider ? 'border-t' : ''}\`}>
`}</Code>
        </Step>
      </Steps>
    </>
  );
}

export function AddLook() {
  return (
    <>
      <DocHeader overline="Guides" title="Add a theme (look)">
        A look is a set of fonts, heading case, corners and spacing. Colours are
        not part of it: each site keeps its own.
      </DocHeader>
      <Steps>
        <Step n={1} title="Add it to the list" file="lib/theme/looks.ts">
          <p>
            The site settings&apos; Look picker is built from this list (
            <code>Object.keys(looks)</code>), so it appears there by itself.
          </p>
          <Code>{`
classic: {
  id: 'classic',
  name: 'Classic',
  description: 'Serif-free and square.',
  overrides: {
    fonts: { body: 'inter', heading: 'inter' },
    radius: '0.125rem',
  },
},
`}</Code>
        </Step>
        <Step n={2} title="A new font?" file="lib/theme/fonts.ts" optional>
          <p>
            Install its <code>@fontsource</code> package, import it in{' '}
            <code>app/layout.tsx</code> and add a line to{' '}
            <code>fontStacks</code>.
          </p>
        </Step>
      </Steps>
      <Note title="Why components need no change">
        <p>
          The theme becomes CSS variables (lib/theme/themeToCssVars.ts) and
          components only use those variables, never fixed values.
        </p>
      </Note>
    </>
  );
}
