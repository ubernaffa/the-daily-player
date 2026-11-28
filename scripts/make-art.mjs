#!/usr/bin/env node
/**
 * The Daily Player house art generator.
 *
 * Makes original, abstract hero art from a small JSON spec, so every article gets
 * consistent artwork with zero licensing risk (no game characters, logos or box art).
 *
 *   node scripts/make-art.mjs editorial/art/<slug>.json
 *   node scripts/make-art.mjs --default            (site-wide social image)
 *
 * Spec fields:
 *   slug    article slug (folder under public/images/articles/)
 *   title   article headline (printed on the social card only)
 *   pillar  now-playing | rewind | culture | explainers
 *   motif   peaks | ziggurat | pixels | blocks | orbits | stripes
 *   seed    any integer; change it to get a different composition
 *
 * Writes hero.webp (1600x900), hero-800.webp and og.png (1200x630).
 */
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const INK = '#14182b';
const PAPER = '#eef0f4';
const SIGNAL = '#ffd23f';
const PILLAR = {
  'now-playing': { colour: '#2a3ef0', name: 'Now Playing' },
  rewind: { colour: '#c42a6c', name: 'Rewind' },
  culture: { colour: '#0b7f70', name: 'Culture' },
  explainers: { colour: '#a85700', name: 'Explainers & Guides' },
};

// ---------- helpers ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const W = 1600;
const H = 900;

