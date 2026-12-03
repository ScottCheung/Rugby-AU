'use client';

import { Check, Copy } from 'lucide-react';
import { useState, type ReactNode } from 'react';

/**
 * DEV ONLY. The small pieces the developer docs are written with: a page
 * heading, a numbered step with the file it changes, a code sample and a
 * note. Styled with the manager's own --ui-* tokens.
 */

export function DocHeader({
  overline,
  title,
  children,
}: {
  overline: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-2">
      <span className="sc-ui-overline">{overline}</span>
      <h1 className="m-0 flex flex-wrap items-center gap-3 text-3xl font-bold tracking-tight">
        {title}
      </h1>
      {children && (
        <p className="m-0 max-w-2xl text-[15px] leading-relaxed text-[var(--ui-muted)]">
          {children}
        </p>
      )}
    </header>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="m-0 text-lg font-bold">{children}</h2>;
}

/** A path inside apps/web, with a copy button. */
export function FilePath({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--ui-bg-secondary)] py-1 pr-1 pl-3 align-middle">
      <code className="truncate text-[13px]">{path}</code>
      <button
        type="button"
        title="Copy path"
        aria-label={`Copy ${path}`}
        onClick={() => {
          void navigator.clipboard.writeText(`apps/web/${path}`);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }}
        className="grid size-6 shrink-0 place-items-center rounded-full text-[var(--ui-muted)] transition-colors hover:bg-[var(--ui-surface)] hover:text-[var(--ui-fg)]"
      >
        {copied ? (
          <Check className="size-3.5 text-[var(--ui-primary)]" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </span>
  );
}

export function Code({ children }: { children: string }) {
  return (
    <pre className="m-0 overflow-x-auto rounded-2xl bg-[var(--ui-bg-secondary)] p-4 text-[13px] leading-relaxed">
      <code>{children.trim()}</code>
    </pre>
  );
}

/** One numbered step: what to do, in which file, and a sample. */
export function Step({
  n,
  title,
  file,
  optional,
  children,
}: {
  n: number;
  title: ReactNode;
  file?: string;
  optional?: boolean;
  children?: ReactNode;
}) {
  return (
    <li className="group relative flex gap-4 pb-8 last:pb-0">
      {/* The line joining the steps. */}
      <span
        aria-hidden
        className="absolute top-10 bottom-2 left-[15px] w-0.5 rounded-full bg-[var(--ui-bg-secondary)] group-last:hidden"
      />
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[image:var(--ui-primary-gradient)] text-sm font-bold text-[var(--ui-on-primary)]">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="m-0 text-base font-bold">{title}</h3>
          {optional && (
            <span className="rounded-full bg-[var(--ui-glass)] px-2 py-0.5 text-xs font-semibold text-[var(--ui-muted)]">
              Optional
            </span>
          )}
        </div>
        {file && <FilePath path={file} />}
        {children && (
          <div className="flex flex-col gap-3 text-[15px] leading-relaxed [&_p]:m-0">
            {children}
          </div>
        )}
      </div>
    </li>
  );
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="m-0 flex list-none flex-col p-0">{children}</ol>;
}

export function Note({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside className="flex flex-col gap-1 rounded-2xl border border-[var(--ui-bg-secondary)] bg-[var(--ui-surface)] p-4 text-sm leading-relaxed">
      {title && <strong>{title}</strong>}
      <div className="text-[var(--ui-muted)] [&_p]:m-0">{children}</div>
    </aside>
  );
}

/** A two-column reference table: term and meaning. */
export function Table({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-[var(--ui-surface)]">
      <table className="w-full border-collapse text-left text-sm">
        <tbody>
          {rows.map(([term, meaning], index) => (
            <tr
              key={index}
              className="border-t border-[var(--ui-bg-secondary)] align-top first:border-t-0"
            >
              <td className="w-2/5 px-4 py-3 font-medium">{term}</td>
              <td className="px-4 py-3 text-[var(--ui-muted)]">{meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One question and its answer, closed until opened. */
export function QA({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="group rounded-2xl bg-[var(--ui-surface)] open:shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
      <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--ui-bg-secondary)] text-xs font-bold text-[var(--ui-muted)] transition-transform group-open:rotate-90">
          ›
        </span>
        <span className="font-bold">{q}</span>
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-5 pl-13 text-[15px] leading-relaxed [&_p]:m-0">
        {children}
      </div>
    </details>
  );
}
