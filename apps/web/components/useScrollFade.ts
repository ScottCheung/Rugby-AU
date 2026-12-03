'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';

/**
 * Opacity along a fade, from the edge in: an ease, not a straight ramp.
 * A straight ramp reads as a band of wash laid over the content; easing
 * it (slow at the edge, slow again as it meets the content) lets the
 * content dissolve.
 */
const EASE: [at: number, alpha: number][] = [
  [0, 0],
  [0.15, 0.04],
  [0.3, 0.14],
  [0.45, 0.32],
  [0.6, 0.54],
  [0.75, 0.76],
  [0.9, 0.93],
  [1, 1],
];
const stops = (length: string, fromEnd: boolean) =>
  (fromEnd ? [...EASE].reverse() : EASE).map(([at, alpha]) => {
    const offset = `calc(${length} * ${at})`;
    return `rgb(0 0 0 / ${alpha}) ${fromEnd ? `calc(100% - ${offset})` : offset}`;
  });
const EASED_MASK = [
  ...stops('var(--fade-start)', false),
  ...stops('var(--fade-end)', true),
].join(', ');

/**
 * A scroller without a scrollbar: the edge that has more to scroll to
 * fades out, the edge you are at stays crisp, and a scroller that fits
 * has no fade at all. Ported from scott-ui's ScrollableContainer. Shared by the
 * manager's panels and the site's carousel.
 *
 *   const fade = useScrollFade<HTMLDivElement>('y');
 *   <div ref={fade.attach} className={`overflow-y-auto ${fade.className}`} style={fade.style}>
 *
 * `.scroll-fade` (app/manager/manager.css) hides the scrollbar and stops
 * the scroll from chaining into the page behind.
 */
export function useScrollFade<T extends HTMLElement>(
  axis: 'x' | 'y' = 'y',
  size = 28,
) {
  // A state, not a ref object: the scroller may mount after the hook does.
  const [element, setElement] = useState<T | null>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const update = useCallback(() => {
    if (!element) return;
    const [offset, room, view] =
      axis === 'y'
        ? [element.scrollTop, element.scrollHeight, element.clientHeight]
        : [element.scrollLeft, element.scrollWidth, element.clientWidth];
    const next = { start: offset <= 4, end: offset + view >= room - 4 };
    setEdge((current) =>
      current.start === next.start && current.end === next.end ? current : next,
    );
  }, [element, axis]);

  useEffect(() => {
    if (!element) return;
    // (The observer reports once as it starts, which sets the first state.)
    element.addEventListener('scroll', update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(element);
    // Content added or removed changes how far it scrolls.
    const mutation = new MutationObserver(update);
    mutation.observe(element, { childList: true, subtree: true });
    return () => {
      element.removeEventListener('scroll', update);
      resize.disconnect();
      mutation.disconnect();
    };
  }, [element, update]);

  // Each edge's fade length lives in a registered custom property
  // (--fade-start, --fade-end: app/globals.css), so it eases in as the
  // edge gets more to scroll and out as you reach it, instead of a mask
  // that snaps on and off.
  const direction = axis === 'y' ? 'to bottom' : 'to right';
  const style = {
    '--fade-start': edge.start ? '0px' : `${size}px`,
    '--fade-end': edge.end ? '0px' : `${size}px`,
    maskImage: `linear-gradient(${direction}, ${EASED_MASK})`,
    WebkitMaskImage: `linear-gradient(${direction}, ${EASED_MASK})`,
    transition: '--fade-start 0.3s ease, --fade-end 0.3s ease',
  } as CSSProperties;

  return { attach: setElement, className: 'scroll-fade', style };
}
