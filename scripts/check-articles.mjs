#!/usr/bin/env node
/**
 * Checks every article in src/content/articles against the house rules in CLAUDE.md.
 * Errors block publishing. Warnings are for the editor's judgement.
 *
 *   npm run check:articles
 */
import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'src/content/articles');

const PRETEND_PLAY = [
  /\bI played\b/i,
  /\bI've (been )?play(ed|ing)\b/i,
  /\bmy (first|last) \d+ hours\b/i,
  /\bhands-on\b/i,
  /\bin my playthrough\b/i,
  /\bwhen I (first )?(booted|picked) (it|this) up\b/i,
];
const MIN_WORDS = { 'now-playing': 800, rewind: 1000, culture: 900, explainers: 900 };

const exists = (p) => access(p).then(() => true, () => false);

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const fm = m[1];
  const get = (key) => {
    const r = fm.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
    return r ? r[1].trim().replace(/^['"]|['"]$/g, '') : undefined;
  };
  return {
    title: get('title'),
    standfirst: get('standfirst'),
    status: get('status'),
    pillar: get('pillar'),
    writer: get('writer'),
    heroSrc: (fm.match(/^\s+src:\s*(.*)$/m) || [])[1]?.trim().replace(/^['"]|['"]$/g, ''),
    heroAlt: (fm.match(/^\s+alt:\s*(.*)$/m) || [])[1]?.trim(),
    sources: (fm.match(/^\s+- title:/gm) || []).length,
    body: m[2],
  };
}

const files = (await readdir(dir)).filter((f) => f.endsWith('.md'));
let errors = 0;
let warnings = 0;
const approved = [];

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  const text = await readFile(path.join(dir, file), 'utf8');
  const a = frontmatter(text);
  const err = (m) => { errors++; console.log(`  ERROR  ${m}`); };
  const warn = (m) => { warnings++; console.log(`  warn   ${m}`); };
  console.log(`\n${slug}`);

  if (!a) { err('Missing or malformed frontmatter'); continue; }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err('Slug must be lowercase words joined by hyphens');
  if (!a.title) err('No title');
  else if (a.title.length > 65) warn(`Title is ${a.title.length} characters (aim for 65 or fewer)`);
  if (!a.standfirst || a.standfirst.length < 60 || a.standfirst.length > 200)
    err('Standfirst must be 60 to 200 characters');
  if (a.sources < 3) err(`Only ${a.sources} source(s); every article needs at least 3`);
  if (!a.heroAlt || !/^['"]?Original illustration|Image:/i.test(a.heroAlt))
    warn('Hero alt text should start "Original illustration:" (or credit a press-kit image)');

  if (a.heroSrc) {
    const base = path.join(root, 'public', a.heroSrc);
    for (const f of [base, base.replace(/hero\.webp$/, 'hero-800.webp'), base.replace(/hero\.webp$/, 'og.png')]) {
      if (!(await exists(f))) err(`Missing image ${path.relative(root, f)} (run npm run art)`);
    }
  } else err('No hero image');

  const words = a.body.split(/\s+/).filter(Boolean).length;
  const min = MIN_WORDS[a.pillar] ?? 800;
  if (words < min) (a.status === 'approved' ? err : warn)(`${words} words; ${a.pillar} pieces need at least ${min}`);

  for (const re of PRETEND_PLAY) {
    const hit = a.body.match(re);
    if (hit) err(`Pretend-play phrase "${hit[0]}". Our writers do not play games.`);
  }

  const internal = (a.body.match(/\]\(\/(now-playing|rewind|culture|explainers)\//g) || []).length;
  if (a.status === 'approved') approved.push({ slug, internal });
  console.log(`  ok     ${a.status}, ${words} words, ${a.sources} sources, ${internal} internal links`);
}

if (approved.length > 3) {
  for (const { slug, internal } of approved) {
    if (internal === 0) {
      warnings++;
      console.log(`\n  warn   ${slug} has no internal links to other Daily Player articles`);
    }
  }
}

console.log(`\n${files.length} article(s), ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
