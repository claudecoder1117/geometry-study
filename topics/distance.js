// Exact distance between two points (integer answers via Pythagorean triples).
registerTopic({
  id: 'distance',
  name: 'Distance Formula',
  tag: 'DISTANCE',
  units: ['1B'],
  added: '2026-10-07',
  assignments: ['midpoint-distance-hw', 'unit-1b-review-packet'],
  vocab: [
    { f: 'Distance formula', b: 'd = √((x₂−x₁)² + (y₂−y₁)²) — the Pythagorean theorem applied to the horizontal and vertical gaps between two points.' },
    { f: 'Pythagorean theorem', b: 'In a right triangle, a² + b² = c², where c is the hypotenuse. The distance formula is this theorem in coordinates.' },
    { f: 'Hypotenuse', b: 'The side opposite the right angle in a right triangle — the longest side. The segment between two points is the hypotenuse of the gap triangle.' }
  ],
  recap: {
    title: 'Distance Formula',
    intro: 'The distance between two points is the length of the segment joining them. The formula comes straight from the Pythagorean theorem.',
    steps: [
      {
        h: 'The formula',
        body: 'd = sqrt((x2-x1)^2 + (y2-y1)^2). The horizontal and vertical gaps are the legs of a right triangle, and the segment is the hypotenuse.',
        ex: [
          'Distance between (1, 2) and (4, 6):',
          'dx = 4 - 1 = 3,  dy = 6 - 2 = 4',
          'd = sqrt(3^2 + 4^2) = sqrt(9 + 16)',
          'd = sqrt(25) = 5'
        ]
      },
      {
        h: 'Order does not matter',
        body: 'Subtract in either direction — the squares erase the signs, because (x1-x2)^2 equals (x2-x1)^2.',
        ex: [
          'Distance between (5, 1) and (2, 5):',
          'dx = 5 - 2 = 3,  dy = 1 - 5 = -4',
          'd = sqrt(3^2 + (-4)^2) = sqrt(9 + 16)',
          'd = 5'
        ]
      },
      {
        h: 'Exact answers',
        body: 'If the sum is not a perfect square, leave it as a simplified radical. Do not round unless the problem asks for a decimal.',
        ex: [
          '(0, 0) and (3, 4) give an exact 5.',
          '(0, 0) and (2, 3): d = sqrt(4 + 9) = sqrt(13)',
          'sqrt(13) cannot simplify — it stays as sqrt(13).'
        ]
      }
    ]
  },
  generate: function(){
    const TRIP=[[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15],[7,24,25],[12,16,20],[20,21,29]];
    const t=pick(TRIP),dx=t[0]*pick([1,-1]),dy=t[1]*pick([1,-1]),h=t[2];
    const x1=R(-8,8),y1=R(-8,8),x2=x1+dx,y2=y1+dy;
    const q=mkQ('DISTANCE',`Find the exact distance between ${PT(x1,y1)} and ${PT(x2,y2)}.`,String(h),
      [String(Math.abs(dx)+Math.abs(dy)),String(Math.abs(Math.abs(dx)-Math.abs(dy))),String(h+1),String(h-1),String(h+2),String(2*h)]);
    q.work=[
      {t:'d = √((x₂ − x₁)² + (y₂ − y₁)²)', why:'Distance formula'},
      {t:`d = √((${x2} − ${x1})² + (${y2} − ${y1})²)`, op:'plug in the points'},
      {t:`d = √(${dx}² + ${dy}²) = √(${dx*dx} + ${dy*dy})`, op:'subtract, then square'},
      {t:`d = √${dx*dx+dy*dy} = ${h}`, op:'add, then take the root'}
    ];
    return q;
  }
});