// ---------- motifs ----------
function peaks(r, c, { ziggurat = false } = {}) {
  let s = `<rect width="${W}" height="${H}" fill="${mix(c, PAPER, 0.82)}"/>`;
  const sunX = 250 + r() * 1100;
  const sunY = 170 + r() * 160;
  s += `<circle cx="${sunX}" cy="${sunY}" r="${110 + r() * 60}" fill="${SIGNAL}"/>`;
  const layers = 4;
  for (let L = 0; L < layers; L++) {
    const t = L / (layers - 1);
    const base = mix(mix(c, PAPER, 0.55), INK, t * 0.85);
    const top = 360 + L * 110;
    const n = 7 + Math.floor(r() * 4);
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * W + (i && i < n ? (r() - 0.5) * (W / n) * 0.5 : 0);
      const y = top + (r() - 0.5) * 260 * (1 - t * 0.5);
      pts.push([x, y]);
    }
    for (let i = 0; i < n; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const mx = (x1 + x2) / 2;
      const shadeA = mix(base, i % 2 ? INK : '#ffffff', 0.06 + r() * 0.08);
      const shadeB = mix(base, INK, 0.1 + r() * 0.1);
      s += `<polygon points="${x1},${y1} ${x2},${y2} ${mx},${H}" fill="${shadeA}"/>`;
      s += `<polygon points="${x1},${y1} ${mx},${H} ${x1},${H}" fill="${shadeB}"/>`;
      s += `<polygon points="${x2},${y2} ${x2},${H} ${mx},${H}" fill="${shadeB}"/>`;
    }
    if (ziggurat && L === 2) {
      // A stepped temple in the middle distance, lit from the sun's side
      const cx = W * (0.35 + r() * 0.3);
      const steps = 7;
      const stepH = 54;
      const baseY = H - 120;
      for (let k = 0; k < steps; k++) {
        const w = 820 - k * 100;
        const y = baseY - (k + 1) * stepH;
        const lit = sunX < cx;
        s += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${stepH}" fill="${mix(c, INK, 0.25 + k * 0.03)}"/>`;
        s += `<rect x="${lit ? cx - w / 2 : cx + w / 2 - w * 0.42}" y="${y}" width="${w * 0.42}" height="${stepH}" fill="${mix(c, '#ffffff', 0.12)}" opacity="0.55"/>`;
        s += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="5" fill="${mix(c, '#ffffff', 0.35)}" opacity="0.7"/>`;
      }
      const dw = 64;
      s += `<rect x="${cx - dw / 2}" y="${baseY - stepH * 5 + 6}" width="${dw}" height="${stepH * 2 - 6}" fill="${INK}"/>`;
      s += `<polygon points="${cx - dw / 2},${baseY - stepH * 5 + 6} ${cx},${baseY - stepH * 5 - 18} ${cx + dw / 2},${baseY - stepH * 5 + 6}" fill="${INK}"/>`;
    }
  }
  return s;
}

function pixels(r, c) {
  const size = 50;
  const cols = W / size;
  const rows = H / size;
  const palette = [mix(c, PAPER, 0.85), mix(c, PAPER, 0.5), c, mix(c, INK, 0.5), INK];
  const f1 = 0.15 + r() * 0.2;
  const f2 = 0.1 + r() * 0.2;
  const ph = r() * 10;
  let s = '';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const v = (Math.sin(x * f1 + ph) + Math.sin(y * f2 * 1.3 + ph * 0.7) + Math.sin((x + y) * 0.09 + ph) + 3) / 6;
      const idx = Math.min(palette.length - 1, Math.floor(v * palette.length + (r() - 0.5) * 0.6));
      s += `<rect x="${x * size}" y="${y * size}" width="${size}" height="${size}" fill="${palette[Math.max(0, idx)]}"/>`;
    }
  }
  // a few signal-yellow "power-up" pixels
  for (let k = 0; k < 6; k++) {
    s += `<rect x="${Math.floor(r() * cols) * size}" y="${Math.floor(r() * rows) * size}" width="${size}" height="${size}" fill="${SIGNAL}"/>`;
  }
  return s;
}

function blocks(r, c) {
  const size = 75;
  const cols = Math.ceil(W / size);
  let s = `<rect width="${W}" height="${H}" fill="${INK}"/>`;
  const palette = [c, mix(c, '#ffffff', 0.35), mix(c, INK, 0.35), SIGNAL, PAPER];
  for (let x = 0; x < cols; x++) {
    const height = 2 + Math.floor(r() * 7);
    for (let y = 0; y < height; y++) {
      const fill = palette[Math.floor(r() * (y === height - 1 ? 5 : 3))];
      s += `<rect x="${x * size + 3}" y="${H - (y + 1) * size + 3}" width="${size - 6}" height="${size - 6}" rx="6" fill="${fill}"/>`;
    }
  }
  for (let k = 0; k < 3; k++) {
    const x = Math.floor(r() * (cols - 3));
    const y = 1 + Math.floor(r() * 3);
    const fill = palette[Math.floor(r() * 4)];
    for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, 1]]) {
      s += `<rect x="${(x + dx) * size + 3}" y="${(y + dy) * size + 3}" width="${size - 6}" height="${size - 6}" rx="6" fill="${fill}"/>`;
    }
  }
  return s;
}

function orbits(r, c) {
  let s = `<rect width="${W}" height="${H}" fill="${mix(c, INK, 0.75)}"/>`;
  const cx = W * (0.3 + r() * 0.4);
  const cy = H * (0.35 + r() * 0.3);
  for (let i = 9; i >= 1; i--) {
    s += `<circle cx="${cx}" cy="${cy}" r="${i * 95}" fill="none" stroke="${mix(c, '#ffffff', 0.2 + i * 0.03)}" stroke-width="${2 + (9 - i) * 0.6}" opacity="${0.25 + (9 - i) * 0.07}"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="70" fill="${SIGNAL}"/>`;
  for (let i = 1; i <= 7; i++) {
    const a = r() * Math.PI * 2;
    const rad = i * 95 + 95;
    s += `<circle cx="${cx + Math.cos(a) * rad}" cy="${cy + Math.sin(a) * rad}" r="${10 + r() * 22}" fill="${i % 3 ? mix(c, '#ffffff', 0.4) : PAPER}"/>`;
  }
  return s;
}

function stripes(r, c) {
  let s = `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
  const palette = [c, mix(c, INK, 0.4), INK, SIGNAL, mix(c, PAPER, 0.45)];
  let x = -400;
  while (x < W + 400) {
    const w = 30 + r() * 140;
    s += `<polygon points="${x},${H} ${x + w},${H} ${x + w + 520},0 ${x + 520},0" fill="${palette[Math.floor(r() * palette.length)]}"/>`;
    x += w + r() * 40;
  }
  return s;
}

const MOTIFS = { peaks, pixels, blocks, orbits, stripes, ziggurat: (r, c) => peaks(r, c, { ziggurat: true }) };

// ---------- social card ----------
async function socialCard({ heroPng, title, pillar }) {
  const font = (w) =>
    readFile(require.resolve(`@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-${w}-normal.woff`));
  const [f700, f800] = await Promise.all([font(700), font(800)]);
  const p = PILLAR[pillar];
  const size = title.length > 70 ? 54 : title.length > 45 ? 62 : 72;
  const el = (type, style, children) => ({ type, props: { style, children } });
  const tree = el('div', { width: 1200, height: 630, display: 'flex', position: 'relative', background: INK }, [
    { type: 'img', props: { src: heroPng, width: 1200, height: 630, style: { position: 'absolute', top: 0, left: 0, width: 1200, height: 630, objectFit: 'cover' } } },
    el(
      'div',
      {
        position: 'absolute', left: 48, bottom: 48, width: 760, display: 'flex', flexDirection: 'column',
        background: INK, padding: '36px 40px', borderLeft: `14px solid ${p.colour}`,
      },
      [
        el('div', { display: 'flex', color: SIGNAL, fontSize: 26, fontWeight: 700 }, p.name),
        el('div', { display: 'flex', color: '#ffffff', fontSize: size, fontWeight: 800, lineHeight: 1.02, marginTop: 12, letterSpacing: -1.5 }, title),
        el('div', { display: 'flex', alignItems: 'center', color: PAPER, fontSize: 24, fontWeight: 700, marginTop: 24 }, [
          el('div', { width: 16, height: 16, borderRadius: 8, background: SIGNAL, marginRight: 10 }, ''),
          'The Daily Player',
        ]),
      ],
    ),
  ]);
  const svg = await satori(tree, {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Bricolage', data: f700, weight: 700, style: 'normal' },
      { name: 'Bricolage', data: f800, weight: 800, style: 'normal' },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

// ---------- main ----------
async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error('Usage: node scripts/make-art.mjs editorial/art/<slug>.json | --default');
    process.exit(1);
  }

  if (arg === '--default') {
    const r = rng(1996);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${blocks(r, PILLAR['now-playing'].colour)}</svg>`;
    const heroPng = `data:image/png;base64,${(await sharp(Buffer.from(svg)).resize(1200, 630, { fit: 'cover' }).png().toBuffer()).toString('base64')}`;
    const png = await socialCard({ heroPng, title: 'One good read a day.', pillar: 'now-playing' });
    await writeFile(path.join(root, 'public/images/og-default.png'), png);
    console.log('Wrote public/images/og-default.png');
    return;
  }

  const spec = JSON.parse(await readFile(path.resolve(arg), 'utf8'));
  const { slug, title, pillar, motif, seed } = spec;
  if (!PILLAR[pillar]) throw new Error(`Unknown pillar "${pillar}"`);
  if (!MOTIFS[motif]) throw new Error(`Unknown motif "${motif}". Use: ${Object.keys(MOTIFS).join(', ')}`);

  const body = MOTIFS[motif](rng(Number(seed) || 1), PILLAR[pillar].colour);
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>`);
  const out = path.join(root, 'public/images/articles', slug);
  await mkdir(out, { recursive: true });

  await sharp(svg).webp({ quality: 82 }).toFile(path.join(out, 'hero.webp'));
  await sharp(svg).resize(800).webp({ quality: 80 }).toFile(path.join(out, 'hero-800.webp'));
  const heroPng = `data:image/png;base64,${(await sharp(svg).resize(1200, 630, { fit: 'cover' }).png().toBuffer()).toString('base64')}`;
  await writeFile(path.join(out, 'og.png'), await socialCard({ heroPng, title, pillar }));

  console.log(`Wrote hero.webp, hero-800.webp and og.png to public/images/articles/${slug}/`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
