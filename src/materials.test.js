import assert from 'node:assert/strict'
import test from 'node:test'
import tasks, {conductivity} from './materials.js'

const [lab]=tasks
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10)

test('A01 单晶主轴与垂直方向不同，反向及同步旋转不改变热导率',()=>{
 for(let axis=0;axis<=180;axis+=5){
  const sample={...lab.initial,axis}
  near(conductivity(sample,axis),1.4)
  near(conductivity(sample,axis+90),.6)
  near(conductivity(sample,axis+45),1)
  for(let angle=0;angle<=180;angle++){
   const k=conductivity(sample,angle)
   near(k,conductivity(sample,angle+180))
   near(k,conductivity({...sample,axis:axis+30},angle+30))
   near(k+conductivity(sample,angle+90),2)
  }
 }
})

test('A01 无择优取向多晶和非晶样品的归一化热导率不随方向改变',()=>{
 for(const kind of ['poly','glass'])for(let angle=0;angle<=180;angle++){
  const s={...lab.initial,kind,angle}
  assert.equal(conductivity(s),1)
  assert.equal(Object.fromEntries(lab.readouts(s)).晶轴方向,'—')
  assert.equal(lab.controls(s).find(c=>c.key==='axis').disabled,true)
 }
})

test('A01 每个样例均能生成方向图与三种结构对照，晶界着色可关闭',()=>{
 const svg={style:{},children:[{},{},{}],setAttribute(){},addEventListener(){}}
 let state=lab.initial
 const model=lab.mount({firstElementChild:svg},()=>{},()=>state)
 for(const [,patch] of lab.examples)for(const v of lab.views)for(const boundaries of [true,false]){
  state={...lab.initial,...patch,boundaries}
  model.update(state,v)
  const rendered=svg.children[1].innerHTML
  assert.doesNotMatch(rendered,/undefined|Infinity|NaN/)
  if(v===lab.views[0])assert.match(rendered,/data-drag="direction"/)
  else for(const name of ['单晶','多晶','非晶体'])assert.ok(rendered.includes(name))
  if(v===lab.views[1]||state.kind==='poly')assert.equal(rendered.includes('#91acc3'),boundaries)
 }
})
