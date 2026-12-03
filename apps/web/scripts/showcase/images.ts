/**
 * Draws the showcase page's pictures (public/showcase/*.svg): the README's
 * diagrams, a cover for each component and the hero backdrops. Plain SVG,
 * so they stay sharp at any size and need no image service.
 *
 *   npx tsx scripts/showcase/images.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const OUT = path.join(__dirname, '../../public/showcase');

// Rugby Australia's colours (scripts/seed/sites.ts), plus the logo's gold.
const NAVY = '#1d1a5e';
const INK = '#14123a';
const MUTED = '#56547c';
const MINT = '#e2f9f2';
const GREEN = '#2fbf8f';
const GOLD = '#ffc82e';
const LILAC = '#e9e7f7';
const WHITE = '#ffffff';
const FONT = `'Montserrat','Helvetica Neue',Arial,sans-serif`;

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function svg(width: number, height: number, body: string, title: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}" font-family="${FONT}">
<title>${esc(title)}</title>
<defs>
  <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="20" markerHeight="20" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${MUTED}"/></marker>
  <marker id="arrow-light" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="20" markerHeight="20" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${WHITE}" fill-opacity="0.8"/></marker>
  <linearGradient id="night" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2680"/><stop offset="1" stop-color="${INK}"/></linearGradient>
  <linearGradient id="dawn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${MINT}"/><stop offset="1" stop-color="${LILAC}"/></linearGradient>
</defs>
${body}
</svg>`;
}

/** A rounded box with a title and an optional second line. */
function box(
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  sub = '',
  fill = WHITE,
  ink = INK,
) {
  const cy = y + h / 2;
  return `<g>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="28" fill="${fill}"/>
  <text x="${x + w / 2}" y="${sub ? cy - 6 : cy + 12}" text-anchor="middle" font-size="34" font-weight="700" fill="${ink}">${esc(title)}</text>
  ${sub ? `<text x="${x + w / 2}" y="${cy + 34}" text-anchor="middle" font-size="22" fill="${ink}" fill-opacity="0.7">${esc(sub)}</text>` : ''}
</g>`;
}

/** An arrow with a label on a soft plate at its middle. */
function arrow(
  d: string,
  label: string,
  lx: number,
  ly: number,
  dashed = false,
) {
  const w = label.length * 12 + 36;
  return `<g>
  <path d="${d}" fill="none" stroke="${MUTED}" stroke-width="4" stroke-linecap="round" ${dashed ? 'stroke-dasharray="4 12"' : ''} marker-end="url(#arrow)"/>
  ${label ? `<rect x="${lx - w / 2}" y="${ly - 22}" width="${w}" height="44" rx="22" fill="${LILAC}"/><text x="${lx}" y="${ly + 8}" text-anchor="middle" font-size="22" font-weight="600" fill="${NAVY}">${esc(label)}</text>` : ''}
</g>`;
}

function heading(text: string, sub: string, x = 80, y = 110, ink = INK) {
  return `<text x="${x}" y="${y}" font-size="52" font-weight="800" fill="${ink}">${esc(text)}</text>
<text x="${x}" y="${y + 50}" font-size="26" fill="${ink}" fill-opacity="0.65">${esc(sub)}</text>`;
}

// ------------------------------------------------------------- diagrams

