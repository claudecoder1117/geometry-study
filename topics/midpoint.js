// Midpoint of a segment from two endpoints.
registerTopic({
  id: 'midpoint',
  name: 'Midpoint Formula',
  tag: 'MIDPOINT',
  units: ['1B'],
  added: '2026-10-07',
  assignments: ['midpoint-distance-hw', 'unit-1b-review-packet'],
  recap: {
    title: 'Midpoint Formula',
    intro: 'The midpoint of a segment is the point exactly halfway between its endpoints. To find it, average the x-coordinates and average the y-coordinates.',
    steps: [
      {
        h: 'The formula',
        body: 'Midpoint = ((x1+x2)/2, (y1+y2)/2). Add the two x-coordinates and divide by 2; do the same for the y-coordinates.',
        ex: [
          'Find the midpoint of (1, 3) and (5, 7):',
          'x: (1 + 5) / 2 = 3',
          'y: (3 + 7) / 2 = 5',
          'Midpoint: (3, 5)'
        ]
      },
      {
        h: 'Watch the signs',
        body: 'Keep negative signs glued to their numbers. -2 and 6 average to 2, not -4 — the sign matters more than the digits.',
        ex: [
          'Endpoints (-2, 8) and (6, -4):',
          'x: (-2 + 6) / 2 = 2',
          'y: (8 + (-4)) / 2 = 2',
          'Midpoint: (2, 2)'
        ]
      },
      {
        h: 'Halves are fine',
        body: 'If a coordinate sum is odd, the midpoint has a .5 in it. Do not round — a half is an exact answer.',
        ex: [
          'Endpoints (1, 2) and (4, 5):',
          'x: (1 + 4) / 2 = 2.5',
          'y: (2 + 5) / 2 = 3.5',
          'Midpoint: (2.5, 3.5)'
        ]
      }
    ]
  },
  vocab: [
    { f: 'Midpoint', b: 'The point exactly halfway between a segment\u2019s endpoints — it splits the segment into two equal pieces.' },
    { f: 'Endpoint', b: 'One of the two points where a segment ends.' },
    { f: 'Segment bisector', b: 'A point, line, or ray that cuts a segment into two congruent pieces by passing through its midpoint.' },
    { f: 'Average', b: 'Add the values and divide by how many there are. A midpoint is just the average of the endpoints, coordinate by coordinate.' }
  ],
  generate: function(){
    const x1=R(-10,10),y1=R(-10,10);let x2,y2;do{x2=R(-10,10);y2=R(-10,10);}while(x2===x1&&y2===y1);
    const mx=(x1+x2)/2,my=(y1+y2)/2;
    const q=mkQ('MIDPOINT',`Find the midpoint of the segment with endpoints ${PT(x1,y1)} and ${PT(x2,y2)}.`,PT(mx,my),
      [PT(x1+x2,y1+y2),PT((x1-x2)/2,(y1-y2)/2),PT(mx+1,my),PT(mx,my-1),PT(-mx,my),PT(mx+2,my+2)]);
    q.work=[
      {t:'Midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2)', why:'Midpoint formula'},
      {t:`x: (${x1} + ${x2}) / 2 = ${x1+x2} / 2 = ${mx}`, op:'add, then ÷ 2'},
      {t:`y: (${y1} + ${y2}) / 2 = ${y1+y2} / 2 = ${my}`, op:'add, then ÷ 2'},
      `Midpoint: ${PT(mx,my)}`
    ];
    return q;
  }
});
