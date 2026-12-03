'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import {
  Indicator,
  indicatorPositions,
  type IndicatorLook,
  type IndicatorPosition,
  type IndicatorTheme,
} from '../Indicator';
import { useDragScroll } from '../useDragScroll';
import type { Cell } from './Arrangement';

const INTERVAL_MS = 6000;

/** Visitors who prefer less motion: nothing moves on by itself. */
const STILL = '(prefers-reduced-motion: reduce)';
const prefersStill = () => window.matchMedia(STILL).matches;
const watchMotion = (onChange: () => void) => {
  const query = window.matchMedia(STILL);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/**
 * A carousel that shows one item at a time, with arrows and dots: a hero
 * banner, rotating quotes. The items sit side by side in a flex row that
 * scrolls and snaps, so a finger or trackpad swipes between them natively
 * (and a mouse can drag); the controls and autoplay just scroll the same
 * track. Flex rows stretch, so the slider is as tall as the tallest item
 * and nothing jumps. The first item is server-rendered and visible before
 * JavaScript runs.
 */
/**
 * Room a slide keeps under its content for controls on the left or in the
 * middle, where they would otherwise sit on a hero's caption (HeroItem
 * reads it). On the right they share the row with the caption's button.
 */
const CONTROLS_ROOM = '3.75rem';

export function Slider({
  label,
  autoplay,
  indicator = 'pill',
  theme = 'secondary',
  position = 'right',
  cells,
}: {
  label: string;
  autoplay: boolean;
  indicator?: IndicatorLook;
  theme?: IndicatorTheme;
  position?: IndicatorPosition;
  cells: Cell[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useSyncExternalStore(watchMotion, prefersStill, () => true);
  const count = cells.length;
  const current = count > 0 ? Math.min(index, count - 1) : 0;

  /** Scroll the track to a slide; the scroll handler then sets the index. */
  const go = useCallback(
    (next: number) => {
      const element = track.current;
      if (!element || count === 0) return;
      const target = (next + count) % count;
      element.scrollTo({
        left: target * element.clientWidth,
        behavior: prefersStill() ? 'auto' : 'smooth',
      });
    },
    [count],
  );

  // The current slide follows the scroll position, so a swipe, a trackpad
  // or the controls all end up in the same place.
  const onScroll = () => {
    const element = track.current;
    if (!element || element.clientWidth === 0) return;
    const next = Math.round(element.scrollLeft / element.clientWidth);
    setIndex((previous) => (previous === next ? previous : next));
  };

  // Keep the same slide in view when the track changes width.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width || width === 0) return;
      const slide = Math.round(element.scrollLeft / width);
      width = element.clientWidth;
      element.scrollTo({ left: slide * width });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // A mouse drags the track like a finger would (snapping is off while
  // it moves); then the nearest slide, or the next one after a quick
  // flick, settles into place.
  const { dragging, handlers } = useDragScroll(
    track,
    ({ dx, speed, startLeft }) => {
      const element = track.current;
      if (!element) return;
      const width = element.clientWidth;
      const from = Math.round(startLeft / width);
      const target =
        speed > 0.4 || Math.abs(dx) > width * 0.2
          ? from + (dx < 0 ? 1 : -1)
          : from;
      element.scrollTo({
        left: Math.max(0, Math.min(count - 1, target)) * width,
        behavior: 'smooth',
      });
    },
  );
  // Moving on by itself right now: the bars then fill up as time runs.
  const running = autoplay && !paused && !dragging && !still && count > 1;

  // A fresh timer per slide, so a swipe or click restarts the clock.
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => go(current + 1), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [running, current, go]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') go(current - 1);
        if (event.key === 'ArrowRight') go(current + 1);
      }}
      className="relative"
      style={
        count > 1 && position !== 'right'
          ? ({ '--slider-controls-room': CONTROLS_ROOM } as CSSProperties)
          : undefined
      }
    >
      <div
        ref={track}
        onScroll={onScroll}
        {...handlers}
        className="arrange-slider"
      >
        {cells.map(({ key, mark, node }, slide) => {
          const active = slide === current;
          return (
            <div
              key={key}
              {...mark}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slide + 1} of ${count}`}
              aria-hidden={!active}
              // Hidden slides must not be reachable with the keyboard either.
              inert={!active}
              data-active={active || undefined}
              className="arrange-cell"
            >
              {node}
            </div>
          );
        })}
      </div>
      {count > 1 && (
        // Inside the slides, on the same column and padding as a hero's
        // caption (max-w-6xl, --hero-pad on the side and the bottom), so the
        // controls line up with the content instead of the slide's edge.
        <div
          className="slider-controls pointer-events-none absolute inset-x-0 z-30"
          style={
            {
              '--slider-ms': `${INTERVAL_MS}ms`,
              bottom: 'var(--hero-pad)',
            } as CSSProperties
          }
        >
          <div
            className={`mx-auto flex w-full max-w-6xl ${indicatorPositions[position]}`}
            style={{ paddingInline: 'var(--hero-pad-x, var(--hero-pad))' }}
          >
            <Indicator
              look={indicator}
              theme={theme}
              surface="media"
              running={running}
              count={count}
              current={current}
              go={go}
            />
          </div>
        </div>
      )}
    </div>
  );
}
