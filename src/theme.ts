import type { Tone } from './dither.ts';

export type ThemeName = 'dark' | 'light';

export interface Theme {
  text: string;
  quiet: string;
  /** Small marks: yellow on dark, ink on white, where yellow can't be read. */
  accent: string;
  liquid: Tone[];
  /** A day with contributions, its rim, and a day without. */
  day: { fill: string; rim: string; empty: string };
}

const YELLOW = '#f2ff00';
const PALE = '#ffffc4';

export const themes: Record<ThemeName, Theme> = {
  dark: {
    text: '#f0f6fc',
    quiet: '#9198a1',
    accent: YELLOW,
    liquid: [
      { color: '#6b7000', at: 0.05 },
      { color: YELLOW, at: 0.26 },
      { color: PALE, at: 0.74 }
    ],
    day: { fill: YELLOW, rim: '#6b7000', empty: '#3d4148' }
  },
  light: {
    text: '#1f2328',
    quiet: '#59636e',
    accent: '#101010',
    liquid: [
      { color: '#101010', at: 0.05 },
      { color: YELLOW, at: 0.32 },
      { color: PALE, at: 0.8 }
    ],
    day: { fill: YELLOW, rim: '#101010', empty: '#b4bbc3' }
  }
};
