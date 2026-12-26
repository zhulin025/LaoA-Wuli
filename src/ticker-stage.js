import * as T from 'three'
import {keyShadow} from './finishes.js'
import {makeTicker} from './ticker-detail.js'
import {clamp,smooth} from './ticker-motion.js'
import {contact} from './ticker-hardware.js'
import {enablePinch} from './pinch.js'

// Focal point, azimuth, elevation and the minimum field in each direction.
// Defining a field instead of a fixed distance also works in portrait mode.
const cameras={
 hero:[.682,-.17,0,23,28,13.49,7.8],
 explode:[.12,1.37,.29,19,24,18.67,11.9],
 coil:[-1.69,1.05,0,24,16,5.52,3.85],
 close:[1.73,.65,.1,12,16,6.17,3.85],
 top:[.903,0,.52,0,89.99,13.03,8.94],
 clamp:[-4.12,-.998,1.59,-43,6,5.92,5.18]
}
const rad=Math.PI/180
const sizes={posts:4.3,strip:8,core:4.74,base:12.6,magnet:3.6,needle:2.4,weight:2.61,carbon:3.48,guides:5.41,tape:10.3,clamp:4.72,coil:5.38,pin:1.44}
function dispose(scene){
 const objects=new Set()
 scene.traverse(o=>{
   if(o.geometry)objects.add(o.geometry)
   if(o.isInstancedMesh)objects.add(o)
   if(o.material){
     objects.add(o.material)
     for(const value of Object.values(o.material))if(value?.isTexture)objects.add(value)
   }
 })
 objects.forEach(obj=>obj.dispose())
}

// A photographic tent with black flags. The strips extend below eye level:
// a turned cylinder seen from above reflects the lower half of the room.
export function lighting(renderer){
 const width=512,height=256,data=new Float32Array(width*height*4)
 const boxes=[
   // Longitude, elevation, half extents and peak radiance.
   [-68,0,9,55,3.1],[37,1,5,57,4.7],[133,-6,10,63,2.86],
   [-131,-4,4.5,54,2.15],[-13,-2,1.8,50,2.28],[82,3,2.6,57,2.1],
   [-47,43,30,16,2.86],[159,29,38,6,4.4],[-145,52,18,13,2.24],
   [66,52,16,21,3.7],[4,12,22,6,3.3],[-109,30,16,15,1.42]
 ]
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const el=180*(j+.5)/height-90,lon=360*(i+.5)/width-180
   const sky=.047+.184*(1+Math.sin(el*rad))+.22*Math.exp(-Math.pow((el+72)/19,2))
   let light=0
   for(const [az,alt,w,h,power] of boxes){
     const u=Math.abs((lon-az+540)%360-180)/w,v=Math.abs(el-alt)/h
     if(u<1.1&&v<1.1)light+=power*clamp((1-Math.max(u,v)) * 10)*(.78+.22*Math.cos(u*3))
   }
   const k=(j*width+i)*4
   data[k]=sky*.74+light;data[k+1]=sky*.85+light;data[k+2]=sky+light*.978;data[k+3]=1
 }
 const hdr=new T.DataTexture(data,width,height,T.RGBAFormat,T.FloatType)
 hdr.mapping=T.EquirectangularReflectionMapping;hdr.needsUpdate=true
 const pm=new T.PMREMGenerator(renderer),env=pm.fromEquirectangular(hdr)
 hdr.dispose();pm.dispose()
 return env
}

// Short arrows point along the fixed field between the poles. Keep them
// separate from pickable geometry, and hide them during disassembly.
function directions(scene){
 const gap=new T.Group(),feed=new T.Group()
 const cyan=new T.MeshBasicMaterial({color:0x70efe3,toneMapped:false})
 const amber=new T.MeshBasicMaterial({color:0xffcb65,toneMapped:false,transparent:true,opacity:.88})
 const stems=amber.clone();stems.opacity=.56
 for(const x of [.238,.515,.792]){
   const arrow=new T.Mesh(new T.ConeGeometry(.032,.115,12),amber)
   arrow.rotation.x=Math.PI;arrow.position.set(x,.801,.355)
   const line=new T.Mesh(new T.CylinderGeometry(.004,.004,.23,8),stems)
   line.position.set(x,.962,.355);gap.add(arrow,line)
 }
 const head=new T.BufferGeometry()
 head.setAttribute('position',new T.Float32BufferAttribute([-.061,0,0,.061,0,0,0,0,.205],3))
 cyan.side=T.DoubleSide
 const tip=new T.Mesh(head,cyan)
 tip.position.z=.409
 const shaft=new T.Mesh(new T.CylinderGeometry(.006,.006,.83,8),cyan)
 shaft.rotation.x=Math.PI/2
 feed.add(tip,shaft);scene.add(gap,feed)
 return (s,frame)=>{
   const enabled=!s.solo&&!s.split
   gap.visible=enabled&&s.cam==='close'
   feed.visible=enabled&&['hero','top','close'].includes(s.cam)
   feed.position.set(3.044,.092,(s.cam==='close'?1.79:2.02)+.08*Math.sin(frame.travel*13))
 }
}

