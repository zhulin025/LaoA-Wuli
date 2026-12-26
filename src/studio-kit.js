import * as T from 'three'
import {finish} from './finishes.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const V=T.Vector3, up=new V(0,1,0)
const palette={
 steel:{color:'#c0ccd7',metalness:.84,roughness:.245},
 ink:{color:'#22334a',metalness:.34,roughness:.415},
 blue:{color:'#146bde',metalness:.28,roughness:.275},
 red:{color:'#f24839',metalness:.12,roughness:.29},
 gold:{color:'#f4b058',metalness:.76,roughness:.248},
 glass:{color:'#92d6f8',opacity:.20,metalness:.15,roughness:.14}
}
const paint=c=>typeof c==='object'?c:{color:c}
const htmlColor=c=>new T.Color(paint(c).color).getStyle()
const keyOf=c=>typeof c==='object'?JSON.stringify(c):c
const point=p=>new V(...p)

// RoundedBoxGeometry expands the underlying box grid to one vertex per
// triangle corner. Reapply the original grid, keeping its six UV islands
// separate. Each 2-segment housing uses 216 vertices instead of 900.
const grids=new Map()
function roundedBox(dims,segments,radius){
 const g=new RoundedBoxGeometry(...dims,segments,radius)
 if(!grids.has(segments)){
   const n=2*segments+1
   const template=new T.BoxGeometry(1,1,1,n,n,n)
   grids.set(segments,{index:template.index,count:template.attributes.position.count})
   template.dispose()
 }
 const {index,count}=grids.get(segments)
 for(const [name,attr] of Object.entries(g.attributes)){
   const dst=new T.BufferAttribute(new Float32Array(count*attr.itemSize),attr.itemSize)
   for(let i=0;i<index.count;i++)dst.copyAt(index.array[i],attr,i)
   g.setAttribute(name,dst)
 }
 g.setIndex(index.clone())
 return g
}

