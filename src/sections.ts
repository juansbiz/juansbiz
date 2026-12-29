import type { Contributions } from './contributions.ts';
import { type Dither, dithered, ditherDefs, INK, light } from './dither.ts';
import { MARK } from './mark.ts';
import type { Theme } from './theme.ts';
import { measure, outline, type TextStyle, wrap } from './type.ts';

/** README columns are 846, 666, 530 and 308 px wide at 1440, 1100, 900 and 390. */
const BESIDE = 640; // from here on the sentence stands beside the liquid, below that under it

export const HEIGHT = { link: 32, hero: 372, graph: 136 };

/** Everything is drawn so that it is complete without its animations. */
const CALM =
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}.moving{display:none}.still{display:inline}}';

const svg = (width: string | number, height: number, style: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="none"><style>.still{display:none}@keyframes show{from{opacity:0}}${style}${CALM}</style>${body}</svg>`
    .replace(/\n\s*/g, '')
    .concat('\n');

// Links

/** An arrow of dots that keeps leaving to the top right and coming back from below. */
const ARROW = ['.####', '...##', '..#.#', '.#..#', '#....'];

const STEP = 2.4;
const LINK: TextStyle = { size: 14, weight: 500, tracking: -0.012 };

const arrowAt = (label: string) => Math.ceil(measure(label, LINK)) + 5;

/** Links stand in one row, so each picture brings the space to the next one. */
export const linkWidth = (label: string) => arrowAt(label) + STEP * ARROW.length + 12;

export function link(theme: Theme, label: string, index: number) {
  const step = STEP;
  const size = step * ARROW.length;
  const x = arrowAt(label);
  const dots = (shift: number) =>
    ARROW.flatMap((row, r) =>
      [...row].flatMap((cell, c) =>
        cell === '#' ? `<circle cx="${((c + 0.5) * step - shift).toFixed(1)}" cy="${((r + 0.5) * step + shift).toFixed(1)}" r="1.05"/>` : []
      )
    ).join('');
  const style = `
    .in{animation:show .9s ease-out ${(0.1 + index * 0.08).toFixed(2)}s both}
    .fly{animation:fly 12s ${(4 + index * 0.3).toFixed(2)}s infinite}
    @keyframes fly{0%{transform:none;animation-timing-function:steps(6)}5%,100%{transform:translate(${size + step}px,${-size - step}px)}}`;
  return svg(linkWidth(label), HEIGHT.link, style, `
    <g class="in"><path fill="${theme.text}" d="${outline(label, 0, 20.5, LINK)}"/>
    <svg x="${x}" y="10" width="${size}" height="${size}"><g class="fly" fill="${theme.accent}">${dots(0)}${dots(size + step)}</g></svg></g>`);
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
  <radialGradient id="corner" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(190 304) scale(276 246)">
    <stop offset=".84"/><stop offset="1" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="floor-s" gradientUnits="userSpaceOnUse" x2="0" y1="198" y2="222"><stop stop-opacity="0"/><stop offset="1"/></linearGradient>
  <linearGradient id="floor-m" gradientUnits="userSpaceOnUse" x2="0" y1="242" y2="266"><stop stop-opacity="0"/><stop offset="1"/></linearGradient>
  <linearGradient id="left"><stop/><stop offset="1" stop-opacity="0"/></linearGradient>
  <linearGradient id="right"><stop stop-opacity="0"/><stop offset="1"/></linearGradient>
  <linearGradient id="top" x2="0" y2="1"><stop/><stop offset="1" stop-opacity="0"/></linearGradient>
  <mask id="body" maskUnits="userSpaceOnUse" x="-120" y="-80" width="700" height="500"><path fill="url(#edge)" d="M-120-80h700v500h-700z"/></mask>`;

const mark = `
  <linearGradient id="gloss" x1="0" y1="0" x2=".9" y2="1">
    <stop stop-color="${light(1)}"/><stop offset=".3" stop-color="${light(0.86)}"/><stop offset=".62" stop-color="${light(0.6)}"/><stop offset="1" stop-color="${light(0.9)}"/>
  </linearGradient>
  <filter id="gather" filterUnits="userSpaceOnUse" x="-90" y="-90" width="${TILE + 180}" height="${TILE + 180}" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="1" seed="4" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
      <animate attributeName="scale" dur="18s" repeatCount="indefinite" calcMode="spline" values="170;170;0;0;170;170" keyTimes="0;.07;.2;.72;.84;1" keySplines="0 0 1 1;.16 1 .3 1;0 0 1 1;.6 0 .8 .4;0 0 1 1"/>
    </feDisplacementMap>
  </filter>
  <path id="a" transform="translate(${TILE * 0.04} ${TILE * 0.04}) scale(${(TILE * 0.92) / 100})" fill-rule="evenodd" d="${MARK}"/>
  <g id="tile"><rect width="${TILE}" height="${TILE}" rx="${TILE * 0.2237}" fill="url(#gloss)"/><use href="#a" fill="${INK}"/></g>`;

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
          const delay = (0.15 + n++ * 0.022).toFixed(2);
          return `<path fill="${fill}" style="animation-delay:${delay}s" d="${outline(word, x, (row - lines.length + 1) * leading, style)}"/>`;
        })
        .join('');
    })
    .join('');
}