const architecture = svg(
  1600,
  900,
  `<rect width="1600" height="900" fill="url(#dawn)"/>
${heading('Architecture', 'Four parts that meet only through the component registry')}
${arrow('M380 470 C 480 470, 500 330, 590 330', 'generates forms', 470, 360)}
${arrow('M380 530 C 480 530, 500 690, 590 690', 'validates', 470, 660)}
${arrow('M930 330 C 1030 330, 1050 470, 1150 470', 'saves page JSON', 1040, 370)}
${arrow('M1150 530 C 1050 530, 1030 690, 930 690', 'published JSON', 1040, 650)}
${arrow('M760 380 L 760 630', 'live preview iframe', 760, 505, true)}
${arrow('M1210 790 C 1100 800, 1000 760, 930 730', '', 0, 0)}
${box(80, 420, 300, 160, 'Definitions', 'Zod schema + registry', NAVY, WHITE)}
${box(590, 250, 340, 140, 'Manager', '/manager')}
${box(590, 620, 340, 140, 'Renderer', '/sites/<site>/<path>')}
${box(1150, 410, 340, 180, 'MongoDB', 'sites · pages · versions', GOLD, INK)}
${box(1210, 730, 280, 110, 'Site theme', '→ CSS variables', GREEN, WHITE)}`,
  'Architecture: component definitions generate the manager forms and validate the renderer; the manager saves page JSON to MongoDB, which feeds the renderer with the site theme.',
);

const componentModel = svg(
  1600,
  900,
  `<rect width="1600" height="900" fill="${WHITE}"/>
${heading('Every block is three choices', 'Item types, layouts and data sources are written once and combine freely')}
${[
  ['Content', 'Written items · News · Players · Fixtures', MINT, 260],
  ['Layout', 'Grid · List · Featured · Wall · Carousel · Slider', LILAC, 480],
  ['Style', 'Cards · Text · Hero · Breakout · Numbers …', '#fff3cc', 700],
]
  .map(
    ([title, sub, fill, y]) => `
<rect x="80" y="${y}" width="760" height="170" rx="32" fill="${fill}"/>
<text x="130" y="${Number(y) + 75}" font-size="42" font-weight="800" fill="${INK}">${title}</text>
<text x="130" y="${Number(y) + 122}" font-size="25" fill="${MUTED}">${esc(String(sub))}</text>
<path d="M840 ${Number(y) + 85} C 980 ${Number(y) + 85}, 1000 545, 1120 545" fill="none" stroke="${MUTED}" stroke-width="4" marker-end="url(#arrow)"/>`,
  )
  .join('')}
<circle cx="1300" cy="545" r="175" fill="${NAVY}"/>
<text x="1300" y="535" text-anchor="middle" font-size="56" font-weight="800" fill="${WHITE}">Block</text>
<text x="1300" y="585" text-anchor="middle" font-size="24" fill="${WHITE}" fill-opacity="0.75">Cards × grid × items</text>`,
  'Every block is three choices: content, layout and style, combined into one block.',
);

const publishFlow = svg(
  1600,
  900,
  `<rect width="1600" height="900" fill="${INK}"/>
${heading('Draft, publish, restore', 'Visitors only ever see the published copy', 80, 110, WHITE)}
${[
  ['Edit', 'Layers · preview · form', 80],
  ['Save draft', 'Only the draft changes', 450],
  ['Publish', 'Validated, then copied', 820],
  ['Version', 'Kept in history', 1190],
]
  .map(
    ([title, sub, x], index) => `
<rect x="${x}" y="330" width="330" height="200" rx="32" fill="${index === 2 ? GOLD : '#2a2680'}"/>
<text x="${Number(x) + 40}" y="400" font-size="22" font-weight="700" fill="${index === 2 ? INK : GOLD}">0${index + 1}</text>
<text x="${Number(x) + 40}" y="450" font-size="40" font-weight="800" fill="${index === 2 ? INK : WHITE}">${title}</text>
<text x="${Number(x) + 40}" y="492" font-size="23" fill="${index === 2 ? INK : WHITE}" fill-opacity="0.7">${sub}</text>
${index < 3 ? `<path d="M${Number(x) + 340} 430 L ${Number(x) + 360} 430" stroke="${WHITE}" stroke-opacity="0.8" stroke-width="4" marker-end="url(#arrow-light)"/>` : ''}`,
  )
  .join('')}
<path d="M1355 540 C 1355 720, 245 720, 245 545" fill="none" stroke="${GREEN}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round" marker-end="url(#arrow-light)"/>
<rect x="690" y="672" width="220" height="48" rx="24" fill="${GREEN}"/>
<text x="800" y="704" text-anchor="middle" font-size="24" font-weight="700" fill="${INK}">Restore</text>
<rect x="820" y="770" width="700" height="70" rx="35" fill="${WHITE}" fill-opacity="0.08"/>
<text x="1170" y="814" text-anchor="middle" font-size="24" fill="${WHITE}" fill-opacity="0.8">/sites/&lt;site&gt;/&lt;path&gt; reads only "published"</text>`,
  'Draft, publish, restore: edit, save a draft, publish a validated copy, keep each version, restore any of them.',
);

