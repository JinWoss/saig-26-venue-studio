const {calc,parse}=require('./engine.cjs')
const round=x=>Math.round(x*1000)/1000
const defaults={
 A01:[8,.55,3.5,'桁架喷绘'],A02:[8,4,.03,'针刺地毯'],B01:[4,.4,2.5,'绷布'],B02:[1.8,.7,.75,'台面贴膜'],C01:[.8,.4,1.8,'KT 板'],D01:[.65,.65,2.6,'灯架与灯具'],E01:[.9,.45,1.8,'铝合金展架'],E02:[3,.25,1.2,'围挡'],E03:[.7,.65,1.5,'音响设备']
}
function piece(code,x=0,y=0,w=null,d=null,h=null){
 let [a,b,c,mat]=defaults[code]||[1,.6,1,'待确认']
 return {code,x,y,w:w??a,d:d??b,h:h??c,mat,days:1}
}
function example(n){
 return n?{title:'滨江艺廊 · 新品发布会',w:14,d:10,rate:'6',brief:'6×3米背景墙，6×3米地毯，2台音响，3米宽2米高签到墙，1块入口导视',theme:1,
 items:[piece('A01',4,.65,6,.5,3),piece('A02',4,1.2,6,3),piece('E03',3,1.5),piece('E03',10.3,1.5),piece('B01',1.2,7,3,.4,2),piece('C01',11.8,8)]}:
 {title:'江岸市集 · 春日开幕式',w:20,d:14,rate:'6',brief:'8×3.5米背景墙，8×4米地毯，2套灯光，4×2.5米签到墙，1.8×0.75米签到台，2块入口导视',theme:0,
 items:[piece('A01',6,1),piece('A02',6,1.6),piece('D01',4.6,2.2),piece('D01',14.75,2.2),piece('B01',1.5,9),piece('B02',2.6,10.6),piece('C01',7,12.4),piece('C01',12.2,12.4)]}
}
function generate(s,lib){
 const items=[],notes=[]
 let x=.4,y=.4,depth=0
 for(const clause of s.brief.split(/[，,。；;\n、]/).filter(v=>v.trim())){
  const hits=parse(clause,lib,[])
  if(hits.length!==1){notes.push(clause);continue}
  let r=hits[0],code=lib.find(k=>k.id===r.id)?.id
  if(!code||!defaults[code]){notes.push(clause);continue}
  const count=['天','米'].includes(r.unit)?1:Number(r.q||1)
  if(!Number.isInteger(count)||count<=0||count+items.length>50){notes.push(clause);continue}
  for(let n=0;n<count;n++){
   let a=piece(code)
   if(r.unit==='㎡'&&r.w&&r.h){a.w=+r.w;if(code==='A02')a.d=+r.h;else a.h=+r.h}
   if(r.unit==='米'&&r.q)a.w=+r.q
   if(r.unit==='天'&&r.q)a.days=+r.q
   if(x+a.w>s.w&&x>.4){y+=depth+.5;depth=0;x=.4}
   a.x=round(x);a.y=round(y);items.push(a);x+=a.w+.5;depth=Math.max(depth,a.d)
  }
 }
 const wall=items.find(a=>a.code==='A01'),rug=items.find(a=>a.code==='A02')
 const mid=s.w/2,span=Math.max(wall?.w||0,rug?.w||0,2)
 const counts={}
 for(let a of items){
  const k=counts[a.code]||0;counts[a.code]=k+1
  const place=(x,y)=>{a.x=round(x);a.y=round(y)}
  if(!k&&a.code==='A01')place(mid-a.w/2,.5)
  if(!k&&a.code==='A02')place(mid-a.w/2,.6+(wall?.d||0))
  if(['D01','E03'].includes(a.code))place(k%2?mid+span/2+.5:mid-span/2-a.w-.5,(a.code==='D01'?1.1:2.6)+Math.floor(k/2)*(a.d+.3))
  if(a.code==='B01')place(.7+k*(a.w+.3),s.d-4)
  if(a.code==='B02')place(.9+k*(a.w+.3),s.d-2.6)
  if(a.code==='C01')place(k%2?mid+1.5:mid-1.5-a.w,s.d-1.1-Math.floor(k/2)*(a.d+.3))
 }
 return {items,notes}
}
const tag=i=>'P'+String(i+1).padStart(2,'0')
function evaluate(s,lib){
 const errors=[]
 if(!s.title.trim()||!(s.w>=2&&s.d>=2&&s.w<=100&&s.d<=100))errors.push('请填写名称及 2 至 100 米的场地尺寸')
 const rows=s.items.map((a,i)=>{
  const num=tag(i),r=lib.find(b=>b.id===a.code)
  if(!r)errors.push(num+' 价格库缺少 '+a.code)
  if(!a.mat.trim()||a.mat==='待确认')errors.push(num+' 请确认材质')
  if(!(a.w>0&&a.h>0&&a.d>0&&a.x>=0&&a.y>=0&&round(a.x+a.w)<=s.w&&round(a.y+a.d)<=s.d))errors.push(num+' 尺寸无效或超出场地')
  s.items.slice(0,i).forEach((b,j)=>{
   if(round(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))>0&&round(Math.min(a.y+a.d,b.y+b.d)-Math.max(a.y,b.y))>0)errors.push(tag(j)+' 与 '+num+' 占地重叠')
  })
  const area=r?.unit==='㎡'
  return {...r,id:num,name:(r?.name||a.code)+' / '+a.mat,w:area?String(a.w):'',h:area?String(a.code==='A02'?a.d:a.h):'',q:r?.unit==='天'?String(a.days):r?.unit==='米'?String(a.w):'1',unit:r?.unit||'件',price:r?.price??'',cost:r?.cost??'',alias:r?.alias||''}
 })
 const doc={rows,base:structuredClone(rows),title:s.title,brief:s.brief,rate:s.rate,baseRate:s.rate,client:'',key:'',amount:'',words:'',rev:0,note:'根据场地点位表编制，尺寸及材质以双方确认为准。'}
 const result=calc(doc)
 errors.push(...result.issues.map(e=>e.id+' '+e.msg))
 return {errors,doc,result}
}
module.exports={piece,example,generate,evaluate,round,tag,defaults}

