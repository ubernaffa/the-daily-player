---
description: Produce, check and publish today's Daily Player article with the full agent team.
---

Run today's edition of The Daily Player, following "The daily run" in `CLAUDE.md` exactly.

1. Work out today's date (Europe/London) and the rota writer: days since 2026-11-28, modulo 3 (0 = writer-rewind, 1 = writer-now, 2 = writer-culture), unless `editorial/calendar.md` names someone else for today.
2. If an article for today is already published (check `editorial/log.md` and `src/content/articles/`), stop and report that.
3. Use the **editor** agent to commission and write the brief.
4. Use the day's **writer** agent to research and draft from the brief.
5. Use the **graphics** agent to make the art.
6. Use the **editor** agent to review. If returned, send the notes back to the writer and review again. Maximum two rounds, then use the reserve procedure.
7. Use the **site-manager** agent for SEO, internal links, `npm run check:articles` and `npm run build`.
8. Commit with the message `Issue N: <headline>` (N = number of approved articles), push to `main`, and append to `editorial/log.md`.
9. Finish with a three-line report: headline, writer, and the live URL (`https://thedailyplayer.co.uk/<pillar>/<slug>/`).

If anything blocks publishing (no reserve available, build fails and cannot be fixed), do not push. Report the problem clearly instead.
