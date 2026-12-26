import * as T from 'three'
import {mergeGeometries, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {metal,box,drum,screw,decal,contact} from './ticker-hardware.js'

// The reed is centred on y=1.06, the tape on x=2.37. Each assembly keeps
// world coordinates, so the stage can lift it away without a pivot change.
const tapeX=2.37, magnetX=.495, holderX=-3.62
const group=name=>{const g=new T.Group();g.name=name;return g}

// One continuous return yoke. Local u is -z, the extrusion runs along x.
// Leave a flat on each lip for the ground face of its magnetic shoe.
function returnYoke(parent,material){
 const bevel=.022, width=.96
 const front=-.548+bevel,back=.773-bevel,throat=.486+bevel
 const y0=bevel,y1=.468-bevel,y2=1.584+bevel,y3=1.94-bevel
 const outer=.057,nose=.037,inner=.071
 const p=new T.Shape()
 p.moveTo(front+nose,y0)
 p.lineTo(back-outer,y0)
 p.quadraticCurveTo(back,y0,back,y0+outer)
 p.lineTo(back,y3-outer)
 p.quadraticCurveTo(back,y3,back-outer,y3)
 p.lineTo(front+nose,y3)
 p.quadraticCurveTo(front,y3,front,y3-nose)
 p.lineTo(front,y2+nose)
 p.quadraticCurveTo(front,y2,front+nose,y2)
 p.lineTo(throat-inner,y2)
 p.quadraticCurveTo(throat,y2,throat,y2-inner)
 p.lineTo(throat,y1+inner)
 p.quadraticCurveTo(throat,y1,throat-inner,y1)
 p.lineTo(front+nose,y1)
 p.quadraticCurveTo(front,y1,front,y1-nose)
 p.lineTo(front,y0+nose)
 p.quadraticCurveTo(front,y0,front+nose,y0)
 p.closePath()
 const raw=new T.ExtrudeGeometry(p,{
  depth:width-2*bevel,steps:1,curveSegments:7,
  bevelThickness:bevel,bevelSize:bevel,bevelSegments:5
 })
 const rounded=toCreasedNormals(raw,Math.PI/4)
 if(rounded!==raw)raw.dispose()
 const core=new T.Mesh(rounded,material)
 core.name='return-yoke'
 core.rotation.y=Math.PI/2
 core.position.x=magnetX-width/2+bevel
 parent.add(core)
}

function poleMark(parent,letter,y,z,face,w,h){
 const mark=decal(parent,magnetX,y,z,w,h,face==='bottom'?'top':face,(c,W,H)=>{
  c.font='600 '+Math.round(.88*H)+'px Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='rgba(255,255,249,.95)'
  c.fillText(letter,.5*W,.535*H)
 })
 if(face==='bottom')mark.rotation.x=Math.PI/2
}
function horseshoe(parent,p){
 returnYoke(parent,p.iron)
 const X=magnetX
 contact(parent,X,.002,-.09,1.69,2.018,.48)
 // Top N and bottom S. The exposed faces, y=1.424 and y=.68, are
 // outside the full travel of the reed including its thickness.
 for(const [label,mat,y1,y2] of [['S',p.blue,.468,.68],['N',p.red,1.424,1.584]]){
  const y=(y1+y2)/2
  box(parent,mat,X,y,.087,.868,y2-y1,.89,.027).name=label+'-pole'
  poleMark(parent,label,y,.533,'front',.165,.119)
  const top=label==='S'
  poleMark(parent,label,top?y2+.001:y1-.001,.068,top?'top':'bottom',.207,.162)
 }
 // Thin black seam below the stamped cap, plus a captive screw and washer.
 box(parent,p.seam,X,1.945,-.112,.953,.011,1.248,.004)
 box(parent,p.plate,X,2.004,-.077,1.15,.108,1.509,.024)
 drum(parent,p.chrome,X,2.068,-.207,.115,.02,'y',.004)
 screw(parent,X,2.078,-.207,.093)
}

function fixedClamp(parent,p){
 const X=holderX
 // A small foot fixes the pedestal without approaching the two terminals.
 contact(parent,X,.003,0,1.086,1.372,.48)
 box(parent,p.seam,X,.017,0,.527,.034,1.003,.014)
 box(parent,p.iron,X,.071,0,.556,.084,1.012,.019)
 box(parent,p.iron,X,.515,0,.347,.809,.528,.041)
 box(parent,p.carrier,X,.133,0,.406,.062,.596,.015)
 for(const end of [-1,1]){
  const z=end*.392
  screw(parent,X,.113,z,.058)
 }
 // The bed just touches the underside of the .037-thick reed. Both screws
 // sit behind the end of the strip, so the clamp can slide away along -z.
 box(parent,p.carrier,X,.93,0,.414,.072,.617,.016)
 box(parent,p.plate,X,1.00275,0,.461,.0775,.689,.013)
 box(parent,p.carrier,-3.782,1.06025,0,.068,.0375,.527,.005)
 for(const sign of [-1,1]){
  const z=sign*.186
  drum(parent,p.chrome,-3.778,1.188,z,.057,.012,'y',0)
  screw(parent,-3.778,1.194,z,.045)
 }
 // Keep the contact plane exact. The first free section starts at x=-3.39.
 box(parent,p.plate,X,1.1305,0,.46,.103,.69,.014).name='reed-clamping-plate'
}

// A continuous round-section wire with the short 45° bends found on the
// paper guides. Mitered rings give each corner a continuous highlight with
// no welded cylinders or visible end caps at the bends.
function formedWire(){
 const radius=.032,side=.432,shoulder=.231,top=.34-radius,n=28
 const profile=[[-side,.048],[-side,shoulder],[-side+.096,top],[side-.096,top],[side,shoulder],[side,.048]]
 const P=profile.map(([x,y])=>new T.Vector2(x,y))
 const tangents=P.slice(1).map((v,i)=>v.clone().sub(P[i]).normalize())
 const position=[],normal=[],uv=[],triangles=[]
 let length=0
 P.forEach((v,i)=>{
  if(i)length+=v.distanceTo(P[i-1])
  const prev=tangents[i-1]??tangents[0],next=tangents[i]??prev
  const t=prev.clone().add(next).normalize(),stretch=1/t.dot(prev)
  for(let j=0;j<=n;j++){
   const theta=Math.PI*2*j/n,c=Math.cos(theta),s=Math.sin(theta)
   const nx=-t.y*c,ny=t.x*c
   position.push(v.x+radius*nx*stretch,v.y+radius*ny*stretch,radius*s)
   normal.push(nx,ny,s)
   uv.push(length*2,j/n)
   if(i&&j){
    const b=i*(n+1)+j,a=b-n-1
    triangles.push(a-1,a,b,b,b-1,a-1)
   }
  }
 })
 const geo=new T.BufferGeometry()
 geo.setIndex(triangles)
 for(const [key,values,width] of [['position',position,3],['normal',normal,3],['uv',uv,2]]){
  geo.setAttribute(key,new T.Float32BufferAttribute(values,width))
 }
 return geo
}

function tapeGuides(parent,p){
 const wire=formedWire()
 for(const z of [-1.503,1.503]){
  const bar=new T.Mesh(wire,p.chrome)
  bar.position.set(tapeX,0,z)
  bar.name=z<0?'infeed-guide':'outfeed-guide'
  parent.add(bar)
  for(const sign of [-1,1]){
   const x=tapeX+sign*.432
   contact(parent,x,.003,z,.357,.412,.392)
   box(parent,p.plate,x,.022,z,.186,.044,.235,.009)
   drum(parent,p.seam,x,.044,z,.051,.003,'y',0)
   drum(parent,p.chrome,x,.049,z,.046,.009,'y',.002)
  }
 }
 contact(parent,tapeX,.003,0,1.455,1.991,.365)
 box(parent,p.pad,tapeX,.025,0,.92,.05,1.55,.008).name='anvil'
}

// The groups move as rigid bodies. Batch only solid metals, keeping decals
// and contact shadows separate so they can retain their own render order.
function batch(parent){
 const batches=new Map()
 parent.updateMatrixWorld(true)
 parent.traverse(mesh=>{
  const m=mesh.material
  if(mesh.name||!m?.isMeshStandardMaterial||m.transparent)return
  const key=[m.color.getHexString(),m.metalness,m.roughness,m.bumpMap?.uuid,m.bumpScale].join('/')
  const list=batches.get(key)??[]
  list.push(mesh)
  batches.set(key,list)
 })
 const obsolete=new Set()
 for(const members of batches.values()){
  if(members.length<2)continue
  const pieces=members.map(o=>{
   const g=o.geometry
   const piece=g.index?g.toNonIndexed():g.clone()
   piece.applyMatrix4(o.matrixWorld)
   obsolete.add(g)
   return piece
  })
  const joined=mergeGeometries(pieces,false)
  pieces.forEach(g=>g.dispose())
  for(const mesh of members)mesh.removeFromParent()
  const combined=new T.Mesh(joined,members[0].material)
  combined.name=parent.name+'-fittings'
  parent.add(combined)
 }
 for(const child of [...parent.children])if(child.isGroup&&!child.children.length)parent.remove(child)
 obsolete.forEach(g=>g.dispose())
}

// The stage uses a material's emission to highlight a selected assembly.
// Share texture maps but never a mutable material across two assemblies.
function finishes(...keys){
 const recipes={
  iron:['#31393f',.59,.344,'powder'],
  carrier:['#53606b',.73,.32,'brushed'],
  seam:['#202931',.43,.496,'satin'],
  chrome:['#d1dce0',.918,.199,'satin'],
  plate:['#aab8c1',.824,.252,'brushed'],
  pad:['#aabac3',.755,.296,'brushed'],
  red:['#f34743',.169,.269,'satin'],
  blue:['#249fdf',.161,.27,'satin']
 }
 return Object.fromEntries(keys.map(key=>[key,metal(...recipes[key])]))
}

export function makeMagnet(){
 const magnet=group('magnet'),holder=group('holder'),guides=group('guides')
 horseshoe(magnet,finishes('iron','seam','plate','chrome','red','blue'))
 fixedClamp(holder,finishes('iron','seam','plate','chrome','carrier'))
 tapeGuides(guides,finishes('seam','plate','chrome','pad'))
 for(const g of [magnet,holder,guides])batch(g)
 return {magnet,holder,guides}
}
