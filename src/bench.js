import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {softboxRoom,finish} from './finishes.js'
import {imageFor,clamp} from './optics.js'
import {enablePinch} from './pinch.js'

const V=T.Vector3, pi=Math.PI, center=5,axis=15.3
export function createBench(el,set,get){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.NeutralToneMapping
 renderer.setPixelRatio(Math.min(2.25,Math.max(window.devicePixelRatio||1,1.35)))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const canvas=renderer.domElement
 canvas.setAttribute('aria-label','三维光具座，可拖动蜡烛和光屏，拖动空白处旋转')
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-41,41,20,-20,1,400)
 const pm=new T.PMREMGenerator(renderer),room=softboxRoom()
 const env=pm.fromScene(room,0.035)
 scene.environment=env.texture;scene.environmentIntensity=1.12
 room.dispose();pm.dispose()
 const sun=new T.DirectionalLight(0xfff9ee,2.25)
 sun.position.set(-32,61,22); sun.castShadow=true
 sun.shadow.mapSize.set(2048,1024); Object.assign(sun.shadow.camera,{left:-44,right:44,top:33,bottom:-33,near:1,far:135})
 sun.shadow.bias=-.00045; sun.shadow.normalBias=.03;sun.shadow.radius=5
 scene.add(sun,new T.HemisphereLight(0xe5f3ff,0xc5d1e1,1.4))
 const rim=new T.DirectionalLight(0xcce9ff,1.8);rim.position.set(23,35,-40);scene.add(rim)
 const physical=(color,metalness=.5,roughness=.3,params={})=>finish({color,metalness,roughness,...params})
 const plain=(color,p={})=>new T.MeshBasicMaterial({color,...p})
 const silver=physical(0xb5bec8,.88,.23),chrome=physical(0xe2e8ee,.96,.145),powder=physical(0x38465a,.62,.36),dark=physical(0x172230,.56,.33),black=physical(0x09111f,.3,.41),blue=physical(0x1167db,.43,.22),brass=physical(0xe8a859,.74,.22),rubber=physical(0x0c1421,.07,.68)
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 function mesh(parent,geo,material,x,y,z){
   const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);m.castShadow=m.receiveShadow=!material.transparent;return m
 }
 const box=(p,x,y,z,w,h,d,m,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 function cyl(p,x,y,z,r,h,m,dir='y',rB=r,N=48){
   const a=mesh(p,new T.CylinderGeometry(r,rB,h,N),m,x,y,z)
   if(dir==='x')a.rotation.z=-pi/2
   if(dir==='z')a.rotation.x=pi/2
   return a
 }
 function band(p,x,y,z,r,t,m){const a=mesh(p,new T.TorusGeometry(r,t,16,96),m,x,y,z); a.rotation.y=pi/2;return a}
 function tex(w,h,fn){
   const c=document.createElement('canvas');c.width=w;c.height=h
   const g=c.getContext('2d');fn(g,w,h)
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t
 }
 const shadowTexture=tex(256,256,(c,w,h)=>{
   const g=c.createRadialGradient(128,128,0,128,128,128)
   g.addColorStop(0,'#202d43');g.addColorStop(.45,'#2e476b99');g.addColorStop(1,'#40567400');c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 function footShadow(x,y,z,w,h,o){
  const a=mesh(scene,new T.PlaneGeometry(w,h),plain(0xffffff,{map:shadowTexture,transparent:true,opacity:o,depthWrite:false}),x,y,z);a.rotation.x=-pi/2
 }
 footShadow(2,.008,-1,91,21,.28);footShadow(0,.012,0,78,8,.27)
 const floor=mesh(scene,new T.PlaneGeometry(210,210),new T.ShadowMaterial({opacity:.105}),0,0,0);floor.rotation.x=-pi/2;floor.receiveShadow=true;floor.castShadow=false
 const rack=group(scene)
 for(const x of [-31.5,31.5]){
   footShadow(x,.02,0,11,19,.45)
   for(const z of [-4.65,4.65]){
     cyl(rack,x,.23,z,1,.45,rubber)
     cyl(rack,x,.6,z,.59,.45,chrome)
     cyl(rack,x,1.38,z,.44,.12,silver)
     cyl(rack,x,1.46,z,.22,.08,dark)
   }
   box(rack,x,1,0,4.4,.95,12,dark,.28)
   box(rack,x,1.45,0,4.45,.38,7,powder,.15)
 }
 box(rack,0,2.43,0,71.6,2.22,4.85,powder,.22)
 box(rack,0,2.48,2.4,71.2,1.92,.19,silver,.06)
 box(rack,0,1.56,2.47,71.4,.23,.26,dark,.04)
 box(rack,0,3.46,0,71.6,.28,5.12,chrome,.07)
 box(rack,0,3.61,0,71.6,.12,2.48,black,.03)
 for(let side of [-1,1]){
   box(rack,0,3.72,side*1.7,71.6,.38,1.13,silver,.1)
   box(rack,0,3.92,side*2.03,71.6,.05,.28,chrome)
   box(rack,side*35.9,2.67,0,.9,2.68,5.34,dark,.18)
   box(rack,side*35.9,2.69,0,.96,.68,1.65,black,.08)
 }
 const rule=tex(4096,108,(c,w,h)=>{
   c.fillStyle='#eef2f4';c.fillRect(0,0,w,h)
   c.fillStyle='#1d334a';c.font='bold 53px Arial';c.textAlign='center'
   for(let i=0;i<=350;i++){
     const x=(.5+i/5)*w/71,major=i%25===0,med=i%5===0
     c.fillRect(x,0,major?5:med?3:2,major?46:med?32:17)
     if(major)c.fillText(i/5,x,99)
   }
 })
 for(const z of [-1,1]){
   const ruler=mesh(rack,new T.PlaneGeometry(71,1.72),plain(0xffffff,{map:rule}),0,2.52,2.51*z);ruler.castShadow=ruler.receiveShadow=false
   if(z===-1)ruler.rotation.y=pi
 }
 const base=(x,top,accent)=>{
   const g=group(scene,x)
   box(g,0,4.14,0,4.6,.94,5.2,dark,.22)
   box(g,0,4.71,0,4.22,.36,4.7,powder,.12)
   box(g,0,4.57,0,4.52,.12,5,accent,.03)
   for(let dx of [-1.55,1.55])for(let dz of [-1.65,1.65])cyl(g,dx,4.92,dz,.22,.08,chrome)
   const indicator=mesh(g,new T.ConeGeometry(.45,.68,3),plain(0xef4d34),0,3.55,2.77);indicator.rotation.z=pi
   cyl(g,0,5.15,0,1.36,.54,black)
   cyl(g,0,5.51,0,1.16,.23,silver)
   cyl(g,0,6,0,.96,.87,powder)
   cyl(g,0,6.42,0,.94,.17,chrome)
   cyl(g,0,6.64,0,.72,.32,dark)
   cyl(g,0,(top+6.8)/2,0,.435,top-6.8,chrome)
   cyl(g,0,5.94,1.06,.22,.66,silver,'z')
   cyl(g,0,5.94,1.38,.46,.54,black,'z',.46,18)
   cyl(g,0,5.94,1.68,.31,.07,accent,'z')
   return g
 }
 const obj=base(-25,8.8,brass),lens=base(center,8.1,blue),screen=base(20,8.3,silver)
 obj.userData.drag='u';screen.userData.drag='d'
 // A red wax candle and a luminous two-layer flame. The chief ray starts at the tip of the flame.
 cyl(obj,0,8.83,0,1.43,.38,brass)
 cyl(obj,0,9.15,0,1.04,.32,dark)
 cyl(obj,0,11.87,0,.86,5.47,physical(0xf34824,.04,.37,{emissive:0x691201}), 'y',.88)
 cyl(obj,0,14.58,0,.855,.09,physical(0xff9968,.08,.4))
 cyl(obj,0,14.82,0,.065,.75,black)
 for(let i=0;i<5;i++){
   let p=.52+i*1.6
   const drip=mesh(obj,new T.SphereGeometry(.19,15,12),physical(0xff7750,.03,.5),.76*Math.sin(p),14.32,.76*Math.cos(p));drip.scale.y=2+.75*Math.sin(p*2)
 }
 function flame(r,h,c){
   const pts=[[0,0],[.75,.04],[1,.18],[.91,.37],[.65,.56],[.22,.78],[0,1]].map(([x,y])=>new T.Vector2(x*r,y*h))
   const shape=new T.LatheGeometry(pts,40)
   const a=shape.attributes.position
   for(let i=0;i<a.count;i++){const t=a.getY(i)/h; a.setX(i,a.getX(i)+.19*Math.sin(t*2*pi)*t)}
   const f=mesh(obj,shape,plain(c),0,15,0);f.castShadow=false
   return f
 }
 flame(.69,3.5,0xffab11);const inner=flame(.43,2.45,0xfff9ae);inner.position.z=.35
 const glow=tex(256,256,(c,w,h)=>{const gr=c.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#ffed9cdc');gr.addColorStop(.23,'#ffac3575');gr.addColorStop(.55,'#ffa01822');gr.addColorStop(1,'#ffb32a00');c.fillStyle=gr;c.fillRect(0,0,w,h)})
 const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false}));sprite.position.set(0,16.65,0);sprite.scale.set(10,11,1);obj.add(sprite)
 const warmth=new T.PointLight(0xffad38,13,10);warmth.position.set(0,16.5,0);obj.add(warmth)
 const lensRadius=7.25
 const ring=mesh(lens,new T.CylinderGeometry(7.65,7.65,1.48,100,1,true),physical(0x1a2c44,.69,.245,{side:T.DoubleSide}),0,axis,0)
 ring.rotation.z=pi/2
 for(let k of [-1,1]){
  band(lens,k*.7,axis,0,7.35,.36,dark)
  band(lens,k*.8,axis,0,7.53,.125,chrome)
  band(lens,k*.84,axis,0,7.04,.085,blue)
  band(lens,k*.38,axis,0,7.69,.055,silver)
 }
 const glass=new T.ShaderMaterial({
  vertexShader:`varying vec3 n; varying vec3 v; void main(){vec4 pos=modelViewMatrix*vec4(position,1.);v=-pos.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*pos;}`,
  fragmentShader:`varying vec3 n;varying vec3 v;
    void main(){
     vec3 N=normalize(n);vec3 eye=normalize(v);float f=1.-abs(dot(N,eye));vec3 refl=reflect(-eye,N);
     float side=smoothstep(.18,.88,abs(refl.y-.37*refl.x));
     float strip=smoothstep(.88,.98,cos(6.*refl.y-2.*refl.x-1.6));
     float hi=smoothstep(.59,.99,refl.y)*.75+strip*.23;
     vec3 col=mix(vec3(.055,.43,.85),vec3(.33,.83,1.),side);col=mix(col,vec3(.79,.96,1.),hi);
     gl_FragColor=vec4(col,clamp(.27+f*.59+hi*.2,0.,.92));
   }`,
  transparent:true,depthWrite:false
 })
 const disk=mesh(lens,new T.SphereGeometry(lensRadius,72,56),glass,0,axis,0);disk.scale.x=.24;disk.renderOrder=3
 box(screen,.29,axis,0,.61,15.2,13.3,powder,.23)
 box(screen,.06,axis,0,.38,14.85,12.97,silver,.16)
 const projection=tex(512,600,()=>{})
 const paper=mesh(screen,new T.PlaneGeometry(12.44,14.35),plain(0xffffff,{map:projection}),-.17,axis,0)
 paper.rotation.y=-pi/2; paper.castShadow=false
 box(screen,.78,axis,0,.5,2,2.7,dark,.15)
 function paint(s){
  const {focused,v,virtual,infinite}=imageFor(s)
  const g=projection.image.getContext('2d')
  g.save();g.fillStyle='#fffcf6';g.fillRect(0,0,512,600)
  g.translate(256,300)
  if(infinite||virtual){
    const spot=g.createRadialGradient(0,0,5,0,0,274);spot.addColorStop(0,'#fff4d7');spot.addColorStop(1,'#fff2cd00');g.fillStyle=spot;g.fillRect(-256,-300,512,600)
  }else{
   const k=s.d/s.u*41.5
   g.scale(k,-k)
   if(!focused){g.filter='blur('+ Math.min(83,Math.abs(1-s.d/v)*200+5)+'px)';g.globalAlpha=.74}
   g.fillStyle='#fa6543';g.fillRect(-.86,.7,1.72,5.5)
   g.fillStyle='#835338';g.fillRect(-.06,.12,.12,.6)
   g.fillStyle='#ffa410';g.beginPath();g.moveTo(0,-3.2);g.bezierCurveTo(-2,1,2,1,0,-3.2);g.fill()
  }
  g.restore();projection.needsUpdate=true
 }
 const rays=group(scene),rayParts=[]
 for(const c of [0xff8511,0x078dff]){
  const color=plain(c,{transparent:true,opacity:.98,depthWrite:false})
  const parts=[]
  for(let i=0;i<2;i++){
    const line=cyl(rays,0,0,0,.064,1,color)
    const arrow=mesh(rays,new T.ConeGeometry(.245,.91,14),color,0,0,0)
    line.renderOrder=arrow.renderOrder=5
    parts.push({line,arrow})
  }
  rayParts.push(parts)
 }
 const up=new V(0,1,0)
 function ray(seg,A,B){
   const dir=B.clone().sub(A)
   seg.line.scale.y=dir.length();dir.normalize()
   seg.line.quaternion.setFromUnitVectors(up,dir);seg.arrow.quaternion.copy(seg.line.quaternion)
   seg.line.position.copy(A).lerp(B,.5);seg.arrow.position.copy(A).lerp(B,.55)
 }
 const axisLine=new T.Line(new T.BufferGeometry().setFromPoints([new V(-34,axis,0),new V(34,axis,0)]),new T.LineDashedMaterial({color:0x507699,dashSize:.55,gapSize:.35,opacity:.6,transparent:true}))
 axisLine.computeLineDistances();rays.add(axisLine)
 const overlay=document.createElement('div');overlay.className='tags'
 overlay.innerHTML=['蜡烛','凸透镜','光屏'].map((t,i)=>'<span class="tag tag-'+i+'">'+t+'</span>').join('')
 const tags=[...overlay.children]
 el.append(canvas,overlay)
 let az=-.43,elev=.205,zoom=1,frame=0,dirty=true,w=0,h=0,click,stored,first=true
 const rc=new T.Raycaster()
 function project(x,y=axis,z=0){const pt=new V(x,y,z).project(cam);return [(pt.x+1)*w*.5,(1-pt.y)*h*.5]}
 function render(){
  frame=0
  if(!el.clientWidth||!stored)return
  if(el.clientWidth!==w||el.clientHeight!==h){w=el.clientWidth;h=el.clientHeight;renderer.setSize(w,h,false);dirty=true}
  const span=Math.max(76*Math.cos(az)+16*Math.abs(Math.sin(az))+8,(29+Math.abs(Math.sin(az))*Math.sin(elev)*55+Math.sin(elev)*8)*w/h)/zoom
  const half=span*h/(w*2)
  Object.assign(cam,{left:-span/2,right:span/2,top:half,bottom:-half})
  const aim=new V(0,12.95,0)
  cam.position.set(Math.sin(az)*Math.cos(elev),Math.sin(elev),Math.cos(az)*Math.cos(elev)).multiplyScalar(120).add(aim)
  cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  if(dirty||first){renderer.shadowMap.needsUpdate=true;dirty=false;first=false}
  renderer.render(scene,cam)
  renderer.shadowMap.autoUpdate=false
  const items=[[obj,19.5],[lens,23.3],[screen,23.6]]
  const placed=[]
  items.forEach(([item,y],i)=>{
    const [x0,y0]=project(item.position.x,y)
    const tag=tags[i],x=clamp(x0,32,w-32)
    let ty=Math.max(4, y0-(w<580?31:50))
    for(const pos of placed)if(Math.abs(pos.x-x)<(w<580?52:76)&&Math.abs(pos.ty-ty)<34)ty=Math.max(1,pos.ty-36)
    tag.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(ty)+'px,0) translateX(-50%)'
    tag.style.setProperty('--leader',Math.max(3,Math.round(y0-ty)-(w<580?21:27))+'px')
    tag.hidden=x0<0||x0>w||y0<10||placed.some(p=>Math.abs(p.x-x)<(w<580?46:68)&&Math.abs(p.ty-ty)<29)
    placed.push({x,ty})
  })
 }
 function draw(){if(!frame)frame=requestAnimationFrame(render)}
 const observer=new ResizeObserver(draw);observer.observe(el)
 function update(s){
   if(!stored||s.d!==stored.d||stored.u!==s.u||s.f!==stored.f){
    obj.position.x=center-s.u; screen.position.x=center+s.d
    disk.scale.x=.24*Math.sqrt(10/s.f)
    const A=new V(obj.position.x,18.5,0),C=new V(center,axis,0),U=new V(center,18.5,0)
    const dx=s.d-.18
    ray(rayParts[0][0],A,U);ray(rayParts[0][1],U,new V(center+dx,18.5-3.2*dx/s.f,0))
    ray(rayParts[1][0],A,C);ray(rayParts[1][1],C,new V(center+dx,axis-3.2*dx/s.u,0))
    paint(s);dirty=true
   }
   rays.visible=s.rays;overlay.hidden=!s.labels
   stored={...s};draw()
 }
 function which(e){
   const r=canvas.getBoundingClientRect()
   rc.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
   const hit=rc.intersectObjects([obj,screen],true)[0]
   if(!hit)return
   let node=hit.object
   while(node&&!node.userData.drag)node=node.parent
   return node?.userData.drag
 }
 canvas.onpointerdown=e=>{
   if(click||e.button!==0)return
   const k=which(e)
   click={id:e.pointerId,k,x:e.clientX,y:e.clientY,start:get()[k],az,elev}
   canvas.setPointerCapture(e.pointerId);canvas.style.cursor=k?'ew-resize':'grabbing'
 }
 canvas.onpointermove=e=>{
   if(!click){canvas.style.cursor=which(e)?'ew-resize':'grab';return}
   if(e.pointerId!==click.id)return
   const x=e.clientX-click.x,y=e.clientY-click.y
   if(click.k){
    const scale=project(1)[0]-project(0)[0]
    set({[click.k]:click.start+(click.k==='d'?1:-1)*x/scale})
   }else{
    az=clamp(click.az-x*.006,-1.34,1.34)
    elev=clamp(click.elev+y*.005,.01,1.12); draw()
   }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{click=null;canvas.style.cursor='grab'}
 function reset(){az=-.43;elev=.205;zoom=1;draw()}
 function camera(a){if(a==='home')return reset(); zoom=clamp(zoom*(a==='in'?1.13:1/1.13),.67,2.15);draw()}
 enablePinch(canvas,()=>{click=null},k=>{zoom=clamp(zoom*k,.67,2.15);draw()})
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0014),.67,2.15);draw()},{passive:false})
 return {reset,update,camera,destroy(){
  observer.disconnect();cancelAnimationFrame(frame)
  const resources=new Set()
  scene.traverse(m=>{if(m.geometry)resources.add(m.geometry);if(m.material){resources.add(m.material);if(m.material.map)resources.add(m.material.map)}})
  resources.forEach(r=>r.dispose());sun.shadow.dispose();env.dispose();renderer.dispose();renderer.forceContextLoss()
  el.replaceChildren()
 }}
}
