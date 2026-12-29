import type { Contributions } from './contributions.ts';
import { type Dither, dithered, ditherDefs, INK, light } from './dither.ts';
import { MARK } from './mark.ts';
import type { Theme } from './theme.ts';
import { measure, outline, type TextStyle, wrap } from './type.ts';

/** README columns are 846, 666, 530 and 308 px wide at 1440, 1100, 900 and 390. */
const BESIDE = 640; // from here on the sentence stands beside the liquid, below that under it

export const HEIGHT = { top: 20, link: 20, hero: 372, graph: 136 };
export const LINK_WIDTH = 100;

const svg = (width: string | number, height: number, style: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="none"><style>.still{display:none}@keyframes show{from{opacity:0}}${style}</style>${body}</svg>`
    .replace(/\n\s*/g, '')
    .concat('\n');

/** The same picture at rest. Everything is drawn so that it is complete without its animations. */
export const atRest = (picture: string) =>
  picture.replace('</style>', '*{animation:none!important}.silk{opacity:.4}.moving{display:none}.still{display:inline}</style>');

// Menu, contributions, readme.md

const LABEL: TextStyle = { size: 14, weight: 500 };

/** A number whose digits roll into place like a counter. */
function counter(text: string, x: number, baseline: number, style: TextStyle) {
  const row = 20;
  const wheel = Math.max(...[...'0123456789'].map((digit) => measure(digit, style)));
  let at = x;
  let reel = 0;
  const parts = [...text].map((char) => {
    if (!/\d/.test(char)) {
      const path = `<path d="${outline(char, at, baseline, style)}"/>`;
      at += measure(char, style);
      return path;
    }
    const target = Number(char) + 10;
    const digits = Array.from({ length: target + 1 }, (_, n) => {
      const digit = String(n % 10);
      return outline(digit, (wheel - measure(digit, style)) / 2, baseline + n * row, style);
    }).join('');
    const part = `<svg x="${at.toFixed(2)}" width="${wheel.toFixed(2)}" height="${row}"><path class="reel" style="--to:${-target * row}px;animation-delay:${0.5 + reel++ * 0.09}s" d="${digits}"/></svg>`;
    at += wheel;
    return part;
  });
  return { body: parts.join(''), width: at - x };
}

export function top(theme: Theme, { total }: Contributions) {
  const number = counter(total.toLocaleString('en-US'), 0, 15, LABEL);
  const right = 'readme.md';
  const style = `
    path{fill:${theme.text}}
    .in{animation:show .9s ease-out both}
    .reel{transform:translateY(var(--to));animation:roll 1.7s cubic-bezier(.16,1,.3,1) both}
    @keyframes roll{from{transform:none}}
    .count{display:none}
    @media (min-width:600px){.count{display:inline}}`;
  return svg('100%', HEIGHT.top, style, `
    <path class="in" d="${outline('Menu', 0, 15, LABEL)}"/>
    <svg class="count" x="50%" overflow="visible"><g class="in" style="animation-delay:.4s">${number.body}<path style="fill:${theme.quiet}" d="${outline('contributions in a year', number.width + 5, 15, { size: 14 })}"/></g></svg>
    <svg x="100%" overflow="visible"><path class="in" style="animation-delay:.6s" d="${outline(right, -measure(right, LABEL), 15, LABEL)}"/></svg>`);
}

// Links

/** An arrow of dots that keeps leaving to the top right and coming back from below. */
const ARROW = ['.####', '...##', '..#.#', '.#..#', '#....'];

export function link(theme: Theme, label: string, index: number) {
  const step = 2.4;
  const size = step * ARROW.length;
  const x = Math.ceil(measure(label, { size: 14 })) + 5;
  const dots = (shift: number) =>
    ARROW.flatMap((row, r) =>
      [...row].flatMap((cell, c) =>
        cell === '#' ? `<circle cx="${((c + 0.5) * step - shift).toFixed(1)}" cy="${((r + 0.5) * step + shift).toFixed(1)}" r="1.05"/>` : []
      )
    ).join('');
  const style = `
    .in{animation:show .9s ease-out ${(0.25 + index * 0.12).toFixed(2)}s both}
    .fly{animation:fly 7s steps(10) ${(2.4 + index * 0.35).toFixed(2)}s infinite}
    @keyframes fly{0%{transform:none;animation-timing-function:steps(6)}9%,100%{transform:translate(${size + step}px,${-size - step}px)}}`;
  return svg(LINK_WIDTH, HEIGHT.link, style, `
    <g class="in"><path fill="${theme.text}" d="${outline(label, 0, 14.5, { size: 14 })}"/>
    <svg x="${x}" y="4" width="${size}" height="${size}"><g class="fly" fill="${theme.accent}">${dots(0)}${dots(size + step)}</g></svg></g>`);
}

// The liquid, the mark and the sentence

const TILE = 216;

/** Folds of light, bent by noise. They move under noise that stands still, which makes them flow. */
const folds = `
  <linearGradient id="folds" gradientUnits="userSpaceOnUse" x2="380" y2="120" spreadMethod="repeat">
    ${[[0, 0.5], [0.12, 0.7], [0.24, 1.05], [0.33, 0.74], [0.46, 0.56], [0.58, 0.8], [0.7, 1.1], [0.77, 0.66], [0.9, 0.44], [1, 0.5]]
      .map(([offset, level]) => `<stop offset="${offset}" stop-color="${light(level)}"/>`)
      .join('')}
  </linearGradient>
  <filter id="bend" filterUnits="userSpaceOnUse" x="-160" y="-140" width="900" height="660" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".0034 .0058" numOctaves="2" seed="11" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="460" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <radialGradient id="edge" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(214 176) scale(326 212)">
    <stop offset=".34" stop-color="#fff"/><stop offset=".62" stop-color="#999"/><stop offset="1" stop-color="#000"/>
  </radialGradient>
  <radialGradient id="corner" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(150 306) scale(236 170)">
    <stop offset=".66"/><stop offset="1" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="floor" gradientUnits="userSpaceOnUse" x2="0" y1="212" y2="256"><stop stop-opacity="0"/><stop offset="1"/></linearGradient>
  <mask id="body" maskUnits="userSpaceOnUse" x="-120" y="-80" width="700" height="500"><path fill="url(#edge)" d="M-120-80h700v500h-700z"/></mask>`;

const mark = `
  <linearGradient id="gloss" x1="0" y1="0" x2=".9" y2="1">
    <stop stop-color="${light(1)}"/><stop offset=".3" stop-color="${light(0.86)}"/><stop offset=".62" stop-color="${light(0.6)}"/><stop offset="1" stop-color="${light(0.9)}"/>
  </linearGradient>
  <filter id="gather" filterUnits="userSpaceOnUse" x="-90" y="-90" width="${TILE + 180}" height="${TILE + 180}" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="1" seed="4" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
      <animate attributeName="scale" dur="18s" repeatCount="indefinite" calcMode="spline" values="300;300;0;0;300;300" keyTimes="0;.17;.31;.54;.68;1" keySplines="0 0 1 1;.16 1 .3 1;0 0 1 1;.6 0 .8 .4;0 0 1 1"/>
    </feDisplacementMap>
  </filter>
  <g id="tile"><rect width="${TILE}" height="${TILE}" rx="${TILE * 0.2237}" fill="url(#gloss)"/><path transform="translate(${TILE * 0.04} ${TILE * 0.04}) scale(${(TILE * 0.92) / 100})" fill="${INK}" fill-rule="evenodd" d="${MARK}"/></g>`;

/** Words fade in one after the other. The first sentence is bright, the rest quiet. */
function sentence(theme: Theme, lead: string, rest: string, width: number, style: TextStyle, leading: number) {
  const lines = wrap(`${lead} ${rest}`, width, style);
  const bright = lead.split(' ').length;
  let n = 0;
  return lines
    .map((line, row) => {
      let before = '';
      return line
        .split(' ')
        .map((word) => {
          const x = before ? measure(`${before} `, style) : 0;
          before = before ? `${before} ${word}` : word;
          const fill = n < bright ? theme.text : theme.quiet;
          const delay = (0.9 + n++ * 0.045).toFixed(2);
          return `<path fill="${fill}" style="animation-delay:${delay}s" d="${outline(word, x, (row - lines.length + 1) * leading, style)}"/>`;
        })
        .join('');
    })
    .join('');
}

export function hero(theme: Theme, lead: string, rest: string) {
  const dots: Dither = { id: 'dots', pitch: 6, tones: theme.liquid, spread: 0.4, gain: 12 };
  const large: TextStyle = { size: 22, tracking: -0.015 };
  const small: TextStyle = { size: 18, tracking: -0.01 };
  const style = `
    .flow{animation:flow 16s linear infinite}
    @keyframes flow{to{transform:translate(-380px,-120px)}}
    .rise{animation:show 2.4s cubic-bezier(.3,.1,.3,1) .2s both}
    .silk{animation:calm 18s linear infinite}
    @keyframes calm{0%,17%{opacity:1}30%,54%{opacity:.4}68%,to{opacity:1}}
    .mark{animation:gather 18s linear infinite}
    @keyframes gather{0%,17%{opacity:0}27%,56%{opacity:1}67%,to{opacity:0}}
    .stage{transform:translate(-26px,-30px) scale(.86)}
    .words path{animation:show .8s ease-out both}
    .m,.l{display:none}
    @media (min-width:480px){.s{display:none}.m{display:inline}}
    @media (min-width:${BESIDE}px){.stage{transform:translateX(-30px)}.under,.m{display:none}.l{display:inline}}
    @media (min-width:760px){.stage{transform:none}}`;
  const tile = 'translate(112 62)';
  const field = `
    <g class="rise">
      <g class="stage"><g class="silk"><g mask="url(#body)"><g filter="url(#bend)"><rect class="flow" x="-400" y="-400" width="1700" height="1400" fill="url(#folds)"/></g></g></g></g>
      <rect class="under" width="100%" height="100%" fill="url(#floor)"/>
      <svg class="l" x="50%" overflow="visible"><path fill="url(#corner)" d="M-120 100h700v300h-700z"/></svg>
      <g class="stage">
        <g class="moving"><g transform="${tile}"><g class="mark"><g filter="url(#gather)"><use href="#tile"/></g></g></g></g>
        <g class="still"><use href="#tile" transform="${tile}"/></g>
      </g>
    </g>`;
  const bottom = HEIGHT.hero - 14;
  return svg('100%', HEIGHT.hero, style, `
    <defs>${ditherDefs(dots)}${folds}${mark}</defs>
    ${dithered('dots', field)}
    <g class="words">
      <svg class="s" y="${bottom}" overflow="visible">${sentence(theme, lead, rest, 300, small, 25)}</svg>
      <svg class="m" y="${bottom}" overflow="visible">${sentence(theme, lead, rest, 430, small, 25)}</svg>
      <svg class="l" x="50%" y="${bottom}" overflow="visible">${sentence(theme, lead, rest, 330, large, 29)}</svg>
    </g>`);
}

// One dot is one day

const DAY = 16;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** How much light a day gets. Logarithmic, so that a day with 5 can be seen beside one with 500. */
export const dayLight = (count: number, most: number) =>
  count === 0 ? 0.12 : 0.3 + (0.7 * Math.log1p(count)) / Math.log1p(Math.max(most, 1));

export function graph(theme: Theme, { days }: Contributions) {
  const most = Math.max(...days.map((day) => day.count));
  const weeks = Math.ceil(days.length / 7);
  const width = weeks * DAY;
  // Drawn from the right edge, so that a narrow page shows the latest weeks.
  const x = (index: number) => Math.floor(index / 7) * DAY - width;
  const cells = days
    .map((day, i) => `<path fill="${light(dayLight(day.count, most))}" d="M${x(i)} ${(i % 7) * DAY}h${DAY}v${DAY}h-${DAY}z"/>`)
    .join('');
  const months = days.flatMap((day, i) => {
    const [, month, date] = day.date.split('-').map(Number);
    return date <= 7 && i % 7 === 0 && x(i) < -30 ? outline(MONTHS[month - 1], x(i) + 2, 7 * DAY + 16, { size: 11 }) : [];
  });
  const dots: Dither = { id: 'days', pitch: DAY, tones: theme.days, spread: 1.55, gain: 9 };
  const style = `
    .rise{animation:show 2.2s cubic-bezier(.3,.1,.3,1) 1s both}
    .wave{animation:wave 9s linear 2.6s infinite}
    @keyframes wave{from{transform:translateX(-1100px)}55%,to{transform:translateX(260px)}}
    .in{animation:show 1s ease-out 2s both}`;
  return svg('100%', HEIGHT.graph, style, `
    <defs>${ditherDefs(dots)}
      <linearGradient id="crest"><stop stop-color="#f00" stop-opacity="0"/><stop offset=".6" stop-color="#f00" stop-opacity=".2"/><stop offset="1" stop-color="#f00" stop-opacity="0"/></linearGradient>
      <clipPath id="week"><rect x="-${width}" width="${width}" height="${7 * DAY}"/></clipPath>
    </defs>
    <svg x="100%" overflow="visible"><g filter="url(#days)">
      <rect x="-${width}" width="${width}" height="${7 * DAY}" fill="#000"/>
      <g class="rise">${cells}<g clip-path="url(#week)"><path class="wave" fill="url(#crest)" d="M0 0h260l-60 ${7 * DAY}h-260z"/></g></g>
      <rect x="-${width}" width="${width}" height="${7 * DAY}" fill="url(#days-tile)" style="mix-blend-mode:screen"/>
    </g><path class="in" fill="${theme.quiet}" d="${months.join('')}"/></svg>`);
}
