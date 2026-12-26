import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {metal,box,drum,rod,screw,decal,contact} from './ticker-hardware.js'

const pi=Math.PI, tau=2*pi
const X=-1.75, Y=1.06, shellRadius=.752
const start=-2.89, finish=-.61, windingRadius=.712
const left=-3.01,right=-.49, cheek=.09
const leadY=.672,leadZ=.705
const paperLength=2.319
const vec=p=>new T.Vector3(...p)

function part(name){
  const g=new T.Group()
  g.name=name
  return g
}
function add(g,m,geometry,x=0,y=0,z=0){
  const a=new T.Mesh(geometry,m)
  a.position.set(x,y,z)
  g.add(a)
  return a
}
function ring(g,m,x,y,z,r,t,axis='x',n=72){
  const a=add(g,m,new T.TorusGeometry(r,t,8,n),x,y,z)
  if(axis==='x')a.rotation.y=pi/2
  if(axis==='y')a.rotation.x=-pi/2
  return a
}
function cable(g,m,points,r,steps=36){
  const path=new T.CatmullRomCurve3(points.map(vec))
  return add(g,m,new T.TubeGeometry(path,steps,r,12,false))
}
function roundRect(p,w,h,r){
  const a=w/2,b=h/2
  p.moveTo(-a+r,-b)
  p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r)
  p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b)
  p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r)
  p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b)
  p.closePath()
  return p
}
function extruded(shape,d,b,segments=6){
  const geometry=new T.ExtrudeGeometry(shape,{
    steps:1,depth:d-2*b,curveSegments:segments,bevelSize:b,bevelThickness:b,bevelSegments:3
  })
  geometry.translate(0,0,b-d/2)
  return geometry
}
// The shuttle and iron stack pass through real rectangular openings in both
// flanges and in the winding mandrel. The left end carries two lead eyelets.
function bobbin(g){
  const flange=metal('#d6e7a7',.035,.43,'satin')
  const ivory=metal('#eee9c4',.05,.51,'satin')
  const foot=metal('#607787',.8,.29)
  const gold=metal('#e1ab56',.83,.25)
  const insert=metal('#394449',.55,.36)
  const b=.008
  for(const side of [-1,1]){
    const outer=side<0?left:right,at=outer-side*cheek/2
    const s=roundRect(new T.Shape(),1.85-2*b,1.92-2*b,.045)
    s.holes.push(roundRect(new T.Path(),.756+2*b,.646+2*b,.017))
    if(side<0){
      for(const sign of [-1,1]){
        const h=new T.Path()
        h.absarc(-sign*leadZ,leadY-Y,.048+b,0,tau,true)
        s.holes.push(h)
      }
    }
    const piece=extruded(s,cheek,b)
    piece.rotateY(pi/2)
    add(g,flange,piece,at,Y,0)
    // The narrow steel pedestal laps the lower edge of the moulding.
    box(g,foot,outer+.053*side,.053,0,.244,.106,1.692,.023)
    box(g,foot,outer+.077*side,.136,0,.151,.106,1.636,.015)
    for(const sign of [-1,1]){
      box(g,flange,at,.066,sign*.873,.086,.132,.101,.012)
      screw(g,outer+.077*side,.189,sign*.684,.048)
    }
    contact(g,outer+.035*side,.003,0,.611,2.158,.51)
  }
  const s=new T.Shape()
  s.absarc(0,0,.526,0,tau)
  s.holes.push(roundRect(new T.Path(),.766,.656,.017))
  const mandrel=extruded(s,2.34,.005,24)
  mandrel.rotateY(pi/2)
  add(g,ivory,mandrel,X,Y,0)
  for(const sign of [-1,1]){
    const z=sign*leadZ
    drum(g,gold,-2.965,leadY,z,.046,.108,'x',.004)
    ring(g,gold,-3.011,leadY,z,.047,.013,'x',32)
    drum(g,insert,-3.019,leadY,z,.037,.012,'x',.002)
    ring(g,gold,-2.919,leadY,z,.048,.009,'x',32)
  }
}

