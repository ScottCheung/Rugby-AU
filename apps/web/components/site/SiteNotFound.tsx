import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/primitives/Button';
import { Container } from '@/components/primitives/Container';
import { resolveHref } from '@/lib/links';
import type { PageSuggestion, Suggestions } from '@/lib/render/suggestPages';

/**
 * A site's own 404, inside its header and footer and in its theme: says
 * what was not found, offers the page the visitor most likely meant, and
 * a few of the site's pages to carry on from. No hooks: server-rendered.
 */
export function SiteNotFound({
  siteSlug,
  siteName,
  askedPath,
  suggestions,
}: {
  siteSlug: string;
  siteName: string;
  /** The address asked for, on the site ("/contcat"). */
  askedPath: string;
  suggestions: Suggestions;
}) {
  const href = (path: string) => resolveHref(path, siteSlug) ?? '#';
  const { likely, pages } = suggestions;

  return (
    <Container className="flex flex-col gap-site-md py-site-md">
      {/* One left edge for everything: words, the likely page, the cards. */}
      <section className="flex max-w-2xl flex-col items-start gap-site-xs">
        <p className="m-0 text-sm font-semibold tracking-[0.12em] text-muted-text uppercase">
          <span className="text-brand">404</span> · Page not found
        </p>
        {/* The page's one h1, at a Section heading's size. */}
        <h1 className="site-heading m-0 text-3xl leading-[1.15] font-bold @xl/page:text-4xl">
          That one went wide of the posts.
        </h1>
        <p className="m-0 text-muted-text">
          There is no page at{' '}
          <span className="font-semibold break-all text-text">{askedPath}</span>{' '}
          on {siteName}. It may have moved, or the link may be out of date.
        </p>
        <div className="pt-site-xs">
          <Button href={href('/')}>Back to the home page</Button>
        </div>
      </section>

      {likely && (
        <section className="flex flex-col gap-site-xs">
          <h2 className="m-0 font-site text-sm font-semibold tracking-[0.12em] text-muted-text uppercase">
            Did you mean
          </h2>
          <SuggestionCard page={likely} href={href(likely.path)} featured />
        </section>
      )}

      {pages.length > 0 && (
        <section className="flex flex-col gap-site-xs">
          <h2 className="m-0 font-site text-sm font-semibold tracking-[0.12em] text-muted-text uppercase">
            {likely ? 'Or try one of these' : 'Try one of these'}
          </h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 @2xl/page:grid-cols-2 @4xl/page:grid-cols-3">
            {pages.map((page) => (
              <li key={page.id} className="flex">
                <SuggestionCard page={page} href={href(page.path)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}

/**
 * A page to go to: its title and description on a soft tint, no border,
 * no shadow. The likely page is tinted with the brand colour.
 */
function SuggestionCard({
  page,
  href,
  featured = false,
}: {
  page: PageSuggestion;
  href: string;
  featured?: boolean;
}) {
  return (
    <a
      href={href}
      className={`group flex w-full items-start gap-4 rounded-[var(--radius-card)] p-[var(--pad-card)] text-text no-underline transition-colors ${
        featured
          ? 'bg-[color-mix(in_oklch,var(--color-brand)_8%,var(--color-background))] hover:bg-[color-mix(in_oklch,var(--color-brand)_13%,var(--color-background))]'
          : 'bg-[color-mix(in_oklch,var(--color-text)_4%,var(--color-background))] hover:bg-[color-mix(in_oklch,var(--color-text)_8%,var(--color-background))]'
      }`}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="site-heading text-base leading-snug font-semibold">
          {page.title}
        </span>
        {page.description && (
          <span className="line-clamp-2 text-[0.9375rem] leading-relaxed text-muted-text">
            {page.description}
          </span>
        )}
      </span>
      <ArrowRight
        aria-hidden
        className="mt-0.5 size-4 shrink-0 text-muted-text transition group-hover:translate-x-0.5 group-hover:text-brand"
      />
    </a>
  );
}
