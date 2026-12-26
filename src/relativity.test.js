import test from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import tasks,{lightClock} from './relativity.js'
const [clock]=tasks
const near=(a,b)=>assert(Math.abs(a-b)<1e-10,a+' ≠ '+b)

test('A02 参考系变换保持各段光速为 c，返回事件给出完整周期',()=>{
 const c=.299792458 // m/ns
 for(const beta of [0,.01,.6,.8,.96])for(const proper of [2,8,20]){
  const points=[0,25,50,75,100].map(t=>lightClock({beta,proper,t}))
  const [first,,reflection,,last]=points
  near(first.x,0)
  near(reflection.y,proper*c/2)
  near(last.y,0)
  near(last.x,beta*c*last.groundTime)
  near(last.groundTime/last.properTime,last.gamma)
  near(last.ratio*last.gamma,1)
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i]
   near(Math.hypot(b.x-a.x,b.y-a.y)/(b.groundTime-a.groundTime),c)
   near(Math.abs(b.y-a.y)/(b.properTime-a.properTime),c)
  }
 }
})

test('A02 速度为 0.6c，8 ns 的固有周期对应 10 ns，10 m 标尺对应 8 m',()=>{
 const z=lightClock({...clock.initial,t:100})
 near(z.groundTime,10)
 near(z.length,8)
 near(z.gamma,1.25)
})

test('A02 预设、光钟播放和长度图均生成有效图形',t=>{
 const dom=new JSDOM('<main></main>')
 const old=globalThis.cancelAnimationFrame
 globalThis.cancelAnimationFrame=()=>{}
 t.after(()=>{dom.window.close();if(old)globalThis.cancelAnimationFrame=old;else delete globalThis.cancelAnimationFrame})
 const el=dom.window.document.querySelector('main')
 let s=clock.initial
 const m=clock.mount(el,p=>{s=clock.normalize({...s,...p},p)},()=>s)
 for(const view of clock.views){
  for(const [,patch] of clock.examples){
   const args={...clock.initial,...patch}
   s=clock.normalize({...args},args)
   m.update(s,view)
   assert.doesNotMatch(el.innerHTML,/NaN|Infinity|undefined/)
   assert.equal(clock.readouts(s).length,5)
   assert.ok(el.querySelector('svg text'))
  }
 }
 s=clock.initial
 m.update(s,clock.views[0])
 const oldPoint=globalThis.DOMPoint
 t.after(()=>{if(oldPoint)globalThis.DOMPoint=oldPoint;else delete globalThis.DOMPoint})
 globalThis.DOMPoint=class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
 const svg=el.firstElementChild
 svg.setPointerCapture=()=>{}
 svg.getScreenCTM=()=>({inverse:()=>({})})
 const event={button:0,pointerId:1,clientX:461,clientY:293,target:svg.querySelector('[data-drag="event"]'),preventDefault(){}}
 svg.onpointerdown(event)
 svg.onpointermove({...event,clientX:590,clientY:121})
 svg.onpointerup(event)
 assert.equal(s.t,50)
 near(lightClock(s).groundTime,5)
 m.destroy()
})
