import { z } from 'zod';
import '../editorMeta';

/** The looks a block's button can take (components/primitives/Button.tsx). */
export const buttonLooks = ['auto', 'outline', 'soft', 'text'] as const;
export type ButtonLook = (typeof buttonLooks)[number];

/**
 * How a block's button looks, for blocks whose items carry a button (Text,
 * Cards, Hero). Absent is Auto: a solid button whose colour follows the
 * Section it sits on, so older blocks keep their look. The others take the
 * text colour around them, so they read on any background.
 */
export const buttonStyleSchema = z
  .enum(buttonLooks)
  .optional()
  .meta({
    label: 'Button style',
    emptyIs: 'auto',
    hint: 'Auto: a solid button in the colour that reads on the Section.',
    optionLabels: {
      auto: 'Auto',
      outline: 'Outline',
      soft: 'Soft',
      text: 'Text',
    },
    optionSketches: {
      auto: 'button-auto',
      outline: 'button-outline',
      soft: 'button-soft',
      text: 'button-text',
    },
  });