// An indexed swept section, with the same pitch all the way across the spool.
// One continuous lacquered strand, rather than a stack of independent rings.
function helix(){
  const turns=71+2/3, slices=48*turns, sides=9
  const n=(slices+1)*(sides+1)
  const xyz=new Float32Array(n*3),normal=new Float32Array(n*3),tint=new Float32Array(n*3)
  const uv=new Float32Array(n*2),indices=new Uint16Array(6*slices*sides)
  const pitch=(finish-start)/turns,wireRadius=.493*pitch
  const dx=pitch/tau,len=Math.hypot(windingRadius,dx),a=dx/len,b=windingRadius/len
  let count=0
  for(let i=0;i<=slices;i++){
    const u=i/slices,angle=tau*u*turns-pi/6
    const s=Math.sin(angle),c=Math.cos(angle),x=start+u*(finish-start)
    const tone=.967+.025*Math.sin(u*35.7)+.008*Math.sin(u*116.4)
    for(let j=0;j<=sides;j++){
      const v=j/sides,co=Math.cos(tau*v),si=Math.sin(tau*v)
      const nx=b*si,ny=s*co-a*c*si,nz=c*co+a*s*si
      const id=i*(sides+1)+j,k=id*3
      xyz[k]=x+wireRadius*nx
      xyz[k+1]=Y+windingRadius*s+wireRadius*ny
      xyz[k+2]=windingRadius*c+wireRadius*nz
      normal[k]=nx;normal[k+1]=ny;normal[k+2]=nz
      const ao=tone*(.686+.314*Math.max(0,co))
      tint[k]=ao;tint[k+1]=ao;tint[k+2]=ao
      uv[id*2]=u*turns;uv[id*2+1]=v
      if(j<sides&&i<slices){
        const next=id+sides+1
        indices[count++]=id;indices[count++]=id+1;indices[count++]=next
        indices[count++]=id+1;indices[count++]=next+1;indices[count++]=next
      }
    }
  }
  const geo=new T.BufferGeometry()
  for(const [name,arr] of [['position',xyz],['normal',normal],['color',tint],['uv',uv]])
    geo.setAttribute(name,new T.BufferAttribute(arr,name==='uv'?2:3))
  geo.setIndex(new T.BufferAttribute(indices,1))
  return geo
}

function winding(g){
  const enamel=metal('#cb6b33',.71,.26,'satin')
  enamel.vertexColors=true
  const outer=add(g,enamel,helix())
  outer.name='enamel-winding'
  const pack=metal('#843e1c',.61,.38,'satin')
  const edge=metal('#bb592b',.67,.27,'satin')
  // Wound layers and folded liner are visible at the edges when unwrapped.
  const section=new T.Shape()
  section.absarc(0,0,.691,0,tau)
  const inside=new T.Path()
  inside.absarc(0,0,.527,0,tau,true)
  section.holes.push(inside)
  const geo=extruded(section,2.284,.004,32)
  geo.rotateY(pi/2)
  add(g,pack,geo,X,Y,0)
  for(const x of [start,finish]){
    for(let r=.548;r<.691;r+=.032)ring(g,edge,x,Y,0,r,.015)
  }
  // Both ends emerge by the left cheek. The far end returns under the winding.
  const y=Y-windingRadius/2,z=windingRadius*Math.sqrt(3)/2
  cable(g,edge,[[-2.917,leadY,leadZ],[-2.907,.683,.684],[start,y,z]],.015,14)
  cable(g,edge,[[finish,y,-z],[-.592,.745,-.543],[-.626,.775,-.497]],.015,14)
  rod(g,edge,[-.626,.775,-.497],[-2.882,.775,-.497],.015)
  cable(g,edge,[[-2.882,.775,-.497],[-2.905,.721,-.575],[-2.917,leadY,-leadZ]],.015,14)
}

