#!/usr/bin/env node
// Mastery math tests. Runs the EXACT block the app ships (client.js between
// __MASTERY_START__ and __MASTERY_END__):
//   - bands: weak < 70%, shaky 70-85%, mastered > 85% with the last 3 right
//   - accuracy is recency-weighted (decay 0.85 per older answer)
//   - grouping per concept within the current unit's topics, declared
//     concepts first (each topic's own list), concepts kept per topic
//   - adaptive practice: which concepts a session can aim at, and the
//     weighted pick (weak 5 : shaky 3 : new 3 : mastered 1)
// Usage: node tests/test_mastery.js     Exits non-zero on any failure.
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8');
const m = src.match(/\/\/__MASTERY_START__[^\n]*\n([\s\S]*?)\n\/\/__MASTERY_END__/);
if (!m) { console.log('FAIL: __MASTERY_START__/__MASTERY_END__ markers missing in client.js'); process.exit(1); }
const { masteryBand, masteryOf, masteryConcepts, practiceTargets, pickWeighted, PRACTICE_WEIGHT, MASTERY_DECAY } =
  eval('(function(){' + m[1] + '\n;return {masteryBand, masteryOf, masteryConcepts, practiceTargets, pickWeighted, PRACTICE_WEIGHT, MASTERY_DECAY};})()');

let fails = 0, passes = 0;
const check = (cond, msg) => { if (cond) passes++; else { fails++; console.log('FAIL:', msg); } };
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want),
  `${msg}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`);
// 'RRW' -> attempts oldest first, one second apart
const seq = (s, t0 = 1e12) => s.split('').map((c, i) => ({ ts: t0 + i * 1000, correct: c === 'R' ? 1 : 0 }));

// ---- band edges (the percent shown is what the band uses) ----
eq(masteryBand(69, 9), 'weak', '69% is weak');
eq(masteryBand(70, 0), 'shaky', '70% is shaky');
eq(masteryBand(85, 9), 'shaky', '85% is shaky even on a streak (mastered needs OVER 85%)');
eq(masteryBand(86, 3), 'mastered', '86% with 3 in a row is mastered');
eq(masteryBand(86, 2), 'shaky', '86% with only 2 in a row is shaky');
eq(masteryBand(100, 2), 'shaky', '100% with 2 answers is shaky (needs 3 in a row)');
eq(masteryBand(0, 0), 'weak', '0% is weak');

// ---- masteryOf ----
eq(masteryOf([]), { band: 'new', pct: null, tries: 0, streak: 0 }, 'no answers -> new');
eq(masteryOf(seq('W')), { band: 'weak', pct: 0, tries: 1, streak: 0 }, 'one wrong -> weak');
eq(masteryOf(seq('R')), { band: 'shaky', pct: 100, tries: 1, streak: 1 }, 'one right -> shaky');
eq(masteryOf(seq('RRR')), { band: 'mastered', pct: 100, tries: 3, streak: 3 }, 'three right -> mastered');
eq(masteryOf(seq('WWWWW')).band, 'weak', 'all wrong -> weak');
// exact weighting: old right, new wrong -> 0.85 / 1.85 = 45.9% -> 46
eq(masteryOf(seq('RW')).pct, 46, 'old right + new wrong = 0.85/1.85 = 46%');
eq(masteryOf(seq('WR')).pct, 54, 'old wrong + new right = 1/1.85 = 54%');
check(Math.abs(Math.pow(MASTERY_DECAY, 4) - 0.52) < 0.01, '5th-latest answer weighs about half the latest');
// recency matters: same counts, different order
const early = masteryOf(seq('WWWRRRRRRR')), late = masteryOf(seq('RRRRRRRWWW'));
check(early.pct > late.pct, `recent rights beat recent wrongs (${early.pct}% vs ${late.pct}%)`);
eq([early.pct, early.band, late.pct, late.band], [85, 'shaky', 52, 'weak'], '7/10 right: 85% shaky or 52% weak depending on WHEN the misses were');
// a slip after a long streak drops mastered to shaky; 3 more rights bring it back
eq(masteryOf(seq('RRRRRRRRRR')).band, 'mastered', 'ten right -> mastered');
eq([masteryOf(seq('RRRRRRRRRRW')).pct, masteryOf(seq('RRRRRRRRRRW')).band], [82, 'shaky'], 'one slip after ten right -> 82% shaky');
eq([masteryOf(seq('RRRRRRRRRRWRR')).pct, masteryOf(seq('RRRRRRRRRRWRR')).band], [88, 'shaky'], 'slip then 2 right -> 88% but still shaky');
eq([masteryOf(seq('RRRRRRRRRRWRRR')).pct, masteryOf(seq('RRRRRRRRRRWRRR')).band], [90, 'mastered'], 'slip then 3 right -> 90% mastered again');
// order of input doesn't matter, only ts
const shuffled = seq('WWRRRR').reverse();
eq(masteryOf(shuffled), masteryOf(seq('WWRRRR')), 'input order ignored (sorted by ts)');
// streak counts only the latest run
eq(masteryOf(seq('RRRWRR')).streak, 2, 'streak is the latest run of rights');

