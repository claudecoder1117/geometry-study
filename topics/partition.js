// Partition a directed segment in a given ratio (integer coordinates by construction).
registerTopic({
  id: 'partition',
  name: 'Partitioning a Segment',
  tag: 'PARTITION',
  units: ['1B'],
  added: '2026-10-07',
  assignments: ['partitioning-hw', 'unit-1b-review-packet'],
  vocab: [
    { f: 'Partition a segment', b: 'To divide a segment into parts in a given ratio, like 2:3 — the point sits 2 of the 5 total parts from the first endpoint.' },
    { f: 'Directed segment', b: 'A segment with a direction, from A to B. Partitioning AB in ratio a:b is measured starting at A.' },
    { f: 'Ratio a:b', b: 'AP:PB = a:b means P is a/(a+b) of the way from A to B. Add the parts first to get the total.' }
  ],
  recap: {
    title: 'Partitioning a Segment',
    intro: 'A point can divide a segment in a ratio like 2:3. "AP:PB = 2:3" means the segment is cut into 2+3 = 5 equal parts, and P sits 2 parts from A.',
    steps: [
      {
        h: 'The ratio rule',
        body: 'If P partitions AB with AP:PB = a:b, then P is a/(a+b) of the way from A to B. Add the two parts to get the total.',
        ex: [
          'AP:PB = 2:3',
          'Total parts: 2 + 3 = 5',
          'P is 2/5 of the way from A to B.'
        ]
      },
      {
        h: 'Work each coordinate separately',
        body: 'P = (x1 + (a/(a+b)) * (x2-x1), y1 + (a/(a+b)) * (y2-y1)). Start at A, then walk the fraction toward B.',
        ex: [
          'A = (0, 0), B = (10, 20), AP:PB = 1:3:',
          'Total parts: 4, so P is 1/4 of the way from A.',
          'x: 0 + (1/4)*10 = 2.5',
          'y: 0 + (1/4)*20 = 5',
          'P = (2.5, 5)'
        ]
      },
      {
        h: 'Direction matters',
        body: 'Always start from A, the first letter named. Starting from B gives the mirror-image point — a different answer.',
        ex: [
          'A = (0, 0), B = (8, 8), AP:PB = 3:1:',
          'P is 3/4 of the way from A: P = (6, 6).',
          'Starting from B would give (2, 2) — wrong point.'
        ]
      }
    ]
  },
  generate: function(){
    const s=pick([2,3,4,5]),a=R(1,s-1),b=s-a;
    const x1=R(-8,8),y1=R(-8,8);
    let k1=R(-3,3),k2=R(-3,3);if(k1===0)k1=2;if(k2===0)k2=-2;
    const vx=s*k1,vy=s*k2,x2=x1+vx,y2=y1+vy;
    const px=x1+a*k1,py=y1+a*k2;
    const q=mkQ('PARTITION',`Point P partitions directed segment AB — A${PT(x1,y1)}, B${PT(x2,y2)} — with AP:PB = ${a}:${b}. Find P.`,PT(px,py),
      [PT(x1+b*k1,y1+b*k2),PT((x1+x2)/2,(y1+y2)/2),PT(px+1,py),PT(px,py+1),PT(x2,y2)]);
    q.work=[
      {t:`Total parts: ${a} + ${b} = ${s}`, op:'add the ratio parts'},
      {t:`P is ${a}/${s} of the way from A to B.`},
      {t:`Each part steps (${k1}, ${k2}) — the full jump (${vx}, ${vy}) split ${s} ways.`},
      {t:`x: ${x1} + ${a} × ${k1} = ${px}`, op:`${a} parts from A`},
      {t:`y: ${y1} + ${a} × ${k2} = ${py}`, op:`${a} parts from A`},
      `P = ${PT(px,py)}`
    ];
    return q;
  }
});
