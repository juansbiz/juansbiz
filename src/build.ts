/** Writes every picture of the README to dist/: dark and light, each moving and at rest. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { type Contributions, fetchContributions } from './contributions.ts';
import { profile } from './profile.ts';
import { atRest, graph, hero, link, top } from './sections.ts';
import { themes } from './theme.ts';

export function render(contributions: Contributions) {
  const files = new Map<string, string>();
  const add = (name: string, picture: string) =>
    files.set(`${name}.svg`, picture).set(`${name}-still.svg`, atRest(picture));
  for (const [name, theme] of Object.entries(themes)) {
    add(`top-${name}`, top(theme, contributions));
    profile.links.forEach(({ id, label }, i) => add(`link-${id}-${name}`, link(theme, label, i)));
    add(`hero-${name}`, hero(theme, profile.lead, profile.rest));
    add(`graph-${name}`, graph(theme, contributions));
  }
  return files;
}

if (import.meta.main) {
  const token = process.env.GITHUB_TOKEN;
  // Without a token: the last answer that was saved, to work on the drawing.
  const saved = 'dist/contributions.json';
  await mkdir('dist', { recursive: true });
  const contributions: Contributions = token
    ? await fetchContributions(profile.login, token)
    : JSON.parse(await readFile(saved, 'utf8'));
  await writeFile(saved, JSON.stringify(contributions));
  for (const [name, body] of render(contributions)) await writeFile(`dist/${name}`, body);
  console.log(`${contributions.total} contributions, ${contributions.days.length} days`);
}
