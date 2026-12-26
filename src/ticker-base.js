import * as T from 'three'
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {metal,box,drum,rod,screw,decal} from './ticker-hardware.js'

const tau=2*Math.PI
function assembly(name){
 const group=new T.Group()
 group.name=name
 return group
}
function add(parent,material,geometry,x,y,z){
 const object=new T.Mesh(geometry,material)
 object.position.set(x,y,z)
 parent.add(object)
 return object
}

// Keep the assemblies independently pickable, but submit shared finishes such
// as the four feet, screw caps and screw slots together within each assembly.
function batch(parent){
 const buckets=new Map()
 parent.updateMatrixWorld()
 parent.traverse(o=>{
  if(!o.isMesh || !o.material.isMeshStandardMaterial || o.material.transparent)return
  const m=o.material
  const key=[m.color.getHex(),m.metalness,m.roughness,m.bumpMap?.id,m.map?.id].join(':')
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(o)
 })
 for(const meshes of buckets.values()){
  if(meshes.length<2)continue
  const geom=mergeGeometries(meshes.map(o=>{
   const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
   if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
   return g
  }))
  add(parent,meshes[0].material,geom,0,0,0)
  for(const o of meshes)o.removeFromParent()
 }
 for(const o of parent.children.slice())if(o.isGroup&&!o.children.length)o.removeFromParent()
 return parent
}

// A radial section is given bottom to top in (radius, world height).
// Arc-length UVs keep the fine circular machining marks continuous over bevels.
function turned(parent,material,x,z,profile,n=48){
 const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
 g.normalizeNormals()
 const {uv}=g.attributes
 const distance=[0]
 for(let i=1;i<profile.length;i++){
  const [r,y]=profile[i],[R,Y]=profile[i-1]
  distance.push(distance[i-1]+Math.hypot(r-R,y-Y))
 }
 for(let i=0;i<=n;i++)for(let j=0;j<profile.length;j++){
  uv.setXY(i*profile.length+j,i/n,distance[j]/distance.at(-1))
 }
 return add(parent,material,g,x,0,z)
}

function nameplate(c,w,h){
 c.save()
 c.textAlign='center'
 c.textBaseline='middle'
 c.lineWidth=.004*h
 c.strokeStyle='rgba(243,248,255,.45)'
 c.strokeRect(.019*w,.086*h,.962*w,.828*h)
 // Two offset impressions imitate the bright lip and recessed centre of etching.
 for(const [text,size,y,weight] of [['电 磁 打 点 计 时 器',.317,.365,600],['6 V  AC     ·     50 Hz',.222,.70,550]]){
  c.font=weight+' '+(h*size)+'px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif'
  c.strokeStyle='rgba(26,39,48,.6)'
  c.lineWidth=h*.011
  c.strokeText(text,w*.5,h*y,w*.77)
  c.fillStyle='rgba(24,34,40,.82)'
  c.fillText(text,w*.5,h*(y-.008),w*.77)
  c.fillStyle='rgba(243,248,252,.94)'
  c.fillText(text,w*.5,h*y,w*.77)
 }
 c.restore()
}

function makeChassis(){
 const base=assembly('base')
 const pan=metal('#2a3237',.49,.255,'powder'),lid=metal('#373f44',.41,.38,'powder')
 const seam=metal('#111920',.38,.36,'satin'),rubber=metal('#22292c',.025,.68,'powder')
 const satin=metal('#9baab3',.79,.33),bright=metal('#c8d0d3',.92,.23)
 // A rolled edge returns under the separate flat metal lid at y = 0.
 box(base,pan,0,-.244,0,8.8,.432,4,.109)
 box(base,seam,0,-.026,0,8.478,.018,3.716,.008)
 box(base,lid,0,-.0105,0,8.46,.021,3.702,.009)
 for(const x of [-4.045,4.045])for(const z of [-1.68,1.68]){
  turned(base,rubber,x,z,[
   [0,-.586],[.093,-.586],[.111,-.60],[.159,-.60],[.177,-.593],
   [.19,-.579],[.195,-.566],[.212,-.491],[.212,-.483],[.207,-.477],[0,-.477]
  ],40)
  turned(base,seam,x,z,[
   [0,-.48],[.206,-.48],[.211,-.475],[.211,-.462],[.206,-.457],[0,-.457]
  ],40)
  screw(base,x,.0003,z,.08)
 }

 // The thin plate sits flat on the front strip. Its two rivets leave the
 // centre clear for the AC rating when viewed from the front of the bench.
 const a=-1.58,b=1.48
 box(base,seam,a,.003,b,3.51,.009,.712,.004)
 box(base,satin,a,.019,b,3.5,.027,.70,.011)
 decal(base,a,.0334,b,3.48,.686,'top',nameplate)
 for(const side of [-1,1]){
  const x=a+1.532*side
  drum(base,seam,x,.033,b,.053,.006,'y',.002)
  drum(base,bright,x,.041,b,.044,.014,'y',.005)
  drum(base,satin,x,.048,b,.012,.002,'y',0)
 }
 return batch(base)
}

