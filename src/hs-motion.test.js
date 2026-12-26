import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import tasks, { projectileState, projectileTime } from './hs-motion.js'
import { tapeData, intervalData } from './hs-motion-linear.js'
import { hooke, resultant, centripetal } from './hs-motion-forces.js'
import { energyData, orbitState, freeData } from './hs-motion-energy.js'
const task = id => tasks.find(t => t.id === id)
const near = (a,b,tol=1e-9)=>assert(Math.abs(a-b)<tol,a+' ≠ '+b)
function next(t,patch,s=t.initial){
 const merged={...s,...patch}
 return t.normalize?.(merged,patch) ?? merged
}

test('M01 至 M10 的预设、上下界、各视图的完整 SVG、记录格式和缩放复位',t=>{
 const dom = new JSDOM('<main></main>')
 t.after(()=>dom.window.close())
 const el=dom.window.document.querySelector('main')
 const old=globalThis.cancelAnimationFrame
 globalThis.cancelAnimationFrame=()=>{}
 t.after(()=>{if(old)globalThis.cancelAnimationFrame=old;else delete globalThis.cancelAnimationFrame})
 assert.deepEqual(tasks.map(t=>t.id), Array.from({length:10},(_,i)=>'M'+String(i+1).padStart(2,'0')))
 for(const task of tasks){
  assert.equal(task.id,task.lab)
  assert.match(task.lesson,/^B[12]\.[1-8]\.\d+$/)
  assert.ok(task.examples.length>=2)
  const columns=task.readouts(task.initial).map(r=>r[0])
  assert(columns.length>=2&&columns.length<=5)
  const cases=[['初始',{}],...task.examples]
  for(const edge of ['min','max']){
   const patch={}
   for(const c of task.controls(task.initial)){
    if(c.type==='range')patch[c.key]=c[edge]
    if(c.type==='toggle')patch[c.key]=edge==='min'
    if(c.type==='select')patch[c.key]=c.options.at(edge==='min'?0:-1)[0]
   }
   cases.push([edge,patch])
  }
  let s=task.initial
  const m=task.mount(el,patch=>{s=next(task,patch,s)},()=>s)
  for(const [name,p,blocked] of cases){
   const all={...task.initial,...p}
   s=next(task,all)
   if(task.examples.some(e=>e[0]===name))assert.equal(!!task.block?.(s),!!blocked,name)
   const row=task.readouts(s)
   assert.deepEqual(row.map(r=>r[0]),columns)
   assert.doesNotMatch(JSON.stringify(row),/undefined|NaN|Infinity/)
   for(const view of task.views){
    m.update(s,view)
    assert.doesNotMatch(el.innerHTML,/undefined|NaN|Infinity|(?:width|height|rx|ry)="-/,task.id+' '+name+' '+view)
    assert(el.querySelectorAll('svg text').length>0)
    assert.ok(task.hint(s,view))
    m.camera('in')
    assert.notEqual(el.firstElementChild.getAttribute('viewBox'),'0 0 900 440')
    m.reset()
    assert.equal(el.firstElementChild.getAttribute('viewBox'),'0 0 900 440')
   }
  }
  m.destroy()
  assert.equal(el.children.length,0)
 }
})
test('M01 由相邻三个计数点还原中间时刻速度与加速度',()=>{
 for(let i=1;i<=7;i++)for(const a of [0,.5,1.6])for(const v0 of [.3,.8]){
  const z=tapeData({i,v0,a})
  near(z.v,v0+i*a/10)
  near(z.a,a)
  near(z.right-z.left,a*.01)
 }
})
test('M02 弹力随伸长量变化，原长不计入伸长',()=>{
 for(let mass=0;mass<=300;mass+=25)for(const k of [20,30,50]){
  const z=hooke({mass,k})
  near(z.length-z.x,10)
  near(z.f,mass*.01)
  near(z.x*k/100,z.f)
 }
})
test('M03 合力的方向、余弦关系与反向平衡的退化情形',()=>{
 for(let angle=0;angle<=180;angle++)for(const a of [1,3,5])for(const b of [1,4,5]){
  const z=resultant({a,b,angle})
  near(z.f**2,a*a+b*b+2*a*b*Math.cos(angle*Math.PI/180))
  if(angle===180&&a===b){assert.equal(z.angle,null);assert.equal(z.f,0)}
  else assert(z.angle>=0&&z.angle<=angle+1e-10)
 }
 near(resultant({a:3,b:4,angle:90}).f,5)
})
test('M04 小车由静止通过 1 m 自动停表，改变实验参数后回到起点',()=>{
 const t=task('M04')
 for(const mass of [.2,.4,1])for(const force of [.2,.8,1.6]){
  const s=next(t,{mass,force,t:999})
  near(force*s.t**2/(2*mass),1)
  assert.equal(t.block(s),'')
  const reset=next(t,{force:1},s)
  assert.equal(reset.t,0)
  assert(t.block(reset))
 }
})
test('M05 同一落差的飞行时间与水平初速度无关，速度满足机械能守恒',()=>{
 for(const height of [.5,1.25,2])for(const speed of [1,3,5])for(const g of [9.8,10]){
  const s={height,speed,g}
  const end=projectileTime(s)
  for(const t of [0,end/2,end,10]){
   const z=projectileState({...s,t})
   near(z.vx,speed)
   near(z.x,speed*Math.min(t,end))
   near(z.vx**2+z.vy**2+2*g*z.y,speed**2+2*g*height)
   if(t>=end)near(z.y,0)
  }
 }
})
test('M06 角速度加倍的向心力为原来的四倍',()=>{
 const s=task('M06').initial
 const z=centripetal(s)
 near(centripetal({...s,w:s.w*2}).force,4*z.force)
 near(z.force,s.mass*z.v**2/s.r)
 near(z.period*z.v,2*Math.PI*s.r)
})
test('M07 近地速度、地球同步轨道和开普勒第三定律',()=>{
 const a=orbitState({h:200,t:0}),b=orbitState({h:35800,t:0})
 near(a.v,7.79,.02)
 near(b.period/3600,23.9345,.01)
 near((a.period/b.period)**2,(a.radius/b.radius)**3)
 near(b.a,b.v**2/b.radius*1000)
})
test('M08 逐点检验自由下落能量守恒以及阻力做功',()=>{
 for(let i=0;i<=24;i++)for(const loss of [0,.05,.1])for(const mass of [.1,.5]){
  const z=energyData({t:i/50,mass,loss})
  near(z.v,z.t*9.8*(1-loss))
  near(z.p-z.k,loss*mass*9.8*z.x)
 }
})
test('M09 正加速度时右侧割线的斜率从上方趋近切线斜率',()=>{
 for(const width of [5,50,200])for(const a of [0,1.2]){
  const s={v0:.8,a,width},z=intervalData(s)
  near(z.avg-z.v,.5*s.a*z.dt)
  near(z.v,.8)
  near(z.avg*z.dt,width/1000)
 }
})
test('M10 按仪器读数计算 g，计时结束才可记录',()=>{
 const t=task('M10')
 for(let i=6;i<=36;i++)for(const g of [9.8,9.81]){
  const h=i/20,s=next(t,{g,h,t:4}),z=freeData(s)
  near(z.ms,Math.round(1000*s.t)/1000)
  near(z.g,2*h/z.ms**2)
  near(z.g,g,.04)
  assert.equal(t.block(s),'')
  assert(t.block(next(t,{h:.5},s)))
 }
})

test('M04 至 M10 动画可暂停、继续、自动停止并从头重放',t=>{
 const dom=new JSDOM('<main></main>')
 t.after(()=>dom.window.close())
 const el=dom.window.document.querySelector('main')
 let time=0,nextFrame
 t.mock.method(performance,'now',()=>time)
 for(const [key,mock] of Object.entries({
  requestAnimationFrame:cb=>{nextFrame=cb;return 1},
  cancelAnimationFrame:()=>{nextFrame=null}
 })){
  const old=globalThis[key]
  globalThis[key]=mock
  t.after(()=>{if(old)globalThis[key]=old;else delete globalThis[key]})
 }
 for(const id of ['M04','M05','M06','M07','M08','M09','M10']){
  const t=task(id)
  let s={...t.initial,t:0}
  const set=p=>{s=next(t,p,s);bench.update(s,t.views[0])}
  const bench=t.mount(el,set,()=>s)
  const press=()=>t.controls(s).find(c=>c.type==='button').action(s,set)
  bench.update(s,t.views[0])
  press()
  assert(s.play,id)
  time+=325
  nextFrame()
  press()
  assert(!s.play&&s.t>0,id)
  press()
  time+=60000
  nextFrame()
  assert(!s.play&&s.t>0,id)
  assert(!t.block?.(s),id)
  press()
  assert(s.play&&s.t===0,id)
  bench.destroy()
  assert.equal(nextFrame,null)
 }
})

test('可拖动的器材把位移转换为受量程限制的读数',t=>{
 const dom=new JSDOM('<main></main>')
 t.after(()=>dom.window.close())
 const el=dom.window.document.querySelector('main')
 const old={DOMPoint:globalThis.DOMPoint,cancelAnimationFrame:globalThis.cancelAnimationFrame}
 globalThis.DOMPoint=class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
 globalThis.cancelAnimationFrame=()=>{}
 t.after(()=>{for(const [k,v] of Object.entries(old)){if(v)globalThis[k]=v;else delete globalThis[k]}})
 for(const [id,drag,dx,dy,key,expected] of [
  ['M01','point',990,0,'i',7],['M02','mass',0,20,'mass',200],['M03','a',39,0,'a',4],
  ['M06','ball',300,0,'r',.75],['M09','flag',35,0,'width',150],['M10','magnet',0,300,'h',.3]
 ]){
  const t=task(id)
  let s={...t.initial}
  const bench=t.mount(el,p=>{s=next(t,p,s)},()=>s)
  bench.update(s,t.views[0])
  const svg=el.firstElementChild
  svg.setPointerCapture=()=>{}
  svg.getScreenCTM=()=>({inverse:()=>({})})
  const event={pointerId:1,button:0,clientX:250,clientY:220,target:el.querySelector('[data-drag="'+drag+'"]'),preventDefault(){}}
  svg.onpointerdown(event)
  svg.onpointermove({...event,clientX:250+dx,clientY:220+dy})
  svg.onpointerup(event)
  assert.equal(s[key],expected,id)
  bench.destroy()
 }
})