// Bend an evenly tessellated UV sheet around the spool axis. Horizontal lines
// of type remain parallel to x and the text is upright as seen from +z.
function conform(a,r,angle,w,h){
  const plane=new T.PlaneGeometry(w,h,1,Math.max(8,Math.ceil(27*h)))
  const {position:p,normal:n}=plane.attributes
  for(let i=0;i<p.count;i++){
    const t=angle+p.getY(i)/r,s=Math.sin(t),c=Math.cos(t)
    p.setXYZ(i,p.getX(i),r*s,r*c)
    n.setXYZ(i,0,s,c)
  }
  a.geometry.dispose()
  a.geometry=plane
}
function wrapper(g){
  const paper=metal('#f9f6e6',.009,.673,'paper')
  const rim=metal('#dfd8b8',.025,.692,'paper')
  const skin=new T.CylinderGeometry(shellRadius,shellRadius,paperLength,144,1,true)
  skin.rotateZ(-pi/2)
  add(g,paper,skin,X,Y,0)
  for(const i of [-1,1]){
    const x=X+i*paperLength/2
    ring(g,rim,x,Y,0,.747,.005)
  }
  // A small lap joint on the underside and a separate paper identification slip.
  const seam=add(g,paper,new T.PlaneGeometry(),X,Y,0)
  conform(seam,shellRadius+.0017,-2.29,paperLength-.008,.086)
  const w=1.938,h=.561
  const slip=add(g,metal('#e4dec9',.015,.712,'paper'),new T.PlaneGeometry(),X,Y,0)
  conform(slip,shellRadius+.0028,.016,w+.008,h+.011)
  slip.renderOrder=1
  if(typeof document==='undefined')return
  const face=decal(g,X,Y,0,w,h,'front',(c,W,H)=>{
    c.fillStyle='#fffdf1'
    c.fillRect(0,0,W,H)
    c.fillStyle='#202b2c'
    c.textAlign='center';c.textBaseline='middle'
    c.font='500 '+H*.26+'px "Helvetica Neue", Arial, sans-serif'
    c.fillText('TICKER TIMER',W*.50,H*.315)
    c.font='500 '+H*.199+'px "Helvetica Neue", Arial, sans-serif'
    c.fillText('6V AC / 50Hz',W*.50,H*.70)
  })
  conform(face,shellRadius+.005,.016,w,h)
  const ink=metal('#ffffff',.007,.705,'paper')
  ink.map=face.material.map
  face.material.dispose()
  face.material=ink
  face.name='printed-coil-label'
  face.renderOrder=2
}

function laminatedCore(g){
  const mid=(-3.26-.15)/2,length=3.11
  const layers=[
    metal('#546471',.827,.295),metal('#637381',.843,.277),
    metal('#455561',.812,.31),metal('#556674',.807,.289)
  ]
  const varnish=metal('#91a1ab',.63,.344,'none')
  // Stack from bottom to top. Centre layers split into two cheeks, preserving
  // a clear .48 × .32 slot across the entire 3.11 length of the iron.
  const edges=[-.305,-.2325,-.16,-.08,0,.08,.16,.2325,.305]
  const segments=(m,y,h,split,d,l,bevel)=>{
    if(split){
      for(const i of [-1,1])box(g,m,mid,y,.30*i,l,h,d-.60,bevel)
    }else box(g,m,mid,y,0,l,h,d,bevel)
  }
  for(let j=0;j<8;j++){
    const y0=edges[j],y1=edges[j+1],h=y1-y0
    const split=j>=2&&j<6
    const end=j===0?-1:j===7?1:0
    segments(layers[j%4],Y+(y0+y1)/2+end*.0005,h-.002+Math.abs(end)*.001,split,.72,length,.0046)
    if(j!==7)segments(varnish,Y+y1,.004,j>=1&&j<6,.721,length+.001,.0008)
  }
}