// ---- masteryConcepts ----
const T = ['classifying-triangles', 'triangle-angle-sum'];
const rows = [
  { ts: 1, topic: 'triangle-angle-sum', concept: 'triangle-angle-sum', correct: 0 },
  { ts: 2, topic: 'triangle-angle-sum', concept: 'exterior-angle', correct: 1 },
  { ts: 3, topic: 'seg-add', concept: 'seg-add', correct: 1 },               // other unit: ignored
  { ts: 4, topic: 'triangle-angle-sum', concept: 'triangle-angle-sum', correct: 1 },
  { ts: 5, topic: 'triangle-angle-sum', concept: 'base-angles', correct: 1 },
];
const out = masteryConcepts(rows, T);
eq(out.map((e) => [e.topic, e.concept, e.m.tries]), [
  ['classifying-triangles', 'classifying-triangles', 0],
  ['triangle-angle-sum', 'triangle-angle-sum', 2],
  ['triangle-angle-sum', 'base-angles', 1],
  ['triangle-angle-sum', 'exterior-angle', 1],
], 'one row per concept, topic order, topic-level first, untouched topic still listed, other units ignored');
eq(out[0].m.band, 'new', 'untouched topic is "new"');
eq(masteryConcepts([], []), [], 'no topics -> no rows');
eq(masteryConcepts([{ ts: 1, topic: 'triangle-angle-sum', correct: 1 }], T)[1].concept, 'triangle-angle-sum', 'missing concept falls back to the topic');

// ---- declared concepts ----
const D = {
  'classifying-triangles': ['by-sides', 'by-angles', 'vocab'],
  'triangle-angle-sum': ['third-angle', 'exterior-angle', 'vocab'],
};
const drows = [
  { ts: 1, topic: 'triangle-angle-sum', concept: 'triangle-angle-sum', correct: 1 }, // from before the tags
  { ts: 2, topic: 'triangle-angle-sum', concept: 'exterior-angle', correct: 0 },
  { ts: 3, topic: 'classifying-triangles', concept: 'vocab', correct: 1 },
  { ts: 4, topic: 'triangle-angle-sum', concept: 'vocab', correct: 0 },
  { ts: 5, topic: 'triangle-angle-sum', concept: 'old-tag', correct: 1 },
];
const dout = masteryConcepts(drows, T, D);
eq(dout.map((e) => [e.topic, e.concept, e.m.band]), [
  ['classifying-triangles', 'by-sides', 'new'],
  ['classifying-triangles', 'by-angles', 'new'],
  ['classifying-triangles', 'vocab', 'shaky'],
  ['triangle-angle-sum', 'third-angle', 'new'],
  ['triangle-angle-sum', 'exterior-angle', 'weak'],
  ['triangle-angle-sum', 'vocab', 'weak'],
  ['triangle-angle-sum', 'triangle-angle-sum', 'shaky'],
  ['triangle-angle-sum', 'old-tag', 'shaky'],
], 'declared concepts in order (even untouched), then undeclared ones: topic id first, then A-Z');
eq(masteryConcepts(drows, T).filter((e) => e.concept === 'vocab').map((e) => [e.topic, e.m.tries]),
  [['classifying-triangles', 1], ['triangle-angle-sum', 1]], 'the same concept name in two topics stays two rows');
eq(masteryConcepts([], ['classifying-triangles'], { 'classifying-triangles': [] })[0].concept, 'classifying-triangles',
  'empty declared list behaves like none');

// ---- practice targets ----
eq(practiceTargets(drows, T, D).map((e) => e.topic + '/' + e.concept), [
  'classifying-triangles/by-sides', 'classifying-triangles/by-angles', 'classifying-triangles/vocab',
  'triangle-angle-sum/third-angle', 'triangle-angle-sum/exterior-angle', 'triangle-angle-sum/vocab',
], 'targets are the declared concepts only (no way to ask for an old tag)');
eq(practiceTargets(drows, T, D, [{ topic: 'triangle-angle-sum', concept: 'exterior-angle' }, { topic: 'triangle-angle-sum', concept: 'vocab' }])
  .map((e) => [e.concept, e.m.band]), [['exterior-angle', 'weak'], ['vocab', 'weak']], 'focus keeps only the listed concepts');
eq(practiceTargets(drows, T, D, [{ topic: 'classifying-triangles', concept: 'exterior-angle' }]), [],
  'focus matches topic AND concept');

// ---- weighted pick ----
eq(PRACTICE_WEIGHT, { weak: 5, shaky: 3, new: 3, mastered: 1 }, 'weights: weak 5, shaky 3, new 3, mastered 1');
const tg = (band, id) => ({ topic: 't', concept: id, m: { band } });
eq(pickWeighted([], Math.random), null, 'nothing to pick -> null');
eq(pickWeighted([tg('unknown', 'a')], Math.random), null, 'no weight -> null');
// sweep rnd over [0,1) in even steps: each target's share is exactly its weight's share
const mix = [tg('weak', 'w'), tg('mastered', 'm1'), tg('mastered', 'm2'), tg('shaky', 's'), tg('new', 'n'), tg('mastered', 'm3')];
const counts = {}, N = 14000; // total weight 14
for (let i = 0; i < N; i++) { const e = pickWeighted(mix, () => i / N); counts[e.concept] = (counts[e.concept] || 0) + 1; }
eq(counts, { w: 5000, m1: 1000, m2: 1000, s: 3000, n: 3000, m3: 1000 }, 'each concept comes up in proportion to its weight');
eq(pickWeighted(mix, () => 0.9999999999).concept, 'm3', 'top of the range picks the last target');
eq(pickWeighted([tg('weak', 'w'), tg('unknown', 'x')], () => 0.9999999999).concept, 'w', 'never returns a target with no weight');
// one weak concept among 15 mastered: comes up 5/20 = 25% of the time, not 1/16
const unit = [tg('weak', 'w')].concat(Array.from({ length: 15 }, (_, i) => tg('mastered', 'm' + i)));
let hits = 0; for (let i = 0; i < 2000; i++) if (pickWeighted(unit, () => i / 2000).concept === 'w') hits++;
eq(hits, 500, 'one weak concept among 15 mastered gets 25% of the questions');

console.log(fails === 0 ? `ALL MASTERY TESTS PASSED (${passes} checks)` : `${fails} FAILURES (${passes} passed)`);
process.exit(fails === 0 ? 0 : 1);
