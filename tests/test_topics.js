#!/usr/bin/env node
// Structural + content tests for ALL topic files.
// Usage: node test_topics.js
// Loads core helpers + every topic in the manifest, then for each topic:
//   - 300 samples: exactly 4 unique choices, valid answer index, non-empty question.
//   - recap: title, intro (non-empty strings), >=3 steps, each step has
//     h/body (non-empty strings) and ex (array of >=1 strings).
//   - v2 (optional per topic): work arrays (worked solutions) are well
//     formed and their last math line states the correct answer; vocab
//     arrays (flashcards) are well formed; generateProve() returns short
//     proofs whose steps have >=3 unique reason options and a valid
//     answer index.
//   - concepts (optional per topic): `concepts` maps each concept slug to
//     a name; every generated question's `concept` is one of them, and
//     every declared concept actually comes up (adaptive practice asks for
//     questions by concept). A topic without `concepts` tags nothing.
// Also validates the manifest: currentUnit present, no slug in both
// active and archive, assignmentSets reference real topic ids, and every
// topic's `assignments` array references existing set ids.
// Exits non-zero on any failure.
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(BASE, 'topics', 'manifest.json'), 'utf8'));

// ---- core helpers: extracted verbatim from template.html (between the
// __HELPERS_START__ and __HELPERS_END__ markers) so the test runs against
// the EXACT helpers the shipped app provides.
const __tpl = fs.readFileSync(path.join(BASE, 'template.html'), 'utf8');
const __m = __tpl.match(/\/\/__HELPERS_START__[^\n]*\n([\s\S]*?)\n\/\/__HELPERS_END__/);
if (!__m) { console.log('FAIL: helper markers (__HELPERS_START__/__HELPERS_END__) missing in template.html'); process.exit(1); }
for (const h of ['R', 'pick', 'shuffle', 'PT', 'sgn', 'mkQ', 'registerTopic']) {
  if (!new RegExp('(?:const|function)\\s+' + h + '(?![\\w$])').test(__m[1])) {
    console.log(`FAIL: template.html helpers block does not define '${h}'`);
    process.exit(1);
  }
}
const { R, pick, shuffle, PT, sgn, mkQ, TOPICS, registerTopic } =
  eval('(function(){' + __m[1] + '\n;return {R, pick, shuffle, PT, sgn, mkQ, TOPICS, registerTopic};})()');

// ---- load topics ----
const slugs = [...manifest.active, ...manifest.archive];
for (const slug of slugs) {
  const file = path.join(BASE, 'topics', slug + '.js');
  eval(fs.readFileSync(file, 'utf8'));
}

let fails = 0;
const check = (cond, msg) => { if (!cond) { fails++; console.log('FAIL:', msg); } };

// ---- manifest checks ----
check(typeof manifest.currentUnit === 'string' && manifest.currentUnit.length > 0, 'manifest: currentUnit missing/empty');
check(!(new Set(manifest.active).size !== manifest.active.length || new Set(manifest.archive).size !== manifest.archive.length), 'manifest: duplicate slug in active/archive');
check(new Set([...manifest.active, ...manifest.archive]).size === slugs.length, 'manifest: slug in both active and archive');
const setIds = new Set();
for (const set of (manifest.assignmentSets || [])) {
  check(set.id && set.name && Array.isArray(set.topics), `assignmentSet missing id/name/topics: ${JSON.stringify(set)}`);
  check(!setIds.has(set.id), `assignmentSet duplicate id: ${set.id}`);
  setIds.add(set.id);
  for (const t of set.topics) check(slugs.includes(t), `assignmentSet '${set.id}' references unknown topic '${t}'`);
}

