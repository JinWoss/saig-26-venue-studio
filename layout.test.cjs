const {test}=require('node:test'),a=require('node:assert/strict'),{seed}=require('./engine.cjs'),{evaluate,generate,example}=require('./layout.cjs')
for(let n of [0,1])test('场地'+n,()=>{
 const s=example(n),{result,errors}=evaluate(s,seed)
 a.deepEqual(errors,[]);a.equal(result.sub,n?Math.round((18*85+18*23.5+1400+6*92+1.44*55)*100):Math.round((28*85+32*23.5+2*860+10*92+1.35*68+2*1.44*55)*100))
 a.equal(generate(s,seed).items.length,s.items.length)
 s.items[1].y=s.items[0].y;a.match(evaluate(s,seed).errors.join(),/重叠/)
 s.items[0].x=100;a.match(evaluate(s,seed).errors.join(),/超出/)
})