const pageTree = svg(
  1600,
  900,
  `<rect width="1600" height="900" fill="url(#dawn)"/>
${heading('A page is a tree', 'Sections hold blocks, or more Sections. Stored as portable JSON.')}
${box(80, 300, 280, 120, 'Page', '/showcase', NAVY, WHITE)}
${box(470, 230, 300, 110, 'Section', 'columns 1')}
${box(470, 450, 300, 110, 'Section', 'columns 2-1')}
${box(880, 200, 300, 90, 'Hero', '', GOLD)}
${box(880, 400, 300, 90, 'Text', '', MINT)}
${box(880, 510, 300, 90, 'Photos', '', MINT)}
${arrow('M360 360 C 410 360, 420 285, 470 285', '', 0, 0)}
${arrow('M360 360 C 410 360, 420 505, 470 505', '', 0, 0)}
${arrow('M770 285 L 880 245', '', 0, 0)}
${arrow('M770 505 L 880 445', '', 0, 0)}
${arrow('M770 505 L 880 555', '', 0, 0)}
<rect x="1220" y="200" width="320" height="600" rx="28" fill="${INK}"/>
<text font-family="'SFMono-Regular',Menlo,monospace" font-size="18" fill="${WHITE}">
  <tspan x="1260" y="250" fill="${GOLD}">{</tspan>
  <tspan x="1280" y="290">"type": "section",</tspan>
  <tspan x="1280" y="330">"props": {</tspan>
  <tspan x="1300" y="370" fill="${GREEN}">"columns": "2-1"</tspan>
  <tspan x="1280" y="410">},</tspan>
  <tspan x="1280" y="450">"children": [</tspan>
  <tspan x="1300" y="490">{ "type":</tspan>
  <tspan x="1320" y="530" fill="${GREEN}">"text" },</tspan>
  <tspan x="1300" y="570">{ "type":</tspan>
  <tspan x="1320" y="610" fill="${GREEN}">"photos" }</tspan>
  <tspan x="1280" y="650">]</tspan>
  <tspan x="1260" y="690" fill="${GOLD}">}</tspan>
</text>
<text x="80" y="780" font-size="26" fill="${MUTED}">Only type, props and children are stored, so a page renders without the manager.</text>`,
  'A page is a tree of Sections and blocks, stored as portable JSON with only type, props and children.',
);

