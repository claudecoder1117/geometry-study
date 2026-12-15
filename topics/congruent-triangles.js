// Congruent Triangles: corresponding parts of congruent figures,
// writing a congruence statement in the right vertex order, and
// the five ways to prove triangles congruent (SSS, SAS, ASA, AAS,
// HL) — plus SSA, which does NOT prove congruence. The class moved
// into this Dec 9 with the "Introduction to Congruent figures"
// worksheet (due Dec 11); the Unit 4 packet's pp. 7-8 ask for the
// congruence postulate by name. Dec 15 added pp. 8-9 practice and a
// quiz on the postulates plus solving triangles, so the generator
// also asks what part is still missing for a named postulate and
// solves for x from corresponding angles. Original, procedurally
// generated.
// Unit 4.
registerTopic({
  id: 'congruent-triangles',
  name: 'Congruent Triangles',
  tag: 'TRIANGLE',
  units: ['4'],
  added: '2026-12-09',
  assignments: ['congruent-figures-ws', 'triangle-packet-pp-8-9'],
  // what each question practices (q.concept); the mastery view and
  // adaptive practice track these separately
  concepts: {
    'corresponding-parts': 'Corresponding parts',
    'congruence-postulates': 'Which postulate proves it',
    'congruent-measures': 'Finding measures and x'
  },
  vocab: [
    { f: 'Congruent figures', b: 'Figures with exactly the same size and the same shape. One can be moved (slid, flipped, or turned) to fit exactly on top of the other.' },
    { f: 'Corresponding parts', b: 'The matching sides and angles of two congruent figures — the parts that land on each other when one figure is placed on top of the other. In a congruence statement, the order of the letters tells you which parts match.' },
    { f: 'SSS Postulate', b: 'If the three sides of one triangle are congruent to the three sides of another triangle, then the triangles are congruent.' },
    { f: 'SAS Postulate', b: 'If two sides and the angle between them (the included angle) of one triangle are congruent to two sides and the included angle of another triangle, then the triangles are congruent.' },
    { f: 'ASA Postulate', b: 'If two angles and the side between them (the included side) of one triangle are congruent to two angles and the included side of another triangle, then the triangles are congruent.' },
    { f: 'AAS Theorem', b: 'If two angles and a side that is NOT between them of one triangle are congruent to two angles and the corresponding non-included side of another triangle, then the triangles are congruent.' },
    { f: 'HL Theorem', b: 'For right triangles only: if the hypotenuse and one leg of one right triangle are congruent to the hypotenuse and one leg of another right triangle, then the triangles are congruent.' },
    { f: 'CPCTC', b: 'Short for "Corresponding Parts of Congruent Triangles are Congruent": once you know two triangles are congruent, every pair of matching sides and matching angles is congruent too.' }
  ],
  recap: {
    title: 'Congruent Triangles: Matching Parts and the Five Ways to Prove It',
    intro: 'Two triangles are congruent when they have the same size and shape — every side and every angle of one matches a side or angle of the other. A congruence statement like ΔABC ≅ ΔDEF is a map: the letters line up in order, so A matches D, B matches E, and C matches F. To prove two triangles congruent you do not need all six pairs — one of five shortcuts (SSS, SAS, ASA, AAS, HL) is enough. But SSA is not a shortcut, and neither is AAA.',
    steps: [
      {
        h: 'A congruence statement is a map — read the letters in order',
        body: 'In ΔABC ≅ ΔDEF, the first letters match (A with D), the second letters match (B with E), and the third letters match (C with F). That tells you every corresponding part: side AB matches side DE, side BC matches side EF, side CA matches side FD, and ∠A matches ∠D, ∠B matches ∠E, ∠C matches ∠F. If the statement is written with the letters in a different order, the matching changes — so the order is the whole point. Once you know the triangles are congruent, CPCTC says every matching part is congruent.',
        ex: [
          'ΔABC ≅ ΔDEF: side BC corresponds to side EF, and ∠A corresponds to ∠D.',
          'ΔPQR ≅ ΔSTU: vertex Q corresponds to vertex T, and side PQ corresponds to side ST.',
          'ΔABC ≅ ΔZXY: side AB corresponds to side ZX, because A lines up with Z and B lines up with X.'
        ]
      },
      {
        h: 'SSS, SAS, ASA: three sides, two sides with the angle between them, or two angles with the side between them',
        body: 'SSS needs all three pairs of sides congruent — no angles needed. SAS needs two pairs of sides and the angle between those sides (the included angle) in each triangle; the angle has to sit between the two sides, not off to the side. ASA needs two pairs of angles and the side between those angles (the included side). The word "included" is doing the work in SAS and ASA: the angle or side is trapped between the other two parts.',
        ex: [
          'AB ≅ DE, BC ≅ EF, and CA ≅ FD: three pairs of sides, so SSS.',
          'AB ≅ DE, ∠B ≅ ∠E, and BC ≅ EF: the two sides meet at ∠B, so the angle is included — SAS.',
          '∠A ≅ ∠D, AB ≅ DE, and ∠B ≅ ∠E: the side AB sits between ∠A and ∠B — ASA.',
          'AB ≅ DE and ∠B ≅ ∠E are marked: for SAS you still need BC ≅ EF, the side on the other side of the included angle.'
        ]
      },
      {
        h: 'AAS and HL: two angles with a side that is not between them, and the right-triangle shortcut',
        body: 'AAS looks like ASA except the congruent side is NOT between the two congruent angles — it is across from one of them. Two angles and any one matching side are enough, because the third angle is forced by the 180° angle sum. HL is only for right triangles: if the hypotenuses are congruent and one pair of legs is congruent, the triangles are congruent — the right angle does the rest of the work.',
        ex: [
          '∠A ≅ ∠D, ∠C ≅ ∠F, and AB ≅ DE: the side AB is not between ∠A and ∠C — AAS.',
          'Right triangles with hypotenuses AB ≅ DE and legs BC ≅ EF: HL.',
          '∠A ≅ ∠D, ∠B ≅ ∠E, and BC ≅ EF: two angles and a non-included side — AAS, not ASA.'
        ]
      },
      {
        h: 'SSA does NOT prove congruence — two sides and a non-included angle can swing',
        body: 'If you know two pairs of sides and an angle that is NOT between those sides, the triangles might be congruent or they might not be: the side opposite the angle can swing into two different positions, like a door on a hinge. So SSA (sometimes called "ass") is never a proof. AAA does not prove congruence either — it only proves the triangles have the same shape, not the same size.',
        ex: [
          'AB ≅ DE, BC ≅ EF, and ∠A ≅ ∠D: the angle A is not between sides AB and BC — SSA, so it cannot be proven congruent.',
          'Three pairs of congruent angles with no sides: the triangles are similar, not necessarily congruent — AAA is not a proof.',
          'Two pairs of sides and the included angle: that IS a proof — SAS, because the angle is between the sides.'
        ]
      },
      {
        h: 'CPCTC: once triangles are congruent, use the matching parts',
        body: 'After a postulate proves two triangles congruent, every corresponding part is congruent — that is CPCTC. It is how you find a missing angle or side: find the angle or side in the other triangle that matches, and it has the same measure. If the matching angle is not given directly, the angle sum (180°) finds it first. Finding every missing side and angle of a triangle this way is solving the triangle.',
        ex: [
          'ΔABC ≅ ΔDEF, ∠A = 50°, ∠B = 60°: ∠C is 180° − 50° − 60° = 70°, so its match ∠F is 70° too.',
          'ΔABC ≅ ΔDEF and AB = 2x + 4 while DE = 14: AB and DE are corresponding sides, so 2x + 4 = 14 and x = 5.',
          'ΔPQR ≅ ΔSTU and PQ = 8: the side that matches PQ is ST, so ST = 8.',
          'ΔABC ≅ ΔDEF, ∠A = (3x + 10)° and ∠D = 70°: corresponding angles are congruent, so 3x + 10 = 70 and x = 20.'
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
    const LETTER_SETS = [['A', 'B', 'C'], ['P', 'Q', 'R'], ['M', 'N', 'O'], ['G', 'H', 'I'], ['X', 'Y', 'Z']];
    const v = R(0, 9);

    // pick two different letter triples for the two triangles
    const t1 = pick(LETTER_SETS);
    let t2 = pick(LETTER_SETS);
    while (t2 === t1) t2 = pick(LETTER_SETS);
    const [a, b, c] = t1;
    const [d, e, f] = t2;
    const tri1 = a + b + c;
    const tri2 = d + e + f;

    if (v === 0) {
      // ---- flavor 1: which side corresponds to a given side ----
      const sideIdx = R(0, 2);
      const sides1 = [a + b, b + c, c + a];
      const sides2 = [d + e, e + f, f + d];
      const asked = sides1[sideIdx];
      const ans = sides2[sideIdx];
      const q = mkQ('TRIANGLE',
        `Δ${tri1} ≅ Δ${tri2}. Which side of Δ${tri2} corresponds to side ${asked} of Δ${tri1}?`,
        ans,
        pickDistractors(ans, sides2.concat([a + c, b + a, c + b])));
      q.work = [
        { t: `In the congruence statement Δ${tri1} ≅ Δ${tri2}, the letters line up in order.`, why: 'Corresponding parts match by vertex order' },
        { t: `${a} matches ${d}, ${b} matches ${e}, and ${c} matches ${f}.`, op: 'read the vertex order' },
        { t: `Side ${asked} is made of the ${sideIdx === 0 ? 'first and second' : sideIdx === 1 ? 'second and third' : 'third and first'} letters, so it matches side ${ans}.` },
        { t: `Side ${ans} corresponds to side ${asked}.` }
      ];
      q.concept = 'corresponding-parts';
      return q;
    }

    if (v === 1) {
      // ---- flavor 2: which angle corresponds to a given angle ----
      const angIdx = R(0, 2);
      const angs1 = [a, b, c];
      const angs2 = [d, e, f];
      const asked = angs1[angIdx];
      const ans = `∠${angs2[angIdx]}`;
      const q = mkQ('TRIANGLE',
        `Δ${tri1} ≅ Δ${tri2}. Which angle of Δ${tri2} corresponds to ∠${asked} of Δ${tri1}?`,
        ans,
        pickDistractors(ans, [`∠${d}`, `∠${e}`, `∠${f}`, `∠${a}`, `∠${b}`, `∠${c}`]));
      q.work = [
        { t: `In the congruence statement Δ${tri1} ≅ Δ${tri2}, the letters line up in order.`, why: 'Corresponding parts match by vertex order' },
        { t: `${a} matches ${d}, ${b} matches ${e}, and ${c} matches ${f}.`, op: 'read the vertex order' },
        { t: `∠${asked} is at the ${angIdx === 0 ? 'first' : angIdx === 1 ? 'second' : 'third'} position, so it matches ∠${angs2[angIdx]}.` },
        { t: `∠${angs2[angIdx]} corresponds to ∠${asked}.` }
      ];
      q.concept = 'corresponding-parts';
      return q;
    }

    if (v === 2) {
      // ---- flavor 3: write the congruence statement from side lengths ----
      // first triangle: AB=aLen, BC=bLen, CA=cLen; second: DE=bLen, EF=cLen, FD=aLen
      // mapping: a->f, b->d, c->e, so Δabc ≅ Δfde
      let aLen, bLen, cLen;
      do {
        aLen = R(4, 12); bLen = R(4, 12); cLen = R(4, 12);
      } while (aLen === bLen || bLen === cLen || aLen === cLen);
      const ans = `Δ${tri1} ≅ Δ${f}${d}${e}`;
      const perms = shuffle([d + e + f, d + f + e, e + d + f, e + f + d, f + e + d]);
      const distractors = perms.slice(0, 3).map((p) => `Δ${tri1} ≅ Δ${p}`);
      const q = mkQ('TRIANGLE',
        `Triangle ${tri1} has sides ${a}${b} = ${aLen}, ${b}${c} = ${bLen}, and ${c}${a} = ${cLen}. Triangle ${tri2} has sides ${d}${e} = ${bLen}, ${e}${f} = ${cLen}, and ${f}${d} = ${aLen}. Which congruence statement is correct?`,
        ans,
        distractors);
      q.work = [
        { t: `Match the sides by length: ${a}${b} = ${aLen} matches ${f}${d} = ${aLen}, ${b}${c} = ${bLen} matches ${d}${e} = ${bLen}, and ${c}${a} = ${cLen} matches ${e}${f} = ${cLen}.`, op: 'pair up the equal sides' },
        { t: `That gives the vertex matching ${a} ↔ ${f}, ${b} ↔ ${d}, and ${c} ↔ ${e}.`, op: 'read the matching off the sides' },
        { t: `So Δ${tri1} ≅ Δ${f}${d}${e}.`, why: 'Corresponding parts match by vertex order' },
        { t: `The correct congruence statement is ${ans}.` }
      ];
      q.concept = 'corresponding-parts';
      return q;
    }

    if (v === 3) {
      // ---- flavor 4: name the postulate from the marked parts ----
      const cases = [
        {
          parts: `${a}${b} ≅ ${d}${e}, ${b}${c} ≅ ${e}${f}, and ${c}${a} ≅ ${f}${d}`,
          post: 'SSS',
          whyLine: `Three pairs of congruent sides.`,
          reason: 'SSS Postulate'
        },
        {
          parts: `${a}${b} ≅ ${d}${e}, ∠${b} ≅ ∠${e}, and ${b}${c} ≅ ${e}${f}`,
          post: 'SAS',
          whyLine: `Two pairs of sides with the angle between them congruent.`,
          reason: 'SAS Postulate'
        },
        {
          parts: `∠${a} ≅ ∠${d}, ${a}${b} ≅ ${d}${e}, and ∠${b} ≅ ∠${e}`,
          post: 'ASA',
          whyLine: `Two pairs of angles with the side between them congruent.`,
          reason: 'ASA Postulate'
        },
        {
          parts: `∠${a} ≅ ∠${d}, ∠${c} ≅ ∠${f}, and ${a}${b} ≅ ${d}${e}`,
          post: 'AAS',
          whyLine: `Two pairs of angles with a side that is not between them congruent.`,
          reason: 'AAS Theorem'
        },
        {
          parts: null, // HL has its own sentence shape
          post: 'HL',
          whyLine: `The hypotenuses are congruent and one pair of legs is congruent, in right triangles.`,
          reason: 'HL Theorem'
        }
      ];
      const cs = pick(cases);
      const others = ['SSS', 'SAS', 'ASA', 'AAS', 'HL'].filter((p) => p !== cs.post);
      let qtext;
      if (cs.post === 'HL') {
        qtext = `Δ${tri1} and Δ${tri2} are right triangles with the right angles at ${c} and ${f}. The hypotenuses ${a}${b} and ${d}${e} are congruent, and the legs ${b}${c} and ${e}${f} are congruent. Which postulate proves the triangles congruent?`;
      } else {
        qtext = `In Δ${tri1} and Δ${tri2}, ${cs.parts}. Which postulate proves the triangles congruent?`;
      }
      const q = mkQ('TRIANGLE', qtext, cs.post, pickDistractors(cs.post, others));
      q.work = [
        { t: cs.whyLine, why: cs.reason },
        { t: `The triangles are congruent by ${cs.post}.` }
      ];
      q.concept = 'congruence-postulates';
      return q;
    }

    if (v === 4) {
      // ---- flavor 5: SSA — cannot be proven congruent ----
      const ans = 'It cannot be proven congruent';
      const q = mkQ('TRIANGLE',
        `In Δ${tri1} and Δ${tri2}, ${a}${b} ≅ ${d}${e}, ${b}${c} ≅ ${e}${f}, and ∠${a} ≅ ∠${d}. Which postulate proves the triangles congruent?`,
        ans,
        pickDistractors(ans, ['SAS', 'SSS', 'ASA', 'AAS']));
      q.work = [
        { t: `The two congruent sides ${a}${b} and ${b}${c} meet at vertex ${b}, but the congruent angle is ∠${a} — not the angle between those sides.`, why: 'SSA is not a congruence postulate' },
        { t: `Two sides and a non-included angle is SSA, and SSA does not prove triangles congruent.` },
        { t: `So the answer is: ${ans}.` }
      ];
      q.concept = 'congruence-postulates';
      return q;
    }

    if (v === 5) {
      // ---- flavor 6: CPCTC — find a missing angle in the matching triangle ----
      const pairs = [
        { A: 50, B: 60 }, { A: 35, B: 80 }, { A: 45, B: 75 },
        { A: 30, B: 50 }, { A: 55, B: 65 }, { A: 40, B: 95 },
        { A: 70, B: 45 }, { A: 25, B: 85 }
      ];
      const p = pick(pairs);
      const C = 180 - p.A - p.B;
      const ans = `${C}°`;
      const q = mkQ('TRIANGLE',
        `Δ${tri1} ≅ Δ${tri2}. ∠${a} measures ${p.A}° and ∠${b} measures ${p.B}°. What is the measure of ∠${f}?`,
        ans,
        pickDistractors(ans, [`${p.A}°`, `${p.B}°`, `${180 - p.A}°`, `${180 - p.B}°`, `${C + 10}°`, `${C - 10}°`, '90°']));
      q.work = [
        { t: `∠${f} corresponds to ∠${c} in Δ${tri1}.`, why: 'Corresponding parts match by vertex order' },
        { t: `∠${c} = 180° − ${p.A}° − ${p.B}° = ${C}°`, why: 'Triangle Angle-Sum Theorem' },
        { t: `By CPCTC, ∠${f} has the same measure as ∠${c}.`, why: 'CPCTC' },
        { t: `∠${f} measures ${C}°.` }
      ];
      q.concept = 'congruent-measures';
      return q;
    }

    if (v === 6) {
      // ---- flavor 7: solve for x from corresponding sides ----
      const fams = [
        { expr: '2x + 4', a1: 2, k1: 4, val: 14 },
        { expr: '3x + 6', a1: 3, k1: 6, val: 21 },
        { expr: '4x - 8', a1: 4, k1: -8, val: 20 },
        { expr: '2x + 10', a1: 2, k1: 10, val: 24 },
        { expr: '5x - 5', a1: 5, k1: -5, val: 20 },
        { expr: '3x - 3', a1: 3, k1: -3, val: 18 },
        { expr: 'x + 12', a1: 1, k1: 12, val: 20 },
        { expr: '4x + 4', a1: 4, k1: 4, val: 24 }
      ];
      const fam = pick(fams);
      const x = (fam.val - fam.k1) / fam.a1;
      const ans = String(x);
      const q = mkQ('TRIANGLE',
        `Δ${tri1} ≅ Δ${tri2}. Side ${a}${b} measures (${fam.expr}) and its corresponding side ${d}${e} measures ${fam.val}. What is the value of x?`,
        ans,
        pickDistractors(ans, [String(x + 1), String(x - 1), String(x + 2), String(x - 2), String(2 * x), String(x + 5), '10', '12']));
      q.work = [
        { t: `Corresponding sides of congruent triangles are congruent, so ${a}${b} = ${d}${e}.`, why: 'CPCTC' },
        { t: `${fam.expr} = ${fam.val}`, op: 'set the corresponding sides equal' },
        { t: `x = ${x}`, op: 'solve for x' },
        { t: `Check: ${fam.expr} with x = ${x} is ${fam.val}. x = ${x}` }
      ];
      q.concept = 'congruent-measures';
      return q;
    }

    if (v === 8) {
      // ---- flavor 9: what additional part completes a named postulate ----
      const cases = [
        {
          given: `${a}${b} \u2245 ${d}${e} and \u2220${b} \u2245 \u2220${e}`,
          post: 'SAS',
          ans: `${b}${c} \u2245 ${e}${f}`,
          pool: [`${c}${a} \u2245 ${f}${d}`, `\u2220${a} \u2245 \u2220${d}`, `\u2220${c} \u2245 \u2220${f}`, `${a}${b} \u2245 ${e}${f}`],
          whyLine: `SAS needs the two sides that form the included angle \u2220${b}. One of them, ${a}${b}, is already marked; the other is ${b}${c}.`
        },
        {
          given: `${a}${b} \u2245 ${d}${e} and ${b}${c} \u2245 ${e}${f}`,
          post: 'SAS',
          ans: `\u2220${b} \u2245 \u2220${e}`,
          pool: [`\u2220${a} \u2245 \u2220${d}`, `\u2220${c} \u2245 \u2220${f}`, `\u2220${b} \u2245 \u2220${d}`, `${c}${a} \u2245 ${f}${d}`],
          whyLine: `The two marked sides ${a}${b} and ${b}${c} meet at vertex ${b}, so SAS needs the included angle \u2220${b} (and its match \u2220${e}).`
        },
        {
          given: `\u2220${a} \u2245 \u2220${d} and ${a}${b} \u2245 ${d}${e}`,
          post: 'ASA',
          ans: `\u2220${b} \u2245 \u2220${e}`,
          pool: [`${b}${c} \u2245 ${e}${f}`, `\u2220${c} \u2245 \u2220${f}`, `${c}${a} \u2245 ${f}${d}`, `\u2220${b} \u2245 \u2220${f}`],
          whyLine: `ASA needs the side ${a}${b} to sit between the two marked angles. \u2220${a} is marked at one end; the angle at the other end is \u2220${b}.`
        },
        {
          given: `${a}${b} \u2245 ${d}${e} and ${c}${a} \u2245 ${f}${d}`,
          post: 'SSS',
          ans: `${b}${c} \u2245 ${e}${f}`,
          pool: [`\u2220${a} \u2245 \u2220${d}`, `\u2220${b} \u2245 \u2220${e}`, `\u2220${c} \u2245 \u2220${f}`, `${a}${b} \u2245 ${e}${f}`],
          whyLine: `SSS needs all three pairs of sides. ${a}${b} and ${c}${a} are already marked, so the pair still missing is ${b}${c} with ${e}${f}.`
        }
      ];
      const cs = pick(cases);
      const q = mkQ('TRIANGLE',
        `In \u0394${tri1} and \u0394${tri2}, ${cs.given}. What additional part is needed to prove the triangles congruent by ${cs.post}?`,
        cs.ans,
        pickDistractors(cs.ans, cs.pool));
      q.work = [
        { t: cs.whyLine, why: `${cs.post} Postulate` },
        { t: `The additional part needed is ${cs.ans}.` }
      ];
      q.concept = 'congruence-postulates';
      return q;
    }

    if (v === 9) {
      // ---- flavor 10: solve for x from corresponding angles ----
      const fams = [
        { expr: '3x + 10', a1: 3, k1: 10, val: 70 },
        { expr: '2x + 15', a1: 2, k1: 15, val: 65 },
        { expr: '4x + 20', a1: 4, k1: 20, val: 100 },
        { expr: '5x + 5', a1: 5, k1: 5, val: 80 },
        { expr: '3x - 10', a1: 3, k1: -10, val: 50 },
        { expr: '2x + 30', a1: 2, k1: 30, val: 90 },
        { expr: 'x + 40', a1: 1, k1: 40, val: 75 },
        { expr: '4x - 20', a1: 4, k1: -20, val: 60 }
      ];
      const fam = pick(fams);
      const idx = R(0, 2);
      const ang1 = [a, b, c][idx];
      const ang2 = [d, e, f][idx];
      const x = (fam.val - fam.k1) / fam.a1;
      const rhs = fam.val - fam.k1;
      const ans = String(x);
      const q = mkQ('TRIANGLE',
        `\u0394${tri1} \u2245 \u0394${tri2}. \u2220${ang1} measures (${fam.expr})\u00b0 and its corresponding angle \u2220${ang2} measures ${fam.val}\u00b0. What is the value of x?`,
        ans,
        pickDistractors(ans, [String(x + 5), String(x - 5), String(x + 10), String(2 * x), String(x + 1), String(x - 1), '20', '25']));
      const steps = [
        { t: `Corresponding angles of congruent triangles are congruent, so \u2220${ang1} = \u2220${ang2}.`, why: 'CPCTC' },
        { t: `${fam.expr} = ${fam.val}`, op: 'set the corresponding angles equal' }
      ];
      if (fam.k1 > 0) steps.push({ t: `${fam.a1 === 1 ? 'x' : fam.a1 + 'x'} = ${rhs}`, op: `\u2212 ${fam.k1} from both sides` });
      else if (fam.k1 < 0) steps.push({ t: `${fam.a1}x = ${rhs}`, op: `+ ${-fam.k1} to both sides` });
      if (fam.a1 > 1) steps.push({ t: `x = ${x}`, op: `\u00f7 ${fam.a1} on both sides` });
      steps.push({ t: `Check: ${fam.expr} with x = ${x} is ${fam.val}. x = ${x}` });
      q.work = steps;
      q.concept = 'congruent-measures';
      return q;
    }

    // ---- flavor 8: which vertex corresponds to a given vertex ----
    const vIdx = R(0, 2);
    const verts1 = [a, b, c];
    const verts2 = [d, e, f];
    const asked = verts1[vIdx];
    const ans = verts2[vIdx];
    const q = mkQ('TRIANGLE',
      `Δ${tri1} ≅ Δ${tri2}. Which vertex of Δ${tri2} corresponds to vertex ${asked} of Δ${tri1}?`,
      ans,
      pickDistractors(ans, verts2.concat([a, b, c])));
    q.work = [
      { t: `In the congruence statement Δ${tri1} ≅ Δ${tri2}, the letters line up in order.`, why: 'Corresponding parts match by vertex order' },
      { t: `${a} matches ${d}, ${b} matches ${e}, and ${c} matches ${f}.`, op: 'read the vertex order' },
      { t: `Vertex ${asked} is at the ${vIdx === 0 ? 'first' : vIdx === 1 ? 'second' : 'third'} position, so it matches vertex ${ans}.` },
      { t: `Vertex ${ans} corresponds to vertex ${asked}.` }
    ];
    q.concept = 'corresponding-parts';
    return q;
  }
});
