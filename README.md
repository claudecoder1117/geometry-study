# Geometry Study — Period 2

A plain, professional study tool for Geometry Honors (no gamification):
practice questions with instant right/wrong feedback, interactive concept
recaps, and leaderboards for **time spent** and **correct answers**
(day / week / all time).

## Layout

```
study/
  build.py            assemble single-file index.html (template + topics + client)
  template.html       page skeleton, CSS, core math helpers (R, pick, shuffle,
                      PT, sgn, mkQ, registerTopic) between __HELPERS_START__ /
                      __HELPERS_END__, plus /*__MANIFEST__*/,
                      /*__TOPIC_FILES__*/ and /*__CLIENT__*/ placeholders
  client.js           UI: modes, practice engine, recaps, sign-in/join flow,
                      heartbeat time+correct logging, leaderboards
  topics/manifest.json  {currentUnit, active, archive, assignmentSets}
  topics/*.js         topic files: registerTopic({id, name, tag, units,
                      added, assignments, recap, generate}) — generators are
                      ORIGINAL procedurally generated problems, never copies
                      of homework
  backend/Code.gs     Google Apps Script web app (Accounts, JoinRequests,
                      TimeLog, Attempts sheets)
  backend.json        {"api": "<web app exec URL>"} — empty until deployed
  tests/test_topics.js  structural (300 samples/topic) + recap + manifest tests
  tests/test_mastery.js the mastery math (bands, recency weighting, grouping)
  tests/test_backend.js the real Code.gs on an in-memory sheet mock: attempt
                      log + parity with the pre-attempt-log backend
  tests/test_build.js   build checks: build id, auto-update script, logTime
                      and leaderboard code unchanged, no history.back()
  tests/test_attempts_browser.js  end-to-end in headless Chromium (needs
                      Playwright; prints SKIP without it)
  tests/gas_mock.js     the Apps Script stand-in the tests use
  tests/run_all.sh      runs all of the above
```

## Build

```
python3 build.py          # writes index.html (gitignored on `source`)
sh tests/run_all.sh       # run before/after changes
python3 deploy.py --check # what is live vs. this branch
python3 deploy.py         # test, deploy Pages + the mirror, verify (see CLAUDE.md)
```

The browser test needs Playwright with Chromium; point `NODE_PATH` at a
`node_modules` that has it (`NODE_PATH=/path/to/node_modules sh tests/run_all.sh`).
Without it that one test prints SKIP and the rest still run.

`build.py` bakes `backend.json`'s `api` URL into the client. With an empty
URL the app still practices fine; sign-in and the leaderboard show that
the leaderboard server is not connected.

## Leaderboard backend setup (one-time)

1. Create a new Google spreadsheet.
2. Extensions > Apps Script, paste `backend/Code.gs`, save.
3. In the Apps Script editor, run `setup_` once (or visit the /dev URL
   with `?action=setup`) to create the `Accounts`, `JoinRequests`,
   `TimeLog` sheets with headers.
4. Deploy > New deployment > Web app: Execute as **Me**, Who has access:
   **Anyone**. Copy the `/exec` URL.
5. Put it in `backend.json` as `{"api": "https://script.google.com/macros/s/.../exec"}`
   and run `python3 build.py`.

## The sign-in / device-join flow

Identity is **first name + last initial** by design (e.g. "Nicholas R.").
The owner-approval gate is the protection (see the SECURITY NOTE in
Code.gs) — a new device can never touch an account unless a device that
already holds the account token approves it.

1. Client makes a persistent device id (`gs_dev` in localStorage).
2. Sign in: client calls `checkName`. Unregistered → `register` creates
   the account bound to this device and returns a random account token
   (stored in localStorage, `gs_me`).
3. Name already registered and this device has no token → the UI asks
   "That name is already registered. Are you Nicholas R.?"
   - **That's me** → `requestJoin` creates a pending row keyed to this
     device id; the device polls `joinStatus` every 8s.
   - **Not me** → back to the form, with a middle-initial field so a
     different person can register separately ("Nicholas RM.").
4. The account owner's device calls `pendingJoins` (with its token) on
   app open and every minute. Pending requests show as a banner:
   "A new device wants to join your account (requested …)" with
   Approve / Deny → `resolveJoin`.
   - Approve: the requesting device's next `joinStatus` poll returns the
     account token. Both devices now log time + correct answers to the
     SAME account — one leaderboard entry.
   - Deny: the request row is consumed; the device sees "Request denied"
     and can re-request.

## Time + correct-answer tracking