export function hero(theme: Theme, lead: string, rest: string) {
  const dots: Dither = { id: 'dots', pitch: 6, tones: theme.liquid, spread: 0.4, gain: 12 };
  const large: TextStyle = { size: 20, tracking: -0.022 };
  const small: TextStyle = { size: 17, tracking: -0.018 };
  const style = `
    .flow{animation:flow 16s linear infinite}
    @keyframes flow{to{transform:translate(-380px,-120px)}}
    .rise{animation:show 1.6s cubic-bezier(.3,.1,.3,1) .1s both}
    .silk{opacity:${theme.rest};animation:calm 18s linear infinite}
    @keyframes calm{0%,7%{opacity:1}20%,72%{opacity:${theme.rest}}84%,to{opacity:1}}
    .mark{animation:gather 18s linear infinite}
    @keyframes gather{0%,7%{opacity:0}16%,74%{opacity:1}83%,to{opacity:0}}
    .crisp{animation:crisp 18s linear infinite}
    @keyframes crisp{0%,20%{opacity:0}21%,71%{opacity:1}72%,to{opacity:0}}
    .stage{transform:translate(-22px,-28px) scale(.8)}
    .words path{animation:show .5s ease-out both}
    .m,.l,.xl{display:none}
    @media (min-width:480px){.stage{transform:translate(66px,-12px) scale(.9)}.s{display:none}.m{display:inline}}
    @media (min-width:${BESIDE}px){.stage{transform:translateX(-30px)}.m{display:none}.l{display:inline}}
    @media (min-width:760px){.stage{transform:none}.words .l{display:none}.xl{display:inline}}`;
  const tile = 'translate(112 62)';
  const field = `
    <g class="rise">
      <g class="stage"><g class="silk"><g mask="url(#body)"><g filter="url(#bend)"><rect class="flow" x="-400" y="-400" width="1700" height="1400" fill="url(#folds)"/></g></g></g></g>
      <svg class="l" x="50%" overflow="visible"><path fill="url(#corner)" d="M-120 40h700v360h-700z"/></svg>
      <g class="frame"><rect x="-6" width="46" height="100%" fill="url(#left)"/><svg x="100%" overflow="visible"><rect x="-40" width="46" height="100%" fill="url(#right)"/></svg><rect x="-6" y="-6" width="110%" height="40" fill="url(#top)"/></g>
      <g class="stage">
        <g class="moving"><g transform="${tile}"><g class="mark"><g filter="url(#gather)"><use href="#tile"/></g></g></g></g>
        <g class="still"><use href="#tile" transform="${tile}"/></g>
      </g>
      <rect class="s" x="-6" y="-6" width="110%" height="110%" fill="url(#floor-s)"/>
      <rect class="m" x="-6" y="-6" width="110%" height="110%" fill="url(#floor-m)"/>
    </g>`;
  const bottom = HEIGHT.hero - 14;
  return svg('100%', HEIGHT.hero, style, `
    <defs>${ditherDefs(dots)}${folds}${mark}</defs>
    ${dithered('dots', field)}
    <g class="stage"><g transform="${tile}"><use class="crisp" href="#a" fill="#050505"/></g></g>
    <g class="words">
      <svg class="s" y="${bottom}" overflow="visible">${sentence(theme, lead, rest, 300, small, 24)}</svg>
      <svg class="m" y="${bottom}" overflow="visible">${sentence(theme, lead, rest, 460, small, 24)}</svg>
      <svg class="l" x="50%" y="${bottom}" overflow="visible">${sentence(theme, lead, rest, 326, large, 27)}</svg>
      <svg class="xl" x="50%" y="${bottom}" overflow="visible">${sentence(theme, lead, rest, 400, large, 27)}</svg>
    </g>`);
}

