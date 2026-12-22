---
okf_version: "0.3"
title: "oriz-apps-desktop-oriz-screen-watch knowledge"
description: "Repository scope, commands, and navigation for oriz-apps-desktop-oriz-screen-watch within the ORIZ site family."
license: AGPL-3.0-or-later
---

# oriz-apps-desktop-oriz-screen-watch knowledge

A [screener.in](https://www.screener.in) fundamentals + value-score tracker for a watchlist of Indian value stocks. Scrapes the company ratio block for each tracked NSE ticker, computes a cross-sectional multi-factor value score (NSE Nifty500 Value 50 methodology), ranks the universe cheapest-first, and alerts on Telegram when a stock newly enters the top-N ("newly cheap"). State lives as JSON in git (git-as-DB); a static dashboard renders the ranked table.

## Scope and ownership

- Checkout: `subs/oriz-apps/subs/oriz-apps-desktop-oriz-screen-watch` inside `oriz-site`.
- This repository owns its local source, commands, architecture, decisions, and review lessons. Family policy and routing belong to the [ORIZ umbrella](../../../../../okf/index.md).
- This checkout has no checked-out child repositories declared in its root `.gitmodules`.
- Parent bundle: [oriz-apps](../../../okf/index.md).

## Commands

Commands below are taken from the checked-out package manifests. Run them in the listed directory; deploy and publishing commands are not implied by a build.

### `site`

Source: [site/package.json](../site/package.json).

`pnpm install` installs this package.

| Command | Script |
| --- | --- |
| `pnpm run dev` | `astro dev` |
| `pnpm run build` | `astro build && node scripts/copy-data.mjs` |
| `pnpm run preview` | `astro preview` |
| `pnpm run test` | `vitest run` |

## Local sources

- [README.md](../README.md)
- [AGENTS.md](../AGENTS.md)

Package scripts and `.gitmodules` describe this checkout. Older README names and URLs may describe a retired deployment; use the umbrella route table before deploying.