function makeWeight(){
 const weight=assembly('weight'),x=5.82,z=-.50
 const polished=metal('#becbd1',.928,.189),face=metal('#cbd6da',.844,.269)
 const collar=metal('#5e6b74',.865,.273),dark=metal('#404d54',.84,.31)
 // Machined shoulder, hairline groove and a flat foot. No projected shadow
 // geometry travels with the weight when it lifts clear of the worktop.
 turned(weight,polished,x,z,[
  [0,-.600],[.417,-.600],[.428,-.598],[.443,-.583],[.446,-.577],
  [.446,-.558],[.442,-.556],[.442,-.549],[.446,-.547],[.446,.128],
  [.443,.135],[.431,.147],[.425,.149],[0,.149]
 ],96)
 turned(weight,face,x,z,[
  [0,.146],[.426,.146],[.426,.15],[.418,.157],[.407,.158],
  [.388,.158],[.385,.154],[.382,.158],[.168,.158],[.164,.155],[.16,.158],[0,.158]
 ],96)
 drum(weight,dark,x,.163,z,.148,.014,'y',.004)
 turned(weight,collar,x,z,[
  [0,.166],[.137,.166],[.141,.171],[.141,.181],[.136,.184],
  [.136,.272],[.131,.281],[.12,.289],[0,.289]
 ])
 drum(weight,polished,x,.291,z,.115,.012,'y',.005)
 drum(weight,dark,x,.297,z,.041,.004,'y',.001)

 // Open eye bent from one piece of round wire, let into the boss at its nadir.
 const radius=.142,wire=.025,cy=.453,ang=.285,start=2.51,end=tau+1.62
 const eye=add(weight,polished,new T.TorusGeometry(radius,wire,14,72,end-start),x,cy,z)
 eye.rotation.order='YXZ'
 eye.rotation.set(0,ang,start)
 for(const angle of [start,end]){
  const u=radius*Math.cos(angle)
  add(weight,polished,new T.SphereGeometry(wire,14,10),
    x+u*Math.cos(ang),cy+radius*Math.sin(angle),z-u*Math.sin(ang))
 }
 drum(weight,polished,x,.305,z,.025,.042,'y',.002)
 return batch(weight)
}

