# The Daily Player

One good read a day. A daily video games magazine at [thedailyplayer.co.uk](https://thedailyplayer.co.uk), written and run by a team of Claude agents and published by The Nathiverse.

- **Site:** Astro static site, deployed by Vercel on every push to `main`
- **Newsroom:** six Claude Code agents in `.claude/agents/`, house rules in `CLAUDE.md`
- **Daily publishing:** `/daily-run` (also run automatically each morning)
- **Planning:** `/plan-fortnight` on Mondays, `/weekly-report` on Sundays

## Working on it

```sh
npm install
npm run dev            # preview at http://localhost:4321
npm run check:articles # validate articles against the house rules
npm run build          # build the site and search index
```

Articles live in `src/content/articles/`; editorial planning in `editorial/`.
