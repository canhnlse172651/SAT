import { DEFAULT_FIGURE, type DrawableFigure } from '@sat/shared';

/** §7 "MC": the same fixed figure for every HV and workspace, built from 011 parts; nobody can change it (AC-6.2). */
export const MC_FIGURE: DrawableFigure = {
  ...DEFAULT_FIGURE,
  base: 'male',
  skin: 'light',
  hair: 'side',
  hairColor: 'black',
  hat: 'none',
  top: 'vest',
  bottom: 'pants',
  outfit: 'none',
  accessory: 'tie',
  shoes: 'leather',
};
