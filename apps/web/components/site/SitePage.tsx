import { ArrowUp } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { Container } from '@/components/primitives/Container';
import { SiteLogo } from '@/components/primitives/SiteLogo';
import { resolveHref } from '@/lib/links';
import type { SiteData } from '@/lib/components/blocks/siteData';
import type { ComponentNode, MenuItem, Site } from '@/lib/types';
import { RenderTree } from './RenderTree';
import { SiteMotion } from './Reveal';
import { SiteHeader } from './SiteHeader';

/**
 * One public page: header, components, footer, in the site's theme. The
 * public route and the editor's preview both draw exactly this, so the
 * preview cannot drift from the live site. No data loading here and no
 * hooks, so it renders on the server (public) and in the browser (preview).
 */
export function SitePage({
  site,
  themeVars,
  title,
  path,
  components = [],
  menu,
  data,
  editable = false,
  editHref,
  managerHref,
  children,
}: {
  site: Site;
  /** themeToCssVars(resolveTheme(...)) for this site. */
  themeVars: CSSProperties;
  title: string;
  path: string;
  /** The page's components; not needed when `children` draws the page. */
  components?: ComponentNode[];
  /** The site's top-level pages, "/" first. */
  menu: MenuItem[];
  data?: SiteData;
  /** The editor's preview: components carry their id for click-to-select. */
  editable?: boolean;
  editHref?: string;
  managerHref?: string;
  /** Drawn instead of the components: a page of the site's own (its 404). */
  children?: ReactNode;
}) {
  // An edge-to-edge first Section is a hero: the header floats over it.
  const heroFirst = components[0]?.props.width === 'full-width';
  // Sections bring their own padding, so the last one meets the footer
  // directly (a coloured band runs into it, with no strip of page between).
  // A page drawn otherwise (its 404, an empty page) keeps room at the end.
  const drawsSections = !children && components.length > 0 && !!data;
  const year = new Date().getFullYear();

  return (
    <div
      style={themeVars}
      className="@container/page flex min-h-screen flex-col bg-background font-site text-[1.0625rem] leading-[1.65] text-text"
    >
      <SiteHeader
        siteName={site.name}
        logoUrl={site.logoUrl}
        homeHref={`/sites/${site.slug}`}
        editHref={editHref}
        managerHref={managerHref}
        overlay={heroFirst}
        button={
          site.headerButton && {
            label: site.headerButton.label,
            href: resolveHref(site.headerButton.href, site.slug) ?? '#',
          }
        }
        chrome={editable}
        links={menu.map((item) => ({
          id: item.id,
          href: resolveHref(item.path, site.slug) ?? '#',
          label: item.title,
          current: item.path === path,
        }))}
      />
      {!heroFirst && <div aria-hidden className="h-16 md:h-[72px]" />}

      {/* No page-wide container: each block decides its width (RenderTree). */}
      <main
        className={`flex flex-1 flex-col ${drawsSections ? '' : 'pb-site-lg'} ${
          heroFirst ? '' : 'pt-site-lg'
        }`}
      >
        {!children && <h1 className="sr-only">{title}</h1>}
        {children ? (
          children
        ) : components.length > 0 && data ? (
          <>
            {/* Without JavaScript, entrance animations never run: show it all. */}
            <noscript>
              <style>{`main [style*="opacity:0"]{opacity:1!important;filter:none!important;transform:none!important}`}</style>
            </noscript>
            <SiteMotion>
              <RenderTree
                nodes={components}
                siteSlug={site.slug}
                data={data}
                editable={editable}
              />
            </SiteMotion>
          </>
        ) : (
          <Container>
            <p className="text-muted-text">This page has no content yet.</p>
          </Container>
        )}
      </main>

      <footer
        data-site-chrome={editable || undefined}
        className="surface-strong bg-brand text-sm text-brand-contrast"
      >
        <Container className="grid gap-site-md py-site-lg @3xl/page:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex max-w-sm flex-col items-start gap-site-sm">
            <a
              href={`/sites/${site.slug}`}
              className="site-heading flex items-center gap-3 text-xl font-bold"
            >
              <SiteLogo src={site.logoUrl} name={site.name} size="sm" />
              {site.name}
            </a>
            {site.tagline && (
              <p className="m-0 text-base leading-relaxed opacity-75">
                {site.tagline}
              </p>
            )}
            {site.headerButton && (
              <a
                href={resolveHref(site.headerButton.href, site.slug) ?? '#'}
                className="mt-1 inline-flex items-center rounded-site bg-brand-contrast px-4 py-2 text-sm font-semibold text-brand transition-opacity hover:opacity-90"
              >
                {site.headerButton.label}
              </a>
            )}
          </div>
          <FooterLinks
            label="Explore"
            links={menu.map((item) => ({
              key: item.id,
              href: resolveHref(item.path, site.slug) ?? '#',
              label: item.title,
            }))}
            columns={menu.length > 5 ? 2 : 1}
          />
          {site.footerLinks && site.footerLinks.length > 0 && (
            <FooterLinks
              label="More"
              links={site.footerLinks.map((link) => ({
                key: `${link.label}${link.href}`,
                href: resolveHref(link.href, site.slug) ?? '#',
                label: link.label,
              }))}
            />
          )}
        </Container>
        {/* A darker band, not a rule, sets the small print apart. */}
        <div className="bg-black/15">
          <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-xs">
            <span className="opacity-70">
              © {year} {site.name}. A demo site with sample content.
            </span>
            <a
              href="#"
              className="inline-flex items-center gap-1.5 font-semibold opacity-80 transition-opacity hover:opacity-100"
            >
              Back to top
              <ArrowUp aria-hidden className="size-3.5" />
            </a>
          </Container>
        </div>
      </footer>
    </div>
  );
}

/** A column of footer links under a small label. */
function FooterLinks({
  label,
  links,
  columns = 1,
}: {
  label: string;
  links: { key: string; href: string; label: string }[];
  columns?: 1 | 2;
}) {
  return (
    <nav aria-label={label} className="flex flex-col gap-site-sm">
      <h2 className="m-0 text-xs font-semibold tracking-[0.14em] uppercase opacity-60">
        {label}
      </h2>
      <ul
        className={`m-0 grid list-none gap-x-8 gap-y-2.5 p-0 ${columns === 2 ? 'grid-cols-2' : ''}`}
      >
        {links.map((link) => (
          <li key={link.key}>
            <a
              href={link.href}
              className="text-[0.9375rem] opacity-80 transition-opacity hover:underline hover:underline-offset-4 hover:opacity-100"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
