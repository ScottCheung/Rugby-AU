'use client';

import { type ReactNode, useEffect, useRef } from 'react';

/**
 * An "Auto per row" grid whose last row, when it is short, sits in the
 * middle instead of at the left: five items three to a row read 3 + 2,
 * with the two centred under the three.
 *
 * The grid itself never changes (as many columns as fit, see
 * .arrange-grid); the last row's cells ([data-last-row]) are only nudged
 * right by half the room left over (--row-shift on the grid, a relative
 * `left` in arrangements.css). So the columns, the rows and AutoAlign's
 * reading of them stay as they are. Not the cells' inline style: the
 * entrance animation owns that. Before it has measured (and without
 * JavaScript) the last row is at the left.
 */
export function CentredGrid({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = ref.current;
    if (!grid) return;
    const measure = () => {
      const cells = Array.from(grid.children).filter((one) =>
        one.classList.contains('arrange-cell'),
      ) as HTMLElement[];
      for (const cell of cells) delete cell.dataset.lastRow;
      grid.style.removeProperty('--row-shift');
      const computed = getComputedStyle(grid);
      // The used columns, in px; auto-fit collapses empty ones to 0.
      const tracks = computed.gridTemplateColumns
        .split(' ')
        .map(parseFloat)
        .filter((width) => width > 0);
      const columns = tracks.length;
      const left = cells.length % columns;
      if (columns < 2 || cells.length <= columns || left === 0) return;
      const gap = parseFloat(computed.columnGap) || 0;
      const shift = ((columns - left) * (tracks[0] + gap)) / 2;
      grid.style.setProperty('--row-shift', `${shift}px`);
      for (const cell of cells.slice(-left)) cell.dataset.lastRow = '';
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="arrange-grid" data-centred="">
      {children}
    </div>
  );
}
