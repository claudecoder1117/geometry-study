# Study-guide SaaS — build brief (prepared Nov 28, 2026)

oliver's pick, Nov 28: the teacher-facing study-game/guide is intriguing, and so is
the AI clip maker. This brief does the Classroom API dig the main chat asked
about, and designs the personalization loop he flagged as "needs work on this
concept -> practice it more". Dec 2, 2026: oliver picked the study guide over
the clip maker — decision made, build this one.

## The idea in one line
Teacher connects Google Classroom. The app reads what the teacher actually
posts, builds a study guide that updates itself as new material lands, and
gives each student practice weighted toward the concepts *they* keep missing.

## Why this one wins for oliver (vs the clip maker)
- He already owns the hard part. Geometry Study (live since Oct 14, Unit 4
  now) already has: per-topic files with recap + vocab + worked solutions,
  procedurally generated questions (never copied from homework), assignment
  sets, and a leaderboard that logs time + correct answers. The clip maker
  starts from zero.
- Clip maker is crowded and compute-expensive. OpusClip Starter $15/mo,
  Pro $29/mo ($14.50 billed annually); Eklipse Premium from $24.99/mo;
  Sizzle.gg Starter $4.99/mo. One OpusClip credit = 1 minute of source
  video. At a $10/mo subscription, video processing + transcription +
  captioning eats the margin before he has any edge — OpusClip/Eklipse
  already do gaming clips with facecam layouts and virality scores.
- The study guide's edge is real and narrow: none of Quizlet / Kahoot /
  Gimkit auto-generates from the teacher's *actual Classroom content* and
  keeps it current. Quizlet's AI tools take uploaded notes/slides/PDFs;
  Kahoot's AI takes a topic, a scan, a PDF or a URL; Gimkit/Quizizz sync
  rosters and grades with Classroom but don't build the guide from the
  classwork. The gap is "connect Classroom, guide builds itself".

## Classroom API — what it can actually read
Verified against Google's Classroom API docs, Nov 28, 2026:
- `classroom.courses.readonly` — list the teacher's classes.
- `classroom.courseworkmaterials.readonly` — classwork materials.
- `classroom.coursework.students.readonly` — coursework + grades for
  students in classes the teacher teaches.
- `classroom.student-submissions.students.readonly` — per-student
  submissions/grades (this is what powers per-student personalization
  from the teacher side).
- `classroom.announcements.readonly`, `classroom.topics.readonly`.
- What it does NOT give directly: file contents. Materials are mostly
  Drive links — reading a PDF / Slides / Docs needs the Drive API too.
  That's a second scope and a second ingestion step (extract text, then
  turn it into topics).
- His current Geometry Study sync does NOT use this API — it's a daily
  browser read of Classroom as his student account. So the API path is
  new work, not a reuse.

## The catch to know before building
- Classroom scopes are Sensitive. Google requires OAuth verification
  before a public launch; an unverified app shows a warning and only a
  small number of users can use it. A public Marketplace listing also
  needs review + a demo video showing how each scope is used, and
  restricted scopes can trigger a security assessment past 100 users.
- That does NOT block a pilot: build it, run it for one teacher/class
  first, deal with verification when there are real users to justify it.
- Payments: same 18+ issue as before — Stripe/ad accounts need an
  adult holder, so dad would hold the payment account (as noted Nov 3).
  Worth confirming with dad that SaaS revenue through his account still
  counts toward the ~$4,000 payoff.
- Student data: schools care a lot about this. The product should store
  as little as possible — per-concept right/wrong counts, not raw
  submissions — and say that plainly to any teacher.

## The personalization loop (the part that needs work)
Current Geometry Study tracks only aggregate time + correct per student
(`logTime` in client.js). It does not know *which* concept a student
missed. The fix:
1. Log every attempt: student, topic/concept, question type, correct/incorrect.
2. Mastery per concept = rolling accuracy, weighted to recent attempts.
   Rough bands: <70% weak, 70–85% shaky, >85% with 3 correct in a row mastered.
3. Serving rule: the practice pool weights weak concepts heaviest, mixes
   in shaky ones, and only sprinkles mastered ones for spaced review.
   A student who misses triangle-angle-sum gets more of it, not just more
   geometry in general.
4. Teacher view: a class heatmap — which concepts the whole class is weak
   on — not just a time/correct leaderboard. That's the thing a teacher
   would actually look at before a test.
5. Guide updates: when new Classroom material appears, a new topic (or a
   new section in an existing topic) is generated from it, and the guide
   re-ranks itself. Same daily-sync pattern the Study app already runs.

## Money math to the $4,000 payoff (late spring / early summer 2027)
- At $10/mo per teacher: 400 teacher-months = $4,000. E.g. ~67 teachers
  paying for 6 months, or ~34 for 12 months. Deadline is ~6–7 months
  away, so the realistic shape is dozens of teachers, not hundreds in
  one month.
- At $15/mo per teacher: 267 teacher-months (~45 teachers x 6 months).
- Fast path is individual teachers paying out of pocket (~$10/mo), not
  school/district sales — those are slow and data-review heavy.
- Clip maker at $10/mo would need the same 400 user-months, but with
  video-processing costs on every clip and entrenched competitors at
  $5–$29/mo. Harder margin, no head start.

## Suggested build order (build-first, one step at a time)
1. Per-question logging in Geometry Study: topic + concept + correct,
   on top of the existing logTime endpoint. No new product yet.
2. Mastery view for one student (himself): weak/shaky/mastered per
   concept in Unit 4 triangles.
3. Classroom ingestion prototype: read his own Geometry course materials
   via the API as a student, map them to topics — proves the pipeline
   before any teacher is involved.
4. Auto-guide: generate a recap + practice set from ingested material,
   same topic-file format the app already uses.
5. Then: ask Housen to pilot it as the teacher connection. That's his
   call — not assumed here.

## Open decisions for oliver
- ~~Build the study-guide first, or the clip maker?~~ Decided Dec 2, 2026: study guide.
- Price per teacher ($10 vs $15), or per student?
- Pilot teacher: Housen, or someone else?

Sources: Google Classroom API scopes + courseWork.list docs
(developers.google.com/workspace/classroom); Quizlet AI tools page;
Kahoot AI support page; OpusClip pricing via opus.pro (Nov 23, 2026
vendor pages); Geometry Study source in ~/workspace/games/study/
(topics/classifying-triangles.js, client.js logTime, manifest.json).
