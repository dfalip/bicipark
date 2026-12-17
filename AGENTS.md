# BiciPark release checks

- Check the current GitHub base and both Vercel domain assignments before choosing a branch. Never push to the branch serving production. Use independent branches and draft PRs. Do not merge, enable auto-merge or promote deployments automatically.
- For offline changes run `node --test tests/offline-arcade.test.cjs` and `npm test`. Keep versioned asset keys exact. Use an explicit list for public game navigations only.
- Repeat in fresh desktop and mobile browser contexts on localhost. Register /sw.js online, wait for the active worker, switch offline before visiting each game with a query string, and check the game canvas and controls. A mocked cache does not validate a browser installation.
- See [reconciliation backlog](docs/reconciliation-115.md) for the dated release baseline. Recheck it before relying on it.
- For #140 run `python tools/qa/offline-upgrade.py` with Playwright, Chromium and the #115 base commit available locally. This exercises the v28 to v29 worker transition against current static files.
