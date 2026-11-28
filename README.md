[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Dedypol22/black-friday-deal-finder-01-entry/rank.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Dedypol22/black-friday-deal-finder-01-entry/reward.svg)](https://make.fun/competitions/black-friday-deal-finder-01)

# DealHunt

A focused Black Friday and Cyber Monday 2026 deal finder for US shoppers. Browse verified price drops, search products and retailers, filter by category or discount, and open a deal card for its evidence and store link.

Prices were checked on 28 Nov 2026 at 10:55 WIB against the named retailer or deals source shown on each card. Verdicts distinguish new lows, strong deals, good prices, and routine sales using the supplied evidence.

## Run locally

Serve the `app/` directory as static files, for example:

```sh
python3 -m http.server 8080 --directory app
```

Then open `http://localhost:8080` in a browser. All filtering and deal details run locally; store links open separately.

## File layout

- `app/index.html` — page shell and controls
- `app/style.css` — responsive layout and visual system
- `app/data.js` — checked deal data and derived lists
- `app/verdicts.js` — shopper-facing deal signals
- `app/filters.js` — filtering, discount math, and sorting
- `app/render.js` — hero, cards, and detail rendering
- `app/shots.js` — deterministic screenshot presets
- `app/main.js` — app boot and interaction wiring
- `main.ts` — copies the site and screenshots, then writes the dossier
- `screenshots/` — browser captures of the grid, filtered results, detail, and phone layout
