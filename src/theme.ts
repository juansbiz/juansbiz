import type { Tone } from './dither.ts';

export type ThemeName = 'dark' | 'light';

export interface Theme {
  text: string;
  quiet: string;
  /** Small marks: yellow on dark, ink on white, where yellow can't be read. */
  accent: string;
  liquid: Tone[];
  /** How much of the liquid's light is left while the mark stands in front of it. */
  rest: number;
  /** A day with contributions, its rim, a day without, and that day while the light passes. */
  day: { fill: string; rim: string; empty: string; lit: string };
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
    rest: 0.4,
    day: { fill: YELLOW, rim: '#6b7000', empty: '#3d4148', lit: '#6b7000' }
  },
  light: {
    text: '#1f2328',
    quiet: '#59636e',
    accent: '#101010',
    liquid: [
      { color: '#101010', at: 0.12 },
      { color: YELLOW, at: 0.2 },
      { color: PALE, at: 0.92 }
    ],
    rest: 0.6,
    day: { fill: YELLOW, rim: '#101010', empty: '#b4bbc3', lit: '#8c959f' }
  }
};
