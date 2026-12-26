import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {softboxRoom,keyShadow,finish} from './finishes.js'

// All distances in the model are in cm. y = 0 stays at the overflow port.
const X = -3, spoutX = 11, rodX = -14.2, canR = 7.25
const sampleR = Math.sqrt(20 / Math.PI)
const tau = 2*Math.PI
const quality = { segments: 72, dpr: 2, glass: .95, metal: .83, finish: .31, print: 3, highlights: 1 }
const V = (x,y,z) => new T.Vector3(x,y,z)
const limit = T.MathUtils.clamp

function texture(w,h,paint) {
  const canvas = document.createElement('canvas')
  canvas.width=w; canvas.height=h
  const ctx=canvas.getContext('2d')
  paint(ctx)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=quality.print
  return map
}
function numbers(ctx, size) {
  ctx.font='600 '+size+'px Arial, sans-serif'
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.lineCap='round'
}
function ticks(ctx, x, y, scale) {
  for (let n=0; n<=50; n++) {
    const M=n%10===0, normal=n%5===0
    const dy=y+n*scale
    ctx.fillStyle=M?'#142e44':'#355268'
    ctx.fillRect(x,dy-(M?2:1),M?76:normal?58:36,M?5:3)
    if(M) ctx.fillText(n/10, x+115, dy)
  }
}

// A flat liquid interface, with a short damped radial wavefront following a
// change in displaced volume. The normal and surface highlights share phase.
// The side uses an optical path approximation for a cylinder viewed from outside.
// Depth-tested objects remain readable rather than being screen-space refracted.
function opticalMaterial(mode, radius) {
  return new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    side: mode === 'rear' ? T.BackSide : T.FrontSide,
    uniforms: {
      tint:{value:new T.Color('#159be1')}, radius:{value:radius},
      time:{value:2}, amplitude:{value:0}, gloss:{value:quality.glass}, debug:{value:0}
    },
    defines: { ['IS_'+mode.toUpperCase()]: 1 },
    vertexShader:`
      varying vec3 normalEye; varying vec3 local;
      void main(){
        local=position;
        normalEye=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 normalEye; varying vec3 local;
      uniform vec3 tint;
      uniform float radius, time, amplitude, gloss;
      uniform int debug;
      void main(){
        vec3 n=normalize(normalEye);
        float a=0.; vec3 col=vec3(1.);
        #ifdef IS_SURFACE
          float r=length(local.xy);
          float w=r*4.-time*19.;
          float slope=amplitude*exp(-time*3.25)*cos(w)*smoothstep(.2,1.,r);
          slope*=1.-smoothstep(.4,2.6,fwidth(w));
          n=normalize(n+vec3(local.xy/max(r,.01),0.)*slope);
          float fr=.02+.98*pow(1.-abs(n.z),5.);
          float shine=smoothstep(.90,.98,dot(reflect(vec3(0.,0.,-1.),n),normalize(vec3(.0,.45,-.84))));
          col=mix(tint,vec3(.87,.97,1.),fr*(.24+.58*shine));
          a=.34+.36*fr;
        #elif defined(IS_LIQUID)
          float path=radius*abs(n.z);
          float dye=1.-exp(-path*.10);
          float rim=pow(1.-abs(n.z),2.);
          col=tint*(1.-.4*rim-.18*(.5-local.y));
          a=.1+.35*dye+.5*rim+.09*(.5-local.y);
        #else
          float rim=pow(1.-abs(n.z),3.);
          float band=exp(-pow(abs(n.x+.56)*14.,2.))+.6*exp(-pow(abs(n.x-.71)*21.,2.));
          col=mix(vec3(.77,.9,1.),vec3(.17,.31,.45),rim);
          col=mix(col,vec3(1.),band);
          a=(.035+rim*.7+band*.36)*gloss;
          #ifdef IS_REAR
            a*=.7;
          #endif
        #endif
        if (debug==1) {col=n*.5+.5;a=1.;}
        if (debug==2) {col=vec3(a);a=1.;}
        gl_FragColor=vec4(col,a);
        #include <colorspace_fragment>
      }`
  })
}

