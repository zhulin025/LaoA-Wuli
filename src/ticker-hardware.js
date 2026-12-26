import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi=Math.PI,up=new T.Vector3(0,1,0)
const maps=new Map()
// Pack relief and microsurface roughness into one tile. Brushing follows
// the long axis of extrusions and circles turned parts at their shoulders.
function tooling(type){
 if(maps.has(type))return maps.get(type)
 let seed=937133
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5
 const n=512,data=new Uint8Array(n*n*4)
 const brushed=type==='brushed',paper=type==='paper'
 for(let j=0;j<n;j++){
   const groove=rand()*.91+Math.sin(j*1.33)*.08
   for(let i=0;i<n;i++){
     const v=brushed?groove+.41*rand():paper?rand()+.19*groove:rand()
     const q=4*(i+j*n)
     data[q]=128+110*v;data[q+1]=210+47*v;data[q+2]=222;data[q+3]=255
   }
 }
 const texture=new T.DataTexture(data,n,n)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true;texture.anisotropy=8
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.repeat.set(brushed?1:2,2)
 texture.needsUpdate=true
 maps.set(type,texture)
 return texture
}
export function metal(color,metalness=.84,roughness=.27,grain='brushed'){
 const opts={color,metalness,roughness}
 if(grain!=='none'){
   const map=tooling(grain)
   opts.roughnessMap=map;opts.roughness=Math.min(1,roughness*1.21)
   opts.bumpMap=map
   opts.bumpScale=({brushed:.00097,powder:.00124,satin:.00045,paper:.00098})[grain]??.0008
 }
 return new T.MeshStandardMaterial(opts)
}
function mesh(parent,material,geometry,x,y,z){
 const o=new T.Mesh(geometry,material)
 o.position.set(x,y,z);parent.add(o)
 return o
}
export function box(parent,mat,x,y,z,w,h,d,r=0){
 return mesh(parent,mat,r?new RoundedBoxGeometry(w,h,d,r>.03?4:2,Math.min(r,.49*w,.49*h,.49*d)):new T.BoxGeometry(w,h,d),x,y,z)
}
export function drum(parent,mat,x,y,z,r,length,axis='y',bevel=.012){
 const b=Math.min(bevel,r*.32,length*.42)
 const n=r>.5?112:r>.185?72:r>.05?48:24
 let g
 if(b>0){
   const profile=[new T.Vector2(0,-length/2)]
   for(let i=0;i<=4;i++){
     const a=pi*i/8
     profile.push(new T.Vector2(r-b+b*Math.sin(a),-length/2+b*(1-Math.cos(a))))
   }
   profile.push(...profile.slice().reverse().map(v=>new T.Vector2(v.x,-v.y)))
   g=new T.LatheGeometry(profile,n)
   const {normal,uv}=g.attributes
   for(let i=0;i<=n;i++)for(let j=0;j<profile.length;j++){
     const a=2*pi*i/n,t=pi/8*(j<6?Math.max(0,j-1):8-Math.max(0,10-j))
     const idx=i*profile.length+j,p=profile[j]
     normal.setXYZ(idx,Math.sin(a)*Math.sin(t),-Math.cos(t),Math.cos(a)*Math.sin(t))
     uv.setXY(idx,i/n,.5+(p.y+Math.sign(p.y)*(r-p.x))/(length+r*2))
   }
 }else g=new T.CylinderGeometry(r,r,length,n)
 const o=mesh(parent,mat,g,x,y,z)
 if(axis==='x')o.rotation.z=-pi/2
 if(axis==='z')o.rotation.x=pi/2
 return o
}
export function rod(parent,mat,a,b,r){
 const start=new T.Vector3(...a),end=new T.Vector3(...b)
 const p=start.clone().lerp(end,.5),d=end.sub(start)
 const o=drum(parent,mat,p.x,p.y,p.z,r,d.length(),'y',0)
 o.quaternion.setFromUnitVectors(up,d.normalize())
 return o
}
export function screw(parent,x,y,z,r=.069,axis='y'){
 const cap=new T.Group()
 parent.add(cap);cap.position.set(x,y,z)
 if(axis==='z')cap.rotation.x=pi/2
 if(axis==='x')cap.rotation.z=-pi/2
 cap.rotateY(x*31+y*19+z*11)
 const seat=metal('#48535c',.78,.34,'none'),chrome=metal('#c8d0d3',.92,.23),slot=metal('#19252e',.53,.38,'none')
 drum(cap,seat,0,.06*r,0,r*1.14,r*.135,'y',r*.036)
 drum(cap,chrome,0,.294*r,0,r,r*.42,'y',r*.145)
 for(const a of [0,pi/2])box(cap,slot,0,.505*r,0,1.34*r,.022*r,.234*r).rotation.y=a
 return cap
}
export function decal(parent,x,y,z,w,h,face,draw){
 if(typeof document==='undefined')return new T.Object3D()
 const c=document.createElement('canvas')
 const W=c.width=Math.max(256,Math.min(2048,Math.ceil(800*w))),H=c.height=Math.max(32,Math.ceil(W*h/w))
 draw(c.getContext('2d'),W,H)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const o=mesh(parent,m,new T.PlaneGeometry(w,h),x,y,z)
 if(face==='top')o.rotation.x=-pi/2
 o.renderOrder=3
 return o
}
let falloff
export function contact(parent,x,y,z,w,d,opacity=.38){
 if(!falloff){
   const n=128,pixels=new Uint8Array(n*n*4)
   for(let i=0;i<n*n;i++){
     const u=(i%n-63.5)/64,v=(Math.floor(i/n)-63.5)/64
     pixels.set([255,255,255,255*Math.pow(Math.max(0,1-u*u-v*v),2.4)],4*i)
   }
   falloff=new T.DataTexture(pixels,n,n)
   falloff.magFilter=T.LinearFilter;falloff.needsUpdate=true
 }
 const o=mesh(parent,new T.MeshBasicMaterial({map:falloff,color:0x061329,opacity,transparent:true,depthWrite:false}),new T.PlaneGeometry(w,d),x,y,z)
 o.rotation.x=-pi/2;o.renderOrder=-1;o.userData.shadow=true
 return o
}
