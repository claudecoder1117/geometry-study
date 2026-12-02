# Study-guide SaaS — Claude Code kickoff (step 1 only)

Prepared Dec 2, 2026. The full brief lives in `BRIEF.md` in this folder.
This file is just the first session: per-question logging on top of Geometry
Study (build order step 1). Do steps 2–5 in later sessions, one at a time, so
each one can be checked before moving on.

## The product (purpose)

A teacher connects their Google Classroom. The app reads what the teacher
actually posts, builds a study guide from it that updates itself whenever new
material lands, and gives each student practice weighted toward the concepts
*they* personally keep missing. The student side is a study game; the teacher
side is a class heatmap showing which concepts the whole class is weak on —
the thing a teacher actually looks at before a test.

Why this one: the hard part already exists as Geometry Study (live since
Oct 14, 2026, Unit 4 triangles now). None of Quizlet / Kahoot / Gimkit
auto-generates a guide from the teacher's *actual Classroom content* and
keeps it current. Quizlet's AI takes uploaded notes; Kahoot's AI takes a
topic/scan/PDF/URL; Gimkit/Quizizz sync rosters and grades but don't build
the guide. The gap is "connect Classroom, guide builds itself."

Money: $10–15/month per teacher, individual teachers paying out of pocket
(not slow district sales). The payoff target is ~$4,000 of SaaS revenue by
late spring / early summer 2027 (a MacBook Air payoff). At $10/mo that's 400
teacher-months; at $15/mo, 267.

## How it works (the design)

Three pieces:

1. **Ingestion.** The Classroom API reads the teacher's courses, coursework,
   materials, and grades — all structured data, no model needed to read it.
   Classwork topic headers are the primary grouping (most teachers organize
   assignments under headers). The stream (announcements/materials) is the
   backup for things that never made it into Classwork; dedupe anything that
   shows up in both. File contents live on Drive links, so the Drive API
   reads those too — that's a second scope and a second ingestion step.
2. **The loop.** Log every attempt: student, topic/concept, question type,
   correct/incorrect. Mastery per concept is rolling accuracy, weighted to
   recent attempts: under 70% weak, 70–85% shaky, over 85% with 3 correct
   in a row mastered. The practice pool serves weak concepts heaviest,
   mixes in shaky ones, and only sprinkles mastered ones for spaced review.
   A student who misses triangle-angle-sum gets more of it, not just more
   geometry in general.
3. **Teacher view.** A class heatmap per concept, not just a time/correct
   leaderboard.

Question generation is two-track, and it happens once per topic, then cached
— never per student, never per attempt:

- **Quantitative subjects** (geometry, algebra, chem calcs): a cloud model
  writes question templates once; the app varies the numbers per attempt,
  procedurally. Correct by construction, zero model cost at serve time.
- **Conceptual subjects** (bio, history, English): the model writes the full
  question bank per topic once (multiple choice with distractors,
  flashcards). Variation per attempt is only shuffling answer order and
  rotating which questions appear.
- **Guards:** the model writes only from the teacher's actual posted
  material, never from general knowledge, and the teacher reviews a
  generated topic before students see it. That review gate matters most
  for conceptual subjects, where a made-up fact is worse than a wrong
  number. Local inference is not worth it — in-browser models are too weak
  to write reliable questions, and self-hosting costs more than the API
  calls.

## The existing codebase (what you're building on)

- Repo: `geometry-study` (GitHub user `claudecoder1117`), live at
  https://claudecoder1117.github.io/geometry-study/
- Source in `~/workspace/games/study/`: `template.html`, `client.js`,
  `build.py`, `manifest.json`, `topics/*.js` (20 topics), `tests/`,
  `backend/`, `backend.json`, `push_mirror.py`.
- Each topic file has a recap (notebook-page style), vocab arrays, worked
  solutions (`work` arrays with op/why steps), and procedurally generated
  questions. Questions are always synthesized, never copied from homework
  or packets. Four question formats exist: multiple choice, exact (typed
  answer), flashcards, prove (pick the reason for each proof step).
- Sign-up is first name + last initial only, no email/password. A second
  device entering a registered name triggers an owner-approved join
  request.
- Backend is a Google Apps Script + a "Geometry Study Leaderboard"
  spreadsheet on a school Google account. Today's logging is `logTime` in
  `client.js`: aggregate time + correct answers per student only. It does
  NOT know which concept a student missed — that is exactly what step 1
  fixes.