const themes = svg(
  1600,
  900,
  `<rect width="1600" height="900" fill="${WHITE}"/>
${heading('Same components, four themes', 'No component code differs between sites, only theme tokens')}
${[
  [
    'Rugby Australia',
    'Montserrat · soft corners',
    NAVY,
    MINT,
    28,
    `'Montserrat',Arial`,
    'none',
  ],
  [
    'Wallabies',
    'Oswald · uppercase',
    '#0b5c3b',
    GOLD,
    14,
    `'Oswald','Arial Narrow',Arial`,
    'upper',
  ],
  [
    'Queensland Reds',
    'Barlow Condensed · square',
    '#7a1a2c',
    '#f6e7ea',
    0,
    `'Barlow Condensed','Arial Narrow',Arial`,
    'upper',
  ],
  [
    'NT Rugby',
    'Nunito · round',
    '#b24a1b',
    '#fdeee2',
    44,
    `'Nunito',Arial`,
    'none',
  ],
]
  .map(([name, sub, brand, surface, radius, font, kase], index) => {
    const x = 80 + index * 370;
    const label = kase === 'upper' ? String(name).toUpperCase() : String(name);
    return `
<g font-family="${font}">
  <rect x="${x}" y="260" width="330" height="520" rx="${radius}" fill="${surface}"/>
  <rect x="${x}" y="260" width="330" height="250" rx="${radius}" fill="${brand}"/>
  <rect x="${x}" y="${Number(radius) > 0 ? 470 : 500}" width="330" height="${Number(radius) > 0 ? 40 : 10}" fill="${brand}"/>
  <circle cx="${x + 250}" cy="350" r="70" fill="${WHITE}" fill-opacity="0.12"/>
  <path d="M${x + 40} 470 Q ${x + 160} 360 ${x + 290} 440" stroke="${WHITE}" stroke-opacity="0.35" stroke-width="6" fill="none"/>
  <text x="${x + 30}" y="560" font-size="32" font-weight="800" fill="${brand}">${esc(label)}</text>
  <text x="${x + 30}" y="600" font-size="21" fill="${INK}" fill-opacity="0.7">${esc(String(sub))}</text>
  <rect x="${x + 30}" y="640" width="250" height="14" rx="7" fill="${INK}" fill-opacity="0.12"/>
  <rect x="${x + 30}" y="668" width="190" height="14" rx="7" fill="${INK}" fill-opacity="0.12"/>
  <rect x="${x + 30}" y="710" width="150" height="46" rx="${Math.min(23, Number(radius))}" fill="${brand}"/>
  <text x="${x + 105}" y="741" text-anchor="middle" font-size="20" font-weight="700" fill="${WHITE}">${kase === 'upper' ? 'READ MORE' : 'Read more'}</text>
</g>`;
  })
  .join('')}`,
  'The same card in four site themes: Rugby Australia, Wallabies, Queensland Reds and NT Rugby.',
);

const addComponent = svg(
  1600,
  900,
  `<rect width="1600" height="900" fill="url(#dawn)"/>
${heading('Adding a component', 'Three files; the editor gets the rest from the definition')}
${[
  ['Define it', 'lib/components/blocks/quotes.ts', 'roles · style · defaults'],
  [
    'Draw one item',
    'components/site/blocks/QuoteItem.tsx',
    'props typed from the definition',
  ],
  ['Register it', 'registry.ts · siteComponents.ts', 'one line each'],
]
  .map(([title, file, sub], index) => {
    const x = 80 + index * 490;
    return `
<rect x="${x}" y="260" width="450" height="330" rx="32" fill="${WHITE}"/>
<circle cx="${x + 70}" cy="330" r="34" fill="${NAVY}"/>
<text x="${x + 70}" y="343" text-anchor="middle" font-size="34" font-weight="800" fill="${WHITE}">${index + 1}</text>
<text x="${x + 40}" y="430" font-size="40" font-weight="800" fill="${INK}">${title}</text>
<text x="${x + 40}" y="478" font-family="'SFMono-Regular',Menlo,monospace" font-size="18" fill="${NAVY}">${esc(file)}</text>
<text x="${x + 40}" y="530" font-size="23" fill="${MUTED}">${sub}</text>`;
  })
  .join('')}
<rect x="80" y="650" width="1430" height="150" rx="32" fill="${NAVY}"/>
<text x="130" y="715" font-size="34" font-weight="800" fill="${WHITE}">Free from the definition</text>
<text x="130" y="762" font-size="25" fill="${WHITE}" fill-opacity="0.75">The form · the "Add a block" picker · layouts · data sources · validation</text>`,
  'Adding a component: define it, draw one item, register it. The form, picker, layouts, sources and validation follow.',
);

// --------------------------------------------------------------- covers

