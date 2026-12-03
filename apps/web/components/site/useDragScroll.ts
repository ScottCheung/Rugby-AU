'use client';

import {
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';

/** How a drag ended, for the owner to settle the strip (snap, flick). */
export type DragEnd = {
  /** Pixels moved: negative is towards the end. */
  dx: number;
  /** Pixels per millisecond. */
  speed: number;
  /** Where the strip was when the drag began. */
  startLeft: number;
};

/**
 * A mouse drags a sideways scroller as a finger would (touch and trackpads
 * scroll it natively). The strip follows the pointer exactly, with no
 * smoothing, so it feels attached; `onEnd` may then settle it (the slider
 * snaps to a slide). A drag never also follows the link it started on.
 *
 * Spread `handlers` on the scroller; `dragging` is true while it moves.
 */
export function useDragScroll(
  track: RefObject<HTMLElement | null>,
  onEnd?: (end: DragEnd) => void,
) {
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; left: number; t: number } | null>(null);
  const moved = useRef(false);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    const element = track.current;
    if (event.pointerType !== 'mouse' || event.button !== 0 || !element) return;
    start.current = {
      x: event.clientX,
      left: element.scrollLeft,
      t: event.timeStamp,
    };
    moved.current = false;
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const element = track.current;
    const from = start.current;
    if (!element || !from) return;
    const dx = event.clientX - from.x;
    if (!moved.current) {
      // A small wobble is still a click.
      if (Math.abs(dx) < 6) return;
      moved.current = true;
      setDragging(true);
      element.setPointerCapture(event.pointerId);
    }
    element.scrollTo({ left: from.left - dx, behavior: 'instant' });
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const from = start.current;
    start.current = null;
    if (!from || !moved.current) return;
    setDragging(false);
    const dx = event.clientX - from.x;
    onEnd?.({
      dx,
      speed: Math.abs(dx) / Math.max(1, event.timeStamp - from.t),
      startLeft: from.left,
    });
  };
  const onClickCapture = (event: ReactMouseEvent) => {
    if (!moved.current) return;
    event.preventDefault();
    event.stopPropagation();
    moved.current = false;
  };

  return {
    dragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onClickCapture,
      onDragStart: (event: ReactMouseEvent) => event.preventDefault(),
      'data-dragging': dragging || undefined,
    },
  };
}
