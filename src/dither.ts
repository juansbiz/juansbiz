/**
 * An ordered-dither shader made of nothing but SVG.
 *
 * The scene is painted in two channels. Red is the "field": how much light falls on a spot.
 * Green is a tile repeated over the scene: how much light that spot of a dot needs before it
 * turns on, least in the middle and most in the corners. A color matrix then compares the two:
 *
 *   alpha = gain * (red - spread * green - at)
 *
 * so every dot grows and shrinks with the light on it. One comparison per tone, stacked.
 * Blue is left over for what must stay solid: it is drawn as ink, on top of everything.
 */
export interface Tone {
  color: string;
  /** The light at which the first dots of this tone appear. */
  at: number;
}

export interface Dither {
  id: string;
  /** Distance between two dots in px. */
  pitch: number;
  tones: Tone[];
  /** How much more light a dot needs to grow from nothing to a full cell. */
  spread: number;
  /** Edge sharpness. */
  gain: number;
}

const channels = (hex: string) => [1, 3, 5].map((i) => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3));

export function ditherDefs({ id, pitch, tones, spread, gain }: Dither) {
  const compare = tones.map(({ color, at }, i) => {
    const [r, g, b] = channels(color);
    const alpha = `${gain} ${-(gain * spread).toFixed(2)} 0 0 ${-(gain * at).toFixed(2)}`;
    return `<feColorMatrix in="SourceGraphic" result="${id}${i}" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${alpha}"/>`;
  });
  compare.push(`<feColorMatrix in="SourceGraphic" result="${id}ink" values="0 0 0 0 .02 0 0 0 0 .02 0 0 0 0 .02 0 0 5 0 -1"/>`);
  const stack = [...tones.keys(), 'ink'].map((tone) => `<feMergeNode in="${id}${tone}"/>`);
  const half = pitch / 2;
  return `
<radialGradient id="${id}-dot"><stop stop-color="#000"/><stop offset="1" stop-color="#0f0"/></radialGradient>
<pattern id="${id}-tile" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse"><rect width="${pitch}" height="${pitch}" fill="#0f0"/><circle cx="${half}" cy="${half}" r="${(pitch * Math.SQRT1_2).toFixed(2)}" fill="url(#${id}-dot)"/></pattern>
<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">${compare.join('')}<feMerge>${stack.join('')}</feMerge></filter>`;
}

/** Draws `field` (red on black) as dots. */
export const dithered = (id: string, field: string) =>
  // The two layers reach past the picture, or Safari leaves a hairline where its width isn't a whole pixel.
  `<g filter="url(#${id})"><rect x="-6" y="-6" width="110%" height="110%" fill="#000"/>${field}<rect x="-6" y="-6" width="110%" height="110%" fill="url(#${id}-tile)" style="mix-blend-mode:screen"/></g>`;

export const INK = '#00f';

/** A shade of the field, 0 to 1. */
export const light = (level: number) => `#${Math.round(Math.min(1, Math.max(0, level)) * 255).toString(16).padStart(2, '0')}0000`;
