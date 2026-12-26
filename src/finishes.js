import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

// Large overhead diffuse box and two tall strip lights. The narrow reflections
// move across the surfaces with the camera, independent of the page background.
export function softboxRoom(){
 const env=new RoomEnvironment()
 const panel=(p,w,h,color,intensity)=>{
   const card=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
     color:new T.Color(color).multiplyScalar(intensity),toneMapped:false,side:T.DoubleSide
   }))
   card.position.set(...p);card.lookAt(0,0,0);env.add(card)
 }
 panel([-4,1.7,4],.62,7,0xfff3df,4.65)
 panel([3.85,1,-4],.45,6.3,0xc8eafe,6.7)
 panel([4.64,2.18,3.3],1.64,6.44,0x132138,.46)
 panel([.3,6.23,-2.4],7,1.45,0xfafdff,3.85)
 // Flag the lower horizon and add a narrow return next to the black card.
 // These are baked by PMREM once, with no extra per-frame lights.
 panel([.72,-.38,3.48],4.1,.37,0x203750,.62)
 panel([4.17,1.32,1.436],.287,4.36,0xfafcff,5.38)
 panel([-3.92,.71,-2.23],.741,4.06,0x112234,.49)
 return env
}

// Correlated microsurface height and roughness, with deterministic phase.
// Each map is shared by every matching finish and only uploaded once per GPU.
const maps={}
function grain(type){
 if(maps[type])return maps[type]
 let seed=37919
 const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)-.5
 const n=256,data=new Uint8Array(n*n*4)
 const turned=type==='turned',satin=type==='satin'
 const tau=2*Math.PI
 // Keep the peaks and valleys correlated across the two channels. Lathe
 // tooling continues from the lip onto the end face via the radial V map.
 for(let y=0;y<n;y++){
   const v=tau*y/n
   const pass=.39*Math.sin(39*v+.87*Math.sin(4*v))+.19*Math.sin(13*v)+.84*rand()
   for(let x=0;x<n;x++){
     const u=tau*x/n
     const variation=.26*Math.cos(4*u+7*v)+.23*Math.sin(9*u-3*v)+.28*Math.cos(11*v+Math.sin(7*u))
     const cut=turned?.78*pass+.31*rand()+.09*variation:
       satin?.69*rand()+.22*variation:1.12*rand()+.32*variation
     const i=4*(x+n*y)
     data[i]=128+cut*119
     data[i+1]=Math.min(255,(turned?215:210)+cut*(turned?51:37)+variation*8)
     data[i+2]=235;data[i+3]=255
   }
 }
 const map=new T.DataTexture(data,n,n)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.name='studio-'+type
 map.repeat.set(turned?2:3,turned?2:3);map.anisotropy=4;map.needsUpdate=true
 return maps[type]=map
}
// Classroom friction surfaces. Use the same pattern for diffuse reflectance
// and micron-scale relief. The colour tint comes from the specimen itself.
function surfaceMap(type){
 if(maps[type])return maps[type]
 const n=512,texels=new Uint8Array(n*n*4)
 const sin=Math.sin,cos=Math.cos
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*2*Math.PI/n,y=j*2*Math.PI/n
   const fibres=sin(64*x)*cos(64*y)
   const warp=35*y+.78*sin(7*y+2*sin(x))+.37*cos(2*x+5*y)+.29*sin(3*x)
   const pore=sin((i+13)*193.193+j*61.711)*.5
   const level=type==='linen' ? 205+31*fibres+10*sin(128*x+128*y)+6*pore
     : 227+8*sin(warp)+10*sin(3*warp+cos(3*y))-24*Math.pow(.5+.5*cos(warp),15)+7*pore
   const o=4*(i+j*n)
   texels[o]=level;texels[o+1]=level;texels[o+2]=level;texels[o+3]=255
 }
 const map=new T.DataTexture(texels,n,n)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.needsUpdate=true
 return maps[type]=map
}
// Gallery batching clones materials. Keeping the hook on the prototype
// preserves the glass response when several panes become one draw.
class StudioGlass extends T.MeshStandardMaterial {
 onBeforeCompile(shader){
 // Use the same view vector as the physical lighting pass. With an ortho
 // lens it is constant, so translating the instrument won't shift a glint.
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float glassCosine=clamp(abs(dot(normal,geometryViewDir)),0.,1.);
   float glassEdge=pow(1.-glassCosine,3.);
   float glassFresnel=glassEdge*(1.-glassCosine)*(1.-glassCosine);
   diffuseColor.a=clamp(diffuseColor.a*.72+glassEdge*.36+glassFresnel*.17,0.,.94);
   outgoingLight=mix(outgoingLight,vec3(.35,.64,.88),.19*glassEdge);
   outgoingLight+=vec3(.13,.17,.20)*glassFresnel;
   #include <opaque_fragment>
 `)
 }
}
export function finish(opts){
 const {opacity=1,metalness=.12,roughness=.34,color}=opts
 const {surface,...options}=opts
 const props={...options,metalness,roughness}
 if(surface){
   const texture=surfaceMap(surface)
   return new T.MeshStandardMaterial({...props,map:texture,bumpMap:texture,bumpScale:surface==='linen'?.071:.027})
 }
 if(opacity<1||opts.transparent||opts.map||opts.emissive){
   const hue=new T.Color(color)
   const glass=!opts.emissive&&opacity>.05&&opacity<.54&&hue.b>hue.r&&hue.g>.29&&roughness<.4
   return glass?new StudioGlass(props):new T.MeshStandardMaterial(props)
 }
 const metal=metalness>=.5,coated=metalness>=.18
 if((metal||roughness>=.24&&roughness<=.82)&&!opts.roughnessMap&&!opts.bumpMap&&!opts.normalMap){
   const map=grain(metal?'turned':coated?'powder':'satin')
   props.roughnessMap=map
   props.roughness=Math.min(1,roughness*(metal?1.08:1.21))
   props.bumpMap=map
   props.bumpScale=metal?.027:coated?.021:.014
 }
 return new T.MeshStandardMaterial(props)
}
export function keyShadow(renderer,key,origin,extent,size,bias){
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 key.castShadow=true
 const s=key.shadow
 s.mapSize.set(size,size)
 s.radius=2.85
 s.bias=-.00032;s.normalBias=bias
 key.target.position.set(...origin)
 Object.assign(s.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.05,far:key.position.length()+extent*2})
 s.camera.updateProjectionMatrix()
}
