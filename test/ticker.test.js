import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Vector3} from 'three'
import {tape,tapeData} from '../src/hs-motion-linear.js'
import {components,makeTicker,membership} from '../src/ticker-detail.js'
import {amplitude,duration,stroke,transport,writingY} from '../src/ticker-motion.js'

const close=(actual,expected,epsilon=1e-7)=>
 assert.ok(Math.abs(actual-expected)<epsilon,actual+' ≠ '+expected)
const defaultRun=()=>transport('fast',50,tape.initial)

// Ignore transparent decals, contact shadows and the ink carried on the paper.
function solidBounds(part){
 const bounds=new Box3()
 part.traverseVisible(o=>{
  if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.isInstancedMesh)
    bounds.expandByObject(o,true)
 })
 assert.ok(!bounds.isEmpty(),part.name)
 return bounds
}

test('计时器每周期落针一次，提前读帧不会产生下一点，越界时间钳制在纸带两端',()=>{
 for(const hz of [25,50])for(const [kind,sign] of [['steady',0],['fast',1],['slow',-1]]){
   const run=transport(kind,hz,tape.initial)
   assert.equal(run.count,duration*hz)
   assert.equal(run.marks.length,run.count+1)
   assert.equal(Math.sign(run.a),sign)
   assert.deepEqual(stroke(run,-1),stroke(run,0))
   assert.deepEqual(stroke(run,duration+1),stroke(run,duration))
   close(run.marks[0],0)
   close(run.marks.at(-1),run.end)
   for(const [i,x] of run.marks.entries()){
     const contact=stroke(run,i/hz)
     assert.equal(contact.index,i)
     close(contact.rise,0)
     close(contact.travel,x)
     if(!i)continue
     assert.ok(x>run.marks[i-1])
     assert.equal(stroke(run,i/hz-1e-6).index,i-1)
     close(stroke(run,(i-.5)/hz).rise,2*amplitude)
     if(i>1)close(x-2*run.marks[i-1]+run.marks[i-2],run.a/hz**2)
   }
 }
})

test('50 Hz 的每五个间隔对应课堂纸带的一个计数周期，三维与二维测量一致',()=>{
 for(const v0 of [.3,.8])for(const a of [0,1,1.6]){
   const s={v0,a},run=transport(a?'fast':'steady',50,s)
   assert.equal(run.marks.length,41)
   for(let i=1;i<=7;i++){
     const z=tapeData(s,i),j=i*5
     close(run.marks[j],z.x)
     close(run.marks[j]-run.marks[j-5],z.left)
     close(run.marks[j+5]-run.marks[j],z.right)
     close((run.marks[j+5]-run.marks[j-5])/.2,z.v)
   }
 }
})

test('打点针的实际几何最低点吻合复写纸，落针时刻和纸带墨迹同步，回放可倒退',()=>{
 const model=makeTicker(),{parts}=model
 const ink=model.targets.find(o=>o.userData.piece==='tape'&&o.isInstancedMesh)
 assert.ok(ink)
 function dots(){
   assert.ok(ink.count>0&&ink.count<=ink.instanceMatrix.count)
   return Array.from({length:ink.count},(_,i)=>{
    const m=new Matrix4()
    ink.getMatrixAt(i,m)
    assert.ok(m.elements.every(Number.isFinite))
    return new Vector3().setFromMatrixPosition(m)
   })
 }
 for(const hz of [25,50])for(const kind of ['steady','fast','slow']){
   const run=transport(kind,hz,tape.initial),dt=1/hz
   model.update(run,0,0)
   const paper=solidBounds(parts.tape),carbon=solidBounds(parts.carbon)
   close(paper.max.y,carbon.min.y)
   close(carbon.max.y,writingY)
   for(const t of [0,dt/4,dt/2,dt-1e-6,dt,dt*2,duration,0]){
     const frame=model.update(run,t,0)
     const needle=solidBounds(parts.needle)
     close(needle.min.y,carbon.max.y+frame.rise,1e-5)
     const marks=dots()
     if(frame.index<=2)assert.equal(marks.length,frame.index+1)
     for(const [i,p] of marks.entries()){
       assert.ok(p.x>paper.min.x&&p.x<paper.max.x)
       assert.ok(p.z>=-1e-6&&p.z<=paper.max.z)
       if(i)assert.ok(p.z>marks[i-1].z)
     }
     const newest=marks[0]
     if(frame.instant*hz===frame.index){
       close(newest.z,0)
       assert.ok(newest.x>=needle.min.x&&newest.x<=needle.max.x)
       assert.ok(newest.x>=carbon.min.x&&newest.x<=carbon.max.x)
     }
     if(frame.index===2){
       const ratio=(run.marks[2]-run.marks[1])/(run.marks[1]-run.marks[0])
       close((marks[1].z-newest.z)/(marks[2].z-marks[1].z),ratio,1e-5)
     }
   }
 }
})

