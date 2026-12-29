import type { Tone } from './dither.ts';

export type ThemeName = 'dark' | 'light';

export interface Theme {
  text: string;
  quiet: string;
  /** Small marks: yellow on dark, ink on white, where yellow can't be read. */
  accent: string;
  liquid: Tone[];
  days: Tone[];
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
    days: [
      { color: '#7d8300', at: 0.02 },
      { color: YELLOW, at: 0.2 }
    ]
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
    days: [
      { color: '#101010', at: 0.02 },
      { color: YELLOW, at: 0.24 }
    ]
  }
};