// The crest follows a single helix. A short land on each turn catches the
// light separately from the flanks, even in a close view of the clamp.
function thread(parent,material,x,z,lower,turns){
 const pitch=.048,n=32,section=[[.053,-.022],[.077,-.006],[.077,.006],[.053,.022]]
 const pos=[],uv=[],tri=[]
 for(let i=0;i<=turns*n;i++){
  const angle=i*tau/n,y=lower+pitch*i/n
  for(const [r,dy] of section){
   pos.push(x+r*Math.cos(angle),y+dy,z-r*Math.sin(angle))
   uv.push(i/n,(y+dy-lower)/(turns*pitch))
  }
  if(i>0)for(let j=0;j<3;j++){
   const v=(i-1)*4+j
   tri.push(v,v+4,v+1,v+1,v+4,v+5)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(tri)
 g.computeVertexNormals()
 add(parent,material,g,0,0,0)
}

function makeClamp(){
 const clamp=assembly('clamp'),x=-3.69,z=1.63
 const iron=metal('#414e58',.66,.286,'powder'),liner=metal('#20262d',.095,.58,'powder')
 const machined=metal('#aab7bf',.88,.286),chrome=metal('#cfdbde',.92,.194)
 const temper=metal('#576670',.86,.311)

 // Forged C frame. The two inner fillets are clear of the left edge of both
 // the chassis and desk. The upper pad misses the screw by the front foot.
 const frame=new T.Shape()
 frame.moveTo(-3.538,.286)
 frame.lineTo(-4.646,.286)
 frame.quadraticCurveTo(-4.778,.286,-4.778,.154)
 frame.lineTo(-4.778,-1.979)
 frame.quadraticCurveTo(-4.778,-2.111,-4.646,-2.111)
 frame.lineTo(-3.533,-2.111)
 frame.quadraticCurveTo(-3.483,-2.111,-3.483,-2.061)
 frame.lineTo(-3.483,-1.949)
 frame.quadraticCurveTo(-3.483,-1.898,-3.534,-1.898)
 frame.lineTo(-4.441,-1.898)
 frame.quadraticCurveTo(-4.556,-1.898,-4.556,-1.783)
 frame.lineTo(-4.556,.003)
 frame.quadraticCurveTo(-4.556,.119,-4.44,.119)
 frame.lineTo(-3.538,.119)
 frame.quadraticCurveTo(-3.487,.119,-3.487,.171)
 frame.lineTo(-3.487,.235)
 frame.quadraticCurveTo(-3.487,.286,-3.538,.286)
 frame.closePath()
 const shape=new T.ExtrudeGeometry(frame,{
  depth:.395,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:4,curveSegments:6
 })
 add(clamp,iron,toCreasedNormals(shape,Math.PI/5),0,0,z-.1975)
 box(clamp,temper,x,.077,z,.388,.03,.419,.011)
 box(clamp,liner,x,.032,z,.366,.064,.398,.019)

 batch(clamp)
 const spindle=assembly('spindle')
 // The swivel pad presses flush against the underside of the tabletop.
 drum(spindle,liner,x,-1.361,z,.221,.022,'y',.006)
 turned(spindle,machined,x,z,[
  [0,-1.504],[.086,-1.504],[.100,-1.494],[.108,-1.464],
  [.199,-1.439],[.228,-1.435],[.239,-1.427],[.239,-1.38],
  [.231,-1.371],[0,-1.371]
 ],64)
 drum(spindle,chrome,x,-1.400,z,.240,.012,'y',.003)
 add(spindle,chrome,new T.SphereGeometry(.082,32,16),x,-1.483,z)
 drum(spindle,temper,x,-1.923,z,.056,.81,'y',.005)
 thread(spindle,chrome,x,z,-1.908,8)
 thread(spindle,chrome,x,z,-2.29,4)
 drum(spindle,temper,x,-1.863,z,.140,.044,'y',.008)
 drum(spindle,temper,x,-2.151,z,.135,.046,'y',.008)

 // Cross-drilled spindle end and a sliding tommy bar with captive stops.
 turned(spindle,machined,x,z,[
  [0,-2.48],[.086,-2.48],[.108,-2.461],[.108,-2.327],
  [.099,-2.315],[.086,-2.302],[.086,-2.276],[0,-2.276]
 ])
 const h=-2.392,cx=x-.106
 rod(spindle,chrome,[cx-.537,h,z],[cx+.537,h,z],.036)
 for(const side of [-1,1]){
  drum(spindle,temper,x+.102*side,h,z,.049,.018,'x',.005)
  drum(spindle,machined,cx+.534*side,h,z,.057,.071,'x',.015)
  drum(spindle,chrome,cx+.564*side,h,z,.053,.021,'x',.008)
 }
 // Pivot about the threaded shaft, preserving world coordinates at rest.
 batch(spindle)
 for(const o of spindle.children){o.position.x-=x;o.position.z-=z}
 spindle.position.set(x,0,z)
 clamp.add(spindle)
 return clamp
}

// Deterministic, low-contrast grain along the exposed edge of the worktop.
function beech(){
 const w=1024,h=100,pixels=new Uint8Array(w*h*4)
 let seed=12671
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 const bands=Array.from({length:h+20},rand)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w
  const v=y+10+2.25*Math.sin(5*u+.042*y)+.68*Math.sin(18*u-.05*y)+.31*Math.sin(41*u+.06*y)
  const i=Math.floor(v),f=v-i
  const t=9*(bands[i]*(1-f)+bands[i+1]*f)+2.8*Math.sin(v*.47)+1.4*Math.cos(v*1.72+u*4)+rand()*6
  pixels.set([163+t,128+t,83+t*.9,255],(y*w+x)*4)
 }
 const map=new T.DataTexture(pixels,w,h)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=8
 map.needsUpdate=true
 const wood=metal('#ffffff',.015,.558,'satin')
 wood.map=map
 return wood
}

function makeBench(){
 const bench=assembly('bench')
 const top=metal('#638493',.083,.49,'powder'),bond=metal('#455a63',.158,.474,'satin')
 box(bench,beech(),1.5,-1.017,0,11.786,.666,6.546,.039)
 box(bench,bond,1.5,-.676,0,11.778,.024,6.538,.008)
 box(bench,top,1.5,-.634,0,11.8,.068,6.56,.023)
 return bench
}

export function makeBase(){
 return {base:makeChassis(),weight:makeWeight(),clamp:makeClamp(),bench:makeBench()}
}
