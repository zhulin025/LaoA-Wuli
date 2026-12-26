import * as T from 'three'
import {makeBase} from './ticker-base.js'
import {makeCoil} from './ticker-coil.js'
import {makeMagnet} from './ticker-magnet.js'
import {metal,box,drum,contact} from './ticker-hardware.js'
import {writingX,writingY,armY,amplitude,stroke,assembly,interval} from './ticker-motion.js'

// Coordinates on the assembled mechanism, followed by the preferred screen
// offset for each callout in the disassembled view.
export const components=[
 ['posts','接线柱','红、黑接线柱连接低压交流电源，线圈中的电流方向周期性改变。',[-3.81,.85,.935],[-25,-57]],
 ['coil','电磁线圈','绝缘纸包覆着漆包铜线。交变电流产生交变磁场，使铁芯和振片反复磁化。',[-1.75,1.84,0],[12,-42]],
 ['strip','振片','弹性钢片一端固定，另一端带着打点针在磁极间上下振动。',[-.91,1.077,0],[0,-47]],
 ['magnet','永久磁铁','红、蓝两极之间有稳定磁场。振片的磁性随电流方向改变，受力方向也随之改变。',[.49,2,0],[17,-77]],
 ['needle','打点针','针尖下压复写纸，在移动的白纸带上留下墨点。一次完整振动对应一个打点周期。',[2.37,1.15,0],[37,-39]],
 ['carbon','复写纸片','圆形复写纸夹在针尖和纸带之间。针尖压下时，着色层把墨点转印到纸带上。',[3.46,.103,.49],[39,39]],
 ['guides','限位孔','两侧金属导向框限制纸带的横向摆动，使打点位置保持在同一直线上。',[1.9,.331,1.5],[-34,39]],
 ['tape','纸带','白纸带穿过前后两个限位孔。相邻点记录相同的时间间隔，点距反映这段时间内的平均速度。',[2.37,.08,2.37],[64,8]],
 ['pin','定位轴','定位轴穿过复写纸的中心，保证盘面平整。转动纸片可更换落针区域。',[3.265,.58,0],[24,-49]],
 ['clamp','固定夹','螺杆从桌面下方顶紧夹板，防止走纸时仪器跟着移动。',[-4.49,.21,1.63],[-38,-49]],
 ['weight','重锤','自由落体实验中可在纸带端连接重锤。当前样板用设定的运动演示走纸，重锤未悬挂。',[5.82,.51,-.5],[38,-46]],
 ['core','叠片铁芯','铁芯让磁通集中通过线圈。铁芯中间的狭槽给振片留出了运动空间。',[-3.195,1.06,.29],[-38,-48]],
 ['base','底座','刚性底座固定线圈、磁铁和纸带导向框，保持落针位置与走纸方向稳定。',[-1.87,.04,1.53],[-69,37]]
].map(([id,name,note,point,offset],i)=>({id,name,note,point,offset,n:i+1}))
export const membership={wrap:'coil',holder:'strip',bench:'base'}
function armature(){
 const strip=new T.Group(),needle=new T.Group()
 const steel=metal(0xbccad5,.87,.23),gold=metal(0xf1b94d,.85,.196)
 const start=-3.73,end=writingX+.086,width=.377
 const pivot=-3.39,L=writingX-pivot
 const geom=new T.BoxGeometry(end-start,.037,width,82,1,2)
 geom.translate((start+end)*.5,armY,0)
 const attr=geom.attributes.position,rest=attr.array.slice()
 strip.add(new T.Mesh(geom,steel.clone()))
 // Spring deflection of a slender cantilever: w(u)=w_tip u²(3−u)/2.
 const tipLength=armY-amplitude-writingY
 drum(needle,gold,0,.045,0,.119,.086,'y',.009)
 drum(needle,steel,0,.157,0,.081,.146,'y',.008)
 drum(needle,gold,0,-.035,0,.064,.042,'y',.005)
 drum(needle,steel,0,-tipLength*.494,0,.019,tipLength*.938,'y',.003)
 const point=new T.Mesh(new T.ConeGeometry(.019,tipLength*.037,32),steel)
 point.rotation.x=Math.PI;point.position.y=-tipLength*(1-.037/2)
 needle.add(point)
 const slit=metal(0x162430,.52,.29,'none')
 box(needle,slit,0,.231,0,.136,.003,.019).rotation.y=-.485
 const head=new T.Group();head.add(needle)
 let previous
 function flex(delta){
   if(previous===delta)return
   previous=delta
   for(let i=0;i<attr.count;i++){
     const u=Math.max(0,(rest[i*3]-pivot)/L)
     attr.setY(i,rest[i*3+1]+delta*u*u*(3-u)/2)
   }
   attr.needsUpdate=true;geom.computeVertexNormals()
   needle.position.set(writingX,armY+delta,0)
   needle.rotation.z=Math.atan(1.5*delta/L)
   // Keep contact at exactly the printing surface when the reed bends.
   needle.position.y-=tipLength*(1-Math.cos(needle.rotation.z))
 }
 flex(-amplitude)
 return {strip,needle:head,flex}
}
const startZ=-2.5,endZ=3.56
function paperHeight(z){
 const b=Math.max(0,-z-1.81),f=Math.max(0,z-2.09)
 return .065-.253*b*b-.153*f*f
}
function paper(){
 const carbon=new T.Group(),pin=new T.Group(),tape=new T.Group()
 const inox=metal(0xc5d1d4,.91,.218),dark=metal(0x252f38,.52,.31,'satin')
 const cx=3.265
 drum(pin,inox,cx,.274,0,.046,.548)
 drum(pin,dark,cx,.122,0,.147,.049)
 drum(pin,inox,cx,.518,0,.106,.056)
 drum(pin,dark,cx,.546,0,.079,.008,'y',.003)
 drum(pin,inox,cx,.551,0,.047,.009,'y',.002)
 const dye=metal(0x38354c,.104,.625,'paper')
 const disk=new T.Shape()
 disk.absarc(0,0,1.085,0,Math.PI*2,false)
 const bore=new T.Path()
 bore.absarc(0,0,.069,0,Math.PI*2,true);disk.holes.push(bore)
 const film=new T.Mesh(new T.ExtrudeGeometry(disk,{curveSegments:56,depth:.019,bevelEnabled:false}),dye)
 film.rotation.x=-Math.PI/2;film.position.set(cx,.075,0);carbon.add(film)
 contact(carbon,cx,.013,0,2.622,2.71,.3)
 const sheet=metal(0xfffae9,.018,.8,'paper')
 const tapeGeo=new T.BoxGeometry(.659,.02,endZ-startZ,1,1,120)
 const p=tapeGeo.attributes.position
 for(let i=0;i<p.count;i++){
   const z=p.getZ(i)+(endZ+startZ)*.5
   p.setXYZ(i,writingX+p.getX(i),p.getY(i)+paperHeight(z),z)
 }
 tapeGeo.computeVertexNormals()
 tape.add(new T.Mesh(tapeGeo,sheet))
 const ink=new T.InstancedMesh(new T.CircleGeometry(.023,24),metal(0x0e191f,.01,.8,'none'),41)
 ink.frustumCulled=false;ink.instanceMatrix.setUsage(T.DynamicDrawUsage)
 tape.add(ink)
 const place=new T.Object3D()
 function track(run,motion){
   let n=0
   for(let i=motion.index;i>=0;i--){
     const z=(motion.travel-run.marks[i])*27
     if(z>endZ-.025)break
     const slope=(paperHeight(z+.002)-paperHeight(z-.002))/.004
     place.position.set(writingX-.024+Math.sin(i*13)*.003,paperHeight(z)+.0106,z)
     place.rotation.x=-Math.PI/2-Math.atan(slope)
     place.scale.setScalar(1+.104*Math.sin(8.16*i))
     place.updateMatrix()
     ink.setMatrixAt(n++,place.matrix)
   }
   ink.count=n;ink.instanceMatrix.needsUpdate=true
 }
 return {carbon,pin,tape,track}
}
export function makeTicker(){
 const root=new T.Group()
 const {flex,...arm}=armature(),{track,...media}=paper()
 const parts={...makeBase(),...makeCoil(),...makeMagnet(),...arm,...media}
 const targets=[],surfaces=new Map()
 contact(parts.bench,0,-.597,0,13.48,6.32,.65)
 const weightShadow=contact(parts.bench,5.82,-.596,-.5,1.59,1.59,.59)
 const pinShadow=contact(parts.carbon,3.265,.097,0,.631,.63,.58)
 const windingShadow=contact(parts.base,-1.75,.004,0,4.87,3.12,.59)
 const hingeShadow=contact(parts.base,.49,.004,0,2.95,2.56,.41)
 const deckShadow=contact(parts.base,3.14,.004,0,3.06,3.05,.48)

 for(const [key,part] of Object.entries(parts)){
   const id=membership[key]||key
   part.name=key;root.add(part)
   part.traverse(o=>{
     if(!o.isMesh)return
     o.userData.piece=id
     if(o.material.isMeshStandardMaterial){
       o.castShadow=!o.material.transparent;o.receiveShadow=true
       if(key!=='bench')targets.push(o)
       if(!surfaces.has(o.material))surfaces.set(o.material,{id,c:o.material.emissive.clone()})
     }
   })
 }
 // Let the guide arches lift away first. The anvil sits below the
 // paper, so it must stay behind until the paper and arches are clear.
 const anvil=parts.guides.getObjectByName('anvil')
 const seat=anvil.position.clone(),spindle=parts.clamp.getObjectByName('spindle')
 const occlusion=[]
 for(const part of [parts.posts,parts.guides,parts.holder,parts.coil,parts.magnet,parts.carbon]){
   part.traverse(o=>{if(o.userData.shadow)occlusion.push([o,o.material.opacity])})
 }
 const sleeve=[]
 parts.wrap.traverse(o=>{if(o.material)sleeve.push({o,m:o.material,opacity:o.material.opacity,write:o.material.depthWrite})})
 const p=new T.Vector3(),highlight=new T.Color(.015,.049,.074)
 function update(run,time,open,cut=0,solo='',selected=''){
   const frame=stroke(run,time),delta=assembly(open)
   flex((frame.rise-amplitude)*(1-interval(open,0,.14)))
   track(run,frame)
   for(const [key,obj] of Object.entries(parts)){
     obj.position.fromArray(delta[key])
     obj.visible=!solo||(membership[key]||key)===solo
   }
   const turns=2.25*interval(open,0,.105)
   spindle.rotation.y=-turns*Math.PI*2
   spindle.position.y=-turns*.048
   anvil.position.copy(seat)
   anvil.position.y+=.097*interval(open,.73,1)-delta.guides[1]
   for(const [o,strength] of occlusion)o.material.opacity=strength*(1-interval(open,0,.24))
   weightShadow.material.opacity=.59*(1-interval(open,.32,.57))
   pinShadow.material.opacity=.58*(1-interval(open,.06,.27))
   windingShadow.material.opacity=.59*(1-interval(open,.17,.37))
   hingeShadow.material.opacity=.41*(1-interval(open,.04,.25))
   deckShadow.material.opacity=.48*(1-interval(open,.265,.59))
   const alpha=1-Math.max(cut,interval(open,0,.32))
   parts.wrap.visible=parts.wrap.visible&&alpha>.003
   for(const {m,opacity,write,o} of sleeve){
     m.transparent=true;m.opacity=opacity*alpha;m.depthWrite=write&&alpha>.99
     o.castShadow=alpha>.98&&write
   }
   for(const [m,{id,c}] of surfaces){
     m.emissive.copy(c)
     if(id===selected&&!solo)m.emissive.add(highlight)
   }
   root.updateMatrixWorld()
   return frame
 }
 function anchor(item,out=p){return out.fromArray(item.point).add(parts[item.id].position)}
 return {root,parts,targets,update,anchor}
}
