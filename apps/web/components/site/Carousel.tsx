'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { useScrollFade } from '@/components/useScrollFade';
import {
  Indicator,
  indicatorPositions,
  type IndicatorLook,
  type IndicatorPosition,
  type IndicatorTheme,
} from './Indicator';
import { useDragScroll } from './useDragScroll';

/** The carousel's own look, besides the slider's: a draggable scrollbar. */
export type CarouselIndicator = 'scrollbar' | IndicatorLook;

/** Fade at an edge that has more to scroll to, in pixels. */
const FADE_PX = 88;

/**
 * A horizontal strip that scrolls with touch, trackpad, a mouse drag, the
 * buttons or its indicator. Dragging (the strip or the scrollbar's thumb)
 * follows the pointer exactly; buttons, dots and a click on the scrollbar
 * glide there. An edge with more to scroll to fades out, and its button is
 * on; at an end the edge is crisp and the button off. The indicator is the
 * slider's (Indicator.tsx), counting pages of cards, or a scrollbar.
 * Items stretch to the tallest one, so cards of different heights line
 * up. The cards themselves stay server-rendered; only this strip needs
 * JavaScript.
 */
export function Carousel({
  label,
  indicator = 'scrollbar',
  theme = 'none',
  position = 'right',
  children,
}: {
  label: string;
  indicator?: CarouselIndicator;
  theme?: IndicatorTheme;
  position?: IndicatorPosition;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement | null>(null);
  const trackId = useId();
  const thumb = useRef<HTMLSpanElement>(null);
  const fade = useScrollFade<HTMLDivElement>('x', FADE_PX);
  // Where each page starts (scrollLeft), the page in view, and whether it
  // fits at all. The thumb itself is moved straight from the scroll
  // handler, not through state, so it never lags behind the strip.
  const [pages, setPages] = useState<number[]>([0]);
  const [view, setView] = useState({
    fits: true,
    page: 0,
    atStart: true,
    atEnd: true,
  });
  // How far the page column is from each screen edge, when this strip may
  // reach them: the strip then spans the whole width and its padding puts
  // the first and last card back in line with the text.
  const [bleed, setBleed] = useState<{
    left: number;
    right: number;
    inset: { left: number; right: number };
  } | null>(null);

  /** Page starts: a page is as many whole cards as fit, the last ends at the end. */
  const paginate = useCallback(() => {
    const element = track.current;
    if (!element) return [0];
    const max = element.scrollWidth - element.clientWidth;
    if (max <= 1) return [0];
    const style = getComputedStyle(element);
    const padStart = parseFloat(style.paddingLeft) || 0;
    const padEnd = parseFloat(style.paddingRight) || 0;
    const cells = Array.from(element.children) as HTMLElement[];
    if (cells.length === 0) return [0];
    const gap = parseFloat(style.columnGap) || 0;
    const room = element.clientWidth - padStart - padEnd;
    const perPage = Math.max(
      1,
      Math.floor((room + gap) / (cells[0].offsetWidth + gap)),
    );
    const starts: number[] = [];
    for (let index = 0; index < cells.length; index += perPage) {
      const left = cells[index].offsetLeft - padStart;
      if (left >= max - 1) break;
      starts.push(Math.max(0, left));
    }
    starts.push(max);
    return starts;
  }, []);

  /** Thumb and page from where the strip is now: on every scroll frame. */
  const follow = useCallback((starts: number[]) => {
    const element = track.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    const size =
      element.scrollWidth > 0 ? element.clientWidth / element.scrollWidth : 1;
    const offset = max > 1 ? element.scrollLeft / max : 0;
    if (thumb.current) {
      thumb.current.style.width = `${size * 100}%`;
      thumb.current.style.left = `${offset * (1 - size) * 100}%`;
    }
    let page = 0;
    starts.forEach((start, index) => {
      if (
        Math.abs(start - element.scrollLeft) <
        Math.abs(starts[page] - element.scrollLeft)
      )
        page = index;
    });
    const next = {
      fits: max <= 1,
      page,
      atStart: element.scrollLeft <= 1,
      atEnd: element.scrollLeft >= max - 1,
    };
    setView((current) =>
      current.fits === next.fits &&
      current.page === next.page &&
      current.atStart === next.atStart &&
      current.atEnd === next.atEnd
        ? current
        : next,
    );
  }, []);

  const measure = useCallback(() => {
    const starts = paginate();
    setPages((current) =>
      current.length === starts.length &&
      current.every((v, i) => v === starts[i])
        ? current
        : starts,
    );
    follow(starts);
  }, [paginate, follow]);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const place = () => {
      const column = element.closest('[data-bleed]');
      if (!column) return setBleed(null);
      // "padded": the Section's content already spans the width with the
      // page's side padding, so that padding is the inset.
      const padded = column.getAttribute('data-bleed') === 'padded';
      const box = column.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const left = Math.max(0, Math.round(box.left));
      const right = Math.max(0, Math.round(width - box.right));
      // Where the text above sits: the page column (72rem, centred) plus
      // its side padding (Container's px-site-sm, the page gutter). An
      // edge-to-edge Section's body starts at the edge.
      const pageInset =
        Math.max(0, (width - Math.min(width, 1152)) / 2) + gutter(element);
      setBleed({
        left,
        right,
        inset: {
          left: Math.round(padded ? left : Math.max(left, pageInset)),
          right: Math.round(padded ? right : Math.max(right, pageInset)),
        },
      });
    };
    place();
    measure();
    const observer = new ResizeObserver(() => {
      place();
      measure();
    });
    observer.observe(element);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [measure]);

  /** Glide to a page (buttons, dots, the keyboard). */
  const go = (page: number) => {
    const target = pages[Math.max(0, Math.min(pages.length - 1, page))];
    track.current?.scrollTo({ left: target, behavior: 'smooth' });
  };

  // The strip drags with a mouse, freely (touch snaps, see the CSS).
  const { handlers } = useDragScroll(track);

  // ------------------------------------------------------------ scrollbar
  const rail = useRef<HTMLDivElement>(null);
  const grab = useRef<{ x: number; left: number; perPx: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const onRailDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const element = track.current;
    const bar = rail.current;
    if (!element || !bar || event.button !== 0) return;
    const max = element.scrollWidth - element.clientWidth;
    const size = element.clientWidth / element.scrollWidth;
    const width = bar.getBoundingClientRect().width;
    const travel = width * (1 - size);
    if (travel <= 0) return;
    if (event.target !== thumb.current) {
      // A click on the rail: glide so the thumb is centred there.
      const x = event.clientX - bar.getBoundingClientRect().left;
      const ratio = (x - (width * size) / 2) / travel;
      element.scrollTo({
        left: Math.max(0, Math.min(1, ratio)) * max,
        behavior: 'smooth',
      });
      return;
    }
    // The thumb: it follows the pointer exactly.
    event.preventDefault();
    bar.setPointerCapture(event.pointerId);
    grab.current = {
      x: event.clientX,
      left: element.scrollLeft,
      perPx: max / travel,
    };
    setGrabbing(true);
  };
  const onRailMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const from = grab.current;
    if (!from) return;
    track.current?.scrollTo({
      left: from.left + (event.clientX - from.x) * from.perPx,
      behavior: 'instant',
    });
  };
  const onRailUp = () => {
    grab.current = null;
    setGrabbing(false);
  };

  const trackStyle = {
    ...(bleed
      ? {
          marginInline: `${-bleed.left}px ${-bleed.right}px`,
          paddingInline: `${bleed.inset.left}px ${bleed.inset.right}px`,
          scrollPaddingInline: `${bleed.inset.left}px ${bleed.inset.right}px`,
        }
      : undefined),
    ...fade.style,
  };
  const previous = (
    <ArrowButton
      label="Previous"
      disabled={view.atStart}
      onClick={() => go(view.page - 1)}
    >
      <ChevronLeft className="size-4" />
    </ArrowButton>
  );
  const next = (
    <ArrowButton
      label="Next"
      disabled={view.atEnd}
      onClick={() => go(view.page + 1)}
    >
      <ChevronRight className="size-4" />
    </ArrowButton>
  );

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div
        ref={(node) => {
          track.current = node;
          fade.attach(node);
        }}
        id={trackId}
        onScroll={() => follow(pages)}
        {...handlers}
        className="carousel-track"
        style={trackStyle}
      >
        {children}
      </div>
      {!view.fits && (
        <div
          className={`mt-site-md flex items-center gap-site-sm ${
            indicator === 'scrollbar' ? '' : indicatorPositions[position]
          }`}
          // In line with the text above, even when the strip reaches the edges.
          style={
            bleed
              ? {
                  paddingInline: `${bleed.inset.left - bleed.left}px ${bleed.inset.right - bleed.right}px`,
                }
              : undefined
          }
        >
          {indicator === 'scrollbar' ? (
            <>
              {/* The thumb is as wide as the part of the strip on screen;
                  drag it, or click the rail to glide there. */}
              <div
                ref={rail}
                role="scrollbar"
                aria-controls={trackId}
                aria-orientation="horizontal"
                aria-valuemin={0}
                aria-valuemax={Math.max(0, pages.length - 1)}
                aria-valuenow={view.page}
                aria-label={`${label}: page ${view.page + 1} of ${pages.length}`}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowLeft') go(view.page - 1);
                  if (event.key === 'ArrowRight') go(view.page + 1);
                }}
                onPointerDown={onRailDown}
                onPointerMove={onRailMove}
                onPointerUp={onRailUp}
                onPointerCancel={onRailUp}
                data-grabbing={grabbing || undefined}
                className="carousel-rail group relative flex h-5 touch-none flex-1 cursor-pointer items-center rounded-full outline-offset-2"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 h-1 rounded-full bg-current/15 transition-[height] group-hover:h-1.5 group-data-grabbing:h-1.5"
                />
                <span
                  ref={thumb}
                  aria-hidden
                  className="absolute h-1 cursor-grab rounded-full bg-current/60 transition-[height,background-color] group-hover:h-1.5 group-hover:bg-current/75 group-data-grabbing:h-1.5 group-data-grabbing:cursor-grabbing group-data-grabbing:bg-current/85"
                />
              </div>
              <div className="flex gap-1.5">
                {previous}
                {next}
              </div>
            </>
          ) : (
            <Indicator
              look={indicator}
              theme={theme}
              surface="page"
              count={pages.length}
              current={view.page}
              go={go}
              canPrevious={!view.atStart}
              canNext={!view.atEnd}
            />
          )}
        </div>
      )}
    </div>
  );
}

/** The page gutter (--spacing-site-sm) in pixels, as the site sets it. */
function gutter(element: HTMLElement) {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:absolute;visibility:hidden;width:var(--spacing-site-sm)';
  element.append(probe);
  const size = probe.getBoundingClientRect().width;
  probe.remove();
  return size || 16;
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-full bg-current/10 transition-[background-color,opacity,scale] hover:bg-current/20 active:scale-90 disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}
