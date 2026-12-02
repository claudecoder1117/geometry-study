// Writing equations of lines: slope from two points, point-slope and
// slope-intercept forms, reading slope/intercept from a description.
// Original, procedurally generated. Unit 2: Lines & Intro to Proof.
registerTopic({
  id: 'line-equations',
  name: 'Writing Equations of Lines',
  tag: 'LINES',
  units: ['2'],
  added: '2026-10-20',
  assignments: ['p-13-hw'],
  recap: {
    title: 'Writing Equations of Lines',
    intro: 'One line can be written many correct ways — point-slope, slope-intercept, standard form are all the same line in different clothes. Every form is built from the same two ingredients: the slope, and one point the line passes through.',
    steps: [
      {
        h: 'Slope is rise over run',
        body: 'For two points, slope m = (y2 − y1)/(x2 − x1): how far the line climbs divided by how far it runs. Positive slope climbs left to right, negative slope falls — and the sign is the easiest thing to get backwards, so keep the same point order on top and bottom.',
        ex: [
          'Points (2, 1) and (5, 7).',
          'Rise = 7 − 1 = 6, run = 5 − 2 = 3.',
          'm = 6/3 = 2.'
        ]
      },
      {
        h: 'Point-slope starts from what you know',
        body: 'If you know the slope m and any point (x0, y0) on the line, you can write its equation immediately: y − y0 = m(x − x0). The minus signs are part of the formula — a point with a negative coordinate flips one to a plus.',
        ex: [
          'Slope 2, point (2, 1): y − 1 = 2(x − 2).',
          'Point (−3, 4), slope −1/2: y − 4 = (−1/2)(x + 3).',
          'Any point on the line works — the equation looks different but describes the same line.'
        ]
      },
      {
        h: 'Slope-intercept reads like a graph',
        body: 'y = mx + b tells you the whole picture at a glance: m is the slope and b is where the line crosses the y-axis. To get there from point-slope, distribute and solve for y. Any form is acceptable as long as it describes the same line.',
        ex: [
          'y − 1 = 2(x − 2) becomes y = 2x − 3.',
          'Slope 2, crosses the y-axis at (0, −3): the same line.',
          'Reading y = −x + 5: slope −1, y-intercept 5.'
        ]
      },
      {
        h: 'Check your equation against the point',
        body: 'A fast self-check: plug the known point into your equation — it must satisfy it. Sign slips when moving terms are the number-one source of wrong answers, and this check catches them in seconds.',
        ex: [
          'Claim: slope 2 through (2, 1) is y = 2x + 3.',
          'Test (2, 1): 1 = 2(2) + 3 = 7. False — wrong intercept.',
          'Fix: y = 2x − 3 passes the check: 1 = 4 − 3. Good.'
        ]
      }
    ]
  },
  vocab: [
    { f: 'Slope', b: 'How steep a line is: rise over run, m = (y2 − y1)/(x2 − x1).' },
    { f: 'y-intercept', b: 'Where the line crosses the y-axis — the point (0, b).' },
    { f: 'Slope-intercept form', b: 'y = mx + b. You can read the slope and y-intercept straight off it.' },
    { f: 'Point-slope form', b: 'y − y0 = m(x − x0). Built from the slope and any one point on the line.' },
    { f: 'Rise over run', b: 'Slope as a journey: how far the line climbs (rise) for how far it moves across (run).' }
  ],
  generate: function(){
    const gcd = (a,b) => { a = Math.abs(a); b = Math.abs(b); return b === 0 ? a : gcd(b, a % b); };
    const red = (n,d) => { const g = gcd(n,d); n/=g; d/=g; if (d<0){n=-n;d=-d;} return [n,d]; };
    const fracStr = (n,d) => { const [rn,rd] = red(n,d); return rd===1 ? `${rn}` : `${rn}/${rd}`; };
    // coefficient as printed before x: 1 -> '', -1 -> '-', ints plain, fractions parenthesized
    const fmtCoef = (n,d) => { const [rn,rd] = red(n,d);
      return rd===1 ? (rn===1?'':(rn===-1?'-':`${rn}`)) : `(${rn}/${rd})`; };
    const bStr = (b) => b===0 ? '' : (b>0 ? ` + ${b}` : ` - ${-b}`);
    const yPart = (y0) => y0>0 ? `y - ${y0}` : (y0<0 ? `y + ${-y0}` : 'y');
    const xPart = (x0) => x0>0 ? `(x - ${x0})` : (x0<0 ? `(x + ${-x0})` : 'x');
    const FRACS = [[1,1],[-1,1],[2,1],[-2,1],[3,1],[-3,1],[1,2],[-1,2],[2,3],[-2,3],[3,2],[-3,2],[1,3],[-1,3]];
    const v = R(0, 2);
    if (v === 0) {
      // ---- variant 1: slope + point -> which equation describes the line?
      const [mn0,md0] = pick(FRACS);
      let x0 = 0, y0 = 0;
      while (x0 === 0 || y0 === 0) { x0 = R(-8,8); y0 = R(-8,8); }
      const mStr = fracStr(mn0,md0);
      const useSI = R(0,1) === 1 && md0 === 1; // slope-intercept correct form needs integer slope
      let correct, pool;
      if (useSI) {
        const b = y0 - mn0*x0;
        correct = `y = ${fmtCoef(mn0,1)}x${bStr(b)}`;
        pool = [
          `y = ${fmtCoef(mn0,1)}x${bStr(b+1)}`,          // intercept off by 1
          `y = ${fmtCoef(mn0,1)}x${bStr(b-1)}`,          // intercept off by 1
          `y = ${fmtCoef(-mn0,1)}x${bStr(b)}`,           // negated slope
          b !== 0 ? `y = ${fmtCoef(mn0,1)}x${bStr(-b)}` : null, // flipped intercept sign
          `${yPart(y0>0?y0+1:y0-1)} = ${fmtCoef(mn0,1)}${xPart(x0)}`, // parallel line through (x0, y0±1)
          `${yPart(y0)} = ${fmtCoef(-mn0,1)}${xPart(x0)}`,      // wrong slope, point-slope
        ].filter(Boolean);
      } else {
        correct = `${yPart(y0)} = ${fmtCoef(mn0,md0)}${xPart(x0)}`;
        const flipY = y0>0 ? `y + ${y0}` : `y - ${-y0}`;   // passes through (x0, -y0)
        const flipX = x0>0 ? `(x + ${x0})` : `(x - ${-x0})`; // passes through (-x0, y0)
        const bInt = (y0*md0 - mn0*x0) / md0;
        pool = [
          `${flipY} = ${fmtCoef(mn0,md0)}${xPart(x0)}`,   // sign slip on y0
          `${yPart(y0)} = ${fmtCoef(mn0,md0)}${flipX}`,   // sign slip on x0
          `${yPart(y0)} = ${fmtCoef(-mn0,md0)}${xPart(x0)}`, // negated slope
        ];
        if (!(md0 === 1 && Math.abs(mn0) === 1))
          pool.push(`${yPart(y0)} = ${fmtCoef(md0,mn0)}${xPart(x0)}`); // reciprocal slope
        if (Number.isInteger(bInt)) {
          pool.push(`y = ${fmtCoef(mn0,md0)}x${bStr(bInt+1)}`); // same line? no: intercept off
          pool.push(`y = ${fmtCoef(mn0,md0)}x${bStr(bInt-1)}`);
        }
      }
      const q = mkQ('LINES',
        `A line has slope ${mStr} and passes through ${PT(x0, y0)}. Which is an equation of the line?`,
        correct, pool);
      if (useSI) {
        const b = y0 - mn0 * x0;
        q.work = [
          { t: 'b = y₀ − m·x₀', why: 'Find the intercept' },
          { t: `b = ${y0} − ${mn0}(${x0}) = ${b}`, op: 'plug in the point' },
          { t: correct, why: 'y = mx + b' }
        ];
      } else {
        q.work = [
          { t: 'y − y₀ = m(x − x₀)', why: 'Point-slope form' },
          { t: correct, op: 'plug in m and the point' },
          { note: 'The minus signs come with the formula — a negative coordinate turns one into a plus.' }
        ];
      }
      return q;
    }
    if (v === 1) {
      // ---- variant 2: slope of the line through two points
      const [mn,md] = pick(FRACS);
      const k = R(1,2), dx = md*k, dy = mn*k;
      const x1 = R(-9,9), y1 = R(-9,9);
      const x2 = x1+dx, y2 = y1+dy;
      const ans = fracStr(mn,md);
      const pool = [fracStr(-mn,md),      // sign error
                    fracStr(md,mn),       // run over rise
                    fracStr(-md,mn),      // run over rise + sign error
                    fracStr(mn+md,md),    // slope off by 1
                    fracStr(mn-md,md),
                    fracStr(2*mn+md,md),  // safe numeric extras
                    fracStr(mn-2*md,md)];
      const q = mkQ('LINES',
        `What is the slope of the line through ${PT(x1, y1)} and ${PT(x2, y2)}?`,
        ans, pool);
      q.work = [
        { t: 'm = (y₂ − y₁) / (x₂ − x₁)', why: 'Slope formula' },
        { t: `m = (${y2} − ${y1}) / (${x2} − ${x1})`, op: 'plug in the points' },
        { t: `m = ${dy} / ${dx}`, op: 'subtract' }
      ];
      if (k > 1) q.work.push({ t: `m = ${ans}`, op: `÷ ${k} top and bottom` });
      else if (fracStr(mn, md) !== `${dy} / ${dx}`) q.work.push({ t: `m = ${ans}` });
      return q;
    }
    // ---- variant 3: slope + y-intercept description -> equation
    let m = 0; while (m === 0) m = R(-3,3);
    const b = R(-8,8);
    const correct = `y = ${fmtCoef(m,1)}x${bStr(b)}`;
    const pool = [
      `y = ${fmtCoef(-m,1)}x${bStr(b)}`,                       // negated slope
      `y = ${fmtCoef(m,1)}x${bStr(b+1)}`,                      // intercept off by 1
      `y = ${fmtCoef(m,1)}x${bStr(b-2)}`,                      // intercept off by 2
      b !== 0 ? `y = ${fmtCoef(m,1)}x${bStr(-b)}` : null,      // flipped intercept sign
      `y = ${fmtCoef(-m,1)}x${bStr(-b)}`,                      // negated slope + flipped intercept
      `${yPart(b+1)} = ${fmtCoef(m,1)}${xPart(0)}`,            // parallel line through (0, b+1)
    ].filter(Boolean);
    const q = mkQ('LINES',
      `A line has slope ${m} and crosses the y-axis at ${PT(0, b)}. Which is an equation of the line?`,
      correct, pool);
    q.work = [
      { t: 'y = mx + b', why: 'Slope-intercept form' },
      { t: `m = ${m} and b = ${b} are given directly.` },
      { t: correct, op: 'plug in m and b' }
    ];
    return q;
  }
});