// Immediate-mode interface over retained meshes. Geometry, lettering and curved
// wires survive the next frame. Drop unused resources when their budget fills.
export function studioKit(root,invoke) {
 const bins=new Map(),resources=new Map(),touch=[]
 let tick=0,group,active
 const groups=[],parts=[]
 // For each component retain the illustrated (open) position and a rigid
 // translation back to its mounting point. Labels disappear during assembly.
 function part(name,note,collapsed,fn){
   const parent=group
   const entry={name,note,objects:[],index:groups.length,offset:collapsed||[0,0,0]}
   groups.push(entry);group=entry
   try{fn();return entry}finally{group=parent}
 }
 // Reuse parts from a working bench, where coordinates are already assembled.
 function lift(name,note,travel,fn){
   const item=part(name,note,travel.map(n=>-n),fn)
   const delta=point(travel)
   for(const o of item.objects)o.position.add(delta)
 }
 function use(key,build){
   let r=resources.get(key)
   if(!r){r={value:build()};resources.set(key,r)}
   r.age=tick
   return r.value
 }
 const clearResource=r=>{if(!r.value.isMeshStandardMaterial)r.value.map?.dispose();r.value.dispose()}
 function object(type,create){
   let bin=bins.get(type)
   if(!bin){bin={n:0,items:[]};bins.set(type,bin)}
   let o=bin.items[bin.n++]
   if(!o){o=create();root.add(o);bin.items.push(o)}
   o.visible=true;o.position.set(0,0,0);o.quaternion.identity();o.scale.setScalar(1);o.renderOrder=0
   o.userData.action=null;o.userData.component=group
   if(group){group.objects.push(o);parts.push(o)}
   return o
 }
 function material(c){
   return use('mat/'+keyOf(c),()=>{
     const opts=paint(c),a=opts.opacity??1
     return finish({metalness:.13,roughness:.34,...opts,transparent:a<1,depthWrite:a>=1,side:a<1?T.DoubleSide:T.FrontSide})
   })
 }
 function mesh(g,m,x=0,y=0,z=0){
   const o=object('mesh',()=>new T.Mesh(g,m))
   o.geometry=g;o.material=m;o.position.set(x,y,z)
   o.castShadow=o.receiveShadow=!!m.isMeshStandardMaterial&&!m.transparent
   if(o.castShadow&&group&&group.name===active){
     o.material=use('active/'+m.id,()=>{
       const hi=m.clone()
       hi.emissive.setHex(0x0e457f);hi.emissiveIntensity=.57
       return hi
     })
   }
   return o
 }
 // A small edge break on casework catches the strip lights. Unit-sized
 // profiles preserve caller scaling and the gallery's simplified boxes.
 function cuboid(dims,m){
   const lo=Math.min(...dims),hi=Math.max(...dims)
   if(lo<.115||hi<.5||hi>lo*19||m.transparent||m.emissive.getHex()||m.map)return use('cube',()=>new T.BoxGeometry())
   const ratios=dims.map(d=>2**(.5*Math.round(2*Math.log2(d/lo))))
   return use('edge/'+ratios.join('/'),()=>{
     const g=roundedBox(ratios,1,.044)
     g.scale(1/ratios[0],1/ratios[1],1/ratios[2])
     Object.assign(g.parameters,{width:1,height:1,depth:1})
     return g
   })
 }
 const face=()=>use('plane',()=>new T.PlaneGeometry())
 const round=(r,n)=>use('round/'+r+'/'+n,()=>new T.CylinderGeometry(r,1,1,n))
 const orient=(o,axis)=>{if(axis==='x')o.rotation.z=-Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 function box(x,y,z,w,h,d,c,r=0){
   const dims=[w,h,d].map(v=>Math.max(.00001,Math.abs(v)))
   const mat=material(c)
   const g=r?use('box/'+dims.concat(r).map(n=>n.toFixed(4)).join(','),()=>{
     const radius=Math.min(Math.min(...dims)*.49,r)
     return roundedBox(dims,radius<.027?1:2,radius)
   }):cuboid(dims,mat)
   const o=mesh(g,mat,x,y,z)
   if(!r)o.scale.set(...dims)
   return o
 }
 // A short turned shoulder catches two moving highlights on the rim.
 // Quantise the height/radius ratio so an animated piston reuses its mesh.
 function shoulder(r,h,lip=false){
   const ratio=2**(Math.round(Math.log2(h/r)*2)*.5),n=r<.167?24:r<.38?36:r<.61?52:80
   return use('lathe/'+ratio+'/'+n+'/'+lip,()=>{
     const radius=lip?Math.min(.029,.12*ratio):Math.min(.064,.19*ratio),height=radius/ratio
     const arc=Array.from({length:5},(_,i)=>Math.PI*i/8)
     const base=arc.map(a=>new T.Vector2(1-radius+radius*Math.sin(a),-.5+height*(1-Math.cos(a))))
     const profile=[new T.Vector2(0,-.5),...base,...base.slice().reverse().map(p=>new T.Vector2(p.x,-p.y)),new T.Vector2(0,.5)]
     const g=new T.LatheGeometry(profile,n)
     // Analytic normals preserve the machined face at the tangency, even
     // with non-uniform scaling between the axial and radial dimensions.
     const {normal,uv}=g.attributes
     for(let i=0;i<=n;i++)for(let j=0;j<profile.length;j++){
       const index=i*profile.length+j,a=2*Math.PI*i/n,b=j<6?arc[Math.max(j-1,0)]:Math.PI-arc[Math.max(10-j,0)]
       normal.setXYZ(index,Math.sin(a)*Math.sin(b),-ratio*Math.cos(b),Math.cos(a)*Math.sin(b))
       uv.setXY(index,i/n,.5+profile[j].y+Math.sign(profile[j].y)*(1-profile[j].x)*.49)
     }
     return g
   })
 }
 function cyl(x,y,z,r,h,c,a='y'){
   const mat=material(c)
   const solid=!mat.transparent&&!mat.emissive.getHex()
   const machined=solid&&r>=.094&&Math.abs(h)>.038&&Math.abs(h)<r*14&&(mat.metalness>.16||r>.244)
   const lip=!solid&&mat.transparent&&mat.roughness<.23&&!mat.emissive.getHex()&&r>.239&&Math.abs(h)>.089
   const o=mesh(machined||lip?shoulder(r,Math.abs(h),lip):round(1,r>.38?80:r<.07?20:36),mat,x,y,z)
   o.scale.set(r,Math.max(.00001,Math.abs(h)),r)
   return orient(o,a)
 }
 function ball(x,y,z,r,c){
   const n=r<.038?10:r<.07?12:r<.115?20:r<.25?28:52
   const o=mesh(use('ball/'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.65))),material(c),x,y,z)
   o.scale.setScalar(r)
   return o
 }
 function shaft(a,b,r,c,cone){
   const axis=point(b).sub(point(a)),length=axis.length()
   const o=mesh(round(cone?0:1,r<.05?12:28),material(c))
   o.position.copy(point(a)).lerp(point(b),.5)
   o.scale.set(r,length,r)
   if(length<1e-6)o.visible=false
   else o.quaternion.setFromUnitVectors(up,axis.normalize())
   return o
 }
 const rod=(a,b,r,c)=>shaft(a,b,r,c,false)
 function arrow(a,b,c,r=.027){
   const A=point(a),B=point(b),len=B.distanceTo(A),h=Math.min(len*.52,r*7.8)
   const start=B.clone().lerp(A,h/(len||1)).toArray()
   shaft(start,b,Math.min(r*2.85,h*.53),c,true)
   return rod(a,start,r,c)
 }
 function ring(x,y,z,r,t,c,a='z'){
   const th=t/(r||1)
   const radial=t<.025?8:t<.045?10:12,arc=r<.143?32:r<.275?44:r<.55?56:80
   const key='ring/'+th.toFixed(5)+'/'+radial+'/'+arc
   const o=mesh(use(key,()=>new T.TorusGeometry(1,th,radial,arc)),material(c),x,y,z)
   o.scale.setScalar(r)
   if(a==='x')o.rotation.y=Math.PI/2
   if(a==='y')o.rotation.x=-Math.PI/2
   return o
 }
 function tube(pts,r,c){
   if(pts.length<=2)return rod(pts[0],pts[1]||pts[0],r,c)
   const key='tube/'+r+'/'+pts.join('/')
   const g=use(key,()=>{
     const steps=pts.length>100?1:pts.length>48?2:4
     return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(point)),Math.max(20,pts.length*steps),r,r>.128?14:r<.031?7:9,false)
   })
   return mesh(g,material(c))
 }
 function line(pts,c,dash=0){
   const m=use('line/'+keyOf(c)+'/'+dash,()=>{
     const {color,opacity=1}=paint(c)
     const opts={color,opacity,transparent:true}
     return dash?new T.LineDashedMaterial({...opts,dashSize:dash,gapSize:dash*.72}):new T.LineBasicMaterial(opts)
   })
   const o=object('line',()=>new T.Line(new T.BufferGeometry(),m)),g=o.geometry
   o.frustumCulled=false;o.material=m
   if(pts.length<2){o.visible=false;return o}
   const n=pts.length
   if(!g.attributes.position||g.attributes.position.count<n){
     g.dispose()
     for(const [name,size] of [['position',3],['lineDistance',1]])g.setAttribute(name,new T.BufferAttribute(new Float32Array(Math.max(n,100)*size),size))
   }
   const {position,lineDistance}=g.attributes
   let d=0
   for(let i=0;i<n;i++){
     const [x,y,z]=pts[i]
     position.setXYZ(i,x,y,z)
     if(dash&&i){const a=pts[i-1];d+=Math.hypot(x-a[0],y-a[1],z-a[2])}
     lineDistance.setX(i,d)
   }
   g.setDrawRange(0,n);position.needsUpdate=true;lineDistance.needsUpdate=true
   return o
 }
 function texture(key,w,h,draw,sprite=false){
   return use('art/'+key,()=>{
     const canvas=document.createElement('canvas')
     canvas.width=w;canvas.height=h
     draw(canvas.getContext('2d'),w,h)
     const map=new T.CanvasTexture(canvas)
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     const opt={map,transparent:true,depthWrite:false,toneMapped:false}
     return sprite?new T.SpriteMaterial(opt):new T.MeshBasicMaterial({...opt,side:T.DoubleSide})
   })
 }
 function globe(x,y,z,r,draw){
   const tex=texture('globe',1536,768,draw)
   const mat=use('planet',()=>new T.MeshStandardMaterial({map:tex.map,roughness:.69,metalness:.03}))
   const o=mesh(use('sphere',()=>new T.SphereGeometry(1,80,50)),mat,x,y,z)
   o.scale.setScalar(r)
   return o
 }
 function plate(x,y,z,w,h,draw,key=''){
   const k=Math.min(340,2048/Math.max(w,h)),W=Math.max(4,Math.ceil(w*k)),H=Math.max(4,Math.ceil(h*k))
   const mat=texture('plate/'+(key||draw.toString())+'/'+W+'/'+H,W,H,draw)
   const o=mesh(face(),mat,x,y,z)
   o.scale.set(w,h,1);o.renderOrder=2
   return o
 }
 function shadow(x,y,z,w,d,alpha=.22){
   const mat=texture('contact/'+alpha,128,128,ctx=>{
     const gradient=ctx.createRadialGradient(64,64,0,64,64,64)
     gradient.addColorStop(0,'rgba(23,53,92,'+alpha+')')
     gradient.addColorStop(.48,'rgba(23,53,92,'+alpha*.63+')')
     gradient.addColorStop(1,'rgba(23,53,92,0)')
     ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
   })
   const o=mesh(face(),mat,x,y,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);o.renderOrder=-4
   return o
 }
 function label(x,y,z,text,size=.22,color='#224166',background=false){
   const str=String(text),h=88,w=Math.ceil(42+[...str].reduce((n,v)=>n+(v.charCodeAt(0)>255?56:33),0))
   const m=texture('label/'+str+'/'+keyOf(color)+'/'+background,w,h,ctx=>{
     if(background){
       ctx.fillStyle='rgba(255,255,255,.95)'
       ctx.beginPath();ctx.roundRect(0,0,w,h,26);ctx.fill()
     }
     ctx.font='600 53px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft Yahei",sans-serif'
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
     if(!background&&new T.Color(paint(color).color).g<.5){ctx.lineWidth=4;ctx.strokeStyle='#ffffffbb';ctx.strokeText(str,w/2,46,w-12)}
     ctx.fillStyle=htmlColor(color);ctx.fillText(str,w/2,46,w-12)
   },true)
   // Screen-aligned annotations must not be sliced diagonally by nearby
   // geometry when the camera is tilted. Light instrument lettering follows
   // the front plane of its housing instead.
   if(!background&&new T.Color(paint(color).color).g>.57){
     const surface=use('face/'+m.id,()=>new T.MeshBasicMaterial({map:m.map,transparent:true,depthWrite:false}))
     const sign=mesh(face(),surface,x,y,z)
     sign.scale.set(size*w/57,size*h/57,1);sign.renderOrder=4
     return sign
   }
   m.depthTest=false;m.alphaTest=.28
   const o=object('label',()=>new T.Sprite(m))
   o.material=m;o.position.set(x,y,z);o.scale.set(size*w/57,size*h/57,1);o.renderOrder=6
   o.userData.typeHeight=size;o.userData.aspect=w/h
   return o
 }
 function hot(o,fn,cursor='grab'){
   o.userData.action={fn,cursor}
   touch.push(o)
   return o
 }
 function playable(o){return hot(o,(_s,_x,_y,clicked)=>{if(clicked)invoke()},'pointer')}
 const kit={part,lift,globe,box,ball,cyl,rod,ring,arrow,line,tube,plate,label,shadow,hot,playable,...palette,time:0}
 return {touch,kit,groups,parts,paint(rig,state,seconds,hidden,open=1,selection=null){
   tick++;touch.length=groups.length=parts.length=0;active=selection;kit.open=open
   for(const bin of bins.values())bin.n=0
   kit.time=seconds;kit.hidden=hidden
   rig.draw(kit,state)
   if(open<1){
     for(const item of groups){
       const delta=point(item.offset).multiplyScalar(1-open)
       for(const o of item.objects)o.position.add(delta)
     }
     if(open<.8)for(const o of bins.get('label')?.items||[])o.visible=false
   }
   for(const {items,n} of bins.values())for(let i=n;i<items.length;i++)items[i].visible=false
   if(resources.size>210)for(const [key,r] of resources){
     if(tick-r.age>1){clearResource(r);resources.delete(key)}
   }
 },dispose(){
   for(const r of resources.values())clearResource(r)
   for(const o of bins.get('line')?.items||[])o.geometry.dispose()
   resources.clear();bins.clear();root.clear()
 }}
}
