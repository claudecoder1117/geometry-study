// Parallel lines cut by a transversal — angle relationships + algebra.
// Original, procedurally generated. Unit 2: Lines & Intro to Proof.
registerTopic({
  id: 'parallel-transversals',
  name: 'Parallel Lines & Transversals',
  tag: 'TRANSVERSALS',
  units: ['2'],
  added: '2026-10-14',
  assignments: ['parallel-transversals-hw', 'packet-4-7-8'],
  recap: {
    title: 'Parallel Lines & Transversals',
    intro: 'A transversal is a line that crosses two or more other lines, making 8 angles at the crossing points. When the two lines are parallel, those angles pair up in special ways: some are equal, some add to 180°.',
    steps: [
      {
        h: 'Know the vocabulary',
        body: 'Angles sitting in the matching corner at each intersection are corresponding. Angles between the two parallel lines on opposite sides of the transversal are alternate interior. Angles outside the lines on opposite sides are alternate exterior. Angles across from each other where two lines cross are vertical angles.',
        ex: [
          'Picture two parallel horizontal lines with a diagonal transversal.',
          'The upper-right angle at the top crossing and the upper-right angle at the bottom crossing are corresponding.',
          'The two angles between the parallel lines, on opposite sides of the diagonal, are alternate interior.'
        ]
      },
      {
        h: 'The congruent pairs',
        body: 'When the lines are parallel, corresponding angles are congruent, alternate interior angles are congruent, alternate exterior angles are congruent, and vertical angles are congruent. One known angle measure tells you four (or more) others.',
        ex: [
          'An upper-right angle measures 70°.',
          'The corresponding angle below it is 70°.',
          'The alternate interior angle is 70°.',
          'The vertical angle across from it is 70°.'
        ]
      },
      {
        h: 'The supplementary pairs',
        body: 'Same-side interior angles (between the parallel lines, on the same side of the transversal) add to 180°. Any two angles forming a straight line — a linear pair — also add to 180°.',
        ex: [
          'An upper-right angle measures 70°.',
          'The same-side interior angle is 180° − 70° = 110°.',
          'Its neighbor on the straight line is also 180° − 70° = 110°.'
        ]
      },
      {
        h: 'Set up the equation',
        body: 'When angles are written as expressions like (2x + 35)°, first decide: congruent or supplementary? Congruent pair → set the expressions equal. Supplementary pair → set their sum equal to 180. Solve for x, then sanity-check: the resulting angle should be a sensible measure under 180°.',
        ex: [
          'Alternate interior pair: (2x + 35)° and (4x + 15)° are congruent.',
          '2x + 35 = 4x + 15  →  20 = 2x  →  x = 10.',
          'Check: 2(10) + 35 = 55°, 4(10) + 15 = 55°. Match — good.'
        ]
      }
    ]
  },
  vocab: [
    { f: 'Transversal', b: 'A line that crosses two or more other lines.' },
    { f: 'Corresponding angles', b: 'Angles in the matching corner at each intersection. Congruent when the lines are parallel.' },
    { f: 'Alternate interior angles', b: 'Angles between the two lines, on opposite sides of the transversal. Congruent when the lines are parallel.' },
    { f: 'Alternate exterior angles', b: 'Angles outside the two lines, on opposite sides of the transversal. Congruent when the lines are parallel.' },
    { f: 'Same-side interior angles', b: 'Angles between the two lines, on the same side of the transversal. They add to 180° when the lines are parallel.' },
    { f: 'Vertical angles', b: 'Angles across from each other where two lines cross. Always congruent.' },
    { f: 'Linear pair', b: 'Two angles that sit side by side on a straight line. They always add to 180°.' }
  ],
  generate: function(){
    // ---- variant 1: plain numeric — given one angle, find a related angle
    if (R(0, 1) === 0) {
      // relation phrase, same/supplement, display name for the work
      const rels = [
        ['corresponding to it on line m', 'same', 'Corresponding Angles'],
        ['alternate interior to it', 'same', 'Alternate Interior Angles'],
        ['alternate exterior to it', 'same', 'Alternate Exterior Angles'],
        ['vertical to it', 'same', 'Vertical Angles'],
        ['same-side interior with it', 'supp', 'Same-Side Interior Angles'],
        ['forming a linear pair with it', 'supp', 'Linear Pair']
      ];
      const rel = pick(rels);
      // avoid X=90 (same and supp collide) and X=88/92 (dup with +/-4 distractors)
      let X = R(30, 150);
      while (X === 88 || X === 90 || X === 92) X = R(30, 150);
      const answer = rel[1] === 'same' ? X : 180 - X;
      const wrongs = rel[1] === 'same'
        ? [180 - X, X + 4, X - 4]
        : [X, answer + 4, answer - 4];
      const q = mkQ('TRANSVERSALS',
        `Line l and line m are parallel, cut by transversal t. On line l, an angle measures ${X}°. What is the measure of the angle ${rel[0]}?`,
        String(answer), wrongs.map(String));
      q.work = rel[1] === 'same'
        ? [`Start: one angle measures ${X}°.`,
           { t: `${rel[2]} are congruent — equal measures.`, why: rel[2] },
           `So this angle also measures ${answer}°.`]
        : [`Start: one angle measures ${X}°.`,
           { t: `${rel[2]} are supplementary — they add to 180°.`, why: rel[2] },
           { t: `180° − ${X}° = ${answer}°`, op: 'subtract' },
           `So this angle measures ${answer}°.`];
      return q;
    }
    // ---- variant 2: algebraic — two angle expressions, solve for x
    const cong = R(0, 1) === 0; // congruent (alternate interior) vs supplementary (same-side interior)
    let a1, a2, b1, b2, x;
    if (cong) {
      // a1*x + b1 = a2*x + b2, a2 > a1, all positive, angle < 180
      do {
        a1 = R(1, 3); a2 = a1 + R(1, 2); x = R(10, 20); b1 = R(5, 30);
        b2 = b1 - (a2 - a1) * x;
      } while (b2 <= 0 || a1 * x + b1 >= 180);
    } else {
      // (a1*x + b1) + (a2*x + b2) = 180, integer x
      do {
        a1 = R(1, 4); a2 = R(1, 4); b1 = R(5, 30); b2 = R(5, 30);
        x = (180 - b1 - b2) / (a1 + a2);
      } while (!Number.isInteger(x) || x <= 0);
    }
    const relWord = cong ? 'alternate interior' : 'same-side interior';
    // build 3 unique positive distractors deterministically
    const d = [];
    for (const v of [x - 1, x + 1, x - 2, x + 2]) {
      if (v > 0 && v !== x && d.indexOf(v) === -1) d.push(v);
      if (d.length === 3) break;
    }
    const q = mkQ('TRANSVERSALS',
      `Lines l and m are parallel, cut by transversal t. An ${relWord} angle pair measures (${a1}x + ${b1})° and (${a2}x + ${b2})°. Find x.`,
      String(x), d.map(String));
    const T = (a) => a === 1 ? 'x' : `${a}x`;
    const E = (a, b) => `${T(a)} + ${b}`;
    if (cong) {
      q.work = [
        { t: `${E(a1, b1)} = ${E(a2, b2)}`, why: 'Alt. Interior Angles ≅' },
        { t: `${b1} = ${E(a2 - a1, b2)}`, op: `− ${T(a1)} from both sides` }
      ];
      if (a2 - a1 === 1) {
        q.work.push({ t: `x = ${x}`, op: `− ${b2} from both sides` });
      } else {
        q.work.push({ t: `${b1 - b2} = ${T(a2 - a1)}`, op: `− ${b2} from both sides` });
        q.work.push({ t: `x = ${x}`, op: `÷ ${a2 - a1} both sides` });
      }
      q.work.push({ note: `Check: ${a1}(${x}) + ${b1} = ${a1 * x + b1}° and ${a2}(${x}) + ${b2} = ${a2 * x + b2}°. They match.` });
    } else {
      q.work = [
        { t: `(${E(a1, b1)}) + (${E(a2, b2)}) = 180`, why: 'Same-Side Interior: supp.' },
        { t: `${E(a1 + a2, b1 + b2)} = 180`, op: 'combine like terms' },
        { t: `${T(a1 + a2)} = ${180 - b1 - b2}`, op: `− ${b1 + b2} from both sides` },
        { t: `x = ${x}`, op: `÷ ${a1 + a2} both sides` },
        { note: `Check: ${a1}(${x}) + ${b1} = ${a1 * x + b1}° and ${a2}(${x}) + ${b2} = ${a2 * x + b2}° — they add to 180°.` }
      ];
    }
    return q;
  }
});