// ---- topic checks ----
const nonEmpty = (v) => typeof v === 'string' && v.length > 0;
for (const slug of slugs) {
  const t = TOPICS[slug];
  check(t, `${slug}: did not register`);
  if (!t) continue;
  check(t.generate && t.name && t.tag, `${slug}: missing generate/name/tag`);
  check(Array.isArray(t.units) && t.units.length > 0, `${slug}: units missing`);
  check(Array.isArray(t.assignments), `${slug}: assignments array missing`);
  for (const sid of (t.assignments || [])) check(setIds.has(sid), `${slug}: assignments references unknown set '${sid}'`);
  // recap
  const r = t.recap;
  check(r && nonEmpty(r.title) && nonEmpty(r.intro), `${slug}: recap missing title/intro`);
  check(r && Array.isArray(r.steps) && r.steps.length >= 3, `${slug}: recap needs >=3 steps`);
  if (r && Array.isArray(r.steps)) r.steps.forEach((s, i) => {
    check(nonEmpty(s.h) && nonEmpty(s.body), `${slug}: recap step ${i} missing h/body`);
    check(Array.isArray(s.ex) && s.ex.length >= 1 && s.ex.every(nonEmpty), `${slug}: recap step ${i} needs ex array with >=1 strings`);
  });
  // vocab (flashcards), when a topic provides them
  if (t.vocab !== undefined) {
    check(Array.isArray(t.vocab) && t.vocab.length >= 4, `${slug}: vocab needs >=4 cards`);
    if (Array.isArray(t.vocab)) {
      const fronts = new Set();
      t.vocab.forEach((c, i) => {
        check(c && nonEmpty(c.f) && nonEmpty(c.b), `${slug}: vocab card ${i} needs f/b strings`);
        if (c) { check(!fronts.has(c.f), `${slug}: duplicate vocab front '${c.f}'`); fronts.add(c.f); }
      });
    }
  }
  // generateProve (pick-the-reason proofs), when a topic provides it
  if (t.generateProve !== undefined) {
    check(typeof t.generateProve === 'function', `${slug}: generateProve not a function`);
    if (typeof t.generateProve === 'function') {
      for (let i = 0; i < 60; i++) {
        let pv;
        try { pv = t.generateProve(); }
        catch (e) { check(false, `${slug}: generateProve() threw: ${e.message}`); break; }
        check(pv && nonEmpty(pv.q), `${slug}: prove needs a q`);
        check(pv && Array.isArray(pv.steps) && pv.steps.length >= 2 && pv.steps.length <= 5, `${slug}: prove needs 2-5 steps`);
        if (pv && Array.isArray(pv.steps)) pv.steps.forEach((s, j) => {
          check(s && nonEmpty(s.text), `${slug}: prove step ${j} missing text`);
          check(s && Array.isArray(s.options) && s.options.length >= 3, `${slug}: prove step ${j} needs >=3 options`);
          check(s && new Set(s.options).size === s.options.length, `${slug}: prove step ${j} duplicate options`);
          check(s && s.answer >= 0 && s.answer < (s.options || []).length, `${slug}: prove step ${j} bad answer index`);
        });
      }
    }
  }
  // concepts, when a topic declares them
  const declared = t.concepts ? Object.keys(t.concepts) : [];
  if (t.concepts !== undefined) {
    check(t.concepts && typeof t.concepts === 'object' && declared.length >= 2, `${slug}: concepts needs >=2 entries`);
    for (const c of declared) {
      check(/^[a-z0-9][a-z0-9-]{0,47}$/.test(c), `${slug}: concept '${c}' is not a slug`);
      check(c !== 'vocab' && c !== slug, `${slug}: concept '${c}' is reserved (vocab = flashcards, the topic id = untagged)`);
      check(nonEmpty(t.concepts[c]), `${slug}: concept '${c}' needs a name`);
    }
  }
  const seenConcepts = new Set();
  // 300 structural samples
  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, '').replace(/−/g, '-');
  for (let i = 0; i < 300; i++) {
    let p;
    try { p = t.generate(); }
    catch (e) { check(false, `${slug}: generate() threw: ${e.message}`); break; }
    if (declared.length) {
      check(p && declared.includes(p.concept), `${slug}: question concept '${p && p.concept}' is not declared`);
      seenConcepts.add(p && p.concept);
    } else {
      check(p && p.concept === undefined, `${slug}: question has concept '${p && p.concept}' but the topic declares no concepts`);
    }
    check(p && p.choices && p.choices.length === 4, `${slug}: not 4 choices`);
    check(new Set(p.choices).size === 4, `${slug}: duplicate choices ${JSON.stringify(p.choices)}`);
    check(p.answer >= 0 && p.answer < 4, `${slug}: bad answer index`);
    check(typeof p.q === 'string' && p.q.length > 5, `${slug}: bad question`);
    // worked solution, when provided: well-formed steps, and the last
    // math line (ignoring trailing check-notes) states the right answer.
    if (p && p.work !== undefined) {
      check(Array.isArray(p.work) && p.work.length >= 2, `${slug}: work needs >=2 steps`);
      if (Array.isArray(p.work)) {
        let lastText = null;
        for (const w of p.work) {
          if (typeof w === 'string') { check(nonEmpty(w), `${slug}: empty work line`); lastText = w; }
          else {
            check(w && (nonEmpty(w.t) || nonEmpty(w.note)), `${slug}: work step needs t or note`);
            if (w && w.op !== undefined) check(nonEmpty(w.op), `${slug}: empty work op`);
            if (w && w.why !== undefined) check(nonEmpty(w.why), `${slug}: empty work why`);
            if (w && nonEmpty(w.t)) lastText = w.t;
          }
        }
        const correct = norm(p.choices[p.answer]);
        check(lastText !== null && (norm(lastText).includes(correct) || norm(lastText).includes('=' + correct)),
          `${slug}: last work line does not state the answer (got '${lastText}', want '${p.choices[p.answer]}')`);
      }
    }
  }
  for (const c of declared) check(seenConcepts.has(c), `${slug}: concept '${c}' never came up in 300 questions`);
}
console.log(fails === 0 ? `ALL TESTS PASSED (${slugs.length} topics)` : `${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