/** A cover for a component: a sketch of the block on a soft backdrop. */
function cover(name: string, fill: string, sketch: string) {
  return svg(
    1600,
    900,
    `<rect width="1600" height="900" fill="${fill}"/>
<circle cx="1450" cy="120" r="260" fill="${WHITE}" fill-opacity="0.25"/>
<circle cx="140" cy="860" r="200" fill="${WHITE}" fill-opacity="0.25"/>
${sketch}`,
    `A sketch of the ${name} component`,
  );
}
const bar = (x: number, y: number, w: number, o = 0.18, h = 22) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${INK}" fill-opacity="${o}"/>`;
const photo = (
  x: number,
  y: number,
  w: number,
  h: number,
  tint = NAVY,
  r = 24,
) =>
  `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${tint}"/>
<circle cx="${x + w * 0.72}" cy="${y + h * 0.32}" r="${Math.min(w, h) * 0.12}" fill="${GOLD}"/>
<path d="M${x} ${y + h * 0.8} L ${x + w * 0.35} ${y + h * 0.5} L ${x + w * 0.6} ${y + h * 0.72} L ${x + w * 0.78} ${y + h * 0.6} L ${x + w} ${y + h * 0.82} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} Z" fill="${GREEN}" fill-opacity="0.85"/></g>`;

const covers: Record<string, string> = {
  text: cover(
    'Text',
    MINT,
    `<rect x="300" y="190" width="1000" height="520" rx="40" fill="${WHITE}"/>
${bar(380, 280, 520, 0.85, 44)}${bar(380, 380, 820)}${bar(380, 424, 780)}${bar(380, 468, 640)}
<rect x="380" y="560" width="220" height="64" rx="32" fill="${NAVY}"/>`,
  ),
  story: cover(
    'Story',
    LILAC,
    `<rect x="380" y="110" width="840" height="680" rx="40" fill="${WHITE}"/>
${bar(460, 180, 420, 0.85, 36)}${bar(460, 250, 680)}${bar(460, 290, 640)}
${photo(460, 340, 680, 220)}
<rect x="460" y="600" width="8" height="90" fill="${GOLD}"/>${bar(490, 612, 560, 0.4)}${bar(490, 652, 420, 0.4)}
${bar(460, 730, 600)}`,
  ),
  hero: cover(
    'Hero image',
    '#fff3cc',
    `${photo(200, 140, 1200, 620, NAVY, 40)}
<rect x="200" y="140" width="1200" height="620" rx="40" fill="${INK}" fill-opacity="0.3"/>
<rect x="290" y="470" width="560" height="54" rx="27" fill="${WHITE}"/>
<rect x="290" y="550" width="700" height="22" rx="11" fill="${WHITE}" fill-opacity="0.7"/>
<rect x="290" y="620" width="230" height="64" rx="32" fill="${GOLD}"/>`,
  ),
  cards: cover(
    'Cards',
    MINT,
    [0, 1, 2]
      .map(
        (
          i,
        ) => `<rect x="${170 + i * 440}" y="170" width="380" height="560" rx="32" fill="${WHITE}"/>
${photo(170 + i * 440, 170, 380, 240, [NAVY, '#7a1a2c', '#0b5c3b'][i], 32)}
${bar(210 + i * 440, 450, 260, 0.8, 32)}${bar(210 + i * 440, 510, 300)}${bar(210 + i * 440, 550, 240)}
<rect x="${210 + i * 440}" y="630" width="140" height="52" rx="26" fill="${NAVY}"/>`,
      )
      .join(''),
  ),
  photos: cover(
    'Photos',
    LILAC,
    `${photo(170, 150, 560, 380, NAVY)}${photo(760, 150, 300, 380, '#7a1a2c')}${photo(1090, 150, 340, 230, '#0b5c3b')}
${photo(1090, 410, 340, 330, '#b24a1b')}${photo(170, 560, 330, 180, '#2a2680')}${photo(530, 560, 530, 180, '#0b5c3b')}`,
  ),
  stats: cover(
    'Numbers',
    NAVY,
    [
      ['15', 'sites'],
      ['100', 'pages'],
      ['247', 'players'],
    ]
      .map(
        ([value, label], i) => `
<text x="${330 + i * 470}" y="500" text-anchor="middle" font-size="190" font-weight="800" fill="${i === 1 ? GOLD : WHITE}">${value}</text>
<text x="${330 + i * 470}" y="580" text-anchor="middle" font-size="40" fill="${WHITE}" fill-opacity="0.7">${label}</text>`,
      )
      .join(''),
  ),
  people: cover(
    'Breakout',
    '#f6e7ea',
    [0, 1, 2]
      .map((i) => {
        const x = 200 + i * 420;
        return `<rect x="${x}" y="330" width="360" height="450" rx="28" fill="#7a1a2c"/>
<circle cx="${x + 180}" cy="260" r="95" fill="#d8b49c"/>
<path d="M${x + 40} 780 L ${x + 40} 560 Q ${x + 180} 370 ${x + 320} 560 L ${x + 320} 780 Z" fill="#a3283f"/>
<rect x="${x + 30}" y="690" width="140" height="18" rx="9" fill="${WHITE}" fill-opacity="0.7"/>
<rect x="${x + 30}" y="722" width="220" height="30" rx="15" fill="${WHITE}"/>`;
      })
      .join(''),
  ),
  matches: cover(
    'Matches',
    MINT,
    [0, 1]
      .map((i) => {
        const y = 180 + i * 290;
        return `<rect x="250" y="${y}" width="1100" height="250" rx="36" fill="${WHITE}"/>
<rect x="250" y="${y}" width="1100" height="60" rx="30" fill="${LILAC}"/>
${bar(300, y + 19, 260, 0.6)}
<circle cx="470" cy="${y + 160}" r="58" fill="${GOLD}"/><text x="470" y="${y + 172}" text-anchor="middle" font-size="30" font-weight="800" fill="${INK}">AUS</text>
<text x="800" y="${y + 182}" text-anchor="middle" font-size="72" font-weight="800" fill="${INK}">${i ? '24 – 20' : 'vs'}</text>
<circle cx="1130" cy="${y + 160}" r="58" fill="${INK}"/><text x="1130" y="${y + 172}" text-anchor="middle" font-size="30" font-weight="800" fill="${WHITE}">${i ? 'NZL' : 'ARG'}</text>`;
      })
      .join(''),
  ),
};

