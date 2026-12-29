import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { render } from '../src/build.ts';
import { type Contributions, parse } from '../src/contributions.ts';
import { readme } from '../src/readme.ts';
import { profile } from '../src/profile.ts';
import { dayRadius, linkWidth } from '../src/sections.ts';
import { measure, outline, wrap } from '../src/type.ts';

/** 53 weeks, starting on a Sunday, with one busy day. */
const year: Contributions = {
  total: 1234,
  days: Array.from({ length: 53 * 7 }, (_, i) => ({
    date: new Date(Date.UTC(2026, 0, 4 + i)).toISOString().slice(0, 10),
    count: i === 200 ? 1000 : i % 3
  }))
};
const files = render(year);

test('README.md is what src/readme.ts writes', async () => {
  assert.equal(await readFile('README.md', 'utf8'), readme());
});

test('every picture the README asks for is drawn', () => {
  const asked = [...readme().matchAll(/output\/([\w-]+\.svg)/g)].map((match) => match[1]);
  assert.ok(asked.length > 0);
  for (const name of asked) assert.ok(files.has(name), name);
  assert.deepEqual(new Set(asked), new Set(files.keys()));
});

test('pictures load nothing and run nothing', () => {
  for (const [name, body] of files) {
    assert.doesNotMatch(body, /<script|<foreignObject|@import|\son\w+=|(?:href|src)="(?!#)|url\((?!#)/, name);
  }
});

test('every reference inside a picture has a target', () => {
  for (const [name, body] of files) {
    const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));
    for (const [, target] of body.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) assert.ok(ids.has(target), `${name}: #${target}`);
  }
});

test('reduced motion stops every animation', () => {
  for (const [name, body] of files) {
    const [moving, still] = body.split('@media (prefers-reduced-motion:reduce)');
    assert.match(moving, /animation:/, name);
    assert.match(still ?? '', /^\{\*\{animation:none!important\}/, name);
    // CSS can't stop <animate>, so whatever uses it has to be hidden as a whole.
    if (body.includes('<animate')) assert.match(body, /class="moving".*filter="url\(#gather\)"/, name);
  }
});

test('more contributions give a bigger dot, none the smallest, and no dot leaves its cell', () => {
  const radii = [0, 1, 5, 50, 1000].map((count) => dayRadius(count, 1000));
  assert.deepEqual(radii, [...radii].sort((a, b) => a - b));
  assert.equal(new Set(radii).size, radii.length);
  assert.ok(radii.every((radius) => radius > 0 && radius < 8));
  assert.ok(Number.isFinite(dayRadius(0, 0)));
});

test('a year without contributions can be drawn', () => {
  const quiet = render({ total: 0, days: year.days.map(({ date }) => ({ date, count: 0 })) });
  for (const body of quiet.values()) assert.doesNotMatch(body, /NaN|undefined|Infinity/);
});

test('an answer without a calendar is an error, not an empty graph', () => {
  assert.throws(() => parse({ data: { user: null } }), /without a contribution calendar/);
  assert.throws(() => parse({ errors: [{ message: 'Bad credentials' }] }), /Bad credentials/);
});

test('the links fit in one row on a phone', () => {
  assert.ok(profile.links.reduce((sum, { label }) => sum + linkWidth(label) + 20, 0) <= 308);
});

test('letters are kerned, wrapped and known', () => {
  const style = { size: 100 };
  assert.ok(measure('Ta', style) < measure('T', style) + measure('a', style));
  assert.deepEqual(wrap('one two three', measure('one two', style), style), ['one two', 'three']);
  assert.throws(() => outline('é', 0, 0, style), /isn't in inter\.json/);
});
