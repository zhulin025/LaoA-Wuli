import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Box3} from 'three'
import {studioKit} from '../src/studio-kit.js'
import rigs from '../src/rigs.js'
import {components,makeTicker} from '../src/ticker-detail.js'
import {transport} from '../src/ticker-motion.js'
import {openTicker} from '../src/ticker-viewer.js'

// Simulate a WebGL-capable environment at module evaluation time. Only the
// canvas lettering is stubbed. Geometry, transforms and gestures are real.
globalThis.WebGL2RenderingContext=class{}
const {tasks}=await import('../src/catalog.js')
const {examples,loadExample}=await import('../src/examples.js')
const noop=()=>{}
const gradient=()=>({addColorStop:noop})
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}

test('全部实验在支持 WebGL 的设备上均以三维视图开始',()=>{
 assert.equal(tasks.filter(t=>!t.extension).length,60)
 for(const task of tasks){
   assert.equal(task.views[0],'三维实物',task.id)
   assert.ok(task.views.length>1,task.id)
   assert.equal(task.views.filter(v=>v==='三维实物').length,1,task.id)
 }
})

function* variants(t){
 yield t.initial
 for(const [i] of examples[t.id].entries())yield loadExample(t,i)
 for(const c of t.controls(t.initial)){
   const choices=c.type==='select'?c.options.map(a=>a[0]):c.type==='toggle'?[!t.initial[c.key]]:c.type==='range'?[c.min,c.max]:[]
   for(const v of choices){
     const p={[c.key]:v},s={...t.initial,...p}
     yield t.normalize?.(s,p)??s
   }
 }
}

test('三维模型的预设和控件极值生成有效网格、立体部件及交互目标',()=>{
 assert.deepEqual(Object.keys(rigs).sort(),tasks.map(t=>t.id).sort())
 assert.equal(Object.values(rigs).filter(r=>r.draw).length,tasks.length-7)
 const visited=new WeakSet()
 for(const [id,rig] of Object.entries(rigs)){
   if(!rig.draw)continue
   const t=tasks.find(t=>t.id===id),root=new Group(),scene=studioKit(root,noop)
   for(const s of variants(t)){
     scene.paint(rig,s,1.25,false)
     root.updateMatrixWorld()
     assert.ok(scene.touch.length>0,id)
     let solids=0
     for(const o of root.children){
       if(!o.visible)continue
       assert.ok(o.matrixWorld.elements.every(Number.isFinite),id+' transform')
       const g=o.geometry
       if(!visited.has(g)){
         assert.ok(g.attributes.position.array.every(Number.isFinite),id+' geometry')
         visited.add(g)
       }
       if(o.isMesh&&o.material.isMeshStandardMaterial)solids++
     }
     assert.ok(solids>=1,id)
   }
   scene.dispose()
   assert.equal(root.children.length,0)
 }
})
test('结构特写、复位和三维交互保持状态一致',()=>{
 for(const [id,rig] of Object.entries(rigs)){
   if(!rig.drawDetail)continue
   const task=tasks.find(t=>t.id===id),root=new Group(),scene=studioKit(root,noop)
   assert.ok(rig.detail)
   const s=structuredClone(task.initial)
   for(const draw of [rig.draw,rig.drawDetail,rig.draw].filter(Boolean)){
     scene.paint({draw},s,5.9,false)
     root.updateMatrixWorld()
     const dims=new Box3().setFromObject(root).getSize(new Vector3())
     assert.ok(dims.toArray().every(v=>Number.isFinite(v)&&v>.1),id)
     assert.deepEqual(s,task.initial,id)
   }
   scene.dispose()
 }
})
test('M01 从计时器结构返回课堂纸带后，所选计数点、读数和三维位置不变',()=>{
 const task=tasks.find(t=>t.id==='M01'),rig=rigs.M01
 const state={...task.initial,i:6}
 const root=new Group(),bench=studioKit(root,noop)
 function snapshot(){
   bench.paint(rig,state,0,false)
   root.updateMatrixWorld()
   return [task.readouts(state),root.children.filter(o=>o.visible).map(o=>o.matrixWorld.toArray())]
 }
 const initial=snapshot(),scene=rig.instrument(),run=transport('fast',50,state)
 for(const open of [0,1,0]){
   scene.update(run,state.i/10,open)
   const size=new Box3().setFromObject(scene.root).getSize(new Vector3())
   assert.ok(size.toArray().every(v=>Number.isFinite(v)&&v>.1))
 }
 assert.equal(state.i,6)
 assert.deepEqual(snapshot(),initial)
 bench.dispose()
})
test('手势可直接改动纸带编号、弹簧负载、遮光片宽度和电磁铁高度',()=>{
 for(const [id,key,dx,dy,expected] of [['M01','i',99,0,7],['M02','mass',0,-.49,250],['M09','width',.675,0,150],['M10','h',0,.432,1.4]]){
   const task=tasks.find(t=>t.id===id),scene=studioKit(new Group(),noop)
   const s=task.initial
   scene.paint(rigs[id],s,0,false)
   const ok=scene.touch.some(o=>o.userData.action.fn(s,dx,dy,false)?.[key]===expected)
   assert.ok(ok,id)
   scene.dispose()
 }
})

