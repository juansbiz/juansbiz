import geist from './geist.json' with { type: 'json' };

type Weight = 400 | 500;
type Face = { glyphs: Record<string, [advance: number, outline: string]>; kerning: Record<string, number> };

const faces = geist as unknown as Record<Weight, Face>;

export interface TextStyle {
  size: number;
  weight?: Weight;
  /** Letter spacing in em. */
  tracking?: number;
}

/** One entry per character: where it starts, in px from the start of the text. */
function advances(text: string, { size, weight = 400, tracking = 0 }: TextStyle) {
  const { glyphs, kerning } = faces[weight];
  const starts: number[] = [];
  let x = 0;
  for (const [i, char] of [...text].entries()) {
    const glyph = glyphs[char];
    if (!glyph) throw new Error(`"${char}" isn't in geist.json. Add it in tools/bake_geist.py.`);
    if (i > 0) x += ((kerning[text[i - 1] + char] ?? 0) / 1000 + tracking) * size;
    starts.push(x);
    x += (glyph[0] / 1000) * size;
  }
  return { starts, width: x };
}

export const measure = (text: string, style: TextStyle) => advances(text, style).width;

const round = (n: number) => String(Math.round(n * 100) / 100);

/** Moves and scales an outline made of absolute M, L, H, V, Q and Z commands. */
function place(outline: string, x: number, y: number, scale: number) {
  return outline.replace(/([MLHVQZ])([^MLHVQZ]*)/g, (_, command: string, args: string) => {
    const numbers = args.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    const placed = numbers.map((n, i) => {
      const vertical = command === 'V' || (command !== 'H' && i % 2 === 1);
      return round(n * scale + (vertical ? y : x));
    });
    return command + placed.join(' ');
  });
}

/** The text as one path, its baseline starting at (x, y). */
export function outline(text: string, x: number, y: number, style: TextStyle) {
  const { glyphs } = faces[style.weight ?? 400];
  const { starts } = advances(text, style);
  return [...text].map((char, i) => place(glyphs[char][1], x + starts[i], y, style.size / 1000)).join('');
}

/** Greedy line breaking. */
export function wrap(text: string, width: number, style: TextStyle) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && measure(longer, style) > width) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return [...lines, line];
}