function flutedNut(){
  const shape=new T.Shape()
  const grooves=20
  for(let i=0;i<grooves;i++){
    for(const [fraction,r] of [[0,.28],[.122,.28],[.227,.294],[.846,.294]]){
      const a=tau*(i+fraction)/grooves
      if(!i&&!fraction)shape.moveTo(r,0)
      else shape.lineTo(r*Math.cos(a),r*Math.sin(a))
    }
  }
  shape.closePath()
  const port=new T.Path()
  port.absarc(0,0,.112,0,tau,true)
  shape.holes.push(port)
  const geo=extruded(shape,.414,.005,20)
  geo.rotateX(-pi/2)
  return geo
}
function terminals(g){
  const gold=metal('#d8a84f',.893,.226)
  const edge=metal('#f6cc78',.83,.209)
  const bronze=metal('#8f5e24',.826,.309)
  const insulating=metal('#161f28',.08,.395,'powder')
  const cap=flutedNut()
  for(const side of [-1,1]){
    const x=-3.81,z=.935*side
    const plastic=metal(side>0?'#e92024':'#171e27',.045,.304,'satin')
    const pvc=metal(side>0?'#d82324':'#171e24',.046,.328,'satin')
    contact(g,x,.002,z,.812,.81,.53)
    drum(g,insulating,x,.022,z,.239,.044,'y',.007)
    drum(g,gold,x,.176,z,.207,.285,'y',.014)
    drum(g,edge,x,.312,z,.231,.042,'y',.007)
    drum(g,bronze,x,.343,z,.167,.034,'y',.004)
    drum(g,gold,x,.451,z,.142,.218,'y',.004)
    // Six continuous turns between the brass shoulder and compression washer.
    const thread=Array.from({length:169},(_,i)=>{
      const a=tau*i/28
      return [x+.143*Math.cos(a),.368+i*.151/168,z-.143*Math.sin(a)]
    })
    cable(g,gold,thread,.009,168)
    drum(g,edge,x,.547,z,.19,.034,'y',.007)
    drum(g,insulating,x,.589,z,.249,.062,'y',.012)
    add(g,plastic,cap,x,.812,z)
    // The inset top lip is smooth, the vertical skirt retains its machined flutes.
    const lip=add(g,plastic,new T.RingGeometry(.107,.277,72),x,1.0194,z)
    lip.rotation.x=-pi/2
    ring(g,plastic,x,1.013,z,.276,.007,'y')
    ring(g,bronze,x,1.011,z,.107,.006,'y')
    drum(g,insulating,x,.798,z,.106,.153,'y',.002)
    const bore=new T.CylinderGeometry(.104,.104,.135,48,1,true)
    // Inward-facing socket wall, with an inset dark bottom.
    const idx=bore.index.array
    for(let i=0;i<idx.length;i+=3){
      const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t
    }
    const ns=bore.attributes.normal
    for(let i=0;i<ns.count;i++)ns.setXYZ(i,-ns.getX(i),-ns.getY(i),-ns.getZ(i))
    add(g,insulating,bore,x,.94,z)
    // Barrel entry and rubber strain relief; these travel with the posts.
    drum(g,bronze,x+.199,.144,z,.072,.041,'x',.006)
    drum(g,pvc,x+.232,.144,z,.046,.076,'x',.006)
    const lead=[
      [x+.238,.144,z],[-3.438,.147,z],[-3.291,.153,z*.993],
      [-3.199,.231,side*.895],[-3.167,.411,side*.815],
      [-3.135,.576,side*.718],[-3.084,leadY,side*leadZ],[-3.018,leadY,side*leadZ]
    ]
    cable(g,pvc,lead,.0288,56)
    drum(g,pvc,-3.049,leadY,side*leadZ,.0355,.063,'x',.004)
    contact(g,-3.398,.002,z,.482,.157,.168)
  }
}

// Retain each mechanical assembly as one independent transform. Batch only
// opaque, repeated solids that use the same finish inside a single assembly.
function batch(group){
  const byMaterial=new Map()
  group.updateMatrixWorld(true)
  group.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.name)return
    const mat=o.material
    const key=[mat.color.getHex(),mat.metalness,mat.roughness,mat.bumpMap?.id,mat.map?.id].join('/')
    if(!byMaterial.has(key))byMaterial.set(key,[])
    byMaterial.get(key).push(o)
  })
  const old=new Set()
  for(const parts of byMaterial.values()){
    if(parts.length<2)continue
    const geos=parts.map(o=>{
      const geo=o.geometry.clone().applyMatrix4(o.matrixWorld)
      if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
      return geo
    })
    const combined=mergeGeometries(geos)
    geos.forEach(geo=>geo.dispose())
    if(!combined)continue
    for(const o of parts){old.add(o.geometry);o.removeFromParent()}
    add(group,parts[0].material,combined)
  }
  old.forEach(geo=>geo.dispose())
  for(const obj of group.children.slice())if(obj.isGroup&&!obj.children.length)obj.removeFromParent()
}
export function makeCoil(){
  const coil=part('coil'),wrap=part('wrap'),posts=part('posts'),core=part('core')
  bobbin(coil)
  winding(coil)
  wrapper(wrap)
  terminals(posts)
  laminatedCore(core)
  for(const group of [coil,posts,core])batch(group)
  return {coil,wrap,posts,core}
}
