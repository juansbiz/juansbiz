/** Writes every picture of the README to dist/: dark and light. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { type Contributions, fetchContributions } from './contributions.ts';
import { profile } from './profile.ts';
import { graph, hero, link } from './sections.ts';
import { themes } from './theme.ts';

export function render(contributions: Contributions) {
  const files = new Map<string, string>();
  for (const [name, theme] of Object.entries(themes)) {
    profile.links.forEach(({ id, label }, i) => files.set(`link-${id}-${name}.svg`, link(theme, label, i)));
    files.set(`hero-${name}.svg`, hero(theme, profile.lead, profile.rest));
    files.set(`graph-${name}.svg`, graph(theme, contributions));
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
