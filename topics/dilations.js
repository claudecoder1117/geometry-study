// Dilations: stretching or shrinking a figure by a scale factor from a
// fixed center — dilating a point about the origin, dilating about a
// center that is not the origin, finding the scale factor from a
// pre-image/image pair, finding the center of dilation, enlargement
// vs. reduction, and how lengths change. The class started dilations
// Nov 17 ("Dilations exploration" + pp. 7-8 on dilations: center point
// and scale factor). Original, procedurally generated. Unit 3.
registerTopic({
  id: 'dilations',
  name: 'Dilations',
  tag: 'TRANSFORM',
  units: ['3'],
  added: '2026-11-17',
  assignments: ['dilations-pp-7-8'],
  vocab: [
    { f: 'Dilation', b: 'A transformation that stretches or shrinks a figure by a scale factor, working from a fixed center point. The image keeps the same shape — angles stay the same, lengths change.' },
    { f: 'Scale factor', b: 'The number a dilation multiplies every distance from the center by. It tells you how much bigger or smaller the image is than the original figure.' },
    { f: 'Center of dilation', b: 'The fixed point a dilation works from. Every point of the figure moves along the line through the center, closer to it or farther from it, by the scale factor. The center itself does not move.' },
    { f: 'Enlargement', b: 'A dilation with a scale factor greater than 1. Every length in the image is longer than in the original, and the image is bigger.' },
    { f: 'Reduction', b: 'A dilation with a scale factor between 0 and 1. Every length in the image is shorter than in the original, and the image is smaller.' },
    { f: 'Pre-image and image', b: 'The figure before a dilation (the pre-image) and the figure after it (the image). Under a dilation the image is similar to the pre-image — same shape, different size.' }
  ],
  recap: {
    title: 'Dilations: Same Shape, Different Size',
    intro: 'A dilation stretches or shrinks a figure by a scale factor, working from a fixed center point. Every distance from the center gets multiplied by the scale factor — that is the whole rule. Angles do not change, so the image has the same shape as the original, just a different size. The packet pages on dilations are all about two things: the center point and the scale factor.',
    steps: [
      {
        h: 'A dilation stretches or shrinks a figure from a fixed center — distances multiply, angles stay put',
        body: 'Pick a center point and a scale factor. Every point of the figure moves along the line through the center: its distance from the center gets multiplied by the scale factor. The center itself never moves. Because every distance scales by the same number, angles stay exactly the same and the image is similar to the original — same shape, different size. That is what makes a dilation different from a translation, reflection, or rotation, which are rigid motions that keep every length the same.',
        ex: [
          'A triangle dilated by scale factor 2 has sides twice as long, but the same three angles.',
          'The center of dilation is the one point that does not move, whatever the scale factor.',
          'A dilation is not a rigid motion: it changes size, so the image is similar to the original, not congruent.'
        ]
      },
      {
        h: 'Dilating about the origin: multiply both coordinates by the scale factor',
        body: 'When the center is the origin, the rule is as simple as it gets: (x, y) goes to (kx, ky), where k is the scale factor. Multiply each coordinate by k and you have the image. A whole-number scale factor bigger than 1 stretches the figure away from the origin; a fraction between 0 and 1 pulls it in toward the origin. A scale factor of 1 leaves every point exactly where it was.',
        ex: [
          '(3, 4) dilated by scale factor 2 about the origin goes to (6, 8).',
          '(6, 8) dilated by scale factor 1/2 about the origin goes to (3, 4) — divide both coordinates by 2.',
          'A scale factor of 1 leaves every point where it was: the image is the pre-image.'
        ]
      },
      {
        h: 'Dilating about another center: shift to the center, scale, shift back',
        body: 'When the center is not the origin, you cannot just multiply the coordinates — that would dilate about the origin instead. First subtract the center, so you are measuring the point from the center; then multiply that difference by the scale factor; then add the center back. In symbols, the image of (x, y) with center (h, k) and scale factor s is (h + s(x − h), k + s(y − k)). The classic mistake is skipping the first subtraction.',
        ex: [
          'Center (1, 2), point (4, 5), scale factor 2: (4 − 1, 5 − 2) = (3, 3), double it to (6, 6), add the center back to get (7, 8).',
          'Forgetting to subtract the center first is the classic mistake — that dilates about the origin instead.',
          'The center itself never moves: dilating (1, 2) about the center (1, 2) gives (1, 2) back.'
        ]
      },
      {
        h: 'Finding the scale factor: divide an image coordinate (or length) by the matching pre-image one',
        body: 'If you are given a point and its image under a dilation about the origin, the scale factor is just the ratio: divide the image coordinate by the pre-image coordinate. Both coordinates must give the same number — if they do not, the points are not a dilation pair about that center. The same idea works for lengths: the scale factor is the image length divided by the pre-image length.',
        ex: [
          '(2, 3) goes to (6, 9) about the origin: 6 ÷ 2 = 3, and 9 ÷ 3 = 3, so the scale factor is 3.',
          'A segment of length 4 becomes length 10: the scale factor is 10 ÷ 4 = 2.5.',
          'If the x-coordinates give 3 but the y-coordinates give 2, the dilation is not about the origin — or the points do not match.'
        ]
      },
      {
        h: 'Enlargement or reduction: it depends on whether the scale factor is bigger or smaller than 1',
        body: 'A scale factor greater than 1 makes every length longer, so the image is an enlargement — bigger than the original. A scale factor between 0 and 1 makes every length shorter, so the image is a reduction — smaller than the original. A scale factor of exactly 1 changes nothing, and the image is the same size as the pre-image. This is the quickest check on a dilation: read the scale factor and you already know whether the image grew or shrank.',
        ex: [
          'Scale factor 3: an enlargement — every length triples.',
          'Scale factor 1/3: a reduction — every length shrinks to a third.',
          'Scale factor 1: the image is exactly the pre-image, same size and same place.'
        ]
      }
    ]
  },
  generate: function(){
    const LETTERS = shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
    const L = LETTERS[0];
    const nz = () => { let n = R(-8, 8); while (n === 0) n = R(-8, 8); return n; };
    const v = R(0, 6);

    if (v === 0) {
      // ---- flavor 1: dilate a point about the origin, whole-number scale factor ----
      let x, y, k, ans, d1, d2, d3;
      do {
        x = nz(); y = nz();
        k = pick([2, 3, 4]);
        ans = PT(k * x, k * y);
        d1 = PT(x + k, y + k);
        d2 = PT(k * x, y);
        d3 = PT(x, k * y);
      } while (new Set([ans, d1, d2, d3]).size < 4);
      const q = mkQ('TRANSFORM',
        `Point ${L} (${x}, ${y}) is dilated with scale factor ${k} about the origin. What are the coordinates of ${L}′?`,
        ans,
        [d1, d2, d3]);
      q.work = [
        { t: `${L} = (${x}, ${y}), center (0, 0), scale factor ${k}. About the origin, multiply both coordinates by the scale factor.`, why: 'Dilation about the origin: (x, y) → (kx, ky)' },
        { t: `x-coordinate: ${k} × ${x} = ${k * x}`, op: 'multiply by the scale factor' },
        { t: `y-coordinate: ${k} × ${y} = ${k * y}`, op: 'multiply by the scale factor' },
        { t: `${L}′ = (${k * x}, ${k * y})` }
      ];
      return q;
    }

    if (v === 1) {
      // ---- flavor 2: dilate a point about the origin, fractional scale factor ----
      let x, y, d, ans, d1, d2, d3;
      do {
        d = pick([2, 3, 4]);
        const m = () => { let n = R(1, 4) * d; return Math.random() < 0.5 ? -n : n; };
        x = m(); y = m();
        ans = PT(x / d, y / d);
        d1 = PT(x * d, y * d);
        d2 = PT(x / d, y);
        d3 = PT(x, y / d);
      } while (new Set([ans, d1, d2, d3]).size < 4);
      const q = mkQ('TRANSFORM',
        `Point ${L} (${x}, ${y}) is dilated with scale factor 1/${d} about the origin. What are the coordinates of ${L}′?`,
        ans,
        [d1, d2, d3]);
      q.work = [
        { t: `${L} = (${x}, ${y}), center (0, 0), scale factor 1/${d}. About the origin, multiply both coordinates by 1/${d} — divide each by ${d}.`, why: 'Dilation about the origin: (x, y) → (kx, ky)' },
        { t: `x-coordinate: ${x} ÷ ${d} = ${x / d}`, op: 'divide by the denominator' },
        { t: `y-coordinate: ${y} ÷ ${d} = ${y / d}`, op: 'divide by the denominator' },
        { t: `${L}′ = (${x / d}, ${y / d})` }
      ];
      return q;
    }

    if (v === 2) {
      // ---- flavor 3: dilate a point about a center that is not the origin ----
      let x, y, h, kc, s, ix, iy, ans, d1, d2, d3;
      do {
        h = R(-4, 4); kc = R(-4, 4);
        x = nz(); y = nz();
        s = pick([2, 3]);
        ix = h + s * (x - h);
        iy = kc + s * (y - kc);
        ans = PT(ix, iy);
        d1 = PT(s * x, s * y);
        d2 = PT(h + s * x, kc + s * y);
        d3 = PT(x, y);
      } while (h === 0 && kc === 0 || (x === h && y === kc) || new Set([ans, d1, d2, d3]).size < 4);
      const q = mkQ('TRANSFORM',
        `Point ${L} (${x}, ${y}) is dilated with scale factor ${s} about the center (${h}, ${kc}). What are the coordinates of ${L}′?`,
        ans,
        [d1, d2, d3]);
      q.work = [
        { t: `${L} = (${x}, ${y}), center (${h}, ${kc}), scale factor ${s}. First subtract the center: (${x} − ${h}, ${y} − ${kc}) = (${x - h}, ${y - kc})`, op: 'shift to the center' },
        { t: `Multiply by the scale factor: ${s} × (${x - h}, ${y - kc}) = (${s * (x - h)}, ${s * (y - kc)})`, op: 'multiply by the scale factor' },
        { t: `Add the center back: (${h} + ${s * (x - h)}, ${kc} + ${s * (y - kc)}) = (${ix}, ${iy})`, op: 'shift back' },
        { t: `${L}′ = (${ix}, ${iy})` }
      ];
      return q;
    }

    if (v === 3) {
      // ---- flavor 4: find the scale factor from a pre-image/image pair ----
      const k = pick([2, 3, 4]);
      const x = nz(), y = nz();
      const ix = k * x, iy = k * y;
      const cands = k === 2 ? ['1/2', '3', '4'] : k === 3 ? ['1/3', '2', '4'] : ['1/4', '2', '3'];
      const q = mkQ('TRANSFORM',
        `Point ${L} (${x}, ${y}) dilates to ${L}′ (${ix}, ${iy}) about the origin. What is the scale factor?`,
        String(k),
        cands);
      q.work = [
        { t: `${L} = (${x}, ${y}) and ${L}′ = (${ix}, ${iy}). The scale factor is the image coordinate divided by the pre-image coordinate.` },
        { t: `x-coordinates: ${ix} ÷ ${x} = ${k}`, op: 'divide image by pre-image' },
        { t: `Check the y-coordinates: ${iy} ÷ ${y} = ${k} — the same number, so it checks out.`, op: 'check with the other coordinate' },
        { t: `The scale factor is ${k}` }
      ];
      return q;
    }

    if (v === 4) {
      // ---- flavor 5: find the center of dilation (scale factor 2) ----
      let x, y, h, kc, ix, iy, ans, d1, d2, d3;
      do {
        h = R(-4, 4); kc = R(-4, 4);
        x = nz(); y = nz();
        ix = 2 * x - h;
        iy = 2 * y - kc;
        ans = PT(h, kc);
        d1 = PT(0, 0);
        d2 = PT(x, y);
        d3 = PT(ix, iy);
      } while (h === 0 && kc === 0 || (x === h && y === kc) || new Set([ans, d1, d2, d3]).size < 4);
      const q = mkQ('TRANSFORM',
        `Point ${L} (${x}, ${y}) is dilated with scale factor 2 to ${L}′ (${ix}, ${iy}). What is the center of dilation?`,
        ans,
        [d1, d2, d3]);
      q.work = [
        { t: `${L} = (${x}, ${y}), ${L}′ = (${ix}, ${iy}), scale factor 2. Let the center be (h, k). The image is the center plus twice the distance from the center to ${L}.` },
        { t: `x-coordinate: ${ix} = h + 2(${x} − h) = ${2 * x} − h, so h = ${h}`, op: 'solve for h' },
        { t: `y-coordinate: ${iy} = k + 2(${y} − k) = ${2 * y} − k, so k = ${kc}`, op: 'solve for k' },
        { t: `The center of dilation is (${h}, ${kc})` }
      ];
      return q;
    }

    if (v === 5) {
      // ---- flavor 6: enlargement, reduction, or same size? ----
      const k = pick(['1/2', '1/3', '2', '3', '1']);
      const ans = k === '1' ? 'The same size' : (k === '2' || k === '3' ? 'An enlargement' : 'A reduction');
      const cands = ['An enlargement', 'A reduction', 'The same size', 'A reflection'].filter(c => c !== ans);
      const q = mkQ('TRANSFORM',
        `A figure is dilated with scale factor ${k}. Is the image an enlargement, a reduction, or the same size as the original?`,
        ans,
        cands);
      const reason = k === '1' ? 'The scale factor is 1, so every length stays exactly the same.'
        : (k === '2' || k === '3') ? `The scale factor is ${k}, which is greater than 1, so every length gets longer.`
        : `The scale factor is ${k}, which is less than 1, so every length gets shorter.`;
      q.work = [
        { t: reason },
        { t: ans === 'The same size' ? 'The image is the same size.' : `The image is ${ans === 'An enlargement' ? 'an enlargement' : 'a reduction'}.`, why: 'Scale factor > 1: enlargement; scale factor < 1: reduction; scale factor = 1: same size' }
      ];
      return q;
    }

    // ---- flavor 7: image length of a segment under dilation ----
    let len, s, ans, d1, d2, d3, sText;
    if (R(0, 1) === 0) {
      s = pick([2, 3]);
      len = R(3, 9);
      ans = String(len * s);
      d1 = String(len + s);
      d2 = String(len);
      d3 = String(len * s + 1);
      sText = String(s);
    } else {
      len = pick([4, 6, 8, 10]);
      s = 0.5;
      ans = String(len / 2);
      d1 = String(len * 2);
      d2 = String(len);
      d3 = String(len / 2 + 1);
      sText = '1/2';
    }
    const q = mkQ('TRANSFORM',
      `A segment of length ${len} is dilated with scale factor ${sText}. What is the length of its image?`,
      ans,
      [d1, d2, d3]);
    q.work = [
      { t: `A dilation multiplies every length by the scale factor, so image length = scale factor × pre-image length.`, why: 'Lengths scale by the scale factor' },
      { t: s === 0.5 ? `Image length = 1/2 × ${len} = ${ans}` : `Image length = ${s} × ${len} = ${ans}`, op: 'multiply by the scale factor' },
      { t: `The image length is ${ans}` }
    ];
    return q;
  }
});
