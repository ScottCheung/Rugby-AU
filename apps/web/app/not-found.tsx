import Link from 'next/link';
import { headers } from 'next/headers';
import { SiteNotFound } from '@/components/site/SiteNotFound';
import { SitePage } from '@/components/site/SitePage';
import { listPublishedPages } from '@/lib/db/pages';
import { getSiteBySlug } from '@/lib/db/sites';
import { SITE_PATH_HEADER } from '@/lib/paths';
import { siteMenu } from '@/lib/render/pageData';
import { suggestPages } from '@/lib/render/suggestPages';
import { defaultTheme } from '@/lib/theme/defaultTheme';
import { resolveTheme } from '@/lib/theme/resolveTheme';
import { themeToCssVars } from '@/lib/theme/themeToCssVars';

/**
 * Any 404. Under /sites/<site>/ (the proxy passes the address on), it is
 * that site's own 404: its header, footer and theme, with pages of the
 * site to go to instead. Anywhere else, a plain page back to the manager.
 */
export default async function NotFound() {
  const asked = (await headers()).get(SITE_PATH_HEADER) ?? '';
  const [, sites, slug, ...rest] = asked.split('/');
  const site = sites === 'sites' && slug ? await getSiteBySlug(slug) : null;
  if (!site) return <PlainNotFound />;

  const askedPath = `/${rest.map(decode).join('/')}`;
  const pages = await listPublishedPages(site.slug);
  const dev = process.env.NODE_ENV === 'development';

  return (
    <>
      <title>{`Page not found | ${site.name}`}</title>
      <SitePage
        site={site}
        themeVars={themeToCssVars(resolveTheme(defaultTheme, site.theme))}
        title="Page not found"
        path={askedPath}
        menu={siteMenu(pages, site.menuOrder)}
        managerHref={dev ? '/manager' : undefined}
      >
        <SiteNotFound
          siteSlug={site.slug}
          siteName={site.name}
          askedPath={askedPath}
          suggestions={suggestPages(pages, askedPath)}
        />
      </SitePage>
    </>
  );
}

/** A segment as typed; a malformed escape is shown as it came. */
function decode(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function PlainNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="flex w-full max-w-md flex-col items-start gap-4 rounded-3xl bg-white p-8">
        <p className="m-0 bg-gradient-to-br from-emerald-700 to-slate-900 bg-clip-text text-7xl leading-none font-bold tracking-tight text-transparent">
          404
        </p>
        <h1 className="m-0 text-2xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="m-0 text-slate-600">
          There is no page at this address. It may have moved, or the link may
          be out of date.
        </p>
        <Link
          href="/manager"
          className="mt-2 inline-flex items-center rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
        >
          Go to the site manager
        </Link>
      </div>
    </main>
  );
}
