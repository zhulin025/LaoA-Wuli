import test from 'node:test'
import assert from 'node:assert/strict'
import tasks from './hs-wave.js'
import {collision,period,displacement} from './hs-wave-mechanics.js'
import {plate,fringe} from './hs-wave-optics.js'
import {film,gas,thermo} from './hs-wave-thermal.js'
import {photo,decay} from './hs-wave-quantum.js'

const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,a+' ≠ '+b)
const task=n=>tasks.find(t=>t.id==='W'+String(n).padStart(2,'0'))
const patch=(t,p,s=t.initial)=>t.normalize?.({...s,...p},p)??{...s,...p}
const rows=(t,s)=>Object.fromEntries(t.readouts(s))
const states=c=>c.type==='select'?c.options.map(([v])=>v):
 c.type==='toggle'?[true,false]:[c.min,c.max]

// The SVG renderer only writes to two layers. A minimal in-memory target checks
// every view without opening a browser, starting a server or scheduling frames.
function svgTarget(){
 const svg={style:{},children:[{},{},{}],setAttribute(){},addEventListener(){}}
 return {firstElementChild:svg,content:()=>svg.children.slice(1).map(g=>g.innerHTML).join('')}
}
test('选一、选三示例与控件边界下各视图、记录列和阻止原因一致',()=>{
 assert.equal(tasks.length,10)
 for(let n=1;n<=10;n++){
  const t=task(n)
  assert.equal(t.id,t.lab)
  assert.ok(t.examples.length>=2)
  const fields=Object.keys(rows(t,t.initial))
  const el=svgTarget()
  let s=t.initial
  const mounted=t.mount(el,()=>{},()=>s)
  const check=state=>{
   s=state
   const row=rows(t,s)
   assert.deepEqual(Object.keys(row),fields)
   assert.doesNotMatch(Object.values(row).join(' '),/NaN|Infinity|undefined/)
   for(const v of t.views){
    mounted.update(s,v)
    const html=el.content()
    assert.ok(html.length>200,t.id+' '+v)
    assert.doesNotMatch(html,/NaN|Infinity|undefined|(?:height|width|rx|ry)="-/)
   }
  }
  for(const [name,p,block=false] of t.examples){
   const state=patch(t,{...t.initial,...p})
   assert.equal(!!t.block?.(state),block,t.id+' '+name)
   check(state)
  }
  for(const c of t.controls(t.initial)){
   if(c.type==='button'){
    if(!c.disabled)c.action(t.initial,p=>check({...patch(t,p),play:false}))
    continue
   }
   assert.ok(c.key in t.initial)
   for(const v of states(c))check(patch(t,{[c.key]:v}))
  }
 }
})

test('摆球、质点、末针、标线、活塞和衰变图上的拖动都落在可用范围内',t=>{
 const original=globalThis.DOMPoint
 t.after(()=>{if(original)globalThis.DOMPoint=original;else delete globalThis.DOMPoint})
 globalThis.DOMPoint=class{
  constructor(x,y){this.x=x;this.y=y}
  matrixTransform(){return this}
 }
 for(const [n,key,dx,dy,target,value] of [
  [2,'bob',0,-60,'length',60], [3,'point',1000,0,'x',8], [4,'pin',44,0,'error',5],
  [5,'start',999,0,'start',1], [5,'finish',-999,0,'finish',-1],
  [7,'handle',-500,0,'volume',20], [8,'piston',0,46,'vol',3], [10,'time',317,0,'t',6]
 ]){
  const lab=task(n),el=svgTarget(),svg=el.firstElementChild
  let s=lab.initial
  svg.getScreenCTM=()=>({inverse(){}})
  svg.setPointerCapture=()=>{}
  const mounted=lab.mount(el,p=>{s=patch(lab,p,s)},()=>s)
  mounted.update(s,lab.views[0])
  assert.ok(el.content().includes('data-drag="'+key+'"'))
  svg.onpointerdown({button:0,pointerId:1,clientX:0,clientY:0,preventDefault(){},target:{closest:()=>({dataset:{drag:key}})}})
  svg.onpointermove({pointerId:1,clientX:dx,clientY:dy})
  svg.onpointerup({pointerId:1})
  assert.equal(s[target],value,key)
 }
})

test('W01 弹性碰撞守恒动能，粘连共速，均守恒带方向的总动量',()=>{
 for(const a of [.5,1,1.5,2])for(const b of [.5,1,1.5,2])
 for(const u of [.5,1.3,2.5])for(const v of [0,-.8,-1.5])for(const e of [0,1]){
  const c=collision({a,b,u,v,e,t:0})
  near(c.after,a*u+b*v)
  near(c.B-c.A,e*(u-v))
  near(c.loss,e?0:.5*a*b*(u-v)**2/(a+b))
 }
 const t=task(1)
 assert.equal(rows(t,patch(t,{t:1.2}))['末速度 A / B'],'0 / 1.5 m/s')
 assert.equal(patch(t,{a:2},{...t.initial,t:1.2,play:true}).play,false)
})
test('W02 单摆计时覆盖不同重力和摆长，未计满时不能报告 g',()=>{
 const t=task(2)
 for(const g of [9.8,1.62])for(const length of [40,80,100])for(const n of [5,10,20]){
  const s=patch(t,{g,length,n})
  const end=period(s)*n
  const early=patch(t,{t:end-.01},s)
  assert.ok(t.block(early))
  assert.equal(rows(t,early)['测得 g'],'—')
  const done=patch(t,{t:end},s)
  assert.equal(t.block(done),'')
  near(parseFloat(rows(t,done)['测得 g']),g,.025)
  near(period(s)**2/length,Math.PI**2/(25*g))
 }
})
test('W03 同相点相距一个波长，经过四分之一周期波形沿所选方向移动',()=>{
 for(const dir of [1,-1])for(const f of [.5,1,1.7,2]){
  const s=patch(task(3),{f,dir,speed:2.6}),L=s.speed/f
  near(displacement(s,s.x+L,0),displacement(s,s.x,0))
  near(displacement(s,s.x+dir*L/4,1/(4*f)),displacement(s,s.x,0))
  near(displacement(s,0,1/(4*f)),s.amp)
 }
})
test('W04 折射角相对法线，读到 0.1 度后反算折射率，偏针需对齐',()=>{
 for(const index of [1.5,1.7])for(let angle=15;angle<=65;angle++){
  const p=plate({index,angle})
  assert.ok(p.r<p.i)
  near(Math.sin(p.i),index*Math.sin(p.r))
  near(p.n,index,.011)
 }
 const t=task(4)
 assert.ok(t.block(patch(t,{error:-.5})))
})
test('W05 测微读数反算波长，标线不能逆序或重合',()=>{
 const t=task(5)
 for(const lambda of [405,470,530,590,650])for(const d of [.4,.5,.6])for(const L of [.8,1.2,1.5]){
  const p=fringe({...t.initial,lambda,d,L})
  near(p.pitch,lambda*1e-9*L/(d*1e-3)*1000)
  near(p.estimate,lambda,2)
 }
 for(const p of [{start:3},{finish:-3},{finish:-2}])assert.ok(fringe(patch(t,p)).count>0)
 assert.equal(rows(t,patch(t,{single:true}))['波长 / 中央宽'],'3.90 mm')
})
test('W06 油膜使用一滴中的纯油酸，格心法面积估计为纳米量级',()=>{
 const t=task(6)
 assert.equal(film(patch(t,{spread:false})).size,null)
 for(const drops of [35,50,70])for(const dilution of [200,300,400,600])for(const cell of [1,2]){
  const a=film({drops,dilution,cell,spread:true})
  near(a.volume*drops*dilution,1)
  near(a.cells.length*cell**2,a.area)
  near(a.size,2,.35)
 }
})
test('W07 等温时绝对压强与体积成反比，偏离控温条件时阻止记录',()=>{
 const t=task(7)
 for(let volume=20;volume<=80;volume++)for(const temp of [270,300,330]){
  const s=patch(t,{temp,volume})
  near(gas(s).pressure*volume/temp,4000/300)
  assert.equal(!!t.block(s),temp!==300)
 }
})
test('W08 以外界对气体做功为正，四种过程满足能量守恒及各自约束',()=>{
 for(const mode of ['fixed','insulated','isobaric','isothermal'])for(const vol of [2,3,4.5])for(const temp of [200,300,450]){
  const p=thermo({mode,vol,temp})
  near(p.q+p.w,p.u)
  near(p.p*p.V,p.T)
  if(mode==='fixed')near(p.w,0)
  if(mode==='insulated'){near(p.q,0);near(p.p*p.V**(5/3),100*3**(5/3))}
  if(mode==='isobaric')near(p.w,100*(3-vol))
  if(mode==='isothermal'){near(p.u,0);near(p.q,300*Math.log(vol/3))}
 }
})
test('W09 低频强光、弱光逸出、反压遏止和未照射状态彼此可区分',()=>{
 const s=task(9).initial
 assert.equal(photo({...s,intensity:0}).status,'未照射')
 assert.equal(photo({...s,freq:4,intensity:5}).emits,false)
 const a=photo({...s,intensity:1})
 near(a.max,photo({...s,intensity:5}).max)
 assert.ok(a.passes)
 assert.equal(photo({...s,retard:a.max}).passes,false)
 assert.equal(photo({...s,retard:a.max}).emits,true)
 assert.equal(photo({...s,material:'Zn'}).emits,false)
})
test('W10 每多经过一个半衰期母核比例减半，核素决定实际时间',()=>{
 for(const [kind,half] of [['carbon',5730],['iodine',8.02],['phosphorus',14.3]])
 for(let t=0;t<=6;t++){
  const p=decay({kind,t})
  near(p.elapsed,t*half)
  assert.equal(p.count,128/2**t)
  near(decay({kind,t:t+.5}).remaining,p.remaining/Math.SQRT2)
 }
})
