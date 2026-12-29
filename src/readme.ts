/** Writes README.md: every picture with its dark and its light file. */
import { writeFile } from 'node:fs/promises';
import { profile } from './profile.ts';
import { HEIGHT, linkWidth } from './sections.ts';

const FILES = `https://raw.githubusercontent.com/${profile.login}/${profile.login}/output`;

const picture = (name: string, alt: string, width: string | number, height: number) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${FILES}/${name}-dark.svg">
  <img src="${FILES}/${name}-light.svg" alt="${alt}" width="${width}" height="${height}" align="left">
</picture>`;

export const readme = () =>
  `${[
    ...profile.links.map(
      ({ id, label, url }) => `<a href="${url}">\n${picture(`link-${id}`, label, linkWidth(label), HEIGHT.link)}\n</a>`
    ),
    picture('hero', `${profile.lead} ${profile.rest}`, '100%', HEIGHT.hero),
    picture('graph', 'My GitHub contributions in the last year. One dot is one day.', '100%', HEIGHT.graph)
  ].join('\n')}\n\n<br clear="all">\n\n<sub>${profile.small}</sub>\n`;

if (import.meta.main) await writeFile('README.md', readme());