test('底座和重锤落在台面上，拆开后关键部件分离，反向装配恢复几何位置',()=>{
 const {parts,update}=makeTicker(),run=defaultRun()
 update(run,0,0)
 const bench=solidBounds(parts.bench)
 close(solidBounds(parts.base).min.y,bench.max.y)
 close(solidBounds(parts.weight).min.y,bench.max.y)
 const clamp=solidBounds(parts.clamp)
 assert.ok(clamp.max.y>solidBounds(parts.base).max.y&&clamp.min.y<bench.min.y)
 const transforms=()=>Object.values(parts).map(o=>o.matrixWorld.toArray())
 const rest=transforms(),snapshots=[]
 for(const open of [.25,.5,.75,1]){
   update(run,0,open)
   snapshots.push(transforms())
 }
 assert.notDeepEqual(snapshots.at(-1),rest)
 for(const [a,b] of [
  ['weight','bench'],['clamp','bench'],['clamp','base'],['strip','coil'],
  ['strip','core'],['needle','carbon'],['pin','carbon'],['carbon','tape']
 ]){
   assert.ok(!solidBounds(parts[a]).intersectsBox(solidBounds(parts[b])),a+' / '+b)
 }
 for(const [i,open] of [.75,.5,.25].entries()){
   update(run,0,open)
   assert.deepEqual(transforms(),snapshots[2-i])
 }
 update(run,0,0)
 assert.deepEqual(transforms(),rest)
 close(solidBounds(parts.needle).min.y,solidBounds(parts.carbon).max.y)
})

test('切换选中部件只点亮同组网格，取消选中后恢复原材质',()=>{
 const {targets,update}=makeTicker(),run=defaultRun()
 update(run,0,0)
 const neutral=targets.map(o=>o.material.emissive.clone())
 for(const {id} of components){
   update(run,0,0,0,'',id)
   assert.ok(targets.some(o=>o.userData.piece===id),id)
   for(const [i,o] of targets.entries()){
     const changed=!o.material.emissive.equals(neutral[i])
     assert.equal(changed,o.userData.piece===id,id+' → '+o.userData.piece)
   }
 }
 update(run,0,0)
 assert.ok(targets.every((o,i)=>o.material.emissive.equals(neutral[i])))
})

test('单独观察保留附属件，退出后恢复可见性和线圈包覆层',()=>{
 const {root,parts,update}=makeTicker(),run=defaultRun()
 update(run,0,0)
 const wrapper=[]
 parts.wrap.traverse(o=>{
   if(o.isMesh)wrapper.push({o,opacity:o.material.opacity,depth:o.material.depthWrite,shadow:o.castShadow})
 })
 assert.ok(wrapper.length)
 update(run,0,0,1)
 assert.equal(parts.wrap.visible,false)
 update(run,0,0,0)
 assert.equal(parts.wrap.visible,true)
 for(const {o,opacity,depth,shadow} of wrapper){
   close(o.material.opacity,opacity)
   assert.equal(o.material.depthWrite,depth)
   assert.equal(o.castShadow,shadow)
 }
 for(const {id} of components){
   update(run,0,0,0,id)
   for(const [key,group] of Object.entries(parts))
     assert.equal(group.visible,(membership[key]||key)===id,id+' / '+key)
   update(run,0,1,0,id)
   const visible=[]
   root.traverseVisible(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)visible.push(o.userData.piece)})
   assert.deepEqual(new Set(visible),new Set([id]))
   update(run,0,0)
   assert.ok(Object.values(parts).every(p=>p.visible))
 }
})

test('拆解时螺杆按螺距退出，铁芯让开后振片才抬起，纸带从导向架和垫板间退出',()=>{
 const {parts,update}=makeTicker(),run=defaultRun()
 const spindle=parts.clamp.getObjectByName('spindle')
 const anvil=parts.guides.getObjectByName('anvil')
 const guide=parts.guides.getObjectByName('outfeed-guide')
 update(run,.4,0)
 const stripLeft=solidBounds(parts.strip).min.x
 const coreRight=solidBounds(parts.core).max.x
 const surface=solidBounds(parts.tape)
 const origin=spindle.position.clone()
 const pad=new Vector3()
 let loosened=false,clear=false
 for(let i=0;i<=100;i++){
   update(run,.4,i/100)
   close(spindle.position.y-origin.y,.048*spindle.rotation.y/(2*Math.PI))
   if(spindle.position.y<origin.y-.05)loosened=true
   if(parts.clamp.position.x<-.01)assert.ok(loosened)
   if(coreRight+parts.core.position.x<stripLeft)clear=true
   if(parts.strip.position.y>0)assert.ok(clear)
   const paper=surface.max.y+parts.tape.position.y
   const arch=guide.getWorldPosition(pad).y
   const support=anvil.getWorldPosition(pad).y+.025
   assert.ok(paper<=arch+.275)
   assert.ok(paper-.02>=support-1e-6)
   if(parts.guides.position.x<-.06)assert.ok(arch>paper)
 }
 assert.ok(loosened&&clear)
 update(run,.4,0)
 close(spindle.position.distanceTo(origin),0)
 close(spindle.rotation.y,0)
})
