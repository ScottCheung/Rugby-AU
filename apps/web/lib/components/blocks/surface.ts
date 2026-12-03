import { z } from 'zod';
import '../editorMeta';

/**
 * A card behind each item, for blocks whose items are plain text on the
 * Section (Text, Numbers, Story). The same colours, names and pictures as
 * a Section's background, so a card can match or contrast with its band.
 * Absent is none: older blocks keep their look. Drawn by Block.tsx around
 * every item, so the item itself never knows.
 */
export const surfaceSchema = z
  .enum(['primary', 'secondary', 'glass', 'none'])
  .optional()
  .meta({
    label: 'Card background',
    emptyIs: 'none',
    hint: 'A card behind each item, so a row of them lines up.',
    optionLabels: {
      primary: 'Primary',
      secondary: 'Secondary',
      glass: 'Glass',
      none: 'None',
    },
    optionSketches: {
      primary: 'tone-primary',
      secondary: 'tone-secondary',
      glass: 'tone-glass',
      none: 'tone-none',
    },
  });

export type Surface = z.infer<typeof surfaceSchema>;
