import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {softboxRoom,finish} from './finishes.js'
import {calculate, ranges} from './circuit-model.js'
import {enablePinch} from './pinch.js'

const V=T.Vector3, pi=Math.PI
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const navy='#1c314a',blue='#0967d2',red='#c63229'
const font='system-ui, "PingFang SC", sans-serif'
function text(c,str,x,y,sz,color=navy,weight=600) {
  c.fillStyle=color
  c.font=weight+' '+sz+'px '+font
  c.textAlign='center'; c.textBaseline='middle'
  c.fillText(str,x,y)
}

// The same 30 divisions and two scales as the flat meter. The face is painted
// at high resolution so its marks stay legible when the student zooms in.
export function dial(c,m,max,value,fault) {
  const scales=ranges(m)
  c.fillStyle='#fffef8'; c.fillRect(0,0,224,146)
  c.save()
  c.translate(112,129)
  for(let i=0;i<=30;i++){
    const a=(i/15-1)*.975
    c.save(); c.rotate(a)
    c.fillStyle=navy
    c.fillRect(-.6,-105,i%5===0?1.8:1.1,i%5===0?13:7)
    if(i%5===0) scales.forEach((range,n)=>{
      const v=Number((range*i/30).toFixed(2))
      text(c,v,0,n?-81:-116,n?11:13,max===range?blue:'#627081',max===range?700:500)
    })
    c.restore()
  }
  c.beginPath(); c.arc(0,0,105,-pi/2-.975,-pi/2+.975)
  c.strokeStyle=navy;c.lineWidth=1.1;c.stroke()
  text(c,m,0,-47,26,navy,700)
  text(c,'⎓',0,-28,19)
  text(c,'0 – '+max+' '+m,-69,-9,12,fault?red:blue)
  text(c,'2.5',76,-9,11,'#728093')
  c.rotate((value/max*2-1)*.975)
  c.fillStyle='#df2921'; c.beginPath(); c.moveTo(0,-107); c.lineTo(1.65,7); c.lineTo(-1.65,7); c.fill()
  c.beginPath();c.arc(0,0,6,0,2*pi);c.fillStyle=navy;c.fill()
  c.restore()
}

export function createCircuitScene(el,set,get){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  try {
    return buildScene(el,set,get,renderer)
  } catch(e) {
    renderer.domElement.remove()
    renderer.dispose()
    renderer.forceContextLoss()
    throw e
  }
}

