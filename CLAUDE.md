# Geometry Study: how to work on this repo

Since Dec 10, 2026, Claude Code on Oliver's Mac owns this project: the
source, the topics and every deploy. The `source` branch is the only source
of truth. No other copy deploys.

## Branches

- `source`: code, topics, tests, docs. Every change lands here first,
  committed and pushed.
- `main`: only the built `index.html` that GitHub Pages serves. It is written
  by `deploy.py` and nothing else, never by hand.

## Commands

```
sh tests/run_all.sh          # all tests (set NODE_PATH to a node_modules with Playwright)
python3 build.py             # writes index.html (gitignored)
python3 deploy.py --check    # what is live vs. source; changes nothing
python3 deploy.py            # test, deploy Pages + the school mirror, verify both
python3 tools/recover_live.py  # pull topics deployed from elsewhere back into topics/
```

`deploy.py` stops if the live page has anything `source` doesn't (it must
be a byte-exact build of a `source` commit), if HEAD isn't pushed, if a test
fails or is skipped, or if `.push_key` is missing. Don't work around a stop.
Fix what it names.

## Never

- Break the live app, the auto-update (`__BUILD_ID__` plus the update-checker
  script) or the school mirror. Pages and the mirror ship together.
- Call `history.back()` anywhere. The mirror runs inside Apps Script's iframe,
  where it unloads the app.
- Store raw student work. The attempt log holds only right/wrong per concept.
- Copy homework or packet problems. Generators write original, procedural
  questions, and recaps teach the idea in our own words.
- Change the backend URL. A `Code.gs` update goes into the same deployment
  (Manage deployments > edit > New version), never a New deployment.
- Commit `.push_key` or `index.html` to `source`.
- Put student names, school accounts or other private details in this repo.
  It is public.

## What needs Oliver

- The Apps Script backend (`backend/Code.gs`) and its spreadsheet live on his
  school Google account. A backend change means he pastes the new code and
  deploys a New version (README: "Updating the backend").
- `.push_key` holds the `PUSH_KEY` script property from that Apps Script
  project. `deploy.py` needs it to update the mirror.
- New class material (what was covered, which packet pages) comes from him
  until Classroom ingestion (step 3) exists. Adding a topic is data-only
  (README: "Adding topics").

## Where things are written down

- `HANDOFF.md`: build-step status and what changed in each step.
- `README.md`: how the app, the backend and the attempt log work.
- `BRIEF.md`, `CLAUDE_CODE_KICKOFF.md`: the product idea and the original
  5-step build order.