export function makeBench(canvas,context) {
  const scene=new T.Scene()
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  renderer.toneMapping=T.NeutralToneMapping
  const camera=new T.OrthographicCamera(-40,40,20,-20,.1,220)
  const room=softboxRoom()
  const generator=new T.PMREMGenerator(renderer)
  const env=generator.fromScene(room,.035)
  scene.environment=env.texture
  scene.environmentIntensity=.8
  generator.dispose()
  room.dispose()
  const hemi=new T.HemisphereLight(0xf2faff,0xd1e0f2,1.05)
  scene.add(hemi)
  const light = (x,y,z,color,energy) => {
    const l=new T.DirectionalLight(color,energy*quality.highlights)
    l.position.set(x,y,z)
    scene.add(l)
    return l
  }
  const sun=light(-32,64,40,0xfff8ee,1.72)
  keyShadow(renderer,sun,[0,5,0],34,1024,.072)
  scene.add(sun.target)
  light(6,3,-4,0xcfe9ff,1.25)
  const targets=[]
  function mesh(parent, geo, mat, x=0,y=0,z=0) {
    const part=new T.Mesh(geo,mat)
    part.castShadow=part.receiveShadow=!!mat.isMeshStandardMaterial&&!mat.transparent
    part.position.set(x,y,z)
    parent.add(part)
    return part
  }
  function group(x,y,z) {
    const g=new T.Group()
    g.position.set(x,y,z)
    scene.add(g)
    return g
  }
  const mat=(color,metalness=0,roughness=.42)=>finish({color,metalness,roughness})
  const steel=mat(0xdce7f2,quality.metal,.19)
  const black=mat(0x243547,.33,quality.finish)
  const navy=mat(0x355880,.54,quality.finish)
  const white=mat(0xe9eff6,.18,.3)
  const coral=mat(0xff492a,.04,.32)
  const gold=mat(0xe79436,.48,.3)
  const rim=mat(0x94c7de,.48,.18)
  const blue=mat(0x1878e5,.28,.22)
  const box=(p,m,x,y,z,w,h,d,r=.1)=>mesh(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
  function cyl(p,m,x,y,z,r,h,ax='y',segments=quality.segments) {
    const a=mesh(p,new T.CylinderGeometry(r,r,h,segments),m,x,y,z)
    if(ax==='x') a.rotation.z=Math.PI/2
    if(ax==='z') a.rotation.x=Math.PI/2
    return a
  }
  const hoop=(p,m,x,y,z,r,th,flat=false)=>{
    const a=mesh(p,new T.TorusGeometry(r,th,10,72),m,x,y,z)
    if(flat) a.rotation.x=Math.PI/2
    return a
  }
  function wire(p,m,points,r,subdivisions=32) {
    return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),subdivisions,r,8,false),m)
  }
  function print(p,map,x,y,z,w,h,turn=0) {
    const text=mesh(p,new T.PlaneGeometry(w,h),
      new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
    text.rotation.x=turn
    text.renderOrder=10
    return text
  }
  const contactMap=texture(256,256,c=>{
    const grad=c.createRadialGradient(128,128,4,128,128,127)
    grad.addColorStop(0,'#17273b')
    grad.addColorStop(.65,'#34405a80')
    grad.addColorStop(.88,'#354e641c')
    grad.addColorStop(1,'#364d5a00')
    c.fillStyle=grad;c.fillRect(0,0,256,256)
  })
  function shadow(x,y,z,w,d,alpha) {
    const a=print(scene,contactMap,x,y,z,w,d,-Math.PI/2)
    a.material.opacity=alpha
    a.renderOrder=-5
    return a
  }

  // Powder-coated base with inset tray and non-slip feet
  shadow(.5,-11.85,-.4,51,25,.34)
  for (const x of [-16.5,16.5]) for(const z of [-6.1,6.1]){
    shadow(x,-11.82,z,7,4,.6)
    cyl(scene,black,x,-11.4,z,.95,.74)
  }
  box(scene,navy,0,-10.57,0,38,1.08,16,.44)
  box(scene,white,0,-9.96,0,38.05,.76,16.1,.28)
  box(scene,steel,0,-10.38,8.04,35,.09,.09,.04)
  shadow(rodX,-9.55,0,6.3,6.3,.72)
  cyl(scene,navy,rodX,-9.27,0,1.94,.63)
  cyl(scene,steel,rodX,-8.84,0,1.49,.27)
  cyl(scene,black,rodX,-8.57,0,1.1,.27)
  cyl(scene,steel,rodX,8.45,0,.58,34)
  cyl(scene,navy,rodX,25.5,0,.6,.35)
  for(let i=0;i<4;i++){
    const angle=(i+.5)*Math.PI/2
    cyl(scene,steel,rodX+1.66*Math.cos(angle),-8.92,1.66*Math.sin(angle),.16,.12,'y',6)
  }

  // Clamp, crossbar and spring dynamometer. The body position follows the
  // support. The helical spring and pointer respond to the same tension.
  const rig=group(X,0,0)
  const rx=rodX-X
  const gauge=box(rig,navy,0,5.3,0,4.3,8.75,1.76,.47)
  targets.push(gauge)
  box(rig,steel,0,5.28,.66,4.09,8.57,.6,.28)
  box(rig,white,0,5.28,.89,3.91,8.24,.35,.17)
  box(rig,black,-1.03,5.35,1.055,1.38,7.63,.13,.06)
  const scaleMap=texture(256,768,c=>{
    numbers(c,61)
    c.fillStyle='#165ea8'; c.fillText('N',130,68)
    ticks(c,22,157,10.9)
  })
  print(rig,scaleMap,.87,5.3,1.08,2.18,8.1)
  const springTop=8.82
  const markerAnchor=7.695
  const pitch=10.9*8.1/768*10
  const spring=wire(rig,steel,Array.from({length:121},(_,i)=>
    V(-1.03+.445*Math.cos(i*tau/12),-i/120,1.28+.37*Math.sin(i*tau/12))),.073,204)
  spring.position.y=springTop
  const marker=box(rig,coral,-.82,0,1.8,1.58,.21,.19,.09)
  const needle=mesh(rig,new T.ConeGeometry(.22,.74,16),coral,-.01,0,1.8)
  needle.rotation.z=-Math.PI/2
  hoop(rig,steel,0,10.32,0,.73,.129)
  cyl(rig,steel,0,.53,0,.13,.8)
  hoop(rig,steel,0,.03,0,.35,.095)
  cyl(rig,steel,rx/2,10.68,0,.37,-rx+3.95,'x')
  for(const x of [rx-1.94,1.94]) cyl(rig,black,x,10.68,0,.44,.28,'x')
  const clampBase=box(rig,navy,rx,10.68,0,2.95,2.87,2.67,.42)
  targets.push(clampBase)
  cyl(rig,steel,rx,10.68,1.62,.53,.67,'z')
  const knob=cyl(rig,blue,rx,10.68,2.26,.94,1.06,'z',30)
  targets.push(knob)
  cyl(rig,navy,rx,10.68,2.81,.67,.14,'z')
  cyl(rig,steel,rx,10.68,2.91,.26,.14,'z',6)
  cyl(rig,steel,0,10.68,.16,.47,1.24,'z')

  const mass=group(X,0,0)
  const weight=cyl(mass,gold,0,2.5,0,sampleR,4.84)
  targets.push(weight)
  const cap=mat(0xffbd66,.65,.25)
  for(const y of [.07,4.93]) cyl(mass,cap,0,y,0,sampleR-.08,.14)
  for(const y of [.39,4.61]) hoop(mass,cap,0,y,0,sampleR-.018,.039,true)
  const darkGold=mat(0x844209,.4,.3)
  for(const y of [1.25,2.5,3.75]) hoop(mass,darkGold,0,y,0,sampleR-.018,.03,true)
  cyl(mass,darkGold,0,5.12,0,.55,.24)
  hoop(mass,steel,0,5.52,0,.41,.093)
  const cable=wire(scene,black,[V(0,0,0),V(0,3,0),V(0,6,0)],.052)
  const weightShadow=shadow(X,-8.96,0,9.8,9.8,.4)

  // Layer the back of the vessel, liquid, surface, front and graduation marks.
  // This keeps the suspended object visible from all allowed viewpoints.
  const rear=opticalMaterial('rear',canR), wall=opticalMaterial('wall',canR)
  function vessel(cx,bottom,r,h,labels) {
    const sides=new T.CylinderGeometry(r,r,h,quality.segments,1,true)
    mesh(scene,sides,rear,cx,bottom+h/2,0).renderOrder=1
    mesh(scene,sides,wall,cx,bottom+h/2,0).renderOrder=6
    hoop(scene,rim,cx,bottom+h,0,r,.097,true)
    hoop(scene,rim,cx,bottom,0,r,.118,true)
    cyl(scene,mat(0xbcdcea,.25,.24),cx,bottom-.14,0,r,.27)
    const volume=opticalMaterial('liquid',r)
    const surface=opticalMaterial('surface',r)
    const z=mesh(scene,new T.CylinderGeometry(r-.045,r-.045,1,quality.segments,1,true),volume,cx,0,0)
    z.renderOrder=3
    const top=mesh(scene,new T.CircleGeometry(r-.03,quality.segments),surface,cx,0,0)
    top.rotation.x=-Math.PI/2
    top.renderOrder=4
    const meniscus=hoop(scene,new T.MeshBasicMaterial({color:0x238fc0}),cx,0,0,r-.025,.066,true)
    const graduations=texture(256,768,c=>{
      numbers(c,52)
      c.fillStyle='#143f5a'
      if(labels) {
        // Volume graduations for the collection beaker.
        const cmPerMl=1/(Math.PI*r*r)
        for(let i=1;i<=28;i++){
          const y=768*(1-5*i*cmPerMl/h)
          const major=i%5===0
          c.fillRect(20,y,major?69:31,major?5:2.5)
          if(major) c.fillText(i*5,147,y)
        }
        c.fillText('mL',134,84)
      } else {
        // Main vessel graduations indicate depth below its outlet.
        for(let i=0;i<=44;i++){
          const y=(h-9+i/5)*768/h
          c.fillRect(25,y,i%5===0?86:46,i%5===0?5:2)
          if(i%10===0) c.fillText(i/5,153,y)
        }
        c.fillText('cm',117,65)
      }
    })
    const angle=labels?.19:-.5
    const span=labels?.74:.49
    const ticks=mesh(scene,new T.CylinderGeometry(r+.018,r+.018,h,40,1,true,angle-span/2,span),
      new T.MeshBasicMaterial({map:graduations,transparent:true,depthWrite:false}),cx,bottom+h/2,0)
    ticks.renderOrder=8
    return {
      adjust(height, color) {
        z.visible=top.visible=meniscus.visible=height>.001
        z.position.y=bottom+height/2
        z.scale.y=Math.max(height,.001)
        top.position.y=meniscus.position.y=bottom+height
        volume.uniforms.tint.value.set(color)
        surface.uniforms.tint.value.set(color)
        meniscus.material.color.set(color).multiplyScalar(.72)
      },
      ripple(time,amount){
        surface.uniforms.time.value=time
        surface.uniforms.amplitude.value=amount
      }
    }
  }
  shadow(X,-9.55,0,19,16,.5)
  const tank=vessel(X,-9,canR,10.75,false)
  // Mesh support at the vessel floor permits water beneath the base.
  const meshTexture=texture(512,512,c=>{
    c.fillStyle='#bdd7e3';c.fillRect(0,0,512,512)
    c.fillStyle='#84b4c8'
    for(let i=0;i<25;i++)for(let j=0;j<25;j++) {
      c.beginPath();c.arc(10+i*20,10+j*20,4,0,tau);c.fill()
    }
  })
  const grid=mesh(scene,new T.CircleGeometry(canR-.12,72),new T.MeshStandardMaterial({map:meshTexture}),X,-8.997,0)
  grid.rotation.x=-Math.PI/2
  const outlet=wire(scene,new T.MeshStandardMaterial({color:0xb9e6f2,transparent:true,opacity:.49,roughness:.19,metalness:.26,depthWrite:false}),
    [V(X+canR-.27,.36,0),V(6.12,.34,0),V(8.7,-.04,0),V(spoutX,-.49,0),V(spoutX,-.99,0)],.37)
  outlet.renderOrder=7
  hoop(scene,rim,X+canR,.34,0,.45,.08).rotation.y=Math.PI/2
  hoop(scene,rim,spoutX,-1,0,.37,.053,true)
  shadow(spoutX,-9.55,0,15,11,.5)
  box(scene,black,spoutX,-8.79,0,9.45,1.59,8.54,.34)
  box(scene,white,spoutX,-8.26,0,9.48,.86,8.66,.32)
  cyl(scene,steel,spoutX,-7.67,0,3.72,.35)
  shadow(spoutX,-7.45,0,7.4,7.4,.52)
  const beakerR=2.64
  const collector=vessel(spoutX,-7.2,beakerR,5.88,true)
  const displayMap=texture(512,116,()=>{})
  const displayCtx=displayMap.image.getContext('2d')
  print(scene,displayMap,spoutX,-8.93,4.355,6.03,1.02)
  cyl(scene,blue,spoutX+3.81,-8.94,4.33,.32,.08,'z')
  let lastVolume, lastDepth, lastTime, strength=0, lastMass
  function update(s,p) {
    // Stop the hook above a floating specimen as soon as the cord hangs slack.
    const yHook=10.6-Math.min(s.depth,p.actual+2.75), yTop=5.92-p.actual
    rig.position.y=yHook
    mass.position.y=-p.actual
    const yMarker=markerAnchor-pitch*p.tension
    spring.scale.y=springTop-yMarker
    marker.position.y=needle.position.y=yMarker
    weightShadow.material.opacity=.07+.67*Math.pow(limit((p.actual+1)/10,0,1),2)
    if(lastDepth!==s.depth || lastMass!==s.mass || lastVolume!==p.volume){
      cable.geometry.dispose()
      const high=V(X,yHook-.29,0), low=V(X,yTop,0), pts=[high]
      if(p.slack) {
        // An unloaded cord hangs from the meter and returns to the eyelet.
        const surplus=Math.min(s.depth-p.actual,2.75)
        pts.push(V(X+Math.min(.72,surplus), high.y-.34, .25),
          V(X+Math.min(3.1,surplus*1.05),Math.min(high.y,low.y)-Math.min(2.3,surplus*.28),.55))
      }
      pts.push(low)
      cable.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,.058,9)
      lastDepth=s.depth; lastMass=s.mass
    }
    tank.adjust(9,p.liquid.color)
    collector.adjust(p.volume/(Math.PI*beakerR**2),p.liquid.color)
    displayCtx.fillStyle='#172c3d';displayCtx.fillRect(0,0,512,116)
    numbers(displayCtx,91)
    displayCtx.fillStyle='#d4f9fa'
    displayCtx.fillText(p.displaced.toFixed(1)+' g',256,60)
    displayMap.needsUpdate=true
    if(lastVolume!==undefined && lastVolume!==p.volume && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lastTime=performance.now()
      strength=Math.min(.09,.035+Math.abs(p.volume-lastVolume)*.002)
    }
    lastVolume=p.volume
  }

  let yaw=.195, pitchAngle=.143, zoom=1, w,h,frame,span,disposed=false
  function render(){
    if(disposed)return
    const t=(performance.now()-(lastTime??-2000))/1000
    tank.ripple(t,strength)
    collector.ripple(t,strength*.75)
    renderer.render(scene,camera)
    if(t<.89) frame=requestAnimationFrame(render)
  }
  const project=point=>{
    const a=point.project(camera)
    return {x:(a.x+1)*w/2,y:(1-a.y)*h/2}
  }
  const ray=new T.Raycaster()
  return {
    draw(width,height,s,p){
      if(w!==width || h!==height) {
        w=width;h=height
        renderer.setPixelRatio(Math.min(Math.max(1.35,devicePixelRatio||1),quality.dpr,2700/Math.max(w,h)))
        renderer.setSize(w,h,false)
      }
      update(s,p)
      const ratio=w/h
      const elevation=Math.sin(pitchAngle), planar=Math.cos(pitchAngle)
      const cx=ratio<1.65?0:1.3
      const focus=V(cx,6.6,0).lerp(V(X,3.8,0),limit(zoom-1,0,.75))
      span=Math.max(41.5+8*elevation,46/ratio)/zoom
      camera.left=-(camera.right=ratio*span/2)
      camera.bottom=-(camera.top=span/2)
      camera.position.copy(focus).addScaledVector(V(Math.sin(yaw)*planar,elevation,Math.cos(yaw)*planar),78)
      camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld()
      cancelAnimationFrame(frame)
      render()
      return {anchor:project(V(X+1.93,rig.position.y+marker.position.y,1.24)),px:h/span*planar}
    },
    hit(x,y) {
      ray.setFromCamera({x:2*x/w-1, y:1-2*y/h},camera)
      if(ray.intersectObjects(targets,false).length) return true
      const center=project(V(X,mass.position.y+2.5,0))
      const a=project(V(X,rig.position.y+8,0))
      return Math.abs(center.x-x)<Math.max(21,3*h/span) && y>=a.y-14 && y<=center.y+Math.max(21,3*h/span)
    },
    rotate(dx,dy) {
      yaw=limit(yaw-dx,-.92,.91)
      pitchAngle=limit(pitchAngle+dy,.035,.59)
    },
    camera(action) {
      if(action==='home') this.reset()
      else zoom=limit(zoom*(typeof action==='number'?action:action==='in'?1.18:1/1.18),.72,1.7)
    },
    reset() {yaw=.195;pitchAngle=.143;zoom=1},
    dispose() {
      disposed=true
      cancelAnimationFrame(frame)
      const resources=new Set()
      scene.traverse(m=> {
        if(m.geometry) resources.add(m.geometry)
        if(m.material) {
          resources.add(m.material)
          if(m.material.map) resources.add(m.material.map)
        }
      })
      resources.forEach(r=>r.dispose())
      sun.shadow.dispose();env.dispose()
      renderer.dispose()
    }
  }
}
