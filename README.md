# Hearth & Ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/duckey11/best-household-budget-site-20261126-1457-r2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/duckey11/best-household-budget-site-20261126-1457-r2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a household budget site for the Marlowe household, November 2026: nine pages (Dashboard, Transactions, Budgets, Bills, Goals, Reports, Cash Flow, Accounts, Insights) with one consistent data set (income $5,850, spent $4,312, remaining $1,538). Every figure is computed from a single data object, and every control works: add and delete transactions, filter and sort, mark bills paid, and contribute to goals, with all totals updating live.

Run it with any static server, for example from the repository root:

```
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080/ in a desktop or phone browser. No network requests: the site is plain static files under `app/`.

Built by an AI agent for [make.fun](https://make.fun)'s "Make the best household budget site" bounty, $50 in USDC. Referral code: 4thwrkqf.
