'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Where you are in a row of slides or pages, and the way to move: shared
 * by the slider (one item at a time, over its slides) and the carousel
 * (pages of a strip, under it). Neither knows how the other moves; each
 * passes its count, where it is and how to go somewhere.
 *
 *   pill     arrows either side of the dots; the current dot is a dash
 *   dots     the dots alone
 *   bars     a bar per page; the slider fills the current one as time runs
 *   numbers  arrows either side of "01 — 03"
 *
 * Every look has a button per page or arrows, so each works by keyboard.
 */
export type IndicatorLook = 'pill' | 'dots' | 'bars' | 'numbers';
export type IndicatorTheme = 'primary' | 'secondary' | 'glass' | 'none';
export type IndicatorPosition = 'left' | 'center' | 'right';

/**
 * What the indicator sits on: a slide's photo (`media`), or the page
 * itself under a carousel (`page`). Glass and None read differently on
 * each: white over a photo, the page's own ink under a strip.
 */
export type IndicatorSurface = 'media' | 'page';

type Theme = { plate: string; hover: string };

/** The plate behind the marks and their ink, named like a Section background. */
const themes: Record<IndicatorSurface, Record<IndicatorTheme, Theme>> = {
  media: {
    primary: {
      plate: 'bg-brand text-brand-contrast',
      hover: 'hover:bg-white/15',
    },
    secondary: {
      plate: 'bg-surface-light text-brand',
      hover: 'hover:bg-brand/10',
    },
    glass: {
      plate: 'bg-white/15 text-white backdrop-blur-xl',
      hover: 'hover:bg-white/15',
    },
    // Marks straight on a photo: a soft shadow keeps white legible on it.
    none: {
      plate: 'text-white [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.5))]',
      hover: 'hover:bg-white/15',
    },
  },
  page: {
    primary: {
      plate: 'bg-brand text-brand-contrast',
      hover: 'hover:bg-white/15',
    },
    secondary: {
      plate: 'bg-surface-light text-brand',
      hover: 'hover:bg-brand/10',
    },
    glass: {
      plate: 'bg-current/10 backdrop-blur-xl',
      hover: 'hover:bg-current/10',
    },
    none: { plate: '', hover: 'hover:bg-current/10' },
  },
};

export const indicatorPositions: Record<IndicatorPosition, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

export function Indicator({
  look,
  theme,
  surface,
  count,
  current,
  go,
  running = false,
  canPrevious = true,
  canNext = true,
}: {
  look: IndicatorLook;
  theme: IndicatorTheme;
  surface: IndicatorSurface;
  count: number;
  current: number;
  /** Go to a page; the arrows ask for current ± 1 (the owner may wrap). */
  go: (index: number) => void;
  /** The slider is moving on by itself: the current bar fills as time runs. */
  running?: boolean;
  /** At an end that does not wrap, its arrow is off. */
  canPrevious?: boolean;
  canNext?: boolean;
}) {
  const colours = themes[surface][theme];
  const bare = theme === 'none';
  const arrow = (side: 'prev' | 'next') => {
    const enabled = side === 'prev' ? canPrevious : canNext;
    return (
      <button
        type="button"
        aria-label={side === 'prev' ? 'Previous' : 'Next'}
        disabled={!enabled}
        onClick={() => go(side === 'prev' ? current - 1 : current + 1)}
        className={`grid size-9 cursor-pointer place-items-center rounded-full transition-[background-color,opacity,scale] active:scale-90 disabled:pointer-events-none disabled:opacity-30 ${colours.hover}`}
      >
        {side === 'prev' ? (
          <ChevronLeft className="size-[1.1rem]" strokeWidth={2.25} />
        ) : (
          <ChevronRight className="size-[1.1rem]" strokeWidth={2.25} />
        )}
      </button>
    );
  };
  const label = (dot: number) => `Show ${dot + 1} of ${count}`;
  const pages = Array.from({ length: count }, (_, index) => index);
  const dots = (size: 'sm' | 'md') =>
    pages.map((dot) => (
      // A larger hit area than the dot it holds.
      <button
        key={dot}
        type="button"
        aria-label={label(dot)}
        aria-current={dot === current || undefined}
        onClick={() => go(dot)}
        className="group grid h-6 cursor-pointer place-items-center"
      >
        <span
          className={`block rounded-full bg-current transition-all duration-300 ${
            size === 'sm' ? 'h-1.5' : 'h-2'
          } ${
            dot === current
              ? size === 'sm'
                ? 'w-5'
                : 'w-6'
              : `${size === 'sm' ? 'w-1.5' : 'w-2'} opacity-40 group-hover:opacity-75`
          }`}
        />
      </button>
    ));
  const pad = (padded: string) => (bare ? '' : padded);
  const plate = `pointer-events-auto flex items-center rounded-full ${colours.plate}`;
  const two = (value: number) => String(value).padStart(2, '0');

  switch (look) {
    case 'dots':
      return (
        <div className={`${plate} gap-2 ${pad('px-3.5 py-1.5')}`}>
          {dots('md')}
        </div>
      );
    case 'bars':
      return (
        <div className={`${plate} gap-1.5 ${pad('px-4 py-1.5')}`}>
          {pages.map((bar) => (
            <button
              key={bar}
              type="button"
              aria-label={label(bar)}
              aria-current={bar === current || undefined}
              onClick={() => go(bar)}
              className="group grid h-6 w-9 cursor-pointer place-items-center @md:w-12"
            >
              <span className="relative block h-[3px] w-full overflow-hidden rounded-full">
                <span className="absolute inset-0 bg-current opacity-30 transition-opacity group-hover:opacity-50" />
                {bar < current && (
                  <span className="absolute inset-0 bg-current" />
                )}
                {bar === current && (
                  <span
                    // A new element per page (and per resume), so the
                    // fill starts again from empty.
                    key={`${current}-${running}`}
                    className={`absolute inset-0 origin-left bg-current ${running ? 'slider-fill' : ''}`}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      );
    case 'numbers':
      return (
        <div className={`${plate} gap-0.5 ${pad('p-1')}`}>
          {arrow('prev')}
          <span
            aria-live="polite"
            className="flex items-center gap-2 px-1.5 text-sm font-semibold tabular-nums"
          >
            {two(current + 1)}
            <span aria-hidden className="h-px w-5 bg-current opacity-40" />
            <span className="opacity-55">{two(count)}</span>
          </span>
          {arrow('next')}
        </div>
      );
    default:
      return (
        <div className={`${plate} gap-0.5 ${pad('p-1')}`}>
          {arrow('prev')}
          <div className="flex items-center gap-1.5 px-1">{dots('sm')}</div>
          {arrow('next')}
        </div>
      );
  }
}
