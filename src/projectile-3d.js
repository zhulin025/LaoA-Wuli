import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {softboxRoom,keyShadow,finish} from './finishes.js'
import {enablePinch} from './pinch.js'
import {projectileState} from './hs-motion-projectile.js'

const V=T.Vector3
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const name='三维实物'

// Both renderers use the same flight computation, with the bottom of each
// ball at y=0 on landing. Keep the flat view available on low-power devices.
export function withProjectile3D(task){
 if(typeof WebGL2RenderingContext==='undefined')return task
 return {...task,views:[name,...task.views],
   hint:(s,v)=>v===name&&!s.play?'拖动空白处旋转，点按发射器或小球开始与暂停':task.hint(s,v),
   mount(el,set,get){
     const holder=document.createElement('div')
     holder.className='bench';el.append(holder)
     const flat=task.mount(holder,set,get)
     let rig
     try{rig=build(el,set,get)}
     catch(error){console.warn('已切换为平抛侧视图',error);return {...flat,fallback:true}}
     let active
     return {
       camera:rig.camera,project(fn){flat.project(fn)},
       setRate(n){flat.setRate(n);rig.setRate(n)},
       reset(){flat.reset();rig.reset()},
       update(s,v,context){
         const three=v===name
         if(three&&active===false)flat.update({...s,play:false},task.views[0],context)
         holder.hidden=three
         rig.update(s,three)
         if(!three)flat.update(s,v,context)
         active=three
       },
       destroy(){flat.destroy();rig.destroy();holder.remove()}
     }
   }
 }
}
function build(el,set,get){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.toneMapping=T.NeutralToneMapping
 renderer.setPixelRatio(Math.min(2,Math.max(devicePixelRatio||1,1.35)))
 const canvas=renderer.domElement
 canvas.className='bench';canvas.style.cursor='grab'
 canvas.setAttribute('aria-label','平抛运动与自由落体对照实验，点击发射器开始或暂停')
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,2,-2,.01,50)
 const pm=new T.PMREMGenerator(renderer),room=softboxRoom()
 const env=pm.fromScene(room,.04)
 scene.environment=env.texture;scene.environmentIntensity=.95
 pm.dispose();room.dispose()
 const sun=new T.DirectionalLight(0xfff5e3,2.2)
 sun.position.set(-3,6,2)
 const rim=new T.DirectionalLight(0xaacaff,2.5);rim.position.set(4,3,-2)
 keyShadow(renderer,sun,[1.25,.65,0],3.2,1024,.006)
 const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({color:0x395578,opacity:.14,depthWrite:false}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.22;floor.receiveShadow=true
 scene.add(sun,sun.target,floor,rim,new T.HemisphereLight(0xe6f6ff,0xb0c4dd,1.05))
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
 const material=(color,metalness=.4,roughness=.25)=>finish({color,metalness,roughness})
 const ink=material(0x182639),slate=material(0x495872),steel=material(0xb1bccb,.84,.25),al=material(0xe6edf7,.9,.15)
 const blue=material(0x0066ee,.35,.16),gold=material(0xff9c18,.35,.19)
 const paint=(color,options={})=>new T.MeshBasicMaterial({color,...options})
 function mesh(p,geometry,material,x,y,z){
    const a=new T.Mesh(geometry,material);a.position.set(x,y,z);a.castShadow=a.receiveShadow=!!material.isMeshStandardMaterial&&!material.transparent;p.add(a);return a
 }
 const block=(p,x,y,z,w,h,d,m,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 function rod(p,x,y,z,r,h,m,axis='y'){
    const a=mesh(p,new T.CylinderGeometry(r,r,h,36),m,x,y,z)
    if(axis==='x')a.rotation.z=Math.PI/2
    if(axis==='z')a.rotation.x=Math.PI/2
    return a
 }
 function texture(w,h,paint){
    const sheet=document.createElement('canvas')
    sheet.width=w;sheet.height=h
    paint(sheet.getContext('2d'),w,h)
    const tex=new T.CanvasTexture(sheet)
    tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    tex.colorSpace=T.SRGBColorSpace
    return tex
 }
 const soft=texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#203754b8');g.addColorStop(.5,'#2845684d');g.addColorStop(1,'#28456800')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function shade(x,y,z,w,h){
   const a=mesh(scene,new T.PlaneGeometry(w,h),paint(0xffffff,{map:soft,transparent:true,depthWrite:false}),x,y,z)
   a.rotation.x=-Math.PI/2;return a
 }
 shade(1.28,-.215,0,5.75,1.52)
 for(const x of [-.52,3.18]){
   block(scene,x,-.155,0,.24,.075,.8,ink,.028)
   for(const z of [-.29,.29])rod(scene,x,-.196,z,.079,.038,slate)
   shade(x,-.212,0,.75,1.26)
 }
 block(scene,1.32,-.07,0,4.2,.134,.63,slate,.036)
 block(scene,1.32,-.012,0,4.16,.022,.6,steel,.009)
 block(scene,1.32,0,0,4.11,.008,.49,ink,.003)
 const rule=texture(4096,124,(c,w,h)=>{
    c.fillStyle='#f3f8ff';c.fillRect(0,0,w,h)
    c.textAlign='center';c.font='bold 55px Arial';c.fillStyle='#2d4564'
    for(let i=0;i<=330;i++){
      const x=w*(i+5)/340
      c.fillRect(x,0,i%5===0?3:1.8,i%10===0?50:i%5===0?36:20)
      if(i%20===0)c.fillText(i,x,109)
    }
    c.fillText('cm',w-55,109)
 })
 mesh(scene,new T.PlaneGeometry(3.40,.103),paint(0xffffff,{map:rule}),1.65,-.072,.316)
 const post=group(scene,-.478,.01,0)
 block(post,0,.03,0,.48,.081,.55,ink,.02)
 block(post,0,.09,0,.37,.06,.41,steel,.02)
 for(const dx of [-.118,.118]){
   rod(post,dx,1.16,0,.025,2.12,al)
   for(const h of [.16,2.19])rod(post,dx,h,0,.046,.093,ink)
 }
 block(post,0,2.24,0,.343,.089,.127,slate,.023)
 const ruler=texture(128,2048,(c,w,h)=>{
   c.fillStyle='#f7faff';c.fillRect(0,0,w,h)
   c.font='bold 49px Arial';c.textAlign='right';c.fillStyle='#213952'
   for(let i=0;i<=200;i++){
     c.fillRect(w-(i%10===0?48:23),h-10*(i+2),48,i%5?1.5:3)
     if(i%20===0)c.fillText(i,74,h-i*10-5)
   }
 })
 mesh(post,new T.PlaneGeometry(.12,2.048),paint(0xffffff,{map:ruler}),0,1.055,.033)
 const launcher=group(scene)
 block(launcher,-.48,0,0,.48,.259,.455,ink,.042)
 block(launcher,-.482,0,0,.484,.192,.47,blue,.042)
 for(const x of [-.639,-.325]){
   rod(launcher,x,0,.236,.025,.016,al,'z')
   for(const angle of [-.45,1.12])block(launcher,x,0,.245,.032,.005,.002,slate).rotation.z=angle
 }
 // A sprung trigger and grooved collars make the two release mechanisms
 // recognisable at the same viewing angle as the exploded view.
 rod(launcher,-.482,.136,.134,.066,.022,al)
 const button=rod(launcher,-.482,.166,.134,.051,.044,material(0xe9482a,.16,.22))
 const pulse=material(0x195051,.12,.21)
 rod(launcher,-.482,.134,-.138,.044,.019,pulse)
 for(let j=0;j<5;j++)block(launcher,-.597,.135,-.064+j*.039,.065,.011,.014,slate,.004)
 const display=texture(256,124,(c,w,h)=>{
   c.fillStyle='#10203d';c.fillRect(0,0,w,h)
   c.fillStyle='#b9ecff';c.beginPath();c.moveTo(100,22);c.lineTo(100,102);c.lineTo(176,62);c.fill()
 })
 mesh(launcher,new T.PlaneGeometry(.176,.09),paint(0xffffff,{map:display}),-.48,0,.237)
 // Two parallel release positions. No launch rail crosses the free-falling sphere.
 for(const z of [-.116,.116]){
    rod(launcher,-.199,0,z,.079,.238,steel,'x')
    for(let i=0;i<4;i++)rod(launcher,-.214+i*.024,0,z,.081,.009,i?slate:al,'x')
    rod(launcher,-.084,0,z,.089,.034,slate,'x')
    rod(launcher,-.064,0,z,.057,.011,al,'x')
 }
 const ball=(m,z)=>mesh(scene,new T.SphereGeometry(.058,48,32),m,0,0,z)
 const throwBall=ball(blue,.116),dropBall=ball(gold,-.116)
 const shadows=[shade(0,.006,.116,.28,.19),shade(0,.006,-.116,.28,.19)]
 const trace=group(scene)
 const guide=(points,color,dashed=false)=>{
   const m=dashed?new T.LineDashedMaterial({color,dashSize:.04,gapSize:.024}):new T.LineBasicMaterial({color})
   const l=new T.Line(new T.BufferGeometry().setFromPoints(points),m);trace.add(l);return l
 }
 const v=()=>new V()
 const path=guide(Array.from({length:81},v),0x1872ee)
 const forecast=guide(Array.from({length:81},v),0x72a4e7,true)
 const legend=document.createElement('div')
 legend.className='flight-key'
 legend.innerHTML='<span>水平抛出</span><span>自由下落</span>'
 el.append(legend)
 const baseLine=guide([v(),v()],0xd57800,true),cross=guide([v(),v()],0x149e8d,true)
 const dot=paint(0x1070ee)
 const dots=Array.from({length:14},()=>mesh(trace,new T.SphereGeometry(.017,16,12),dot,0,0,0))
 const arr=(color)=>{const a=new T.ArrowHelper(new V(1,0,0),v(),1,color);trace.add(a);return a}
 const arrows=[arr(0x106bef),arr(0x049f88),arr(0xf55c38)]
 function line(a,A,B){
    a.geometry.attributes.position.setXYZ(0,...A).setXYZ(1,...B)
    a.geometry.attributes.position.needsUpdate=true
    a.frustumCulled=false;a.computeLineDistances()
 }

 function place(s){
   const {x,y,t,vx,vy,end}=projectileState(s)
   const h=s.height+.062
   launcher.position.y=h
   button.position.y=.166-.032*Math.sin(Math.PI*Math.min(1,t/.06))
   pulse.emissive.setHex(t>0&&t<end?0x13c69c:0x041519)
   throwBall.position.set(x,y+.062,.116)
   dropBall.position.y=y+.062
   shadows[0].position.x=x
   shadows.forEach(a=>a.material.opacity=1/(1+4*y))
   trace.visible=s.show
   if(!s.show)return
   // The lighter line predicts the complete path, solid marks are measurements.
   const trail=path.geometry.attributes.position
   const future=forecast.geometry.attributes.position
   for(let i=0;i<=80;i++){
     const dt=t*i/80
     trail.setXYZ(i,s.speed*dt,h-s.g*dt*dt/2,.116)
     const at=t+(end-t)*i/80
     future.setXYZ(i,s.speed*at,h-s.g*at*at/2,.116)
   }
   forecast.visible=t<end
   future.needsUpdate=true;forecast.frustumCulled=false;forecast.computeLineDistances()
   trail.needsUpdate=true;path.frustumCulled=false
   line(baseLine,[0,h,-.116],[0,.062,-.116])
   line(cross,[0,y+.062,-.116],[x,y+.062,.116])
   dots.forEach((a,i)=>{
     const u=i*.05
     a.visible=u<=t+1e-7
     a.position.set(s.speed*u,h-s.g*u*u/2,.116)
   })
   const vectors=[[vx,0],[0,vy],[vx,vy]]
   arrows.forEach((a,i)=>{
     const d=new V(...vectors[i],0)
     const len=d.length()*.073
     a.visible=len>.063&&(i!==2||Math.abs(vy)>.2)&&(y>.04||i===0)
     if(!a.visible)return
     a.position.copy(throwBall.position)
     a.setDirection(d.normalize());a.setLength(len,.056,.035)
   })
 }
 let rate=1
 let az=-.29,elev=.17,zoom=1,w,h,frame=0,active=false,drag,base=0,start=0,running=false,last=0
 const eye=new V(1.26,1,0)
 const queue=()=>{if(active&&!frame)frame=requestAnimationFrame(render)}
 function render(now){
   frame=0
   if(!active||!el.clientWidth||!el.clientHeight)return
   if(w!==el.clientWidth||h!==el.clientHeight){
     w=el.clientWidth;h=el.clientHeight;renderer.setSize(w,h,false)
   }
   const span=Math.max(4.93,(2.72+Math.abs(Math.sin(az))*Math.sin(elev)*4.3)*w/h)/zoom
   cam.position.set(Math.sin(az)*Math.cos(elev),Math.sin(elev),Math.cos(az)*Math.cos(elev)).multiplyScalar(8).add(eye)
   Object.assign(cam,{top:span*h/(w*2),bottom:-span*h/(w*2),left:-span/2,right:span/2})
   cam.lookAt(eye);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   const s=get()
   if(s.play){
     const t=Math.max(base,base+(now-start)*.00016*rate)
     const end=projectileState(s).end
     if(t>=end)set({t:end,play:false})
     else if(now-last>=48){last=now;set({t})}
     place({...s,t})
     if(t<end)queue()
   }else place(s)
   renderer.render(scene,cam)
 }
 function update(s,enabled){
   active=enabled;canvas.hidden=!enabled;legend.hidden=!enabled
   if(active&&s.play&&!running){start=performance.now();base=s.t;last=start}
   running=active&&s.play
   queue()
 }
 function reset(){az=-.29;elev=.17;zoom=1;queue()}
 function scale(k){zoom=clamp(zoom*k,.66,2.7);queue()}
 function camera(action){if(action==='home')reset();else scale(action==='in'?1.16:1/1.16)}
 canvas.onpointerdown=e=>{
   if(e.button!==0)return
   drag={x:e.clientX,y:e.clientY,az,elev}
   canvas.setPointerCapture(e.pointerId)
   canvas.style.cursor='grabbing'
 }
 canvas.onpointermove=e=>{
   if(!drag){
     canvas.style.cursor=hit(e)?'pointer':'grab'
     return
   }
   az=clamp(drag.az-(e.clientX-drag.x)*.006,-1.34,1.34)
   elev=clamp(drag.elev+(e.clientY-drag.y)*.005,.025,1.2)
   queue()
 }
 const ray=new T.Raycaster()
 function hit(e){
   const box=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},cam)
   return ray.intersectObjects([launcher,throwBall,dropBall],true).length
 }
 canvas.onpointerup=e=>{
   if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)return
   if(hit(e)){
     const s=get()
     set({play:!s.play,t:s.t>=projectileState(s).end?0:s.t})
   }
 }
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'}
 enablePinch(canvas,()=>{drag=null},scale)
 canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))},{passive:false})
 el.append(canvas)
 const observer=new ResizeObserver(queue);observer.observe(el)
 return {camera,update,reset,setRate(n){
    if(running){
      const now=performance.now()
      base=Math.min(projectileState(get()).end,base+(now-start)*.00016*rate)
      start=now
    }
    rate=n
 },destroy(){
    active=false;observer.disconnect();cancelAnimationFrame(frame)
    const assets=new Set()
    scene.traverse(o=>{if(o.geometry)assets.add(o.geometry);if(o.material){assets.add(o.material);if(o.material.map)assets.add(o.material.map)}})
    assets.forEach(o=>o.dispose());sun.shadow.dispose();env.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();legend.remove()
 }}
}
