// Perimeter and area of rectangles and right triangles on the coordinate
// plane (Unit 1B classwork: packet pp. 11-12 "distance, perimeter, area"
// graph-paper work, Oct 7). All problems use integer coordinates and
// integer answers. Original procedurally generated problems — none copy a
// homework problem.
registerTopic({
  id: 'coord-perimeter-area',
  name: 'Perimeter & Area on the Coordinate Plane',
  tag: 'PERIM-AREA',
  units: ['1B'],
  added: '2026-10-13',
  assignments: ['coord-perimeter-area-hw', 'unit-1b-review-packet'],
  vocab: [
    { f: 'Perimeter', b: 'The total distance around a figure — add every side length. On a coordinate plane, find each side with the distance formula.' },
    { f: 'Area', b: 'The amount of surface inside a figure, in square units. For coordinate polygons, split into rectangles/triangles or use the shoelace method.' },
    { f: 'Shoelace method', b: 'A coordinate area shortcut: list vertices in order, multiply diagonally, subtract, take half the absolute value.' }
  ],
  recap: {
    title: 'Perimeter & Area on the Coordinate Plane',
    intro: 'On the coordinate plane, side lengths of axis-aligned rectangles and right triangles are just horizontal and vertical gaps — subtract the coordinates.',
    steps: [
      {
        h: 'Side lengths from coordinates',
        body: 'Horizontal side = difference of the x-values; vertical side = difference of the y-values. The sign does not matter — use the absolute value.',
        ex: [
          'A = (1, 2), B = (6, 2): length = |6 - 1| = 5.',
          'A = (1, 2), D = (1, 5): width = |5 - 2| = 3.'
        ]
      },
      {
        h: 'Rectangle: perimeter and area',
        body: 'Perimeter = 2*(length + width); Area = length * width. Remember which one is which: perimeter is a fence (units), area is coverage (square units).',
        ex: [
          'Rectangle 5 by 3:',
          'Perimeter = 2*(5 + 3) = 16',
          'Area = 5 * 3 = 15'
        ]
      },
      {
        h: 'Right triangle',
        body: 'Area = 1/2 * base * height, using the two legs. Perimeter = leg1 + leg2 + hypotenuse (use the distance formula if the hypotenuse is not given).',
        ex: [
          'Right triangle with legs 6 and 4, hypotenuse 2*sqrt(13):',
          'Area = (1/2)*6*4 = 12',
          'Perimeter = 6 + 4 + 2*sqrt(13)'
        ]
      }
    ]
  },
  generate: function(){
    const v = R(1, 4);
    if (v <= 2) {
      // axis-aligned rectangle ABCD
      const x1 = R(-8, 2), dx = R(2, 7), x2 = x1 + dx;
      const y1 = R(-8, 2), dy = R(2, 7), y2 = y1 + dy;
      const verts = `A${PT(x1, y1)}, B${PT(x2, y1)}, C${PT(x2, y2)}, D${PT(x1, y2)}`;
      if (v === 1) {
        const area = dx * dy;
        const q = mkQ('PERIM-AREA',
          `Rectangle ABCD has vertices ${verts}. What is its area?`, String(area),
          [String(2 * (dx + dy)), String(dx + dy), String(area + dx), String(area - dx),
           String(area + 1), String(area - 1), String(2 * area)]);
        q.work = [
          { t: `Length = |${x2} − ${x1}| = ${dx}`, op: 'subtract the x\u2019s' },
          { t: `Width = |${y2} − ${y1}| = ${dy}`, op: 'subtract the y\u2019s' },
          { t: `Area = ${dx} × ${dy} = ${area}`, op: 'length × width' }
        ];
        return q;
      }
      const perim = 2 * (dx + dy);
      const q = mkQ('PERIM-AREA',
        `Rectangle ABCD has vertices ${verts}. What is its perimeter?`, String(perim),
        [String(dx * dy), String(dx + dy), String(2 * dx + dy), String(dx + 2 * dy),
         String(perim + 2), String(perim - 2)]);
      q.work = [
        { t: `Length = |${x2} − ${x1}| = ${dx}`, op: 'subtract the x\u2019s' },
        { t: `Width = |${y2} − ${y1}| = ${dy}`, op: 'subtract the y\u2019s' },
        { t: `Perimeter = 2(${dx} + ${dy}) = 2(${dx + dy}) = ${perim}`, op: 'double the sum of the sides' }
      ];
      return q;
    }
    if (v === 3) {
      // right triangle area: horizontal base, vertical height, right angle at A or B
      const m = pick([2, 4, 6, 8]), n = R(2, 8); // m even -> integer area
      const x = R(-8, 9 - m), y = R(-8, 9 - n);
      const cPt = pick([PT(x, y + n), PT(x + m, y + n)]);
      const area = (m * n) / 2;
      const q = mkQ('PERIM-AREA',
        `Triangle ABC has vertices A${PT(x, y)}, B${PT(x + m, y)}, C${cPt}. What is its area?`,
        String(area),
        [String(m * n), String(m + n), String(area + 1), String(area - 1),
         String(2 * (m + n)), String(m * n + m)]);
      q.work = [
        { t: `Base AB runs along the bottom: length ${m}.` },
        { t: `Height is the vertical side: ${n}.` },
        { t: `Area = ½ × ${m} × ${n} = ${area}`, op: 'half of base × height' }
      ];
      return q;
    }
    // right triangle perimeter: integer legs from a Pythagorean triple
    const t = pick([[3, 4, 5], [6, 8, 10]]), a = t[0], b = t[1], c = t[2];
    const x = R(-8, 9 - a), y = R(-8, 9 - b);
    const perim = a + b + c;
    const q = mkQ('PERIM-AREA',
      `Triangle ABC has vertices A${PT(x, y)}, B${PT(x + a, y)}, C${PT(x, y + b)}. What is its perimeter?`,
      String(perim),
      [String((a * b) / 2), String(a + b), String(perim + 1), String(perim - 1),
       String(a * b), String(2 * c)]);
    q.work = [
      { t: `Horizontal leg = ${a}, vertical leg = ${b}.` },
      { t: `Hypotenuse = ${c}`, why: `${a}-${b}-${c} Pythagorean triple` },
      { t: `Perimeter = ${a} + ${b} + ${c} = ${perim}`, op: 'add all three sides' }
    ];
    return q;
  }
});
