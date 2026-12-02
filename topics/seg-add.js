// Segment addition: solve for x (constructed so the equation is never an identity).
registerTopic({
  id: 'seg-add',
  name: 'Segments and Congruence',
  tag: 'SEGMENTS',
  units: ['1B'],
  added: '2026-10-07',
  assignments: ['segment-addition-hw', 'unit-1b-review-packet'],
  recap: {
    title: 'Segments and Congruence',
    intro: 'If point S lies between R and T, the two smaller pieces add up to the whole: RS + ST = RT. That is the Segment Addition Postulate.',
    steps: [
      {
        h: 'Set up the equation',
        body: 'RS + ST = RT. Substitute the given expressions, combine like terms, then solve for x.',
        ex: [
          'RS = 2x + 1, ST = 3x - 4, RT = 19:',
          '(2x + 1) + (3x - 4) = 19',
          '5x - 3 = 19',
          '5x = 22,  so x = 4.4'
        ]
      },
      {
        h: 'When RT has an x too',
        body: 'Same idea, more bookkeeping: collect every x-term on one side and every constant on the other, then solve.',
        ex: [
          'RS = 2x + 1, ST = 3, RT = 4x - 2:',
          '(2x + 1) + 3 = 4x - 2',
          '2x + 4 = 4x - 2',
          '6 = 2x,  so x = 3'
        ]
      },
      {
        h: 'Sanity-check the lengths',
        body: 'Plug x back in: every segment length must be positive. A negative or zero length means something went wrong.',
        ex: [
          'x = 3 in the example above:',
          'RS = 2(3) + 1 = 7,  ST = 3,  RT = 4(3) - 2 = 10',
          '7 + 3 = 10. The pieces add up — correct.'
        ]
      }
    ]
  },
  vocab: [
    { f: 'Segment Addition Postulate', b: 'If S is between R and T, then RS + ST = RT — the pieces add up to the whole.' },
    { f: 'Between', b: 'S is between R and T when S lies on segment RT, between its endpoints.' },
    { f: 'Congruent segments', b: 'Segments with the same length. Equal lengths and congruent segments say the same thing two ways.' },
    { f: 'Collinear', b: 'Points that all lie on the same straight line.' }
  ],
  generate: function(){
    let x,a,b,c,d,e,f,rs,st,rt;
    do{
      x=R(2,9);a=R(2,9);c=R(2,9);e=R(2,9);
      if(e===a+c)e+=1; // avoid identity: RS+ST must not equal RT for all x
      b=R(-9,9);d=R(-9,9);
      f=(a+c-e)*x+(b+d);
      rs=a*x+b;st=c*x+d;rt=e*x+f;
    }while(rs<=0||st<=0||rt<=0||b===0||d===0||f===0);
    const q=`S is between R and T. RS = ${a}x${sgn(b)}, ST = ${c}x${sgn(d)}, RT = ${e}x${sgn(f)}. Solve for x.`;
    const cd=[x+1,x-1,x+2,x-2].filter(v=>v>0&&v!==x).map(String);
    const out=mkQ('SEGMENTS',q,String(x),cd);
    const coef=a+c-e, rhs=f-(b+d);
    out.work=[
      {t:`(${a}x${sgn(b)}) + (${c}x${sgn(d)}) = ${e}x${sgn(f)}`, why:'Segment Addition Postulate'},
      {t:`${a+c}x${sgn(b+d)} = ${e}x${sgn(f)}`, op:'combine like terms'},
      {t:`${coef===1?'x':coef+'x'} = ${rhs}`, op:'x\u2019s to one side, numbers to the other'}
    ];
    if(coef!==1)out.work.push({t:`x = ${x}`, op:`\u00F7 ${coef} both sides`});
    out.work.push({note:`Check: RS = ${rs}, ST = ${st}, RT = ${rt} — and ${rs} + ${st} = ${rt}. The pieces add to the whole.`});
    return out;
  }
});