// One dot is one day

const DAY = 16;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The radius of a day. Logarithmic, so that a day with 5 can be seen beside one with 500. */
export const dayRadius = (count: number, most: number) =>
  count === 0 ? 0.9 : 1.8 + (4.7 * Math.log1p(count)) / Math.log1p(Math.max(most, 1));

/** Two half circles. Radius and diameter come from the same rounded number, or the circle turns into an egg. */
function circle(x: number, y: number, radius: number) {
  const r = Number(radius.toFixed(1));
  const d = (2 * r).toFixed(1);
  return `M${(x - r).toFixed(1)} ${y}a${r} ${r} 0 1 0 ${d} 0a${r} ${r} 0 1 0 -${d} 0z`;
}

export function graph(theme: Theme, { days }: Contributions) {
  const most = Math.max(...days.map((day) => day.count));
  // Drawn from the right edge, so that a narrow page shows the latest weeks.
  const left = -Math.ceil(days.length / 7) * DAY;
  const x = (index: number) => left + Math.floor(index / 7) * DAY;
  const dots = (busy: boolean, grow: number) =>
    days
      .map(({ count }, i) =>
        count > 0 === busy ? circle(x(i) + DAY / 2, (i % 7) * DAY + DAY / 2, dayRadius(count, most) + grow) : ''
      )
      .join('');
  const months = days.flatMap((day, i) => {
    const [, month, date] = day.date.split('-').map(Number);
    return date <= 7 && i % 7 === 0 && x(i) < -30 ? { name: MONTHS[month - 1], at: x(i) + 2 } : [];
  });
  const style = `
    .in{animation:show 1s ease-out 1s both}
    .open{animation:open 1.6s cubic-bezier(.3,.1,.3,1) .4s both}
    @keyframes open{from{transform:translateX(-1300px)}}
    .wave{animation:wave 9s linear 3s infinite both}
    @keyframes wave{from{transform:translateX(-1100px)}55%,to{transform:translateX(260px)}}
    ${months.map(({ at }, i) => `@media (max-width:${-at}px){.m${i}{display:none}}`).join('')}`;
  const { fill, rim, empty, lit } = theme.day;
  return svg('100%', HEIGHT.graph, style, `
    <defs>
      <linearGradient id="in" gradientUnits="userSpaceOnUse" x2="22"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
      <mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#in)"/></mask>
      <linearGradient id="soft"><stop offset=".85" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="crest"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="opening" maskUnits="userSpaceOnUse" x="-1300" y="0" width="1300" height="${7 * DAY}"><path class="open" fill="url(#soft)" d="M-1300 0h1560v${7 * DAY}h-1560z"/></mask>
      <mask id="light" maskUnits="userSpaceOnUse" x="-1300" y="0" width="1300" height="${7 * DAY}"><path class="wave" fill="url(#crest)" d="M0 0h260l-60 ${7 * DAY}h-260z"/></mask>
    </defs>
    <g mask="url(#fade)"><svg x="100%" overflow="visible"><g mask="url(#opening)">
      <path fill="${empty}" d="${dots(false, 0)}"/>
      <path fill="${fill}" stroke="${rim}" stroke-width="1.5" d="${dots(true, 0)}"/>
      <g class="moving" mask="url(#light)"><path fill="${lit}" d="${dots(false, 0.5)}"/><path fill="${fill}" stroke="${rim}" stroke-width="1.5" d="${dots(true, 0.9)}"/></g>
    </g><g class="in" fill="${theme.quiet}">${months.map(({ name, at }, i) => `<path class="m${i}" d="${outline(name, at, 7 * DAY + 16, { size: 11 })}"/>`).join('')}</g></svg></g>`);
}