function buildScene(el,set,get,renderer){
  const canvas=renderer.domElement
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab'
  canvas.setAttribute('aria-label','三维电路。拖动空白处可旋转，点击开关或表盘，拖动蓝色滑片调节电阻。')
  renderer.toneMapping=T.NeutralToneMapping
 renderer.setPixelRatio(Math.min(2.25,Math.max(window.devicePixelRatio||1,1.35)))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-500,500,300,-300,1,3500)
  const room=softboxRoom(),pm=new T.PMREMGenerator(renderer),env=pm.fromScene(room,.035)
  scene.environment=env.texture
  scene.environmentIntensity=.85
  pm.dispose();room.dispose()
  const sun=new T.DirectionalLight(0xfff6e8,2.25)
  sun.position.set(-340,1050,280)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-580,right:580,top:550,bottom:-550,near:10,far:1900})
  sun.shadow.bias=-.00024;sun.shadow.normalBias=.42
  const rim=new T.DirectionalLight(0xddefff,1.8)
  rim.position.set(25,40,-60)
  scene.add(sun,rim,new T.HemisphereLight(0xebf5ff,0xb8c6dd,1.1))
  const paint=(color,metalness=.19,roughness=.33)=>finish({color,metalness,roughness})
  const enamel=paint(0xcfdae6),ivory=paint(0xe9eef5),edge=paint(0x3d5068,.47,.32),black=paint(0x101929),
    cobalt=paint(0x0868dc,.4,.22),scarlet=paint(0xcd2521),chrome=paint(0xc7d1de,.91,.18),
    brass=paint(0xe7a14e,.8,.24),copper=paint(0xd5783f,.78,.3),deep=paint(0x4f2e20),
    cord=paint(0x1e2e42,.1,.42),live=paint(0xe23732,.12,.34),probe=paint(0x136cdc,.16,.34)
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
  }
  const targets=[]
  function active(g,key) {g.userData.key=key;targets.push(g);return g}
  function mesh(g,geo,m,x=0,y=0,z=0) {
    const o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z)
    o.castShadow=o.receiveShadow=true
    return o
  }
  const box=(g,x,y,z,w,h,d,m,r=0)=>mesh(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
  function cyl(g,x,y,z,r,h,m,axis='y',n=36) {
    const o=mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
    if(axis==='x')o.rotation.z=pi/2
    if(axis==='z')o.rotation.x=pi/2
    return o
  }
  function tube(g,pts,r,m,segments=40,n=10) {
    return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),segments,r,n),m)
  }
  // Horizontal decals use a canvas as a texture, never an overlaid screenshot.
  function label(g,x,y,z,w,h,fn,clear=true){
    const layer=document.createElement('canvas')
    layer.width=4*w;layer.height=4*h
    const c=layer.getContext('2d')
    c.scale(4,4)
    const t=new T.CanvasTexture(layer)
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    const m=new T.MeshBasicMaterial({map:t,transparent:clear,depthWrite:!clear})
    const face=mesh(g,new T.PlaneGeometry(w,h),m,x,y,z)
    face.rotation.x=-pi/2;face.castShadow=face.receiveShadow=false
    const draw=paint=>{c.clearRect(0,0,w,h);paint(c);t.needsUpdate=true}
    if(fn)draw(fn)
    return draw
  }
  function strip(g,x,y,z,w,str,color=navy,size=15) {
    return label(g,x,y,z,w,24,c=>text(c,str,w/2,12,size,color))
  }
  const ground=mesh(scene,new T.PlaneGeometry(1700,1400),new T.ShadowMaterial({color:0x354b6c,opacity:.21}))
  ground.rotation.x=-pi/2;ground.castShadow=false
  function base(x,z,w,h,d,material=enamel){
    const g=group(scene,x,0,z)
    box(g,0,h/2-1,0,w,h-2,d,edge,7)
    box(g,0,h/2+3,0,w-2,h-6,d-2,material,7)
    // Soft ambient occlusion around the contact footprint.
    label(g,0,.25,0,w+50,d+50,c=>{
      c.shadowColor='rgba(19,46,79,.28)';c.shadowBlur=55;c.shadowOffsetY=9
      c.fillStyle='#8699ae';c.fillRect(29,29,w-8,d-8)
    })
    return g
  }
  function post(g,x,y,z,m,key) {
    const p=group(g,x,y,z)
    if(key) active(p,key)
    cyl(p,0,2,0,14,4,edge)
    cyl(p,0,5,0,13,3,chrome)
    cyl(p,0,9,0,9,7,brass)
    cyl(p,0,16,0,12,11,m,'y',16)
    cyl(p,0,22,0,9,2,m)
    cyl(p,0,23,0,5.5,1.8,chrome)
    cyl(p,0,24,0,3.5,.9,black)
    return new V(g.position.x+x,y+10,g.position.z+z)
  }

  const battery=base(-314,-113,210,68,211,ivory)
  box(battery,0,67,-23,174,10,124,edge,5)
  box(battery,0,71,-23,163,5,113,black,3)
  label(battery,0,74,-23,160,110,c=>{
    text(c,'直流电源',80,20,14,'#a9c7ec')
    text(c,'6.0',67,61,46,'#7fe8fe',550)
    text(c,'V',122,69,20,'#7fe8fe')
    for(let i=0;i<21;i++){
      c.fillStyle='#6596c3';c.fillRect(19+i*6,95,3,i%5?3:6)
    }
  })
  strip(battery,-37,68.4,68,31,'−',navy,20)
  strip(battery,37,68.4,68,31,'+',red,20)
  const minus=post(battery,-68,68,68,black),plus=post(battery,68,68,68,scarlet)
  for(let i=0;i<9;i++)box(battery,0,24+i*3,105.4,128,1.5,1,edge)
  const meter=(x,m)=>{
    const g=base(x,-113,258,59,220,ivory)
    const frame=active(group(g),'focus'+m)
    box(frame,0,59,-24,239,9,161,edge,4)
    box(frame,0,63,-24,231,4,153,chrome,2)
    const render=label(frame,0,65.1,-24,224,146,null,false)
    const posts=[scarlet,scarlet,black].map((mat,i)=>{
      const p=(i-1)*84
      strip(g,p,59.5,66,60,i===2?'−':String(ranges(m)[i]),i===2?navy:red,15)
      return post(g,p,59,87,mat,i===2?null:m+i)
    })
    return {posts,render}
  }
  const A=meter(-42,'A'),Vmeter=meter(261,'V')
  const sw=active(base(-314,139,210,24,118,ivory),'power')
  const sw0=post(sw,-77,24,0,black),sw1=post(sw,77,24,0,black)
  for(const sign of [-1,1]){
    box(sw,sign*54,27,0,48,5,22,brass,2)
    for(const side of [-1,1])box(sw,sign*40,39,side*7,17,30,4,copper,1.8)
  }
  cyl(sw,-40,48,0,5,23,chrome,'z')
  const blade=group(sw,-40,48,0)
  box(blade,45,0,0,100,9,9,brass,2)
  box(blade,85,8,0,22,20,20,cobalt,4)
  const swLabel=strip(sw,0,24.5,38,112,'开关')
  const fixed=base(261,139,245,24,118,ivory)
  const l=post(fixed,-95,24,0,scarlet),r=post(fixed,95,24,0,black)
  const resistor=group(fixed)
  cyl(resistor,0,42,0,3,189,chrome,'x')
  cyl(resistor,0,42,0,18,121,paint(0xc19661,.08,.45),'x')
  for(const side of [-1,1]){
    cyl(resistor,side*52,42,0,19,21,paint(0xd9b484,.11),'x')
    cyl(resistor,side*63,42,0,13,5,chrome,'x')
  }
  const bands=[-36,-16,4,32].map(x=>cyl(resistor,x,42,0,18.6,8,brass,'x'))
  const lamp=group(fixed)
  for(const side of [-1,1]){
    cyl(lamp,side*57,36,0,3,78,chrome,'x')
    cyl(lamp,side*21,36,0,3,19,copper)
  }
  cyl(lamp,0,40,0,33,29,edge)
  for(let j=0;j<4;j++)cyl(lamp,0,55+j*4,0,24,3,brass)
  const bulb=finish({color:0xdaefff,roughness:.14,transparent:true,opacity:.25,depthWrite:false})
  const filament=new T.MeshStandardMaterial({color:0xc48136,emissive:0xff9d17})
  mesh(lamp,new T.SphereGeometry(39,44,32),bulb,0,99,0)
  for(const side of [-1,1])cyl(lamp,side*15,79,0,1.5,48,chrome)
  tube(lamp,Array.from({length:13},(_,i)=>new V(-15+2.5*i,103+5*(i%2),0)),1.9,filament,44)
  const glow=new T.PointLight(0xffb247,0,206,2)
  glow.position.set(0,102,0);lamp.add(glow)
  const colors=[black,paint(0x73432e),scarlet,paint(0xf78817),paint(0xeaaa12),paint(0x267449)]
  const fixedLabel=strip(fixed,0,24.5,36,143,'定值电阻')
  const rheo=base(-42,139,295,24,140,enamel)
  const rl=post(rheo,-126,24,0,black),rr=post(rheo,126,24,0,black)
  for(const side of [-1,1]){
    box(rheo,side*105,50,0,8,54,42,black,3)
    box(rheo,side*116,27,0,28,5,13,brass)
    cyl(rheo,side*100,49,0,24,8,chrome,'x')
  }
  // Insulated end plates. One lead reaches the left winding, the other the
  // upper collector rail. The rider connects the two at a variable tap.
  box(rheo,-111,39,0,5,26,10,brass)
  box(rheo,-106,49,0,12,5,10,brass)
  box(rheo,111,56,0,5,59,10,brass)
  cyl(rheo,0,49,0,20,194,deep,'x')
  const helix=[]
  for(let i=0;i<=64*16;i++){
    const a=i*pi/8
    helix.push(new V(-96+i*3/16,49+21*Math.cos(a),21*Math.sin(a)))
  }
  tube(rheo,helix,1.32,copper,64*24,8)
  cyl(rheo,0,83,0,5,223,chrome,'x')
  for(const x of [-106,106])cyl(rheo,x,81,0,8,16,brass)
  const handle=active(group(rheo),'slider')
  box(handle,0,80,0,16,22,18,brass,2)
  box(handle,0,100,0,30,26,32,cobalt,5)
  for(let i=-1;i<=1;i++)box(handle,i*6,113,0,2,1,19,chrome,.45)
  label(rheo,0,24.5,36,196,14,c=>{
    for(let i=0;i<=50;i++){
      c.fillStyle=navy;c.fillRect(2+i*3.84,0,1,i%5===0?10:5)
    }
  })
  const slideLabel=strip(rheo,0,24.5,52,186,'滑动变阻器')

  const leads=group(scene)
  function wire(a,b,mat,...points) {
    tube(leads,[a,...points.map(p=>new V(...p)),b],4.2,mat,56)
  }
  function connect(s){
    leads.children.forEach(o=>o.geometry.dispose())
    leads.clear()
    const a=A.posts[s.aMax===.6?0:1],am=A.posts[2]
    const v=Vmeter.posts[s.vMax===3?0:1],vm=Vmeter.posts[2]
    const ap=s.aWire==='reversed'?am:a,an=s.aWire==='reversed'?a:am
    const vp=s.vWire==='reversed'?vm:v,vn=s.vWire==='reversed'?v:vm
    wire(minus,sw0,cord,[-428,78,-20],[-450,18,48],[-443,23,125],[-415,34,139])
    wire(sw1,rl,cord,[-223,34,163],[-207,28,182],[-179,33,169])
    if(s.aWire!=='none'){
      wire(plus,ap,live,[plus.x+14,77,-6],[-203,28,37],[ap.x-22,61,10])
      if(s.aWire==='wrong'){
        wire(am,minus,cord,[am.x,68,4],[-130,38,51],[-345,55,16])
        wire(plus,l,live,[-231,79,-4],[-72,40,46],[119,42,63],[145,39,117])
      } else wire(an,l,live,[an.x+20,69,2],[110,34,36],[132,40,104],[145,35,139])
    }
    if(s.vWire!=='wrong'){
      wire(r,rr,cord,[388,34,161],[398,14,205],[281,8,231],[109,19,220],[87,34,166])
    }
    if(s.vWire!=='none'){
      if(s.vWire==='wrong') {
        wire(vp,r,probe,[vp.x+17,70,2],[329,33,46],[371,36,108])
        wire(vn,rr,cord,[vn.x,68,6],[272,31,57],[112,38,64],[93,34,114])
      } else {
        wire(vp,l,probe,[vp.x+9,67,3],[195,29,55],[173,35,103])
        wire(vn,r,cord,[vn.x+43,71,-4],[422,25,48],[407,34,115],[385,35,139])
      }
    }
  }

  let previous={},frame,visible=false
  let yaw=-.12,pitch=1.04,zoom=1,focus=''
  function draw(){
    if(!visible||frame)return
    frame=requestAnimationFrame(()=>{
      frame=null
      const w=el.clientWidth,h=el.clientHeight
      if(!visible||!w||!h)return
      if(canvas.clientWidth!==w||canvas.clientHeight!==h||
        canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
      const target=focus?new V(focus==='A'?-42:261,60,-119):new V(-15,36,0)
      const ca=Math.cos(yaw),sa=Math.abs(Math.sin(yaw))
      const fitX=900*ca+470*sa
      const fitY=(900*sa+470*ca)*Math.sin(pitch)+145*Math.cos(pitch)
      const width=(focus?Math.max(295,262*w/h):Math.max(965,fitX,535*w/h,fitY*w/h))/zoom
      const height=width*h/w
      Object.assign(cam,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
      cam.position.setFromSphericalCoords(1500,pi/2-pitch,yaw).add(target)
      cam.lookAt(target);cam.updateProjectionMatrix()
      renderer.render(scene,cam)
    })
  }
  function reset(){
    yaw=-.12;pitch=1.04;zoom=1;focus=''
    draw()
  }
  function camera(action){
    if(action==='home')return reset()
    zoom=clamp(zoom*(action==='in'?1.17:1/1.17),.58,5)
    draw()
  }
  function update(s,show){
    canvas.hidden=!show
    visible=show
    if(!visible)return
    const d=calculate(s)
    if(['aWire','vWire','aMax','vMax'].some(k=>previous[k]!==s[k]))connect(s)
    A.render(c=>dial(c,'A',s.aMax,d.on?d.I:0,d.fault==='A'))
    Vmeter.render(c=>dial(c,'V',s.vMax,d.on?d.U:0,d.fault==='V'))
    blade.rotation.z=d.on?0:.78
    swLabel(c=>text(c,d.on?'闭合':'断开',56,12,16,d.issue?red:navy))
    handle.position.x=s.slider*3.84-96
    slideLabel(c=>text(c,'滑动变阻器   '+s.slider+' Ω',93,12,15))
    if(s.kind==='unknown'){
      lamp.visible=s.sample==='lamp';resistor.visible=!lamp.visible
      for(const band of bands)band.material=black
      fixedLabel(c=>text(c,d.specimen,71.5,12,15))
      const strength=d.on&&lamp.visible?Math.min(1,d.I*d.U/2):0
      glow.intensity=8000*strength
      filament.emissiveIntensity=strength*5
      bulb.emissive.setHex(0xffb432);bulb.emissiveIntensity=strength*2
      bulb.opacity=.24+.41*strength
    }else if(previous.r!==s.r){
      lamp.visible=false
      fixedLabel(c=>text(c,'定值电阻   '+s.r+' Ω',71.5,12,15))
      const digits=String(s.r<10?10*s.r:s.r)
      bands[0].material=colors[+digits[0]]
      bands[1].material=colors[+digits[1]]
      bands[2].material=s.r<10?brass:black
    }
    previous={...s}
    draw()
  }
  const observer=new ResizeObserver(draw)
  el.appendChild(canvas)
  observer.observe(el)
  const ray=new T.Raycaster()
  function hit(e){
    const rect=canvas.getBoundingClientRect()
    ray.setFromCamera({x:(e.clientX-rect.left)*2/rect.width-1,y:1-(e.clientY-rect.top)*2/rect.height},cam)
    let obj=ray.intersectObjects(targets,true)[0]?.object
    while(obj&&!obj.userData.key)obj=obj.parent
    return obj?.userData.key
  }
  function activate(key){
    if(key==='power')set({on:!get().on})
    else if(key?.startsWith('focus')){
      if(focus)return reset()
      focus=key.at(-1);pitch=1.53;yaw=0
      zoom=1
      draw()
    } else if(key&&/^[AV][01]$/.test(key)){
      const k=key[0].toLowerCase()
      set({[k+'Max']:ranges(key[0])[Number(key[1])],...(get()[k+'Wire']==='none'?{[k+'Wire']:'ok'}:{})})
    }
  }
  let drag=null
  enablePinch(canvas,()=>{drag=null},k=>{zoom=clamp(zoom*k,.58,5);draw()})
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return
    const key=hit(e)
    const start=new V(0,0,0).project(cam),end=new V(192,0,0).project(cam)
    const dx=(end.x-start.x)*canvas.clientWidth/2,dy=(start.y-end.y)*canvas.clientHeight/2
    drag={id:e.pointerId,key,x:e.clientX,y:e.clientY,yaw,pitch,slider:get().slider,dx,dy}
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor=key==='slider'?'ew-resize':'grabbing'
  }
  canvas.onpointermove=e=>{
    if(!drag){
      const key=hit(e)
      canvas.style.cursor=key==='slider'?'ew-resize':key?'pointer':'grab'
      return
    }
    if(drag.id!==e.pointerId)return
    const x=e.clientX-drag.x,y=e.clientY-drag.y
    if(drag.key==='slider'){
      const {dx,dy}=drag
      const slider=clamp(Math.round(drag.slider+50*(x*dx+y*dy)/(dx*dx+dy*dy)),0,50)
      if(get().slider!==slider)set({slider})
    } else if(Math.hypot(x,y)>4){
      yaw=clamp(drag.yaw-x*.006,-1.35,1.35)
      pitch=clamp(drag.pitch+y*.005,.19,1.55)
      draw()
    }
  }
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=4)activate(drag.key)
    drag=null;canvas.style.cursor='grab'
  }
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'}
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom=clamp(zoom*Math.exp(-e.deltaY*.0014),.58,5)
    draw()
  },{passive:false})
  return {update,camera,reset,destroy(){
    cancelAnimationFrame(frame)
    observer.disconnect()
    const resources=new Set(colors)
    scene.traverse(o=>{
      if(o.geometry)resources.add(o.geometry)
      if(o.material)resources.add(o.material)
      if(o.material?.map)resources.add(o.material.map)
    })
    resources.forEach(r=>r.dispose())
    sun.shadow.dispose();env.dispose()
    renderer.dispose();renderer.forceContextLoss();canvas.remove()
  }}
}
