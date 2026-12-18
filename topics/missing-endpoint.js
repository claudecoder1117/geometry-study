// Find the missing endpoint given the midpoint and one endpoint.
registerTopic({
  id: 'missing-endpoint',
  name: 'Missing Endpoint',
  tag: 'MIDPOINT',
  units: ['1B'],
  added: '2026-10-07',
  assignments: ['midpoint-distance-hw', 'unit-1b-review-packet'],
  vocab: [
    { f: 'Midpoint formula', b: '((x₁+x₂)/2, (y₁+y₂)/2) — average the x-coordinates and average the y-coordinates.' },
    { f: 'Endpoint', b: 'One of the two points at the ends of a segment. Given a midpoint and one endpoint, the other endpoint is found by doubling the midpoint and subtracting the known endpoint.' },
    { f: 'Midpoint', b: 'The point exactly halfway between a segment\'s endpoints, splitting it into two congruent parts.' }
  ],
  recap: {
    title: 'Finding a Missing Endpoint',
    intro: 'If you know the midpoint M and one endpoint R, you can find the other endpoint S. The midpoint is the average, so reverse it by doubling.',
    steps: [
      {
        h: 'The doubling trick',
        body: 'S = 2M - R. Double the midpoint\u2019s coordinates, then subtract the known endpoint.',
        ex: [
          'M = (4, 5) and R = (1, 2). Find S:',
          'S = (2*4 - 1, 2*5 - 2)',
          'S = (8 - 1, 10 - 2)',
          'S = (7, 8)'
        ]
      },
      {
        h: 'Check your work',
        body: 'The midpoint of R and your answer should equal M. A ten-second sanity check before moving on.',
        ex: [
          'Check: ((1 + 7)/2, (2 + 8)/2)',
          '= (8/2, 10/2) = (4, 5)',
          'That matches M. Correct.'
        ]
      },
      {
        h: 'Works with negatives too',
        body: 'Same trick, just keep the signs straight: subtracting a negative becomes addition.',
        ex: [
          'M = (-3, 1) and R = (2, -5). Find S:',
          'S = (2*(-3) - 2, 2*1 - (-5))',
          'S = (-6 - 2, 2 + 5)',
          'S = (-8, 7)'
        ]
      }
    ]
  },
  generate: function(){
    const mx=R(-8,8),my=R(-8,8),rx=R(-8,8),ry=R(-8,8);
    const sx=2*mx-rx,sy=2*my-ry;
    const q=mkQ('MIDPOINT',`M ${PT(mx,my)} is the midpoint of segment RS. R is ${PT(rx,ry)}. Find S.`,PT(sx,sy),
      [PT(mx-rx,my-ry),PT(rx-mx,ry-my),PT(sx+2,sy),PT(sx,sy+2),PT(2*mx+rx,2*my+ry)]);
    q.work=[
      {t:'S = 2M − R', why:'Double the midpoint, subtract the known end'},
      {t:`S = (2(${mx}) − ${rx}, 2(${my}) − ${ry})`, op:'plug in M and R'},
      {t:`S = (${2*mx} − ${rx}, ${2*my} − ${ry})`, op:'multiply first'},
      `S = ${PT(sx,sy)}`
    ];
    return q;
  }
});
