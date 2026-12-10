// Classifying Triangles: naming a triangle by its sides (scalene /
// isosceles / equilateral) and by its angles (acute / right / obtuse /
// equiangular), and picking the single best description that combines
// both. The class started Unit 4 (Triangles & Congruence) Nov 24 — the
// first homework is pp. 1-2 of the triangle packet: classify pictured
// triangles by side and angle type, then give the best description.
// Original, procedurally generated. Unit 4.
registerTopic({
  id: 'classifying-triangles',
  name: 'Classifying Triangles',
  tag: 'TRIANGLE',
  units: ['4'],
  added: '2026-11-24',
  assignments: ['triangles-packet-pp-1-2'],
  // what each question practices (q.concept); the mastery view and
  // adaptive practice track these separately
  concepts: {
    'by-sides': 'Naming by sides',
    'by-angles': 'Naming by angles',
    'best-description': 'Sides and angles together'
  },
  vocab: [
    { f: 'Scalene triangle', b: 'A triangle with all three sides different lengths. No two sides match, and no two angles match either.' },
    { f: 'Isosceles triangle', b: 'A triangle with exactly two sides of equal length. The angles opposite those two equal sides are equal too — those are the base angles.' },
    { f: 'Equilateral triangle', b: 'A triangle with all three sides equal. It is also equiangular: every angle measures 60°.' },
    { f: 'Acute triangle', b: 'A triangle in which all three angles are less than 90°. Every angle is sharp.' },
    { f: 'Right triangle', b: 'A triangle with one angle that measures exactly 90°. The side opposite the right angle is the hypotenuse.' },
    { f: 'Obtuse triangle', b: 'A triangle with one angle greater than 90°. A triangle can have at most one obtuse angle.' },
    { f: 'Equiangular triangle', b: 'A triangle with all three angles equal. Each one measures 60°, so an equiangular triangle is also equilateral.' },
    { f: 'Best description', b: 'The single most specific name for a triangle, combining its side type and its angle type — for example, "isosceles right triangle" says more than just "isosceles" or just "right".' }
  ],
  recap: {
    title: 'Classifying Triangles: Sides and Angles',
    intro: 'Every triangle gets two kinds of names: one from its sides and one from its angles. The side name tells you how the three lengths compare; the angle name tells you how big the angles are. A triangle can carry both at once — an isosceles triangle can also be a right triangle — and the best description combines the two.',
    steps: [
      {
        h: 'Classify by sides: scalene, isosceles, or equilateral',
        body: 'Look at the three side lengths. If all three are different, the triangle is scalene. If exactly two are equal, it is isosceles — the equal sides meet at the vertex angle, and the angles opposite them (the base angles) are equal. If all three are equal, it is equilateral. Every triangle falls into exactly one of these three by its sides.',
        ex: [
          'Sides 4, 7, 9: all different, so the triangle is scalene.',
          'Sides 5, 5, 8: two sides equal, so the triangle is isosceles.',
          'Sides 6, 6, 6: all three equal, so the triangle is equilateral.',
          'An equilateral triangle is not isosceles — the packet treats the three side names as separate categories.'
        ]
      },
      {
        h: 'Classify by angles: acute, right, obtuse, or equiangular',
        body: 'Look at the three angle measures. If all three are less than 90°, the triangle is acute. If one angle is exactly 90°, it is a right triangle. If one angle is greater than 90°, it is obtuse — and a triangle can have at most one obtuse angle, because the angles add to 180°. If all three angles are 60°, the triangle is equiangular, which also makes it equilateral.',
        ex: [
          'Angles 50°, 60°, 70°: all under 90°, so the triangle is acute.',
          'Angles 35°, 55°, 90°: one angle is 90°, so the triangle is right.',
          'Angles 30°, 40°, 110°: one angle is over 90°, so the triangle is obtuse.',
          'Angles 60°, 60°, 60°: all equal, so the triangle is equiangular.'
        ]
      },
      {
        h: 'A triangle can have more than one name — check both lists',
        body: 'The side name and the angle name are independent: a triangle is one thing by its sides and another by its angles, and both names apply at the same time. An isosceles triangle can be acute, right, or obtuse. A scalene triangle can be acute, right, or obtuse too. The only fixed pair is equilateral and equiangular — they always go together, because equal sides force equal angles and equal angles force equal sides.',
        ex: [
          'A triangle with sides 5, 5, 7 and a 90° angle is both isosceles and right.',
          'A triangle with sides 4, 7, 9 and angles 30°, 40°, 110° is both scalene and obtuse.',
          'Every equilateral triangle is equiangular, and every equiangular triangle is equilateral.',
          'No triangle is both right and obtuse — the angles would add to more than 180°.'
        ]
      },
      {
        h: 'Best description: combine the side name and the angle name',
        body: 'When a problem asks for the best description, give the most specific name: the side type first, then the angle type. "Isosceles right triangle" beats just "isosceles" or just "right" because it says both things at once. Work out the side name, work out the angle name, then put them together — and if the triangle is equilateral, that one word already says it all, since it is automatically equiangular.',
        ex: [
          'Two equal sides and a 90° angle: the best description is "isosceles right triangle".',
          'All sides different and a 110° angle: the best description is "scalene obtuse triangle".',
          'Three equal sides: the best description is "equilateral triangle" — no angle word needed.',
          'Two equal sides and all angles under 90°: the best description is "isosceles acute triangle".'
        ]
      }
    ]
  },
  generate: function(){
    const fmtSides = (a, b, c) => `${a} cm, ${b} cm, ${c} cm`;
    const fmtAngles = (a, b, c) => `${a}°, ${b}°, ${c}°`;
    const scalene = () => {
      let a, b, c;
      do { a = R(3, 12); b = R(3, 12); c = R(3, 12); } while (!(a < b && b < c && a + b > c));
      return [a, b, c];
    };
    const isos = () => {
      let a, b;
      do { a = R(3, 10); b = R(3, 12); } while (a === b || 2 * a <= b);
      return [a, a, b];
    };
    const equil = () => { const a = R(3, 12); return [a, a, a]; };
    const rightAngles = () => { const a = R(20, 70); return [a, 90 - a, 90]; };
    const obtuseAngles = () => {
      let o, a, b;
      do { o = R(95, 150); a = R(10, 170 - o); b = 180 - o - a; } while (b <= 0 || a === b);
      return [a, b, o];
    };
    const acuteAngles = () => {
      let a, b, c;
      do { a = R(30, 75); b = R(30, 75); c = 180 - a - b; } while (c <= 0 || c >= 90 || a === b || a === c || b === c);
      return [a, b, c];
    };
    const equiAngles = () => [60, 60, 60];
    const bySides = (t) => t[0] === t[1] && t[1] === t[2] ? 'Equilateral' : (t[0] === t[1] || t[1] === t[2] || t[0] === t[2] ? 'Isosceles' : 'Scalene');
    const byAngles = (t) => {
      if (t[0] === 60 && t[1] === 60 && t[2] === 60) return 'Equiangular';
      if (t.includes(90)) return 'Right';
      if (t.some((x) => x > 90)) return 'Obtuse';
      return 'Acute';
    };
    const v = R(0, 5);

    if (v === 0) {
      // ---- flavor 1: which of these triangles is isosceles? ----
      const t = isos();
      const correct = fmtSides(t[0], t[1], t[2]);
      const seen = new Set([correct]);
      const ds = [];
      while (ds.length < 3) {
        const s = scalene();
        const str = fmtSides(s[0], s[1], s[2]);
        if (!seen.has(str)) { seen.add(str); ds.push(str); }
      }
      const q = mkQ('TRIANGLE',
        'Which of these triangles is isosceles? The side lengths are given in centimeters.',
        correct, ds);
      q.work = [
        { t: 'An isosceles triangle has exactly two sides of equal length.', why: 'Isosceles: exactly two equal sides' },
        { t: `The other choices all have three different side lengths, so they are scalene.` },
        { t: `The isosceles triangle has sides ${correct} — two sides are equal.` }
      ];
      q.concept = 'by-sides';
      return q;
    }

    if (v === 1) {
      // ---- flavor 2: which of these triangles is scalene? ----
      const t = scalene();
      const correct = fmtSides(t[0], t[1], t[2]);
      const seen = new Set([correct]);
      const ds = [];
      while (ds.length < 3) {
        const s = isos();
        const str = fmtSides(s[0], s[1], s[2]);
        if (!seen.has(str)) { seen.add(str); ds.push(str); }
      }
      const q = mkQ('TRIANGLE',
        'Which of these triangles is scalene? The side lengths are given in centimeters.',
        correct, ds);
      q.work = [
        { t: 'A scalene triangle has all three sides different lengths.', why: 'Scalene: no two sides equal' },
        { t: `The other choices each have two sides of equal length, so they are isosceles.` },
        { t: `The scalene triangle has sides ${correct} — all three lengths are different.` }
      ];
      q.concept = 'by-sides';
      return q;
    }

    if (v === 2) {
      // ---- flavor 3: which of these triangles is equilateral? ----
      const t = equil();
      const correct = fmtSides(t[0], t[1], t[2]);
      const seen = new Set([correct]);
      const ds = [];
      while (ds.length < 3) {
        const s = isos();
        const str = fmtSides(s[0], s[1], s[2]);
        if (!seen.has(str)) { seen.add(str); ds.push(str); }
      }
      const q = mkQ('TRIANGLE',
        'Which of these triangles is equilateral? The side lengths are given in centimeters.',
        correct, ds);
      q.work = [
        { t: 'An equilateral triangle has all three sides equal.', why: 'Equilateral: all three sides equal' },
        { t: `The other choices each have exactly two sides of equal length, so they are isosceles, not equilateral.` },
        { t: `The equilateral triangle has sides ${correct} — all three are equal.` }
      ];
      q.concept = 'by-sides';
      return q;
    }

    if (v === 3) {
      // ---- flavor 4: which of these triangles is a right / obtuse / acute / equiangular triangle? ----
      const sub = pick(['Right', 'Obtuse', 'Acute', 'Equiangular']);
      const makers = { Right: rightAngles, Obtuse: obtuseAngles, Acute: acuteAngles, Equiangular: equiAngles };
      const t = makers[sub]();
      const correct = fmtAngles(t[0], t[1], t[2]);
      const ds = ['Right', 'Obtuse', 'Acute', 'Equiangular'].filter((x) => x !== sub)
        .map((x) => { const u = makers[x](); return fmtAngles(u[0], u[1], u[2]); });
      const q = mkQ('TRIANGLE',
        `Which of these triangles is ${sub === 'Right' ? 'a' : 'an'} ${sub.toLowerCase()} triangle? The angle measures are given in degrees.`,
        correct, ds);
      const how = sub === 'Right' ? 'one angle is exactly 90°'
        : sub === 'Obtuse' ? 'one angle is greater than 90°'
        : sub === 'Acute' ? 'all three angles are less than 90°'
        : 'all three angles are 60°';
      q.work = [
        { t: `A ${sub.toLowerCase()} triangle is one where ${how}.`, why: `${sub}: ${how}` },
        { t: `Check each choice against that rule.` },
        { t: `The ${sub.toLowerCase()} triangle has angles ${correct}.` }
      ];
      q.concept = 'by-angles';
      return q;
    }

    if (v === 4) {
      // ---- flavor 5: classify by angles from three given angles ----
      const sub = pick(['Right', 'Obtuse', 'Acute']);
      const makers = { Right: rightAngles, Obtuse: obtuseAngles, Acute: acuteAngles };
      const t = makers[sub]();
      const q = mkQ('TRIANGLE',
        `A triangle has angles ${fmtAngles(t[0], t[1], t[2]).replace(/, ([^,]*)$/, ', and $1')}. What kind of triangle is it by its angles?`,
        sub,
        ['Right', 'Acute', 'Obtuse', 'Equiangular'].filter((x) => x !== sub));
      const how = sub === 'Right' ? 'One angle is exactly 90°.'
        : sub === 'Obtuse' ? `One angle, ${Math.max(t[0], t[1], t[2])}°, is greater than 90°.`
        : 'All three angles are less than 90°.';
      q.work = [
        { t: `The angles are ${fmtAngles(t[0], t[1], t[2])}. ${how}`, why: `${sub} triangle: ${how}` },
        { t: `The triangle is ${sub === 'Right' ? 'a' : 'an'} ${sub.toLowerCase()} triangle.` }
      ];
      q.concept = 'by-angles';
      return q;
    }

    // ---- flavor 6: best description from a verbal description ----
    const pool = [
      { desc: 'two sides of equal length and one angle that measures 90°', ans: 'Isosceles right triangle' },
      { desc: 'two sides of equal length and all three angles less than 90°', ans: 'Isosceles acute triangle' },
      { desc: 'three sides of different lengths and one angle that measures 110°', ans: 'Scalene obtuse triangle' },
      { desc: 'three sides of equal length', ans: 'Equilateral triangle' },
      { desc: 'three sides of different lengths and one angle that measures 90°', ans: 'Scalene right triangle' },
      { desc: 'two sides of equal length and one angle that measures 120°', ans: 'Isosceles obtuse triangle' }
    ];
    const entry = pick(pool);
    const q = mkQ('TRIANGLE',
      `A triangle has ${entry.desc}. What is the best description of the triangle?`,
      entry.ans,
      shuffle(pool.filter((p) => p.ans !== entry.ans).map((p) => p.ans)).slice(0, 3));
    const sideWord = entry.ans.startsWith('Isosceles') ? 'two sides equal' : entry.ans.startsWith('Scalene') ? 'all sides different' : 'all sides equal';
    const angleWord = entry.ans.endsWith('right triangle') ? 'a 90° angle' : entry.ans.endsWith('acute triangle') ? 'all angles under 90°' : entry.ans.endsWith('obtuse triangle') ? 'an angle over 90°' : 'all angles 60°';
    q.work = [
      { t: `Sides: ${sideWord}. Angles: ${angleWord}.` },
      { t: 'The best description combines the side name and the angle name.', why: 'Best description = side type + angle type' },
      { t: `Best description: ${entry.ans}` }
    ];
    q.concept = 'best-description';
    return q;
  }
});
