import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DevDocs } from '@/components/manager/dev/DevDocs';
import { getFixtures } from '@/lib/fixtures/mockApi';

export const metadata: Metadata = { title: 'Developer docs | Site Manager' };
export const dynamic = 'force-dynamic';

/**
 * DEV ONLY. Every block in the component library, drawn with sample items,
 * with its props editable and the files that define and draw it. A 404 in
 * production; the sidebar link is only shown in development too.
 */
export default async function DevComponentsPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  const now = new Date();
  return (
    <DevDocs fixtures={await getFixtures({ now })} now={now.toISOString()} />
  );
}
