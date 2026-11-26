# best-household-budget-site-20261126

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/StarsN/best-household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/StarsN/best-household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth — a household budget book: track income and spending, set a monthly budget for every category, save toward goals, and see where the money goes — all in the browser, with no account and no cloud. It ships with the Alvarez family's six-month ledger (Jun–Nov 2026) so every page shows real figures, and every control works: add, edit and delete transactions, filter and search the ledger, change budget limits, fund savings goals, and export CSV or JSON.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — the dashboard is on `#/`, the ledger on `#/transactions`, budgets on `#/budgets`, goals on `#/goals`, insights on `#/insights`, and data tools on `#/settings`.

To hand the site in exactly as the grader runs it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Data

Figures come from the sample household ledger baked into `app/data.js` — the site makes no network requests at run time, and your own entries are stored only in the browser's local storage. Money is kept in whole cents so the sums are always exact.

## Layout

- `main.ts` — the entrypoint: copies `app/` and `screenshots/` to the output directory and writes `dossier.json`.
- `app/index.html` — the page shell.
- `app/style.css` — all styling (system fonts, no external assets).
- `app/data.js` — categories, budgets, recurring bills, the sample ledger, and the localStorage store.
- `app/format.js` — money, date and month formatting.
- `app/charts.js` — hand-drawn canvas charts (spending donut, six-month trend).
- `app/views.js` — the dashboard, transactions, budgets, goals, insights and settings views.
- `app/main.js` — the hash router and control wiring.
- `serve.ts` — a tiny static server for local development.
- `vendor/makefun-frontend.ts` — the kit's dossier builder, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
