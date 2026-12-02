// Simplify radicals to simplest k√m form.
registerTopic({
  id: 'radicals',
  name: 'Simplifying Radicals',
  tag: 'RADICALS',
  units: ['1B'],
  added: '2026-10-07',
  assignments: ['radicals-review', 'unit-1b-review-packet'],
  recap: {
    title: 'Simplifying Radicals',
    intro: 'A radical is in simplest form when the number under the root has no perfect-square factors left (other than 1).',
    steps: [
      {
        h: 'Pull out the biggest square',
        body: 'Factor the radicand: find the largest perfect square that divides it, take its square root out front, and leave the rest under the root.',
        ex: [
          'Simplify sqrt(48):',
          '48 = 16 * 3, and 16 is a perfect square.',
          'sqrt(48) = sqrt(16) * sqrt(3)',
          '= 4*sqrt(3)'
        ]
      },
      {
        h: 'How to find the square',
        body: 'Run through the perfect squares — 4, 9, 16, 25, 36 — and check which one divides your number. Or factor completely and pull out pairs.',
        ex: [
          'Simplify sqrt(72):',
          '72 = 2*2*2*3*3  ->  pairs: (2*2) and (3*3)',
          'Each pair contributes one factor outside: 2*3 = 6',
          'One 2 is left inside: 6*sqrt(2)'
        ]
      },
      {
        h: 'Already simple stays simple',
        body: 'If no perfect square divides the radicand, it is already in simplest form. Do not invent work.',
        ex: [
          'sqrt(13): no square divides 13 — it stays sqrt(13).',
          'sqrt(30): no square divides 30 — it stays sqrt(30).',
          'sqrt(20) = sqrt(4*5) = 2*sqrt(5).'
        ]
      }
    ]
  },
  vocab: [
    { f: 'Radical', b: 'An expression with a root sign, like √48. The whole expression is called a radical.' },
    { f: 'Radicand', b: 'The number under the root sign. In √48, the radicand is 48.' },
    { f: 'Perfect square', b: 'A number that is a whole number squared: 4, 9, 16, 25, 36, 49…' },
    { f: 'Simplest form', b: 'A radical whose radicand has no perfect-square factors left (other than 1).' }
  ],
  generate: function(){
    const SQF=[2,3,5,6,7,10,11,13];
    const k=R(2,6),m=pick(SQF),n=k*k*m,cor=`${k}√${m}`;
    const cd=[`${k+1}√${m}`,`${k}√${m+1}`,`${k-1}√${m}`,`${2*k}√${m}`,`${k}√${m+2}`];
    for(let d=2;d<k;d++)if(k%d===0)cd.push(`${k/d}√${d*d*m}`);
    const q=mkQ('RADICALS',`Simplify √${n}.`,cor,cd);
    q.work=[
      {t:`√${n} = √(${k*k} × ${m})`, why:`${k*k} is the biggest square factor`},
      {t:`√${n} = √${k*k} × √${m}`, op:'split the root'},
      {t:`√${n} = ${cor}`, op:`√${k*k} = ${k} comes out front`}
    ];
    return q;
  }
});