// ---------------------------------------------------------------- heroes

/**
 * The hero backdrops: soft light pooling over a deep brand colour, a fine
 * motif on the right (a rugby ball's outline, pitch contours, jersey
 * hoops) and film grain. Darker at the left and bottom, where the slide's
 * heading and button sit.
 */
function hero(index: number) {
  const id = `h${index}`;
  const looks = [
    {
      base: ['#1b1856', '#0b0a2a'],
      lights: [
        [1180, 230, 420, '#4b44d6', 0.9],
        [1480, 760, 320, '#2fbf8f', 0.45],
        [860, 40, 220, '#8f88ff', 0.45],
        [300, 900, 360, '#2a2680', 0.8],
      ],
      motif: ballOutline(),
    },
    {
      base: ['#0d4a33', '#04170f'],
      lights: [
        [1250, 300, 440, '#14a36f', 0.75],
        [1500, 820, 300, '#ffc82e', 0.3],
        [700, -40, 260, '#2fbf8f', 0.45],
      ],
      motif: contours(),
    },
    {
      base: ['#5e1324', '#1c040b'],
      lights: [
        [1200, 260, 420, '#b3263f', 0.85],
        [1520, 780, 300, '#ffc82e', 0.35],
        [620, -60, 260, '#7a1a2c', 0.8],
      ],
      motif: hoops(),
    },
  ][index];
  const lights = looks.lights
    .map(
      ([x, y, r, colour, opacity]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}" fill-opacity="${opacity}"/>`,
    )
    .join('');
  return svg(
    1600,
    900,
    `<defs>
  <linearGradient id="${id}-base" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${looks.base[0]}"/><stop offset="1" stop-color="${looks.base[1]}"/></linearGradient>
  <linearGradient id="${id}-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.6" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.4"/></linearGradient>
  <filter id="${id}-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="110"/></filter>
  <filter id="${id}-grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0"/></filter>
  <radialGradient id="${id}-fade" cx="0.72" cy="0.42" r="0.55"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="${id}-mask"><rect width="1600" height="900" fill="url(#${id}-fade)"/></mask>
</defs>
<rect width="1600" height="900" fill="url(#${id}-base)"/>
<g filter="url(#${id}-soft)">${lights}</g>
<g mask="url(#${id}-mask)" fill="none" stroke="#fff" stroke-linecap="round">${looks.motif}</g>
<rect width="1600" height="900" fill="url(#${id}-left)"/>
<rect width="1600" height="900" fill="url(#${id}-foot)"/>
<rect width="1600" height="900" filter="url(#${id}-grain)"/>`,
    'An abstract backdrop of soft light in the site colours',
  );
}

