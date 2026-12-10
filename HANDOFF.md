# HANDOFF

Last updated: Dec 10, 2026. The source of truth is the `source` branch of
`claudecoder1117/geometry-study`. Since Dec 10, Claude Code on Oliver's Mac
owns the source and all deploys, which go through `deploy.py` (see
`CLAUDE.md`).

## Status

| Step | What | State |
|------|------|-------|
| 1 | Per-attempt log (`Attempts` sheet) | **Live** since Dec 2 (build `2dd3b8b4c4dc`) |
| 2 | Mastery view for one student (oliver H.), Unit 4 | **Live** since Dec 2 (build `5910ca954ef4`) |
| 3 | Classroom ingestion prototype | Not started |

## Dec 10: one owner, one deploy path

The Dec 3 and Dec 9 deploys (new topics Isosceles & Equilateral Triangles
and Congruent Triangles) were built from a copy that never reached
`source`. They are recovered in commit `ee43e32`, and a build of it is
byte-identical to the page that was live (`7557e7a6579e`).

To keep that from happening again:

- `deploy.py` is now the only way to deploy. It builds from the pushed
  `source` commit, runs every test, updates Pages and the mirror together,
  records `source@<sha>` in the `main` commit, and refuses to deploy if
  the live page holds anything `source` doesn't.
- `tools/recover_live.py` pulls topics deployed from elsewhere back into
  `topics/` and proves the rebuild is byte-identical.
- `CLAUDE.md` holds the working rules for this repo.

## Step 2: what changed

A **My Mastery** screen (`#/mastery`) showing one row per concept in the
current unit (Unit 4: Classifying Triangles, Triangle Angle Sum). Each row
has a band (Weak / Shaky / Mastered / Not started), a bar with marks at 70%
and 85%, and "`pct`% · `n` tries".

**The math** (`client.js`, between `__MASTERY_START__` and `__MASTERY_END__`):

- Accuracy is recency-weighted. The latest answer counts 1, and each older
  answer counts 0.85× the one after it, so the 5th-latest answer counts
  about half as much as the latest.
- The band comes from that accuracy rounded to a whole percent (the number
  on screen), so the label and the number always agree:
  - **weak**: under 70%
  - **mastered**: over 85% **and** the last 3 answers right
  - **shaky**: everything else in between, including over 85% without
    3 in a row (the row then says "get N more right in a row")
  - **not started**: no answers yet
- Every graded format counts the same: multiple choice, typed, flashcards
  (self-graded), proofs, and the recap's "Try one".
- Examples: 6 right then 1 wrong = 78%, shaky. 10 right = mastered; one
  slip makes it 82%, shaky; 3 more right = 90%, mastered again.

**Concept = topic id today.** No generator tags finer concepts yet. If a
generated question ever carries `concept: 'some-slug'`, that concept gets
its own row under its topic automatically.

**Data:** the step 1 `myAttempts` endpoint, plus answers still waiting on
the device, so the view is current right after practice. It lets an
upload that's already in progress finish first. Attempts sent by beacon
are left out until confirmed, so nothing is counted twice (tested).
**No backend change.**

**Only for oliver H.:** the home card is hidden, and `#/mastery` sends
everyone else home. The list is `MASTERY_PREVIEW` in `client.js`
(lowercase names). This is a preview switch, not security; `myAttempts`
only ever returns the caller's own rows anyway.

**Unchanged** (tests check this): `logTime`, the leaderboard, the
auto-update script and build id, the school mirror, `backend/Code.gs`. No
`history.back()` anywhere.

## Files changed in step 2

- `client.js`: the mastery math block, the mastery screen code
  (`masteryAllowed`, `openMastery`, `loadMastery`, `renderMastery`), a
  `mastery` route case, and `renderIdLine()` now also shows or hides the
  card.
- `template.html`: the "My Mastery" menu card (hidden by default), the
  `s-mastery` screen, and styles (`.mrow`… and the `.ic-g` icon colour).
- `tests/test_mastery.js` (new): band edges, exact weighted values,
  recency, and per-concept grouping (27 checks).
- `tests/test_attempts_browser.js`: scenario 8, the mastery view end to
  end (gating, bands, queued answers, no double count).
- `tests/test_build.js`: the view is wired in and gated.
- `tests/run_all.sh`: also runs `test_mastery.js`.
- `HANDOFF.md`: this file.
- `backend/Code.gs`: **not changed**, so no Apps Script redeploy.

## Deploying

`python3 deploy.py` (with `NODE_PATH` set for the browser test). Use
`python3 deploy.py --check` first to see what is live. Step 2 needed no
Apps Script change.

## How to check it

**Locally:**

```
NODE_PATH=/path/to/node_modules sh tests/run_all.sh
```

Expect: 23 topics, 27 mastery, 77 backend, 26 build and 47 browser checks
passing.

**Live, after the deploy:**

1. On the live site, signed in as **oliver H.**, the home screen shows
   **My Mastery** right under "Practice the Current Unit".
2. Tap it. You should see **My Mastery: Unit 4** with a row each for
   Classifying Triangles and Triangle Angle Sum. Anything never practiced
   says Not started.
3. Practice a few triangle questions, press End session, then open My
   Mastery again. The tries go up right away.
4. Signed out, or signed in as anyone else: no card, and `#/mastery` goes
   to the home screen.
5. The leaderboard still loads, an open tab still auto-updates (not
   mid-session), and the school mirror still loads.

## Step 1 reference (live)

- `Attempts` sheet: `name, ts (epoch ms), time, topic, concept, kind
  (mc|exact|flash|prove), correct (1|0), id`. One row per graded question,
  signed-in students only, right/wrong only.
- `logAttempts`: batched uploads from the device queue; it skips ids it
  already has (`re=1` checks every id).
- `myAttempts`: the caller's own rows (`token`, optional `concept`,
  `topic`, `since`).
- Backend updates: paste `Code.gs` into the existing project on the school
  account, then Deploy > Manage deployments > edit > **New version**.
  Never "New deployment".

## Known limits and open items

- Concept = topic, so Unit 4 shows one row per topic (4 now). Finer concept tags in the
  generators (e.g. exterior angle vs. missing angle) would give more
  useful rows. Not done.
- Possible older leaderboard bug: if `TimeLog` column B holds real dates
  rather than text, the Day and Week tabs are always empty. Unconfirmed.
- The `source` branch is public, and `BRIEF.md` and the kickoff name the
  teacher and family members. Consider moving the source to a private repo.
- Nothing yet uses mastery to choose questions: practice still draws
  evenly from the chosen topics. The design's "weak concepts heaviest" loop
  is the next piece (step 2b).
