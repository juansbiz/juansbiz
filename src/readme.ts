/** Writes README.md: every picture with its dark, light and reduced-motion file. */
import { writeFile } from 'node:fs/promises';
import { profile } from './profile.ts';
import { HEIGHT, LINK_WIDTH } from './sections.ts';

const FILES = `https://raw.githubusercontent.com/${profile.login}/${profile.login}/output`;

function picture(name: string, alt: string, width: string | number, height: number) {
  const source = (media: string, file: string) => `  <source media="${media}" srcset="${FILES}/${file}.svg">`;
  return [
    '<picture>',
    source('(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)', `${name}-dark-still`),
    source('(prefers-reduced-motion: reduce)', `${name}-light-still`),
    source('(prefers-color-scheme: dark)', `${name}-dark`),
    `  <img src="${FILES}/${name}-light.svg" alt="${alt}" width="${width}" height="${height}" align="left">`,
    '</picture>'
  ].join('\n');
}

/** GitHub strips CSS, so an empty picture as wide as the page starts the next line. */
const NEXT_LINE = '<img src="data:null;," width="100%" height="0" align="left" alt="">';

export const readme = () =>
  `${[
    picture('top', 'Menu', '100%', HEIGHT.top),
    ...profile.links.flatMap(({ id, label, url }) => [
      `<a href="${url}">\n${picture(`link-${id}`, label, LINK_WIDTH, HEIGHT.link)}\n</a>`,
      NEXT_LINE
    ]),
    picture('hero', `${profile.lead} ${profile.rest}`, '100%', HEIGHT.hero),
    picture('graph', 'My GitHub contributions in the last year. One dot is one day.', '100%', HEIGHT.graph)
  ].join('\n')}\n\n<br clear="all">\n\n<sub>${profile.small}</sub>\n`;

if (import.meta.main) await writeFile('README.md', readme());
