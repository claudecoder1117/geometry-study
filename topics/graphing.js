// Graphing on the coordinate plane: quadrants, plotting points from the
// origin, and reading coordinates. (Review guide for the Unit 1B test
// lists "graphing" alongside segments, midpoint, distance, partitioning,
// radicals.)
registerTopic({
  id: 'graphing',
  name: 'Graphing on the Coordinate Plane',
  tag: 'GRAPHING',
  units: ['1B'],
  added: '2026-10-08',
  assignments: ['graphing-hw', 'unit-1b-review-packet'],
  recap: {
    title: 'Graphing on the Coordinate Plane',
    intro: 'Every point is an address: the x-coordinate says how far left or right of the y-axis, the y-coordinate says how far above or below the x-axis.',
    steps: [
      {
        h: 'Quadrants',
        body: 'Right and up is Quadrant I, left and up is II, left and down is III, right and down is IV. Points sitting on an axis are not in any quadrant.',
        ex: [
          '(3, -2): right and down  ->  Quadrant IV',
          '(-5, 1): left and up  ->  Quadrant II',
          '(0, 4): on the y-axis  ->  no quadrant'
        ]
      },
      {
        h: 'Plotting from the origin',
        body: 'Start at (0, 0). Move along x first — right for positive, left for negative — then up or down for y.',
        ex: [
          'Plot (-4, 3): from the origin, move 4 left, then 3 up.',
          'Plot (5, -1): from the origin, move 5 right, then 1 down.'
        ]
      },
      {
        h: 'Reading coordinates',
        body: 'x comes first, then y. The classic trap is swapping them: "3 right, 2 up" is (3, 2), not (2, 3).',
        ex: [
          '"4 units left of the y-axis and 6 above the x-axis":',
          'Left of the y-axis means negative x: x = -4.',
          'Above the x-axis means positive y: y = 6.',
          'The point is (-4, 6).'
        ]
      }
    ]
  },
  vocab: [
    { f: 'Quadrant', b: 'One of the four regions of the coordinate plane, numbered I, II, III, IV counterclockwise from the top right.' },
    { f: 'Origin', b: 'The point (0, 0) — where the x-axis and y-axis cross, and where every plot starts.' },
    { f: 'x-coordinate', b: 'The first number in a point: how far right (positive) or left (negative) of the y-axis it sits.' },
    { f: 'y-coordinate', b: 'The second number in a point: how far above (positive) or below (negative) the x-axis it sits.' },
    { f: 'Axis', b: 'A number line on the plane — the x-axis runs horizontally, the y-axis vertically. Points on an axis are in no quadrant.' }
  ],
  generate: function(){
    const v = R(1, 3);
    if (v === 1) {
      // which quadrant is a plotted point in?
      let x = 0; while (x === 0) x = R(-9, 9);
      let y = 0; while (y === 0) y = R(-9, 9);
      const q = x > 0 ? (y > 0 ? 'I' : 'IV') : (y > 0 ? 'II' : 'III');
      const out = mkQ('GRAPHING', `The point ${PT(x, y)} is plotted on a coordinate plane. In which quadrant does it lie?`, q,
        ['I', 'II', 'III', 'IV'].filter(c => c !== q));
      out.work = [
        { t: `x = ${x} → ${x > 0 ? 'right side' : 'left side'}` },
        { t: `y = ${y} → ${y > 0 ? 'top half' : 'bottom half'}` },
        { t: `${x > 0 ? 'Right' : 'Left'} and ${y > 0 ? 'up' : 'down'} is Quadrant ${q}.` }
      ];
      return out;
    }
    if (v === 2) {
      // translate from the origin
      const ax = R(2, 9), ay = R(2, 9);
      const dx = pick(['left', 'right']), dy = pick(['up', 'down']);
      const px = dx === 'right' ? ax : -ax, py = dy === 'up' ? ay : -ay;
      const out = mkQ('GRAPHING', `Start at the origin. Move ${ax} unit${ax === 1 ? '' : 's'} ${dx} and ${ay} unit${ay === 1 ? '' : 's'} ${dy}. What point do you land on?`, PT(px, py),
        [PT(-px, py), PT(px, -py), PT(-px, -py), PT(py, px), PT(-py, -px)]);
      out.work = [
        { t: `Start at (0, 0).` },
        { t: `${ax} ${dx} → x = ${px}`, op: dx === 'right' ? 'right is positive' : 'left is negative' },
        { t: `${ay} ${dy} → y = ${py}`, op: dy === 'up' ? 'up is positive' : 'down is negative' },
        `You land on ${PT(px, py)}`
      ];
      return out;
    }
    // read coordinates from a position description (x vs y order)
    let x = 0; while (x === 0) x = R(-9, 9);
    let y = 0; while (y === 0) y = R(-9, 9);
    const xs = x >= 0 ? 'to the right of' : 'to the left of';
    const ys = y >= 0 ? 'above' : 'below';
    const out = mkQ('GRAPHING', `A point is plotted ${Math.abs(x)} unit${Math.abs(x) === 1 ? '' : 's'} ${xs} the y-axis and ${Math.abs(y)} unit${Math.abs(y) === 1 ? '' : 's'} ${ys} the x-axis. What are its coordinates?`, PT(x, y),
      [PT(y, x), PT(-x, y), PT(x, -y), PT(-x, -y), PT(y, -x), PT(-y, x)]);
    out.work = [
      { t: `${Math.abs(x)} ${xs} the y-axis → x = ${x}`, op: x >= 0 ? 'right is positive' : 'left is negative' },
      { t: `${Math.abs(y)} ${ys} the x-axis → y = ${y}`, op: y >= 0 ? 'above is positive' : 'below is negative' },
      `The point is ${PT(x, y)} — x first, then y.`
    ];
    return out;
  }
});
