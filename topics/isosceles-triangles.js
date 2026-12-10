// Isosceles & Equilateral Triangles: base angles are equal, the
// exterior angle at the base or the vertex, the Exterior Angle
// Theorem with algebra, equilateral triangles (every angle 60°),
// and the fact that one exterior angle at each vertex adds to 360°.
// The class covered this Dec 2-3 (notes "4.1 - Triangle angles") and
// packet pp. 4-5 (triangle-sum table, angles in terms of x, isosceles
// given an exterior angle at the vertex or the base, solve for all
// variables) plus the optional Big Triangle puzzle on isosceles &
// equilateral triangles. Original, procedurally generated. Unit 4.
registerTopic({
  id: 'isosceles-triangles',
  name: 'Isosceles & Equilateral Triangles',
  tag: 'TRIANGLE',
  units: ['4'],
  added: '2026-12-03',
  assignments: ['pp-4-5-hw', 'big-triangle-puzzle'],
  // what each question practices (q.concept); the mastery view and
  // adaptive practice track these separately
  concepts: {
    'base-angles': 'Base and vertex angles',
    'isosceles-exterior': 'Exterior angles',
    'isosceles-algebra': 'Solving for x'
  },
  vocab: [
    { f: 'Isosceles triangle', b: 'A triangle with at least two sides the same length. The angles opposite those equal sides are equal too.' },
    { f: 'Legs of an isosceles triangle', b: 'The two sides of an isosceles triangle that are the same length. The angles opposite the legs are the base angles.' },
    { f: 'Base of an isosceles triangle', b: 'The side of an isosceles triangle that is not one of the two equal legs. The base angles sit at the ends of the base.' },
    { f: 'Base angles', b: 'The two angles of an isosceles triangle that sit opposite the equal sides. They are always equal to each other.' },
    { f: 'Vertex angle', b: 'In an isosceles triangle, the angle between the two equal legs, opposite the base.' },
    { f: 'Isosceles Triangle Theorem', b: 'If two sides of a triangle are the same length, then the angles opposite those sides are equal. Equal sides mean equal angles, and equal angles mean equal sides.' },
    { f: 'Equilateral triangle', b: 'A triangle with all three sides the same length. Every angle measures 60°, so it is also equiangular.' },
    { f: 'Sum of the exterior angles', b: 'Take one exterior angle at each vertex of a triangle and add them: the total is always 360°.' }
  ],
  recap: {
    title: 'Isosceles & Equilateral Triangles: Equal Sides Mean Equal Angles',
    intro: 'In an isosceles triangle the two equal sides force the two angles opposite them to be equal — those are the base angles, and everything in packet pp. 4–5 follows from that plus the angle sum of 180°. An exterior angle is still the sum of its two remote interior angles, and one exterior angle at each vertex adds to 360°. An equilateral triangle is the extreme case: all three sides equal, so every angle is 60°.',
    steps: [
      {
        h: 'The base angles of an isosceles triangle are equal — use 180° to find the rest',
        body: 'If you know the vertex angle, the two base angles share what is left of 180° equally: each base angle is (180° minus the vertex angle) divided by 2. If you know one base angle, the other base angle is the same, and the vertex angle is 180° minus twice the base angle. The classic check: the three angles must add to 180°, and the two base angles must match.',
        ex: [
          'Vertex angle 80°: each base angle is (180° − 80°) ÷ 2 = 50°.',
          'Base angle 70°: the vertex angle is 180° − 2 × 70° = 40°, and the angles are 70°, 70°, 40°.',
          'Base angle 65°: the vertex angle is 180° − 130° = 50°.'
        ]
      },
      {
        h: 'An exterior angle at the base or the vertex: use the linear pair first',
        body: 'An exterior angle forms a straight line with the interior angle next to it, so the two add to 180°. At a base angle, the exterior angle tells you the base angle right away (180° minus the exterior angle), and then the vertex angle is 180° minus twice that base angle. At the vertex, the exterior angle tells you the vertex angle (180° minus the exterior angle), and each base angle is half of what is left — which is also half the exterior angle, since the exterior angle equals the sum of the two equal base angles.',
        ex: [
          'Exterior angle at a base angle is 130°: the base angle is 180° − 130° = 50°, and the vertex angle is 180° − 2 × 50° = 80°.',
          'Exterior angle at the vertex is 120°: the vertex angle is 60°, and each base angle is (180° − 60°) ÷ 2 = 60°.',
          'Exterior angle at a base angle is 150°: the base angle is 30°, and the vertex angle is 120°.'
        ]
      },
      {
        h: 'Exterior Angle Theorem with algebra: set the exterior expression equal to the sum of the remote angles',
        body: 'When the angles are written in terms of x, the Exterior Angle Theorem gives you the equation: the exterior angle equals the sum of the two remote interior angles. Write that equation, combine the x terms on one side, and solve. The same idea works when the two base angles are written in terms of x: they are equal, so set the two expressions equal to each other and solve.',
        ex: [
          'Exterior angle 3x°, remote angles x° and (x + 20)°: 3x = x + (x + 20), so 3x = 2x + 20 and x = 20.',
          'Base angles (2x + 10)° and (3x − 5)°: 2x + 10 = 3x − 5, so x = 15 and each base angle is 40°.',
          'Exterior angle 4x°, remote angles 2x° and (x + 30)°: 4x = 3x + 30, so x = 30.'
        ]
      },
      {
        h: 'Equilateral triangles: every angle is 60°',
        body: 'All three sides are equal, so all three angles are equal too — and since they add to 180°, each one is 60°. If an angle is written in terms of x, set that expression equal to 60° and solve. An equilateral triangle is also isosceles (it has at least two equal sides), so anything true for isosceles triangles is true for it.',
        ex: [
          'Each angle measures 3x°: 3x = 60, so x = 20.',
          'Each angle measures (2x + 10)°: 2x + 10 = 60, so x = 25.',
          'One angle is 60° and the triangle is equilateral: the other two angles are 60° each.'
        ]
      },
      {
        h: 'One exterior angle at each vertex adds to 360°',
        body: 'Take the exterior angle at each of the three vertices — one per vertex — and add them up. The total is always 360°, no matter the shape of the triangle. So if you know two of the exterior angles, the third is 360° minus their sum. This is a handy check on a diagram: the three exterior angles around a triangle behave like the angles around a point.',
        ex: [
          'Exterior angles 110° and 130°: the third is 360° − (110° + 130°) = 120°.',
          'Exterior angles 90°, 120°, and 150°: 90 + 120 + 150 = 360, so it checks out.',
          'Exterior angles 100° and 100°: the third is 360° − 200° = 160°.'
        ]
      }
    ]
  },
  generate: function(){
    const pickDistractors = (ans, pool) => {
      const out = [];
      for (const c of shuffle(pool)) {
        if (out.length >= 3) break;
        if (c !== ans && !out.includes(c)) out.push(c);
      }
      return out;
    };
    const v = R(0, 8);

    if (v === 0) {
      // ---- flavor 1: vertex angle given — each base angle ----
      const vertex = pick([20, 40, 60, 80, 100, 120, 140]);
      const base = (180 - vertex) / 2;
      const ans = `${base}°`;
      const q = mkQ('TRIANGLE',
        `The vertex angle of an isosceles triangle measures ${vertex}°. What is the measure of each base angle?`,
        ans,
        pickDistractors(ans, [`${vertex}°`, '90°', `${base + 10}°`, `${base - 10}°`, `${base + 5}°`, `${base - 5}°`, `${180 - base}°`, '45°']));
      q.work = [
        { t: 'The base angles of an isosceles triangle are equal.', why: 'Isosceles Triangle Theorem' },
        { t: `The three angles add to 180°: vertex + 2 × base = 180°`, why: 'Triangle Angle-Sum Theorem' },
        { t: `2 × base = 180° − ${vertex}° = ${180 - vertex}°`, op: 'subtract the vertex angle from 180°' },
        { t: `Each base angle = ${180 - vertex}° ÷ 2 = ${base}°`, op: 'divide by 2' },
        { t: `Each base angle measures ${base}°` }
      ];
      q.concept = 'base-angles';
      return q;
    }

    if (v === 1) {
      // ---- flavor 2: base angle given — vertex angle ----
      const base = pick([30, 35, 40, 45, 50, 55, 65, 70, 75, 80]);
      const vertex = 180 - 2 * base;
      const ans = `${vertex}°`;
      const q = mkQ('TRIANGLE',
        `One of the base angles of an isosceles triangle measures ${base}°. What is the measure of the vertex angle?`,
        ans,
        pickDistractors(ans, [`${base}°`, '90°', `${vertex + 10}°`, `${vertex - 10}°`, `${vertex + 20}°`, `${vertex - 20}°`, '60°', '120°']));
      q.work = [
        { t: 'The two base angles are equal, so both measure ' + base + '°.', why: 'Isosceles Triangle Theorem' },
        { t: `The three angles add to 180°: ${base}° + ${base}° + vertex = 180°`, why: 'Triangle Angle-Sum Theorem' },
        { t: `Vertex = 180° − ${2 * base}° = ${vertex}°`, op: 'subtract the two base angles from 180°' },
        { t: `The vertex angle measures ${vertex}°` }
      ];
      q.concept = 'base-angles';
      return q;
    }

    if (v === 2) {
      // ---- flavor 3: exterior angle at a base angle — vertex angle ----
      const e = pick([100, 110, 120, 130, 140, 150, 160]);
      const base = 180 - e;
      const vertex = 2 * e - 180;
      const ans = `${vertex}°`;
      const q = mkQ('TRIANGLE',
        `The exterior angle at one of the base angles of an isosceles triangle measures ${e}°. What is the measure of the vertex angle?`,
        ans,
        pickDistractors(ans, [`${base}°`, `${e}°`, '90°', `${vertex + 10}°`, `${vertex - 10}°`, `${vertex + 20}°`, `${vertex - 20}°`, '60°']));
      q.work = [
        { t: `The exterior angle and the base angle form a linear pair, so they add to 180°.`, why: 'Exterior angles are supplementary to the adjacent interior angle' },
        { t: `Each base angle = 180° − ${e}° = ${base}°`, op: 'subtract from 180°' },
        { t: `The vertex angle = 180° − ${base}° − ${base}° = ${vertex}°`, op: 'subtract the two base angles from 180°' },
        { t: `The vertex angle measures ${vertex}°` }
      ];
      q.concept = 'isosceles-exterior';
      return q;
    }

    if (v === 3) {
      // ---- flavor 4: exterior angle at the vertex — vertex angle ----
      const e = pick([100, 110, 120, 130, 140, 150, 160]);
      const vertex = 180 - e;
      const base = e / 2;
      const ans = `${vertex}°`;
      const q = mkQ('TRIANGLE',
        `The exterior angle at the vertex angle of an isosceles triangle measures ${e}°. What is the measure of the vertex angle?`,
        ans,
        pickDistractors(ans, [`${base}°`, `${e}°`, '90°', `${vertex + 10}°`, `${vertex - 10}°`, `${vertex + 20}°`, `${vertex - 20}°`, '60°']));
      q.work = [
        { t: `The exterior angle and the vertex angle form a linear pair, so they add to 180°.`, why: 'Exterior angles are supplementary to the adjacent interior angle' },
        { t: `The vertex angle = 180° − ${e}° = ${vertex}°`, op: 'subtract from 180°' },
        { t: `Check: each base angle is ${e}° ÷ 2 = ${base}°, and ${vertex}° + ${base}° + ${base}° = 180°.`, why: 'Triangle Angle-Sum Theorem' },
        { t: `The vertex angle measures ${vertex}°` }
      ];
      q.concept = 'isosceles-exterior';
      return q;
    }

    if (v === 4) {
      // ---- flavor 5: Exterior Angle Theorem algebra — solve for x ----
      // Family A: exterior 3x, remotes x and (x + d)  => x = d
      // Family B: exterior 4x, remotes 2x and (x + d) => x = d
      const fam = pick([
        { ext: '3x', extC: 3, r1: 'x', r1C: 1, r2d: pick([15, 20, 25, 30, 35, 40]) },
        { ext: '4x', extC: 4, r1: '2x', r1C: 2, r2d: pick([10, 15, 20, 25, 30, 35, 40]) }
      ]);
      const x = fam.r2d;
      const ans = String(x);
      const q = mkQ('TRIANGLE',
        `The exterior angle at one vertex of a triangle measures (${fam.ext})°. The two remote interior angles measure ${fam.r1}° and (x + ${fam.r2d})°. What is the value of x?`,
        ans,
        pickDistractors(ans, [String(x + 10), String(x - 10), String(x + 5), String(x - 5), String(2 * x), String(x + 20), String(x + 15), '45', '60']));
      const extVal = fam.extC * x;
      const r2Val = x + fam.r2d;
      q.work = [
        { t: 'An exterior angle equals the sum of its two remote interior angles.', why: 'Exterior Angle Theorem' },
        { t: `${fam.ext} = ${fam.r1} + (x + ${fam.r2d})`, op: 'write the Exterior Angle Theorem equation' },
        { t: `${fam.extC}x = ${fam.r1C + 1}x + ${fam.r2d}`, op: 'combine like terms' },
        { t: `x = ${x}`, op: 'solve for x' },
        { t: `Check: the exterior angle is ${extVal}° and the remote angles are ${fam.r1C * x}° and ${r2Val}°, which add to ${extVal}°. x = ${x}` }
      ];
      q.concept = 'isosceles-algebra';
      return q;
    }

    if (v === 5) {
      // ---- flavor 6: equilateral triangle — angle in terms of x ----
      const fam = pick([
        { expr: '3x', c: 3, k: 0 },
        { expr: '2x + 10', c: 2, k: 10 },
        { expr: 'x + 35', c: 1, k: 35 },
        { expr: '4x − 20', c: 4, k: -20 },
        { expr: '5x + 10', c: 5, k: 10 }
      ]);
      const x = (60 - fam.k) / fam.c;
      const ans = String(x);
      const q = mkQ('TRIANGLE',
        `Each angle of an equilateral triangle measures (${fam.expr})°. What is the value of x?`,
        ans,
        pickDistractors(ans, [String(x + 10), String(x - 10), String(x + 5), String(x - 5), String(2 * x), String(x + 20), '30', '60']));
      q.work = [
        { t: 'Every angle of an equilateral triangle measures 60°.', why: 'Equilateral triangles are equiangular' },
        { t: `${fam.expr} = 60`, op: 'set the angle expression equal to 60°' },
        { t: `x = ${x}`, op: 'solve for x' },
        { t: `Check: each angle is ${fam.expr} with x = ${x}, which is 60°. x = ${x}` }
      ];
      q.concept = 'isosceles-algebra';
      return q;
    }

    if (v === 6) {
      // ---- flavor 7: which angle measure is NOT possible ----
      const a = pick([40, 50, 70, 80]);
      const possible = new Set([a]);
      possible.add((180 - a) / 2);
      possible.add(180 - 2 * a);
      const pool = [25, 30, 35, 45, 55, 60, 75, 85, 90, 95, 105, 115, 120, 125, 135, 140, 150];
      const notPossible = pick(pool.filter((n) => !possible.has(n)));
      const ans = `${notPossible}°`;
      const possibleList = [...possible].sort((p, q) => p - q);
      const distractors = shuffle(possibleList).slice(0, 3).map((n) => `${n}°`);
      const q = mkQ('TRIANGLE',
        `One angle of an isosceles triangle measures ${a}°. Which of the following CANNOT be the measure of another angle of the triangle?`,
        ans,
        distractors);
      const caseLines = `If ${a}° is the vertex angle, the base angles are (180° − ${a}°) ÷ 2 = ${(180 - a) / 2}°. If ${a}° is a base angle, the other base angle is ${a}° and the vertex angle is 180° − 2 × ${a}° = ${180 - 2 * a}°.`;
      q.work = [
        { t: 'The base angles of an isosceles triangle are equal, so there are two cases for the given angle.', why: 'Isosceles Triangle Theorem' },
        { t: caseLines, op: 'list the possible angles in each case' },
        { t: `The possible measures for another angle are ${possibleList.map((n) => n + '°').join(', ')}.`, op: 'collect the possible measures' },
        { t: `${notPossible}° appears in neither case, so ${notPossible}° cannot be another angle of the triangle.` }
      ];
      q.concept = 'base-angles';
      return q;
    }

    if (v === 7) {
      // ---- flavor 8: the two base angles written in terms of x — solve for x ----
      const fam = pick([
        { e1: '2x + 10', a1: 2, k1: 10, e2: '3x − 5', a2: 3, k2: -5 },
        { e1: '3x + 5', a1: 3, k1: 5, e2: '5x − 15', a2: 5, k2: -15 },
        { e1: '2x + 20', a1: 2, k1: 20, e2: '4x − 10', a2: 4, k2: -10 },
        { e1: 'x + 30', a1: 1, k1: 30, e2: '2x + 10', a2: 2, k2: 10 },
        { e1: '4x − 10', a1: 4, k1: -10, e2: '2x + 30', a2: 2, k2: 30 },
        { e1: '3x + 10', a1: 3, k1: 10, e2: '2x + 25', a2: 2, k2: 25 }
      ]);
      const x = (fam.k2 - fam.k1) / (fam.a1 - fam.a2);
      const base = fam.a1 * x + fam.k1;
      const ans = String(x);
      const q = mkQ('TRIANGLE',
        `The two base angles of an isosceles triangle measure (${fam.e1})° and (${fam.e2})°. What is the value of x?`,
        ans,
        pickDistractors(ans, [String(x + 10), String(x - 10), String(x + 5), String(x - 5), String(2 * x), String(x + 20), String(x + 15), '45', '60']));
      q.work = [
        { t: 'The two base angles of an isosceles triangle are equal.', why: 'Isosceles Triangle Theorem' },
        { t: `${fam.e1} = ${fam.e2}`, op: 'set the base-angle expressions equal' },
        { t: `x = ${x}`, op: 'solve for x' },
        { t: `Check: each base angle is ${base}°, and the vertex angle is 180° − 2 × ${base}° = ${180 - 2 * base}°. x = ${x}` }
      ];
      q.concept = 'isosceles-algebra';
      return q;
    }

    // ---- flavor 9: one exterior angle at each vertex adds to 360° ----
    let e1, e2, e3;
    do {
      e1 = pick([90, 100, 110, 120, 130, 140, 150]);
      e2 = pick([90, 100, 110, 120, 130, 140, 150]);
      e3 = 360 - e1 - e2;
    } while (e3 < 60 || e3 > 170 || e3 === e1 || e3 === e2 || e3 % 10 !== 0);
    const ans = `${e3}°`;
    const q = mkQ('TRIANGLE',
      `The exterior angles at two vertices of a triangle measure ${e1}° and ${e2}°. What is the measure of the exterior angle at the third vertex?`,
      ans,
      pickDistractors(ans, [`${e1}°`, `${e2}°`, `${e3 + 10}°`, `${e3 - 10}°`, '180°', '90°']));
    q.work = [
      { t: 'One exterior angle at each vertex of a triangle adds to 360°.', why: 'Sum of the exterior angles of a triangle' },
      { t: `${e1}° + ${e2}° + third = 360°`, op: 'write the exterior-angle sum' },
      { t: `Third = 360° − ${e1 + e2}° = ${e3}°`, op: 'subtract from 360°' },
      { t: `The exterior angle at the third vertex measures ${e3}°` }
    ];
    q.concept = 'isosceles-exterior';
    return q;
  }
});
