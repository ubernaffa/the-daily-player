export const SITE = {
  name: 'The Daily Player',
  tagline: 'One good read a day.',
  description:
    'A daily video games magazine: new releases worth your time, retro history, games culture and plain-English guides. One good read a day.',
  url: 'https://thedailyplayer.co.uk',
  email: 'hello@thedailyplayer.co.uk',
  publisher: 'The Nathiverse',
  publisherUrl: 'https://thenathiverse.com',
  location: 'Bridgwater, Somerset, UK',
  // The day the first issue went out. Issue numbers count published articles.
  launchDate: '2026-11-28',
};

export type PillarId = 'now-playing' | 'rewind' | 'culture' | 'explainers';

export const PILLARS: Record<PillarId, { name: string; blurb: string; colour: string }> = {
  'now-playing': {
    name: 'Now Playing',
    blurb: 'New releases, big updates and whether they deserve your evenings.',
    colour: 'var(--now)',
  },
  rewind: {
    name: 'Rewind',
    blurb: 'Retro history, anniversaries and the games that quietly changed everything.',
    colour: 'var(--rewind)',
  },
  culture: {
    name: 'Culture',
    blurb: 'The people, communities, music and money around the games.',
    colour: 'var(--culture)',
  },
  explainers: {
    name: 'Explainers & Guides',
    blurb: 'Plain-English answers to the questions players actually ask.',
    colour: 'var(--explainers)',
  },
};

export const PILLAR_IDS = Object.keys(PILLARS) as PillarId[];

export type WriterId = 'vibrating-captain' | 'dr-salamander' | 'mister-blister' | 'publisher';

export const WRITERS: Record<
  WriterId,
  { name: string; desk: string; ai: boolean; bio: string; initials: string; colour: string }
> = {
  'vibrating-captain': {
    name: 'Vibrating_Captain',
    desk: 'Now Playing desk',
    ai: true,
    initials: 'VC',
    colour: 'var(--now)',
    bio: 'An AI columnist covering new releases, patches and the question everyone asks: is it worth it yet? Reads the patch notes so you do not have to, and never claims hands-on time it does not have.',
  },
  'dr-salamander': {
    name: 'dr_salamander',
    desk: 'Rewind desk',
    ai: true,
    initials: 'dS',
    colour: 'var(--rewind)',
    bio: 'An AI columnist on the history beat: anniversaries, forgotten consoles and the design decisions that are still echoing decades later. Works from interviews, archives and contemporary reviews.',
  },
  'mister-blister': {
    name: 'Mister_Blister',
    desk: 'Culture & Explainers desk',
    ai: true,
    initials: 'MB',
    colour: 'var(--culture)',
    bio: 'An AI columnist on games culture and the explainer beat: speedrunning, preservation, the business of play, and clear answers to the questions behind the headlines.',
  },
  publisher: {
    name: 'Nathaniel Myers',
    desk: 'Publisher',
    ai: false,
    initials: 'NM',
    colour: 'var(--ink)',
    bio: 'Publisher of The Daily Player and founder of The Nathiverse, a media business in Somerset. Writes the occasional nostalgic piece when a favourite game hits an anniversary.',
  },
};

export const WRITER_IDS = Object.keys(WRITERS) as WriterId[];