// The timer keeps a real mesh hierarchy between frames. Exercise the same
// presets, control limits, visibility and reset checks on its own renderer.
function verifyTickerRig(t,rig,verified){
 assert.ok(rig.detail&&rig.detailHint)
 assert.equal(rig.viewer,openTicker)
 assert.equal(rig.instrument,makeTicker)
 const scene=rig.instrument(),ids=new Set(components.map(c=>c.id))
 assert.equal(ids.size,components.length)
 assert.equal(new Set(components.map(c=>c.name)).size,ids.size)
 assert.ok(ids.size>1)
 for(const c of components)assert.ok(c.name&&c.note&&c.offset.every(Number.isFinite),c.id)
 assert.deepEqual(new Set(scene.targets.map(o=>o.userData.piece)),ids)
 for(const s of variants(t)){
   const initial=structuredClone(s)
   const run=transport(s.a?'fast':'steady',50,s)
   let assembled
   for(const open of [0,.5,1,0]){
     const frame=scene.update(run,s.i/10,open)
     assert.equal(frame.index,s.i*5)
     const visible=new Set()
     scene.root.traverseVisible(o=>{
       assert.ok(o.matrixWorld.elements.every(Number.isFinite),'M01 transform')
       if(!o.isMesh)return
       if(o.material.isMeshStandardMaterial)visible.add(o.userData.piece)
       if(verified.has(o.geometry))return
       assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),'M01 coordinates')
       verified.add(o.geometry)
     })
     assert.deepEqual(visible,ids)
     const anchors=components.map(c=>scene.anchor(c).toArray())
     assert.ok(anchors.flat().every(Number.isFinite))
     if(!assembled)assembled=anchors
     else if(open===0)assert.deepEqual(anchors,assembled)
     else if(open===1)assert.notDeepEqual(anchors,assembled)
   }
   assert.deepEqual(s,initial,'M01')
 }
}

test('每个实验均能展开、半开、合拢并选中部件，参数极值与示例保持有效',()=>{
 const verified=new WeakSet()
 for(const t of tasks){
   if(t.id==='M01'){
     verifyTickerRig(t,rigs[t.id],verified)
     continue
   }
   const rig=rigs[t.id],root=new Group(),scene=studioKit(root,noop)
   assert.ok(rig.detail&&rig.detailHint&&rig.drawDetail,t.id)
   const draw={draw:rig.drawDetail}
   for(const s of variants(t)){
     let expanded
     const current=structuredClone(s)
     for(const open of [1,.5,0]){
       scene.paint(draw,s,.43,false,open)
       root.updateMatrixWorld()
       if(s===t.initial&&open!==.5){
         const points=scene.parts.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial).map(o=>o.position.toArray())
         if(open)expanded=points
         else assert.notDeepEqual(points,expanded,t.id+' components must move')
       }
       const names=scene.groups.map(g=>g.name)
       assert.equal(new Set(names).size,names.length,t.id+' duplicate')
       assert.ok(names.length>1,t.id+' parts '+names.join(','))
       for(const g of scene.groups){
         const ctx=t.id+' '+g.name
         assert.ok(g.name&&g.note&&g.offset.every(Number.isFinite),ctx)
         assert.ok(g.objects.some(o=>o.isMesh&&o.visible),ctx+' geometry')
       }
       for(const o of root.children){
         if(!o.visible)continue
         assert.ok(o.matrixWorld.elements.every(Number.isFinite),t.id+' bounds')
         if(verified.has(o.geometry))continue
         assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),t.id+' coordinates')
         verified.add(o.geometry)
       }
     }
     assert.deepEqual(s,current,t.id)
   }
   scene.paint(draw,t.initial,0,false)
   for(const name of scene.groups.map(g=>g.name)){
     scene.paint(draw,t.initial,0,false,1,name)
     const part=scene.groups.find(g=>g.name===name)
     assert.ok(part.objects.some(o=>o.visible&&o.isMesh&&o.material.isMeshStandardMaterial),t.id+' selectable '+name)
   }
   scene.dispose()
 }
})
test('正向与反向定义的零件沿同一路径装配，选中状态不会污染其他零件',()=>{
 const scene=studioKit(new Group(),noop)
 const model={draw:k=>{
   k.lift('正向','移出',[2,0,0],()=>k.ball(1,0,0,.4,k.steel))
   k.part('反向','回装',[-2,0,0],()=>k.ball(3,1,0,.4,k.steel))
 }}
 for(const open of [0,.5,1,.25,0]){
   scene.paint(model,{},0,false,open,'正向')
   for(const o of scene.parts)assert.equal(o.position.x,1+2*open)
   assert.notEqual(scene.parts[0].material,scene.parts[1].material)
   scene.paint(model,{},0,false,open)
   assert.equal(scene.parts[0].material,scene.parts[1].material)
 }
 scene.dispose()
})
