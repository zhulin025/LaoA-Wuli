import test from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM} from 'jsdom'
import electric,{transformer,oscillation,detector} from './hs-electric.js'
import {electro,rc,wire,meter,source} from './hs-electric-dc.js'
import {flux,ampere,orbit,lenz,rod} from './hs-electric-magnetic.js'

const state=(index,patch={})=>({...electric[index-1].initial,...patch})
const close=(x,v)=>assert.ok(Math.abs(x-v)<1e-8, [x,v].join(' ≠ '))
test('高中电学 • 电场叠加与 RC 充放电',()=>{
 const same=electro(state(1,{sign:1,x:0,y:0})),opposite=electro(state(1,{sign:-1,x:0,y:0}))
 close(same.strength,0)
 close(opposite.potential,0)
 close(opposite.ex,2*9*3/.16**2)
 assert.equal(electro(state(1,{x:-16,y:0})),null)
 const s=state(2,{t:.94}),a=rc(s),b=rc({...s,charge:false})
 close(a.u+b.u,6)
 close(a.i+b.i,0)
 close(b.u,6/Math.E)
 close(a.q,470*a.u)
})
test('高中电学 • 电阻率、欧姆挡、负载线',()=>{
 const s=state(3)
 const a=wire(s)
 close(a.r,wire({...s,d:s.d/2}).r/4)
 close(a.r,wire({...s,l:s.l/2}).r*2)
 close(a.area*s.u/a.i/(s.l/100),.49)
 const ohm=state(4,{mode:'r',object:'r',r:150})
 assert.ok(meter(ohm).issue)
 close(meter({...ohm,zero:true}).f,.5)
 assert.ok(meter(state(4,{mode:'i',object:'i',r:50})).issue)
 for(const load of [1,3,5,11]){
  const b=state(5,{load}),d=source(b)
  close(d.u+d.i*b.r,b.e)
  close(d.i*b.load,d.u)
 }
})
test('高中电学 • 磁通量、安培力与带电粒子轨迹',()=>{
 close(flux(state(6,{a:0})),1.2)
 close(flux(state(6,{a:90})),0)
 close(flux(state(6,{a:180})),-1.2)
 close(ampere(state(7,{a:90})),-.3)
 close(ampere(state(7,{a:0})),0)
 const a=orbit(state(8)),b=orbit(state(8,{q:-1,v:3}))
 assert.notEqual(a.ccw,b.ccw)
 close(a.r,2*b.r)
 close(a.period,b.period)
 close(2*Math.PI*a.r/100/(a.period*1e-9),6e5)
})
test('高中电学 • 感应方向、回路功率与变压比',()=>{
 for(const north of [true,false])for(const speed of [-1,0,1]){
  const a=lenz({north,speed})
  if(!speed)assert.equal(a.sign,0)
  else assert.equal(a.pole==='N',north===(speed>0))
 }
 const open=rod(state(10,{closed:false})),closed=rod(state(10))
 close(open.current,0);close(open.emf,.8)
 close(closed.power,.32)
 close(closed.current,-rod(state(10,{out:true})).current)
 for(const n2 of [100,200,400]){
  const s=state(11,{n2}),a=transformer(s)
  close(a.u/s.u,n2/s.n1)
  close(a.primary*s.u,a.power)
 }
})
test('高中电学 • LC 能量守恒和光控比较器边界',()=>{
 const s=state(12),period=oscillation(s).period
 for(let j=0;j<=100;j++){
   const a=oscillation({...s,t:period*j/100})
   close(a.we+a.wm,125)
 }
 close(oscillation({...s,t:period/4}).u,0)
 close(oscillation({...s,t:period/2}).u,-s.u)
 assert.equal(detector(state(13,{lux:99})).lit,true)
 assert.equal(detector(state(13,{lux:100})).lit,false)
})
test('高中电学 • 所有预设及视图均可在 Node DOM 挂载和卸载',()=>{
 const dom=new JSDOM('<div></div>')
 const host=dom.window.document.querySelector('div')
 const prev=globalThis.cancelAnimationFrame
 globalThis.cancelAnimationFrame=()=>{}
 try{
  for(const task of electric){
    assert.equal(task.id,task.lab)
    assert.ok(task.examples.length>=2)
    let s={...task.initial}
    const model=task.mount(host,()=>{},()=>s)
    const names=task.readouts(s).map(([k])=>k)
    for(const [name,p,blocked=false] of [['初始',{}],...task.examples]){
      const patch={...task.initial,...p}
      s=task.normalize?.({...patch},patch)??patch
      assert.equal(Boolean(task.block?.(s)),blocked,task.id+name)
      assert.deepEqual(task.readouts(s).map(([k])=>k),names)
      assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(task.readouts(s))))
      for(const v of task.views){
        model.update(s,v)
        assert.ok(host.querySelector('svg path, svg rect'))
        assert.ok(!/NaN|undefined|Infinity/.test(host.innerHTML),task.id+name+v)
      }
    }
    model.destroy()
    assert.equal(host.childElementCount,0)
  }
 } finally {
   if(prev)globalThis.cancelAnimationFrame=prev
   else delete globalThis.cancelAnimationFrame
   dom.window.close()
 }
})
