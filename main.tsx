import React,{useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Box,ChevronsDown,HelpCircle,X} from 'lucide-react'
import {calc,seed,fixed} from './engine.cjs'
import './ui.css'
import Scene from './Scene'
import './studio.css'
const key='venue26.rates'
function getList(){try{return JSON.parse(localStorage.getItem(key))||seed}catch{return seed}}
function App(){
 const [list,L]=useState(getList),[edit,E]=useState(null),[help,H]=useState(false),[msg,M]=useState('')
 const timer=useRef(null)
 function toast(s){M(s);clearTimeout(timer.current);timer.current=setTimeout(()=>M(''),2900)}
 function download(doc){
 const r=calc(doc)
 if(!r.valid||r.issues.length)return toast('请先核对尺寸与价格')
 const table=[[doc.title],['点位','物料及材质','单位','计价宽 m','计价高或深 m','数量','计价量','未税单价','行小计'],...doc.rows.map((x,i)=>[x.id,x.name,x.unit,x.w,x.h,x.q,r.lines[i].qty,x.price,(r.lines[i].fee/100).toFixed(2)]),['未税',(r.sub/100).toFixed(2)],['税额 '+doc.rate+'%',(r.tax/100).toFixed(2)],['含税合计',(r.all/100).toFixed(2)],[r.upper],[doc.note]]
 const cell=v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+table.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.download=doc.title+'-物料报价.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
 }
 function confirmRates(){
 if(edit.some(x=>fixed(x.price)===null))return toast('请输入非负单价，最多两位小数')
 try{localStorage.setItem(key,JSON.stringify(edit));L(edit);E(null);toast('单价已更新，全部场地按新价格重算')}catch{toast('浏览器空间不足，请先导出方案')}
 }
 return <div className="shell">
 <header><div className="bar"><strong><Box/>场序</strong><span>活动空间设计台</span><div className="spacer"/>
 <button onClick={()=>document.getElementById('details')?.scrollIntoView()}><ChevronsDown/>物料清单</button><button onClick={()=>H(true)}><HelpCircle/>使用说明</button></div></header>
 <main><Scene lib={{list}} quote={download} toast={toast} active prices={()=>E(structuredClone(list))}/></main>
 {(edit||help)&&<div className="mask"><section className="modal card pad"><div className="line"><h2>{help?'从场地到报价':'场地物料单价表'}</h2><span className="spacer"/><button aria-label="关闭" onClick={()=>{E(null);H(false)}}><X/></button></div>
 {help?<><p>切换右上角的两个示例，或新建场地。输入宽和进深，每个物料用逗号分开，例如“8×3米背景墙，8×4米地毯，2套灯光”。</p>
 <p>生成布局后，切到点位图拖动物料，或在编辑区修改点位坐标。画面按宽 × 高计价，地毯按宽 × 深计价。单价表调整会影响全部场地。</p>
 <p>按关键词和模板排布，未给出的规格使用预设值。上传底图请先裁齐边界，现场照片用于人工参考。效果示意不替代现场复尺。当前仅检查矩形越界和占地重叠。</p>
 <p>布置只保存在当前浏览器。下载 SVG、报价 CSV，或在方案 PDF 中选择另存为 PDF。页面不上传场地文件。</p></>:<>
 <p>示例未税单价，单位为元。应用后所有场地立即重算。</p>
 {edit.map((x,i)=><div className="price26" key={x.id}>{x.name} / {x.unit}<input aria-label={x.id+' 单价'} value={x.price} onChange={e=>E(edit.map((v,j)=>i===j?{...v,price:e.target.value}:v))}/></div>)}
 <div className="line"><button onClick={()=>E(structuredClone(seed))}>恢复示例单价</button><button className="primary" onClick={confirmRates}>应用单价</button></div></>}</section></div>}
 {msg&&<div className="toast">{msg}</div>}
 </div>
}
createRoot(document.getElementById('app')).render(<App/>)
