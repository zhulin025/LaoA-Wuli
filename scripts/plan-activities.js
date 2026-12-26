// Build reproducible classroom exercises from the actual control lattice.
// Each station can receive at most one comparison and one inverse problem.
// Different values of the same control never create extra entries.
import {tasks,byLesson} from '../src/catalog.js'
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const parse=s=>String(s).match(/^([+\-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+\-]?\d+)?)\s*([^0-9]*|[×·µμkMm]?10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+.*)$/)
const eq=(a,b)=>Math.abs(a-b)<1e-10*Math.max(1,Math.abs(b),Math.abs(a))
// Prefer quantities that answer a physics question over incidental bookkeeping.
// For these stations explicitly choose the independent and dependent variables.
const focus={
 M01:['a','速度'],JE22:['v','相邻点距'],M07:['h','周期'],JO04:['z','裂隙回波时间'],
 JO25:['L','发散全角'],SO09:['h','共鸣基频'],TH41:['T','绝对压强'],
 TH20:['T','气体体积'],ME32:['time','平均净计数率'],E03:['d','电阻'],
 '4.2.4':['depth','浮力'],'4.2.8':['u','像距'],JT20:['h','水平射程'],
 JM12:['dm','加速度'],JM15:['v','过河时间'],JO17:['R','第一暗环直径'],
 EM21:['B','末段半径'],W04:['angle','折射角'],W07:['volume','压强']
}
const candidates=[]
for(const task of tasks){
 const {id,initial}=task
 const controls=task.controls(initial)
 const ranges=controls.filter(c=>c.type==='range'&&!c.disabled&&c.label&&c.key!=='t')
 const possible=[]
 for(const c of ranges){
   const {key,min,max,step}=c,n=Math.round((max-min)/step)
   if(n<2||!Number.isFinite(n))continue
   const count=Math.min(n,20)
   const data=[]
   for(let i=0;i<=count;i++){
     const val=+(min+Math.round(i*n/count)*step).toPrecision(11)
     const s={...initial,[key]:val}
     const state=task.normalize?.(s,{[key]:val})??s
     if(!eq(state[key],val)||task.block?.(state)||controls.some(a=>a.key&&a.key!==key&&state[a.key]!==initial[a.key]))continue
     data.push({x:state[key],r:task.readouts(state)})
   }
   if(data.length<3)continue
   for(let index=0;index<data[0].r.length;index++){
     const label=data[0].r[index][0]
     if(label===c.label||/方向|序号|档位|基准时间|读数位置|^上限$|^起点$|^终点$|^间隔数$|^计时点数$|^直径增量$|^剩余厚度$|^空气柱长度$|^净计数$/.test(label))continue
     let unit
     const pairs=[]
     for(const p of data){
       const row=p.r[index],m=parse(row?.[1]??'')
       if(!m||!Number.isFinite(+m[1])||row[0]!==label)continue
       unit??=m[2]
       if(m[2]!==unit)continue
       pairs.push([p.x,+m[1],row[1]])
     }
     if(pairs.length<3||pairs.every(([x,y])=>eq(x,y)))continue
     const N=new Set(pairs.map(p=>p[1])).size
     if(N<3)continue
     const mid=pairs[Math.floor((pairs.length-1)*.5)]
     const samples=[pairs[0],mid,pairs.at(-1)]
     if(new Set(samples.map(p=>p[1])).size<3)continue
     const y0=task.readouts(initial)[index]?.[1]
     const target=pairs.find(([x,y,txt],i)=>i>=.62*(pairs.length-1)&&txt!==y0&&x!==initial[key]&&pairs.filter(p=>p[1]===y).length===1)
     const score=Math.min(10,N)+Number(new Set(samples.map(([x,y])=>x?+(y/x).toPrecision(3):null)).size===3)*2-.053*index
     possible.push({id,key,index,score,samples,label,axis:c.label,unit:c.unit||'',target,y0})
   }
 }
 possible.sort((a,b)=>b.score-a.score)
 const pick=possible.find(a=>a.key===focus[id]?.[0]&&a.label===focus[id][1])||possible.find(a=>possible.some(b=>a.key!==b.key&&b.target&&b.label!==a.label))||possible[0]
 if(!pick)continue
 candidates.push({...pick,score:pick.score+(focus[id]?6:0),kind:'compare'})
 const goal=possible.find(b=>pick.key!==b.key&&b.target&&b.label!==pick.label)||possible.find(b=>pick.key!==b.key&&b.target)
 if(goal)candidates.push({...goal,kind:'tune'})
}
const needed=888-tasks.length
const used=candidates.sort((a,b)=>(b.score+(b.kind==='compare'?3:0))-(a.score+(a.kind==='compare'?3:0))||a.id.localeCompare(b.id)).slice(0,needed)
assert.equal(used.length,needed,'合格实验不足，需检查数据或调整活动总数')
const manifest={}
for(const a of used){
 const {id,key,index,label,axis,unit,samples,target,kind}=a
 const row={key,index,label,axis,unit}
 if(kind==='compare')row.samples=samples.map(([x,y,text])=>[x,String(text),y])
 else {row.goal=String(target[2]);row.solution=target[0]}
 ;(manifest[id]??={})[kind]=row
}
console.log('models',tasks.length,'eligible',candidates.length,'collected',used.length,'study',used.filter(a=>a.kind==='compare').length,'design',used.filter(a=>a.kind==='tune').length)
console.log('by grade',Object.entries(Object.groupBy(tasks,t=>byLesson(t.lesson).book)).map(([b,ts])=>b+' '+ts.length+'/'+ts.reduce((s,t)=>s+1+Object.keys(manifest[t.id]??{}).length,0)))
writeFileSync('src/inquiries.json',JSON.stringify(manifest,null,1))
