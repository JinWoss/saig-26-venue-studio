import React,{useState,useRef,useEffect} from 'react'
import {createPortal} from 'react-dom'
import {PenTool,ArrowRight,Printer,Download,Plus,Trash2,Save,Image,Box,Map,Copy} from 'lucide-react'
import {example,generate,evaluate,piece,round,tag,defaults} from './layout.cjs'
import Drawing from './Drawing'
import './scene.css'
const fmt=x=>'¥ '+(x/100).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
const storage='venue26.studio.v1'
const samples=()=>[example(0),example(1)]
function read(){try{return JSON.parse(localStorage.getItem(storage))||samples()}catch{return samples()}}
async function photo(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12000000)throw Error('请选择不超过 12 MB 的 JPG、PNG 或 WebP 图片')
 let bitmap=await createImageBitmap(file),c=document.createElement('canvas'),scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height))
 c.width=bitmap.width*scale;c.height=bitmap.height*scale
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);bitmap.close();return c.toDataURL('image/jpeg',.8)
}
export default function Scene({lib,quote,toast,active,prices}){
 const [plans,set]=useState(read),[slot,N]=useState(0),[index,I]=useState(0),[iso,V]=useState(true),[dirty,D]=useState(false),[add,A]=useState('A01')
 const s=plans[slot],a=s.items[index],{doc,result:r,errors}=evaluate(s,lib.list),editor=useRef(null)
 const patch=v=>{D(true);set(prev=>prev.map((p,i)=>slot===i?{...p,...v}:p))}
 const change=(j,v)=>patch({items:s.items.map((p,i)=>j===i?{...p,...v}:p)})
 const allowed=errors.length===0
 useEffect(()=>{let f=e=>{if(dirty){e.preventDefault();e.returnValue=true}};window.addEventListener('beforeunload',f);return()=>window.removeEventListener('beforeunload',f)},[dirty])
 function save(){try{localStorage.setItem(storage,JSON.stringify(plans));D(false);toast('布置已保存到当前浏览器');return true}catch{toast('保存失败，浏览器空间不足。请移除图片后再保存。');return false}}
 function append(item){if(s.items.length>=50)return toast('每个场地最多 50 个点位');I(s.items.length);patch({items:[...s.items,item]});V(false)}
 function auto(){
 const plan=generate(s,lib.list)
 if(!plan.items.length)return toast('未匹配空间物料，请用价格库中的名称或关键词')
 if(!confirm('按需求重新安排 '+plan.items.length+' 个点位，会替换当前画布。'+(plan.notes.length?'以下内容未计入，需手动核对：'+plan.notes.join('、'):'')))return
 patch(plan);I(0);V(false)
 }
 function field(obj,k,label,up,num=false){return <label>{label}<input aria-label={label} type={num?'number':'text'} min={num?0:undefined} step={num?'0.1':undefined} maxLength={35} key={slot+'-'+index+'-'+k} value={obj[k]} onChange={e=>up({[k]:num?round(Math.max(0,Math.min(100,Number(e.target.value)))):e.target.value})}/></label>}
 function upload(k,t){return <label className="upload"><Image/>{t}<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{let f=e.target.files[0];e.target.value='';if(f)try{patch({[k]:await photo(f)})}catch(err){toast(err.message)}}}/></label>}
 function download(){
 const svg=editor.current.querySelector('svg.drawing').cloneNode(true)
 const v=svg.viewBox.baseVal;svg.setAttribute('width','1600');svg.setAttribute('height',String(Math.round(1600*v.height/v.width)))
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}))
 const link=document.createElement('a');link.href=url;link.download=s.title+(iso?'效果示意':'点位图')+'.svg';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 const grid=<div className="scroll"><table><thead><tr>{['点位','物料 / 材质','左上角 X, Y (m)','宽 × 深 × 高 (m)','计价量','单价 ¥','小计 ¥'].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{s.items.map((v,i)=><tr key={i} onClick={()=>I(i)}><td>{tag(i)}</td><td>{doc.rows[i].name}</td><td>{v.x}, {v.y}</td><td>{v.w} × {v.d} × {v.h}</td><td>{r.lines[i]?.qty} {doc.rows[i].unit}</td><td>{doc.rows[i].price}</td><td>{r.lines[i]?fmt(r.lines[i].fee):'待核'}</td></tr>)}</tbody></table></div>
 const summary='入口设在平面图下方。'+[['A01','主视觉'],['A02','地毯'],['B01','签到背景'],['B02','接待台'],['C01','入口引导'],['D01','灯光'],['E03','音响']].map(([code,label])=>{let ids=s.items.flatMap((p,i)=>p.code===code?[tag(i)]:[]);return ids.length?label+' '+ids.join('、')+'。':''}).join('')
 return <section className="scene" hidden={!active}>
 <div className="top"><div><small>空间方案　·　{dirty?'未保存':'本地草稿'}</small><h1><input aria-label="方案名称" value={s.title} maxLength={30} onChange={e=>patch({title:e.target.value})}/></h1></div><div className="line">
 <select aria-label="切换场地" value={slot} onChange={e=>{N(+e.target.value);I(0);V(false)}}>{plans.map((p,i)=><option key={i} value={i}>{i+1} · {p.title}</option>)}</select>
 <button onClick={()=>{if(plans.length>=15)return toast('最多保存15个场地');set([...plans,{...s,title:'新场地',items:[],brief:'',floor:'',photo:'',notes:[]}]);N(plans.length);I(0);D(true);V(false)}}><Plus/>场地</button>
 <button onClick={prices}>单价表</button><button onClick={save}><Save/>保存布置</button><button disabled={!allowed} onClick={()=>window.print()}><Printer/>方案 PDF</button>
 <button className="primary" disabled={!allowed} onClick={()=>quote(doc)}>下载报价 CSV <Download/></button></div></div>
 <div className="studio"><div className="card board">
 <div className="pad line"><div className="tabs"><button onClick={()=>V(false)} className={!iso?'selected':''}><Map/>点位图</button><button onClick={()=>V(true)} className={iso?'selected':''}><Box/>效果示意</button></div><span className="spacer"/><span className="gray">{s.w} × {s.d} m　{round(s.w*s.d)} ㎡</span><button onClick={download}><Download/>SVG</button></div>
 <div className="canvas26" ref={editor}><Drawing s={s} iso={iso} select={index} onPick={I} move={change} floor={s.floor}/></div>
 <div className="pad line"><span className="gray">{iso?'按当前点位绘制 · 非实景':'每格 1 米 · 拖动点位，按 0.1 米吸附'}</span><span className="spacer"/><button className="swatch" onClick={()=>patch({theme:+!s.theme})}>{s.theme?'暮蓝橙':'江岸绿'} · 换色</button></div>
 <div className="sceneTotal"><span>{s.items.length} 个点位　·　含税估价</span><b>{r.valid?fmt(r.all):'待补全'}</b><span>未税 {r.valid?fmt(r.sub):'—'}　税额 {r.valid?fmt(r.tax):'—'}</span></div>
 {!!errors.length&&<div className="issues">{errors.map((e,i)=><div key={i}>{e}</div>)}</div>}
 </div>
 <aside>
 <div className="card pad"><h3>场地与需求</h3>
 <div className="triple">{field(s,'w','场地宽 m',patch,true)}{field(s,'d','进深 m',patch,true)}{field(s,'rate','税率 %',patch)}</div>
 <textarea aria-label="布置需求" placeholder="如 6×3米背景墙，2套灯光" maxLength={800} value={s.brief} onChange={e=>patch({brief:e.target.value})}/>
 <div className="line"><button className="primary" onClick={auto}>生成布局</button>{slot<2&&<button onClick={()=>{if(confirm('恢复当前示例？')){patch({...example(slot),photo:'',floor:'',notes:[]});I(0);V(false)}}}>重置示例</button>}</div>
 <p>按关键词和模板排布。每项用逗号分隔，未给出的尺寸采用预设值，请确认后报价。</p>
 {s.notes?.length>0&&<div className="issues">待补充　{s.notes.join('、')}</div>}
 <div className="line">{upload('floor','平面底图')}{upload('photo','现场照片')}</div>
 {s.floor&&<p>底图按场地外框铺满，需预先裁齐边界。<button onClick={()=>patch({floor:''})}>移除底图</button></p>}
 {s.photo&&<><img alt="现场参考" src={s.photo}/><button onClick={()=>patch({photo:''})}>移除参考照片</button></>}
 </div>
 <div className="card pad"><h3><PenTool/>点位编辑</h3>
 <div className="line add26"><select value={add} aria-label="选择物料" onChange={e=>A(e.target.value)}>{lib.list.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select><button onClick={()=>append(piece(lib.list.find(x=>x.id===add)?.id||lib.list[0].id))}><Plus/>添加</button></div>
 {a&&<><select aria-label="选择点位" className="full" value={index} onChange={e=>I(+e.target.value)}>{s.items.map((x,i)=><option key={i} value={i}>{tag(i)}　{doc.rows[i].name}</option>)}</select>
 <div className="triple">{['w','d','h','x','y'].map((k,i)=><React.Fragment key={k}>{field(a,k,['宽 m','深 m','高 m','X 坐标','Y 坐标'][i],v=>change(index,v),true)}</React.Fragment>)}{doc.rows[index].unit==='天'&&field(a,'days','天数',v=>change(index,v),true)}</div>
 {field(a,'mat','材质 / 规格',v=>change(index,v))}
 <p>{doc.rows[index].unit==='㎡'?(a.code==='A02'?'地毯按宽 × 深':'画面按宽 × 高'):'按价格库单位'}计费　{r.lines[index]&&fmt(r.lines[index].fee)}</p>
 <div className="line"><button onClick={()=>append({...a,x:round(a.x+a.w+.2)})}><Copy/>复制点位</button><button onClick={()=>{patch({items:s.items.filter((_,i)=>i!==index)});I(Math.max(0,index-1))}}><Trash2/>删除</button></div></>}
 </div></aside></div>
 <div id="details" className="card list26"><div className="pad"><h3>点位与物料清单</h3>{summary}<p>按当前单价表计算。清单只含图示物料，运输和人工另核。</p></div>{grid}</div>
 {active&&createPortal(<section className="report26"><div><h1>{s.title} · 场地布置方案</h1><p>{s.w} × {s.d} 米　{summary}</p><Drawing s={s} floor={s.floor} print/><Drawing s={s} iso print/></div>
 <div><h1>{s.title} · 物料报价</h1>{grid}<h3>未税 {fmt(r.sub)}　税额（{s.rate}%）{fmt(r.tax)}　含税 {fmt(r.all)}</h3><p>{r.upper}</p><p>原始需求　{s.brief}</p><p>点位按左上角定位。效果图为示意，尺寸须现场复尺。仅含表列物料。</p>{s.notes?.length>0&&<p>未计入　{s.notes.join('、')}</p>}{s.photo&&<img alt="现场参考" src={s.photo}/>}</div></section>,document.body)}
 </section>
}
