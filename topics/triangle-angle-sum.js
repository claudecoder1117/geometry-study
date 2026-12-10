// Triangle Angle Sum: the angles of a triangle add to 180° — finding a
// missing angle, solving for x when the angles are given in terms of x,
// and using the exterior angle (equal to the sum of the two remote
// interior angles), including the isosceles case where the exterior
// angle at the vertex splits evenly between the base angles. The class
// started Unit 4 (Triangles & Congruence) Nov 24; pp. 3-4 of the
// triangle packet are angle-sum algebra and the Triangle-Sum Theorem.
// Original, procedurally generated. Unit 4.
registerTopic({
  id: 'triangle-angle-sum',
  name: 'Triangle Angle Sum',
  tag: 'TRIANGLE',
  units: ['4'],
  added: '2026-11-24',
  assignments: ['triangles-packet-pp-3-4', 'pp-4-5-hw'],
  // what each question practices (q.concept); the mastery view and
  // adaptive practice track these separately
  concepts: {
    'third-angle': 'Finding the third angle',
    'angle-sum-algebra': 'Solving for x with the 180° sum',
    'exterior-angle': 'Exterior angles'
  },
  vocab: [
    { f: 'Triangle Angle-Sum Theorem', b: 'The three interior angles of any triangle add up to 180°. If you know two angles, the third is 180° minus their sum.' },
    { f: 'Exterior angle', b: 'An angle formed outside a triangle by extending one of its sides. It sits next to an interior angle on a straight line, so the two add to 180°.' },
    { f: 'Remote interior angles', b: 'For an exterior angle, the two interior angles of the triangle that are not next to it. The exterior angle equals their sum.' },
    { f: 'Exterior Angle Theorem', b: 'The measure of an exterior angle of a triangle equals the sum of the measures of its two remote interior angles.' },
    { f: 'Vertex angle', b: 'In an isosceles triangle, the angle between the two equal sides. It sits opposite the base.' },
    { f: 'Base angles', b: 'In an isosceles triangle, the two angles opposite the equal sides. They are always equal to each other.' }
  ],
  recap: {
    title: 'Triangle Angle Sum: The Angles Always Add to 180°',
    intro: 'Every triangle, no matter its shape, has interior angles that add to exactly 180°. That one fact unlocks the whole packet: a missing angle is 180° minus the two you know, angles written in terms of x give you an equation to solve, and an exterior angle is just the sum of the two angles far away from it.',
    steps: [
      {
        h: 'The angles of a triangle always add to 180° — find a missing angle by subtracting',
        body: 'Add the two angles you know, then subtract that sum from 180°. What is left is the third angle. This works for every triangle: acute, right, obtuse, scalene, isosceles — the sum is always 180°, so the missing angle is always 180° minus the rest. If you are given an angle in terms of x instead of a number, the same idea gives you an equation: the three expressions add to 180°.',
        ex: [
          'Angles 50° and 70°: the third angle is 180° − (50° + 70°) = 60°.',
          'Angles 90° and 35°: the third angle is 180° − 125° = 55°.',
          'Angles x°, 2x°, and 3x°: x + 2x + 3x = 180°, so 6x = 180° and x = 30°.'
        ]
      },
      {
        h: 'Angles in terms of x: write the sum equation, then solve for x',
        body: 'When the angles are written with x, add the three expressions and set the total equal to 180°. Combine the x terms first, move the plain numbers to the other side, then divide. Once you have x, plug it back into each expression to get the three angle measures — and check that they really do add to 180°. The classic mistake is stopping at x when the question asked for an angle, or the other way round.',
        ex: [
          'Angles x°, x + 20°, and 2x°: x + (x + 20°) + 2x° = 180°, so 4x = 160° and x = 40°.',
          'With x = 40°, the angles are 40°, 60°, and 80° — and 40 + 60 + 80 = 180, so it checks out.',
          'Angles x°, x + 10°, and x + 20°: 3x + 30° = 180°, so x = 50° and the angles are 50°, 60°, 70°.'
        ]
      },
      {
        h: 'An exterior angle equals the sum of the two remote interior angles',
        body: 'Extend one side of a triangle and you make an exterior angle at that vertex. That exterior angle is not random: it equals the sum of the two interior angles that are not next to it — the remote interior angles. That is often faster than finding the third angle first: if the two known angles are 50° and 70°, the exterior angle at the third vertex is 50° + 70° = 120°, no subtraction needed. The exterior angle and the interior angle at the same vertex are supplementary — they add to 180° — which is the same fact from the other side.',
        ex: [
          'Two angles are 50° and 70°: the exterior angle at the third vertex is 50° + 70° = 120°.',
          'The third interior angle is 60°, and 60° + 120° = 180° — the exterior and interior angles at one vertex are supplementary.',
          'If an exterior angle is 135°, the two remote interior angles add to 135°.'
        ]
      },
      {
        h: 'Isosceles triangles: the base angles are equal, so an exterior angle at the vertex splits evenly',
        body: 'In an isosceles triangle the two base angles are equal. If the exterior angle at the vertex is given, the Exterior Angle Theorem says it equals the sum of the two remote interior angles — which are the two base angles. Since the base angles are equal, each one is half the exterior angle. Or work from the inside: the vertex angle is 180° minus the exterior angle, and each base angle is half of what is left.',
        ex: [
          'Exterior angle at the vertex is 110°: each base angle is 110° ÷ 2 = 55°.',
          'The vertex angle itself is 180° − 110° = 70°, and (180° − 70°) ÷ 2 = 55° — the same answer.',
          'Exterior angle at the vertex is 140°: each base angle is 70°, and the vertex angle is 40°.'
        ]
      }
    ]
  },
  generate: function(){
    const FAMS = [
      { parts: ['x', '2x', '3x'], coeffs: [1, 2, 3], consts: [0, 0, 0] },
      { parts: ['x', 'x + 20', '2x'], coeffs: [1, 1, 2], consts: [0, 20, 0] },
      { parts: ['x', 'x + 10', 'x + 20'], coeffs: [1, 1, 1], consts: [0, 10, 20] },
      { parts: ['2x', '2x', 'x'], coeffs: [2, 2, 1], consts: [0, 0, 0] },
      { parts: ['x', 'x + 30', '2x + 10'], coeffs: [1, 1, 2], consts: [0, 30, 10] },
      { parts: ['3x', 'x', 'x + 30'], coeffs: [3, 1, 1], consts: [0, 0, 30] }
    ];
    const famX = (f) => (180 - (f.consts[0] + f.consts[1] + f.consts[2])) / (f.coeffs[0] + f.coeffs[1] + f.coeffs[2]);
    const famAngles = (f, x) => [f.coeffs[0] * x + f.consts[0], f.coeffs[1] * x + f.consts[1], f.coeffs[2] * x + f.consts[2]];
    const fmtParts = (f) => `${f.parts[0]}°, ${f.parts[1]}°, and ${f.parts[2]}°`;
    const pickDistractors = (ans, pool) => {
      const out = [];
      for (const c of shuffle(pool)) {
        if (out.length >= 3) break;
        if (c !== ans && !out.includes(c)) out.push(c);
      }
      return out;
    };
    const v = R(0, 4);

    if (v === 0) {
      // ---- flavor 1: given two angles, find the third ----
      let a, b, third;
      do {
        a = R(25, 80);
        b = R(25, 180 - a - 20);
        third = 180 - a - b;
      } while (a === b || a + b === 90 || new Set([third, a + b, 180 - a, 180 - b]).size < 4);
      const ans = `${third}°`;
      const q = mkQ('TRIANGLE',
        `Two angles of a triangle measure ${a}° and ${b}°. What is the measure of the third angle?`,
        ans,
        [`${a + b}°`, `${180 - a}°`, `${180 - b}°`]);
      q.work = [
        { t: 'The angles of a triangle add to 180°.', why: 'Triangle Angle-Sum Theorem' },
        { t: `${a}° + ${b}° = ${a + b}°`, op: 'add the two known angles' },
        { t: `180° − ${a + b}° = ${third}°`, op: 'subtract from 180°' },
        { t: `The third angle measures ${third}°` }
      ];
      q.concept = 'third-angle';
      return q;
    }

    if (v === 1) {
      // ---- flavor 2: angles in terms of x — find x ----
      const f = pick(FAMS);
      const x = famX(f);
      const ans = String(x);
      const q = mkQ('TRIANGLE',
        `The angles of a triangle measure ${fmtParts(f)}. What is the value of x?`,
        ans,
        pickDistractors(ans, [String(x + 10), String(x - 10), String(x + 5), String(x - 5), String(2 * x), String(x + 20), String(x + 30), '45', '60']));
      const angles = famAngles(f, x);
      q.work = [
        { t: `The three angles add to 180°: ${f.parts[0]} + ${f.parts[1]} + ${f.parts[2]} = 180°`, why: 'Triangle Angle-Sum Theorem' },
        { t: `${f.coeffs[0] + f.coeffs[1] + f.coeffs[2]}x${f.consts[0] + f.consts[1] + f.consts[2] === 0 ? '' : ' + ' + (f.consts[0] + f.consts[1] + f.consts[2])} = 180`, op: 'combine like terms' },
        { t: `x = ${x}`, op: 'solve for x' },
        { t: `Check: the angles are ${angles[0]}°, ${angles[1]}°, and ${angles[2]}°, which add to 180°. x = ${x}` }
      ];
      q.concept = 'angle-sum-algebra';
      return q;
    }

    if (v === 2) {
      // ---- flavor 3: exterior angle at the third vertex ----
      let a, b, ext, third;
      do {
        a = R(30, 80);
        b = R(30, 180 - a - 30);
        ext = a + b;
        third = 180 - ext;
      } while (a === b || ext === 90 || new Set([ext, third, ext - 10, ext + 10]).size < 4);
      const ans = `${ext}°`;
      const q = mkQ('TRIANGLE',
        `Two angles of a triangle measure ${a}° and ${b}°. What is the measure of the exterior angle at the third vertex?`,
        ans,
        pickDistractors(ans, [`${third}°`, `${ext - 10}°`, `${ext + 10}°`, `${ext - 15}°`, `${ext + 15}°`, '90°', '100°']));
      q.work = [
        { t: 'An exterior angle equals the sum of the two remote interior angles.', why: 'Exterior Angle Theorem' },
        { t: `The two remote interior angles are ${a}° and ${b}°.`, op: 'identify the remote angles' },
        { t: `${a}° + ${b}° = ${ext}°`, op: 'add the remote angles' },
        { t: `The exterior angle measures ${ext}°` }
      ];
      q.concept = 'exterior-angle';
      return q;
    }

    if (v === 3) {
      // ---- flavor 4: isosceles triangle, exterior angle at the vertex — each base angle ----
      const e = pick([100, 110, 120, 130, 140, 150, 160]);
      const base = e / 2;
      const vertex = 180 - e;
      const ans = `${base}°`;
      const q = mkQ('TRIANGLE',
        `The exterior angle at the vertex angle of an isosceles triangle measures ${e}°. What is the measure of each base angle?`,
        ans,
        pickDistractors(ans, [`${vertex}°`, `${e}°`, `${base + 10}°`, `${base - 10}°`, '90°', '70°', '45°']));
      q.work = [
        { t: 'An exterior angle equals the sum of its two remote interior angles — here, the two base angles.', why: 'Exterior Angle Theorem' },
        { t: `The two base angles add to ${e}°, and in an isosceles triangle the base angles are equal.`, why: 'Base angles of an isosceles triangle are equal' },
        { t: `Each base angle = ${e}° ÷ 2 = ${base}°`, op: 'divide by 2' },
        { t: `Each base angle measures ${base}°` }
      ];
      q.concept = 'exterior-angle';
      return q;
    }

    // ---- flavor 5: angles in terms of x — find the largest angle ----
    const f = pick(FAMS);
    const x = famX(f);
    const angles = famAngles(f, x);
    const largest = Math.max(angles[0], angles[1], angles[2]);
    const ans = `${largest}°`;
    const q = mkQ('TRIANGLE',
      `The angles of a triangle measure ${fmtParts(f)}. What is the measure of the largest angle?`,
      ans,
      pickDistractors(ans, angles.filter((a) => a !== largest).map((a) => `${a}°`).concat([`${largest + 10}°`, `${largest - 10}°`, `${180 - largest}°`])));
    const li = angles.indexOf(largest);
    q.work = [
      { t: `The three angles add to 180°: ${f.parts[0]} + ${f.parts[1]} + ${f.parts[2]} = 180°`, why: 'Triangle Angle-Sum Theorem' },
      { t: `Solving gives x = ${x}`, op: 'solve for x' },
      { t: `The angles are ${angles[0]}°, ${angles[1]}°, and ${angles[2]}° — the largest is ${f.parts[li]} = ${largest}°`, op: 'plug x back in' },
      { t: `The largest angle measures ${largest}°` }
    ];
    q.concept = 'angle-sum-algebra';
    return q;
  }
});