While a practice session is open and the tab is visible, the client
counts seconds (and correct answers as they happen). Every ~20 seconds,
and on session end / page hide, the delta is sent via `logTime`
(`sendBeacon` on page hide so nothing is lost). The backend clamps
values and accumulates per (account, date). The board sums per account
for `day` / `week` (Monday-start, America/New_York) / `ever`.

## Per-attempt log (Attempts sheet)

Every graded question, in practice and in the recap's "Try one", is
recorded as one row in the `Attempts` sheet, next to (not instead of)
`logTime`:

| name | ts | time | topic | concept | kind | correct | id |
|------|----|------|-------|---------|------|---------|----|
| Nicholas R. | 1796242520311 | 2026-12-02 15:15:20 | triangle-angle-sum | triangle-angle-sum | mc | 1 | a… |

- `ts` is epoch milliseconds, a plain number; `time` is the same moment
  as a readable date-time.
- `concept` is what the question practices: the question's own `concept`
  tag (Unit 4 topics tag every question type), `vocab` for flashcards,
  otherwise the topic id.
- `kind` is `mc`, `exact`, `flash` (self-graded) or `prove` (correct =
  every reason picked right the first time).
- Only signed-in students are logged, like time. No question text or
  typed answers are stored, only right/wrong.

The client queues attempts in localStorage (`gs_aq`) and sends them in
batches of up to 20 (`logAttempts`) every ~20 seconds, at the end of a
session, and by `sendBeacon` when the page is hidden. Each attempt has a
random id; the backend skips ids it already stored, so a retry never
double-counts. If the backend doesn't have `logAttempts` yet, attempts
stay queued (up to 500) and go up once it does.

Query one student's rows with `myAttempts` (token required, own rows
only, optional `concept=` / `topic=` / `since=`). In the app's console:
`api('myAttempts',{token:ME.token,concept:'triangle-angle-sum'},console.log)`.
The mastery view (below) is built on it.

## Mastery view and adaptive practice (preview)

`#/mastery` ("My Mastery" on the home screen) shows weak / shaky / mastered
for each concept in the current unit, grouped by topic, from `myAttempts`
plus any answers still queued on the device. Accuracy is recency-weighted
(each older answer counts 0.85x the next): weak under 70%, mastered over
85% with the last 3 right, shaky in between.

For the same accounts, practice is adaptive: each question aims at one
concept, picked at random weighted by band (weak 5, shaky 3, not started
3, mastered 1), and "Practice my weak spots" serves only weak and shaky
concepts. Only accounts in `MASTERY_PREVIEW` (client.js) get either.
Details and how to check: `HANDOFF.md`.

## Updating the backend (keep the same URL)

The exec URL is baked into every copy of the app and serves the school
mirror, so it must never change. After editing `backend/Code.gs`:

1. Paste it over the code in the Apps Script editor and save.
2. Deploy > **Manage deployments** > the existing web app > pencil icon >
   Version: **New version** > Deploy. (Not "New deployment": that makes
   a new URL.)

The `Attempts` sheet creates itself on the first logged attempt.

## Adding topics (for the daily sync job)

Adding a topic is data-only:

1. Add `topics/<slug>.js` following the registerTopic contract:
   `id, name, tag, units: ['2'], added, assignments: [...set ids...],
   recap: {title, intro, steps: [{h, body, ex: [lines...]}]}` with a
   `generate()` function returning `mkQ(...)`. Problems must be
   original procedurally generated questions — never copies of homework.
   Optional but wanted for the current unit: `concepts: {slug: 'Name'}`
   and `q.concept = 'slug'` on every question `generate()` returns, so
   mastery and adaptive practice can tell the question types apart
   (`tests/test_topics.js` checks every tag is declared and every declared
   concept comes up).
2. Add the slug to `manifest.json` `active` (or `archive`), optionally
   extend `assignmentSets` (a set may have an empty `topics` list — it
   renders as "No problems posted yet").
3. Run `python3 build.py` and `node tests/test_topics.js`.

`Current Unit` mode is driven entirely by `manifest.currentUnit` and
each topic's `units` array: when the current unit has no topics, it
shows a plain empty state and links to Archive / Custom practice.

## Deploying

GitHub Pages serves the `main` branch, which holds only the built
`index.html`. The school mirror is the same page, served by the backend's
web app from the `AppHtml` sheet. `deploy.py` updates both from the pushed
`source` commit and checks that each one serves the new build id.
`push_mirror.py` (used by `deploy.py`) needs `.push_key`, the backend's
`PUSH_KEY` script property, which is gitignored.