/** Nested outlines of a rugby ball, tilted, fading outwards. */
function ballOutline() {
  return (
    Array.from({ length: 9 }, (_, i) => {
      const rx = 180 + i * 62;
      const ry = 104 + i * 36;
      return `<ellipse cx="1150" cy="400" rx="${rx}" ry="${ry}" transform="rotate(-24 1150 400)" stroke-opacity="${(0.22 - i * 0.02).toFixed(2)}" stroke-width="${i === 0 ? 3 : 1.5}"/>`;
    }).join('') +
    // The seam and its stitches on the innermost ball.
    `<path d="M985 474 Q1150 400 1315 326" transform="rotate(0)" stroke-opacity="0.25" stroke-width="3"/>` +
    Array.from({ length: 6 }, (_, i) => {
      const t = (i + 1) / 7;
      const x = 985 + 330 * t;
      const y = 474 - 148 * t - Math.sin(Math.PI * t) * 37;
      return `<path d="M${(x - 9).toFixed(0)} ${(y - 20).toFixed(0)} L ${(x + 9).toFixed(0)} ${(y + 20).toFixed(0)}" stroke-opacity="0.25" stroke-width="3"/>`;
    }).join('')
  );
}

/** Contour lines, like the lie of a pitch from above. */
function contours() {
  return Array.from({ length: 16 }, (_, k) => {
    const base = 50 + k * 44;
    const points = Array.from({ length: 121 }, (_, n) => {
      const a = (n / 120) * Math.PI * 2;
      const r =
        base *
        (1 +
          0.13 * Math.sin(3 * a + k * 0.45) +
          0.06 * Math.sin(5 * a - k * 0.8));
      return `${(1180 + Math.cos(a) * r * 1.4).toFixed(1)} ${(380 + Math.sin(a) * r).toFixed(1)}`;
    });
    return `<path d="M${points.join(' L')}Z" stroke-opacity="${(0.2 - k * 0.009).toFixed(3)}" stroke-width="1.5"/>`;
  }).join('');
}

/** A jersey's hoops, bent across the frame. */
function hoops() {
  return Array.from({ length: 11 }, (_, i) => {
    const y = 20 + i * 80;
    return `<path d="M520 ${y + 160} C 900 ${y + 40}, 1250 ${y + 120}, 1700 ${y - 40}" stroke-opacity="${i % 2 ? 0.07 : 0.18}" stroke-width="${i % 2 ? 26 : 2}"/>`;
  }).join('');
}

mkdirSync(OUT, { recursive: true });
const files: Record<string, string> = {
  'architecture.svg': architecture,
  'component-model.svg': componentModel,
  'publish-flow.svg': publishFlow,
  'page-tree.svg': pageTree,
  'themes.svg': themes,
  'add-component.svg': addComponent,
  ...Object.fromEntries(
    Object.entries(covers).map(([name, body]) => [`cover-${name}.svg`, body]),
  ),
  'hero-1.svg': hero(0),
  'hero-2.svg': hero(1),
  'hero-3.svg': hero(2),
};
for (const [name, body] of Object.entries(files))
  writeFileSync(path.join(OUT, name), body);
console.log(`Wrote ${Object.keys(files).length} pictures to public/showcase.`);