- `build.py` stamps `window.__BUILD_ID__` and each template ships an
  update-checker that reloads the app when a newer build id appears. The
  live app must keep auto-applying pushed updates — never break this.
- There is also a school-laptop mirror served from the same Apps Script
  web app (school laptops block github.io), pushed by `push_mirror.py`
  after each deploy. Apps Script HtmlService rule: NEVER use
  `history.back()` in the mirror HTML — it unloads the app to
  about:blank. In-app back buttons walk the app's own route stack.
- Deploy note: `gh_pages_deploy.py` fails with `ModuleNotFoundError:
  dynamic_credentials` unless run with
  `PYTHONPATH=/opt/muse/skills/custom-connector-setup/bin`.

## Before you paste the prompt

1. Clone the `geometry-study` repo's `source` branch locally and open it in
   Claude Code: `git clone -b source
   https://github.com/claudecoder1117/geometry-study.git`
   (Dec 2, 2026: the source now lives on that branch — main only holds the
   built `index.html`. The deploy script only ever touches `index.html` on
   main, so the source branch is safe from deploys.)
2. `BRIEF.md` and this file are already in the repo root on that branch —
   no copying needed.
3. Do not touch the live deploy until step 1 checks out locally.

## Paste this into Claude Code (session 1)

> Build step 1 of the study-guide SaaS from BRIEF.md in this repo. The
> product is a teacher-facing study guide that auto-builds from Google
> Classroom and adapts practice per student per concept — but this session
> is ONLY the logging foundation, on top of the existing Geometry Study
> app.
>
> Do ONLY this step — do not build a mastery view, Classroom ingestion,
> question generation, or any teacher dashboard yet:
> 1. Log every practice attempt, on top of the existing `logTime`
>    endpoint: student, topic/concept, question type, correct/incorrect,
>    timestamp. Keep `logTime` and the existing leaderboard working
>    exactly as-is.
> 2. Backend: extend the Apps Script + spreadsheet to store attempts
>    (new sheet or new columns, your call — but the existing leaderboard
>    sheet must keep working untouched).
> 3. The attempt data must be queryable per student per concept, because
>    step 2 will compute mastery bands from it (<70% weak, 70–85% shaky,
>    >85% with 3 in a row mastered). Do not compute or display mastery in
>    this step.
> 4. Keep the auto-update mechanism (`__BUILD_ID__` + update-checker) and
>    the school Apps Script mirror working. Never use `history.back()` in
>    any Apps Script HTML.
> 5. Run the existing test suite and keep it green.
>
> Stop when step 1 is done and tell me exactly how to run it and what to
> check. Do not start step 2 (mastery view) until I say so.

## How to check step 1 worked

- Existing tests pass (`tests/`).
- Answering practice questions writes attempt rows (student,
  topic/concept, question type, correct/incorrect, timestamp) to the
  spreadsheet.
- The leaderboard still shows time + correct answers exactly as before.
- The live app still auto-applies the new build with no manual refresh;
  the school mirror still loads.

## Later sessions (one prompt each, after step 1 checks out)

- Step 2: mastery view for one student (me) in Unit 4 triangles —
  weak/shaky/mastered per concept from the step 1 attempt log.
- Step 3: Classroom ingestion prototype — read my own Geometry course
  materials via the Classroom API as a student, map them to topics
  (Classwork headers = grouping, stream = backup, dedupe; Drive API for
  file contents). Proves the pipeline before any teacher is involved.
- Step 4: auto-guide generation — a cloud model writes a topic once
  (recap + question templates/bank) from ingested material, cached;
  quantitative = procedural number variation, conceptual = full written
  bank; teacher review gate before students see it.
- Step 5: ask Housen (my Geometry Honors teacher) to pilot it as the
  teacher connection. That's my call, not assumed.

## Non-goals / hard constraints (do not build these)

- No OAuth verification work yet — Classroom scopes are Sensitive and
  Google requires verification before a public launch, but a
  one-teacher pilot doesn't need it. Deal with verification when there
  are real users.
- No Stripe or payments yet — payment accounts need an adult holder
  (my dad would hold it); that conversation happens before step 5.
- No clip maker, no league-site hub. This product only.
- Questions always synthesized, never copied from homework/packets.
- Store minimal student data: per-concept right/wrong counts, not raw
  submissions. Schools care about this; say so plainly in the product.
- Never break the live app, the auto-update, or the school mirror.
