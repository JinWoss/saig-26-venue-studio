import React,{useRef} from 'react'
import {tag} from './layout.cjs'
export default function Drawing({s,iso=false,select=-1,onPick,move,floor='',print=false}){
 const drag=useRef(null),W=Math.min(100,Math.max(2,s.w)),D=Math.min(100,Math.max(2,s.d))
 const H=Math.max(3,...s.items.map(a=>a.h)),u=Math.max(W,D)/48
 const v=iso?[-D*.48-2*u,-H-2*u,W+D*.48+4*u,H+D*.65+5*u]:[-3*u,-3*u,W+6*u,D+6*u]
 const [dark,main,light,gold]=s.theme?['#16204e','#403c94','#8a92fa','#ef8558']:['#103f3d','#117766','#74c7a0','#edac53']
 const pt=(x,y,z=0)=>iso?[x-y*.48,y*.65-z]:[x,y]
 const box=(x,y,w,d,z=0)=>[pt(x,y,z),pt(x+w,y,z),pt(x+w,y+d,z),pt(x,y+d,z)].join(' ')
 function point(e){let svg=e.currentTarget.ownerSVGElement||e.currentTarget;return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())}
 const mouse=e=>{if(!drag.current||!move)return;let {i,dx,dy}=drag.current,q=point(e),a=s.items[i];const snap=(n,m)=>Math.max(0,Math.min(m,Math.round(n*10)/10));move(i,{x:snap(q.x-dx,W-a.w),y:snap(q.y-dy,D-a.d)})}
 const title=s.title.split('·').at(-1).trim().slice(0,14)
 return <svg className="drawing" xmlns="http://www.w3.org/2000/svg" viewBox={v.join(' ')} onPointerMove={mouse} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} style={{fontFamily:'Microsoft YaHei,sans-serif',userSelect:'none'}} fontSize={u*.77} textAnchor="middle" fill={dark}>
 <polygon points={box(0,0,W,D)} fill="#fff" stroke={dark} strokeWidth={u*.06}/>
 {!iso&&floor&&<image href={floor} width={W} height={D} opacity={.53} preserveAspectRatio="none"/>}
 {Array.from({length:Math.floor(W)+1},(_,i)=><polyline key={'a'+i} points={[pt(i,0),pt(i,D)].join(' ')} stroke={dark} opacity={i%5?.075:.19} strokeWidth={u*.04}/>)}
 {Array.from({length:Math.floor(D)+1},(_,i)=><polyline key={'b'+i} points={[pt(0,i),pt(W,i)].join(' ')} stroke={dark} opacity={i%5?.075:.19} strokeWidth={u*.04}/>)}
 {!iso&&<g><path d={'M0 '+(-u*.4)+'v'+(-u)+'h'+W+'v'+u+' M'+(-u*.4)+' 0h'+(-u)+'v'+D+'h'+u} fill="none" stroke={dark} strokeWidth={u*.04}/><text x={W/2} y={-u*1.85}>{s.w} m</text><text transform={'translate('+(-u*1.9)+' '+D/2+') rotate(-90)'}>{s.d} m</text></g>}
 {s.items.map((a,i)=>({...a,i})).sort((a,b)=>a.y+a.d-b.y-b.d).map(({x,y,w,d,h,code,i})=>{
 const active=i===select&&!print,front=y+d,[X,Y]=pt(x,front),screen=['A01','B01'].includes(code),rug=code==='A02',lamp=code==='D01',arrow=code==='C01',speaker=code==='E03'
 const c=arrow?gold:speaker||lamp?'#314250':rug?light:main
 const labelW=w<3*u?2.15*u:Math.min(w,3*u)
 return <g key={i} data-point={tag(i)} style={{cursor:iso?'pointer':'grab',touchAction:'none'}} onPointerDown={e=>{
 onPick?.(i);if(iso||!move)return
 let q=point(e);drag.current={i,dx:q.x-x,dy:q.y-y};e.currentTarget.ownerSVGElement.setPointerCapture(e.pointerId)
 }}>
 {iso&&<polygon points={box(x+.12,y+.14,w,d)} fill="#2c4851" opacity=".16"/>}
 {!iso?<g><rect x={x} y={y} width={w} height={d} fill={c} fillOpacity=".88" stroke={active?'#ed6b32':dark} strokeWidth={u*(active?.13:.045)}/>{active&&<rect x={x-.1*u} y={y-.1*u} width={w+.2*u} height={d+.2*u} fill="none" stroke="#ed6b32" strokeDasharray={u*.2} strokeWidth={u*.045}/>}
 <g transform={'translate('+(x+w/2)+' '+(y+d/2)+')'}><rect x={-labelW/2} y={-.53*u} width={labelW} height={u*1.06} rx={u*.25} fill={active?'#b94316':dark}/><text y={.24*u} fontSize={u*.67} fill="white">{tag(i)}</text></g></g>:
 lamp?<g><path d={'M'+(X+w/2)+' '+(Y-h)+'v'+h+'m'+(-w/2)+' 0l'+w/2+' '+(-h*.24)+'l'+w/2+' '+(h*.24)} fill="none" stroke="#314250" strokeWidth={.08}/><rect x={X-.1} y={Y-h} width={w+.2} height=".34" rx=".05" fill={dark}/>{[0,1,2].map(k=><circle key={k} cx={X+w*(.08+k*.42)} cy={Y-h+.17} r=".095" fill="#ffdc87"/>)}</g>:
 <g><polygon points={[pt(x+w,y),pt(x+w,front),pt(x+w,front,h),pt(x+w,y,h)].join(' ')} fill={arrow?'#bc6726':dark}/><polygon points={box(x,y,w,d,h)} fill={rug?c:light}/>
 <g transform={'translate('+X+' '+(Y-h)+')'}><rect width={w} height={h} fill={c}/>
 {screen&&<svg width={w} height={h} viewBox="0 0 800 360" preserveAspectRatio="none"><rect width="800" height="360" fill={main}/><circle cx="695" cy="72" r="112" fill={gold}/><path d="M0 252 Q180 146 370 274 T800 175V360H0Z" fill={light}/><path d="M0 318 Q203 220 409 305 T800 243V360H0Z" fill={dark}/>{[0,1,2,3].map(k=><path key={k} d={'M0 '+(290+k*13)+' Q240 176 425 310 T800 227'} fill="none" stroke="#fff" strokeWidth="2" opacity=".55"/>)}<text x="315" y="161" fill="white" fontWeight="700" fontSize={code==='B01'?74:Math.min(76,510/Math.max(1,title.length))}>{code==='B01'?'欢迎签到':title}</text><text x="315" y="209" fontSize="19" letterSpacing="6" fill="white">{code==='B01'?'CHECK IN':'WELCOME'}</text></svg>}
 {arrow&&<text x={w/2} y={h*.5} fill={dark} fontSize={w*.65}>↑</text>}
 {speaker&&[.26,.68].map(n=><circle key={n} cx={w/2} cy={h*n} r={Math.min(w*.33,h*.18)} fill="#14232d" stroke="#70828c" strokeWidth=".04"/>)}
 {code==='B02'&&<text x={w/2} y={h*.65} fill="white" fontSize={Math.min(h*.42,w/4)}>签到台</text>}</g></g>}
 </g>})}
 <text x={iso?(W-.48*D)/2:W/2} y={(iso?D*.65:D)+1.65*u} fontWeight="bold">{iso?'空间效果示意 · 非实景':'↑  入口方向'}</text>
 </svg>
}