export function tickerStage(canvas,select,wake){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.toneMapping=T.NeutralToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.035,170)
 const env=lighting(renderer)
 scene.environment=env.texture;scene.environmentIntensity=.90
 const key=new T.DirectionalLight(0xfff7ea,2.33),rim=new T.DirectionalLight(0xd1ecff,.86)
 key.position.set(-5.2,10,4.88)
 rim.position.set(5,5,-6)
 keyShadow(renderer,key,[0,.1,0],9.65,2048,.008)
 scene.add(key,key.target,rim,new T.HemisphereLight(0xe9f4ff,0xc9c0b7,.38))
 const floor=new T.Mesh(new T.CylinderGeometry(17.4,17.4,.16,192),new T.MeshStandardMaterial({color:0x39454b,roughness:.88}))
 floor.position.y=-2.99;floor.receiveShadow=true;scene.add(floor)
 const shade=contact(scene,.9,-2.902,.04,21,11,.65)
 const model=makeTicker(),guide=directions(scene)
 scene.add(model.root)
 const focus=new T.Vector3(),ray=new T.Raycaster(),uv=new T.Vector2()
 let view=cameras.hero.slice(),from=view,to=view,ease=1,drag,zoom=1,goal=1,seed=1
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function frame(preset,piece='',snap=false){
   let next=cameras[preset]
   if(piece){
     const box=new T.Box3().setFromObject(model.parts[piece])
     const center=box.getCenter(new T.Vector3()),span=sizes[piece]
     next=[...center.toArray(),piece==='clamp'?-43:20,piece==='clamp'?7:piece==='tape'?72:22,span,span*.85]
   }
   from=view.slice();to=next.slice();seed=zoom;goal=1
   // Choose the short way around the vertical axis.
   from[3]=to[3]+T.MathUtils.euclideanModulo(from[3]-to[3]+180,360)-180
   ease=snap||reduce.matches?1:0
   if(ease){view=to.slice();zoom=1}
   wake()
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   camera.aspect=w/h
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(4350000/(w*h))))
   renderer.setSize(w,h,false)
   wake()
 }
 function render(s,dt){
   if(ease<1){
     ease=Math.min(1,ease+dt/.773)
     const k=smooth(ease)
     view=from.map((n,i)=>n+(to[i]-n)*k)
     zoom=seed+(goal-seed)*k
   }else{
     zoom+=(goal-zoom)*(reduce.matches?1:1-Math.exp(-17*dt))
     if(Math.abs(goal-zoom)<.0005)zoom=goal
   }
   const [x,y,z,yaw,pitch,w,h]=view
   const height=Math.max(w/camera.aspect,h)/zoom
   const distance=height*.5/Math.tan(camera.fov*rad*.5)
   focus.set(x,y,z)
   camera.position.setFromSphericalCoords(distance,(90-pitch)*rad,yaw*rad).add(focus)
   camera.lookAt(focus);camera.updateProjectionMatrix()
   const motion=model.update(s.run,s.time,s.open,s.cut,s.solo,s.selected)
   guide(s,motion)
   shade.visible=!s.solo;floor.visible=!s.solo&&pitch>-4
   renderer.render(scene,camera)
   return {motion,moving:ease<1||zoom!==goal}
 }
 function zoomBy(mult){ease=1;goal=clamp(goal*mult,.52,3.85);wake()}
 function pick(e){
   const bounds=canvas.getBoundingClientRect()
   uv.set((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2)
   ray.setFromCamera(uv,camera)
   const hit=ray.intersectObjects(model.targets,false).find(({object})=>{
     for(let o=object;o;o=o.parent)if(!o.visible)return false
     return true
   })
   select(hit?.object.userData.piece||'')
 }
 enablePinch(canvas,()=>drag=null,zoomBy)
 canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-160,160)*.00165))}
 canvas.onpointerdown=e=>{
   if(e.button!==0)return
   canvas.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,pose:view.slice(),moved:false}
 }
 canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<4)return
   drag.moved=true;ease=1
   view[3]=drag.pose[3]-dx*.31;view[4]=clamp(drag.pose[4]+dy*.302,-63,89.98)
   wake()
 }
 canvas.onpointerup=e=>{
   if(drag?.id===e.pointerId&&!drag.moved)pick(e)
   drag=null
 }
 canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null
 const observer=new ResizeObserver(resize)
 observer.observe(canvas);resize()
 return {render,frame,zoomBy,
   project:item=>model.anchor(item).project(camera),
   stats:()=>({...renderer.info.render}),
   destroy(){
     observer.disconnect();dispose(scene)
     key.shadow.dispose();env.dispose();renderer.dispose();renderer.forceContextLoss()
   }
 }
}
