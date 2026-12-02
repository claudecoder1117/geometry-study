// Distance from a point to a line: d = |ax0 + by0 + c| / sqrt(a^2 + b^2).
// Original, procedurally generated. Unit 2: Lines & Intro to Proof.
// Parameters are chosen so every answer is a small integer: the normal
// vector (a, b) comes from a Pythagorean triple (so sqrt(a^2+b^2) is an
// integer), and c (or the y-intercept r) is set so the numerator is an
// exact multiple of the denominator.
registerTopic({
  id: 'point-line-distance',
  name: 'Distance from a Point to a Line',
  tag: 'DIST-LINE',
  units: ['2'],
  added: '2026-10-20',
  assignments: ['p-13-hw'],
  recap: {
    title: 'Distance from a Point to a Line',
    intro: 'Lots of segments join a point to a line, but only one of them is the shortest: the one that hits the line at a right angle. Its length comes from a single formula — you just have to feed it the right numbers.',
    steps: [
      {
        h: 'The shortest path is perpendicular',
        body: 'Draw any segment from the point to the line and you get the hypotenuse of a right triangle whose other leg is the perpendicular segment — so every non-perpendicular segment is longer. The distance from a point to a line always means the perpendicular distance.',
        ex: [
          'Point P floats above a slanted line.',
          'Segments from P to the line at shallow angles are long; the one that meets the line at 90° is the shortest.',
          'That shortest length is what "the distance" means.'
        ]
      },
      {
        h: 'Write the line as ax + by + c = 0',
        body: 'The formula needs the line in standard form: everything on one side, zero on the other. If the line is given as y = mx + b, move it all left: mx − y + b = 0, so a = m, b = −1, c = the intercept. Watch the signs when you move terms.',
        ex: [
          'Line: y = (3/4)x − 5.',
          'Move everything left: (3/4)x − y − 5 = 0.',
          'Read off a = 3/4, b = −1, c = −5. (Or multiply through by 4: 3x − 4y − 20 = 0.)'
        ]
      },
      {
        h: 'Plug the point into the left side, take absolute value',
        body: 'Put the point\'s coordinates into ax + by + c. The result can be negative — distance can\'t be, so wrap it in absolute value. The denominator is √(a² + b²), which uses only a and b, never c or the point.',
        ex: [
          'Point (2, 1), line 3x + 4y − 15 = 0.',
          'Numerator: |3(2) + 4(1) − 15| = |6 + 4 − 15| = |−5| = 5.',
          'Denominator: √(3² + 4²) = √25 = 5.',
          'Distance = 5/5 = 1.'
        ]
      },
      {
        h: 'Dodge the classic mistakes',
        body: 'Two errors show up constantly: dividing by (a² + b²) instead of its square root, and forgetting the absolute value. Also check that c is really the constant after moving everything to one side — a sign slip there ruins the numerator.',
        ex: [
          'Above: dividing by 25 instead of 5 gives 5/25 — wrong.',
          'Skipping the absolute value can hand you a negative "distance" — impossible.',
          'Sanity check: the answer should be small when the point sits near the line.'
        ]
      }
    ]
  },
  vocab: [
    { f: 'Distance from a point to a line', b: 'The length of the perpendicular segment from the point to the line — the shortest path between them.' },
    { f: 'Perpendicular', b: 'Meeting at a right angle (90°).' },
    { f: 'Standard form of a line', b: 'ax + by + c = 0 — everything on one side, zero on the other.' },
    { f: 'Absolute value', b: 'A number\u2019s distance from zero — always nonnegative. That is why the distance formula wraps the numerator in | |.' }
  ],
  generate: function(){
    const TRIPLES = [[3,4,5],[5,12,13],[8,15,17],[7,24,25]];
    // worked plug-in lines shared by both variants
    const plugWork = (a, b, c, h, x0, y0, d) => {
      const num = a * x0 + b * y0 + c;
      return [
        { t: 'd = |a·x₀ + b·y₀ + c| / √(a² + b²)', why: 'Distance formula' },
        { t: `d = |${a}(${x0}) + ${b}(${y0}) + (${c})| / √((${a})² + (${b})²)`, op: 'plug in the point' },
        { t: `d = |${a * x0} + ${b * y0} + ${c}| / √${a * a + b * b}` },
        { t: `d = ${Math.abs(num)} / ${h}`, op: 'absolute value, then √' },
        { t: `d = ${d}`, op: 'divide' }
      ];
    };
    const fmtLine = (a,b,c) => `${a}x ${b<0?'-':'+'} ${Math.abs(b)}y ${c<0?'-':'+'} ${Math.abs(c)} = 0`;
    // mistake-based distractor pool: forgetting to divide is the classic one
    const pool = (d,h) => [String(d*h), String(d+1), String(d+2), String(d+3),
                           String(2*d+1), d>1 ? String(d-1) : String(d+4)];
    const v = R(0, 1);
    if (v === 0) {
      // ---- variant 1: line in standard form ax + by + c = 0
      let a, b, c, h, x0, y0, d;
      for (let tries = 0; tries < 500; tries++) {
        const t = pick(TRIPLES);
        a = t[0]*pick([1,-1]); b = t[1]*pick([1,-1]); h = t[2];
        x0 = R(-6,6); y0 = R(-6,6); d = R(1,8);
        c = -a*x0 - b*y0 + pick([1,-1])*d*h;
        if (Math.abs(c) <= 99 && c !== 0) break;
      }
      const q = mkQ('DIST-LINE',
        `Find the distance from the point ${PT(x0, y0)} to the line ${fmtLine(a,b,c)}.`,
        String(d), pool(d,h));
      q.work = plugWork(a, b, c, h, x0, y0, d);
      return q;
    }
    // ---- variant 2: line in slope-intercept form y = mx + r
    let a, b, h, x0, y0, d, r, mNum, mDen;
    for (let tries = 0; tries < 500; tries++) {
      const t = pick(TRIPLES);
      a = t[0]*pick([1,-1]); b = t[1]*pick([1,-1]); h = t[2];
      r = R(-8,8); d = R(1,8); y0 = R(-6,6);
      // line: ax + by + c = 0 with c = -b*r. Need |a*x0 + b*(y0-r)| = d*h.
      let done = false;
      for (const s of shuffle([1,-1])) {
        const num = s*d*h - b*(y0 - r);
        if (num % a === 0) {
          const cand = num / a;
          if (Math.abs(cand) <= 9) { x0 = cand; done = true; break; }
        }
      }
      if (done) break;
      if (tries === 499) { // ultra-rare fallback: degenerate to standard form
        x0 = 0; y0 = 0; d = 1; r = 0; a = 3; b = 4; h = 5;
      }
    }
    // slope m = -a/b, reduced (triple is primitive so already reduced)
    if (b < 0) { mNum = a; mDen = -b; } else { mNum = -a; mDen = b; }
    const mStr = mDen === 1 ? `${mNum}` : `(${mNum}/${mDen})`;
    const lineStr = `y = ${mStr}x` + (r === 0 ? '' : (r > 0 ? ` + ${r}` : ` - ${-r}`));
    const qc = -b * r; // standard-form constant for y = mx + r
    const q2 = mkQ('DIST-LINE',
      `Find the distance from the point ${PT(x0, y0)} to the line ${lineStr}.`,
      String(d), pool(d,h));
    q2.work = [{ t: `${lineStr}  →  ${fmtLine(a, b, qc)}`, why: 'Standard form first' }]
      .concat(plugWork(a, b, qc, h, x0, y0, d));
    return q2;
  }
});
