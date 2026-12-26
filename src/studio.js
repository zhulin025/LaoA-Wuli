import * as T from 'three'
import {softboxRoom,keyShadow} from './finishes.js'
import {studioKit} from './studio-kit.js'
import {enablePinch} from './pinch.js'

const rad=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
let studio
// Only one experiment can be active. Use a single WebGL context for the whole
// set, even when students change experiments in quick succession.
function renderer(){
 if(studio)return studio
 const graphics=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 graphics.toneMapping=T.NeutralToneMapping
 const pm=new T.PMREMGenerator(graphics),room=softboxRoom()
 const env=pm.fromScene(room,.028)
 pm.dispose();room.dispose()
 return studio={graphics,env}
}
function createStage(el,task,rig,get,set){
 const {graphics,env}=renderer(),canvas=graphics.domElement
 const scene=new T.Scene(),root=new T.Group()
 const cam=new T.OrthographicCamera(-5,5,2.5,-2.5,.01,180)
 const light=new T.DirectionalLight(0xfff6ea,2.05)
 light.position.set(-5,10,4)
 keyShadow(graphics,light,[0,1.6,0],7,1024,.014)
 graphics.shadowMap.autoUpdate=false
 const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({color:0x304369,opacity:.072,depthWrite:false}))
 ground.rotation.x=-Math.PI/2;ground.position.y=-.045;ground.receiveShadow=true
 scene.add(ground,light.target)
 const rim=new T.DirectionalLight(0xa7cfff,2.16)
 rim.position.set(4,3,-4)
 scene.environment=env.texture;scene.environmentIntensity=.79
 scene.add(light,rim,new T.HemisphereLight(0xf3faff,0xb2c6e4,.78),root)
 const graph=studioKit(root,()=>{
   const s=get()
   const btn=task.controls(s).find(b=>b.type==='button'&&!b.disabled)
   if(btn)btn.action(s,set)
 })
 const wrap=document.createElement('div')
 wrap.className='bench studio'
 canvas.setAttribute('aria-label',task.title+'，可旋转缩放的三维实验装置')
 canvas.tabIndex=0
 canvas.style.cursor='grab'
 const selector=document.createElement('div')
 selector.className='angles'
 selector.setAttribute('aria-label','相机方向')
 selector.innerHTML=['立体','正视','俯视'].map((v,i)=>'<button data-pose="'+i+'">'+v+'</button>').join('')
 const anatomy=document.createElement('button')
 anatomy.className='anatomy';anatomy.hidden=!rig.drawDetail&&!rig.viewer
 let viewer=null
 const detailed=rig.drawDetail?{...rig,...rig.detailFrame,draw:rig.drawDetail,animate:rig.animateDetail??false}:null
 let detail=false,paused=false,transition=0,assembly=0,open=1,chosen='',targetOpen=1,solo=false
 const current=()=>detail?detailed:rig
 const native=()=>!detail&&!rig.draw
 const explorer=document.createElement('div')
 explorer.className='explorer glass'
 explorer.setAttribute('role','group')
 explorer.setAttribute('aria-label','观察结构')
 explorer.innerHTML=`<button class="expand"></button><input type="range" aria-label="拆解进度" min="0" max="100" value="100"><output>100%</output>
   <i class="vline"></i><button aria-label="上一部件" title="上一部件">‹</button>
   <select aria-label="选择部件"></select><button aria-label="下一部件" title="下一部件">›</button>
   <button class="solo">单看</button>`
 explorer.hidden=true;el.after(explorer)
 const [toggle,slider,percent,,prev,picker,next,soloButton]=explorer.children
 let options=''
 function sync(){
   // Reserve endpoint readings for completed motion, including slow frames.
   const pct=open<=0?0:open>=1?100:clamp(Math.round(100*open),1,99)
   if(percent.value!==pct+'%'||!slider.style.getPropertyValue('--fill')){
     slider.value=pct;percent.value=pct+'%';slider.style.setProperty('--fill',pct+'%')
     slider.setAttribute('aria-valuetext',pct+'%')
   }
   const caption=assembly?'暂停':direction()?'展开':'合拢'
   if(toggle.textContent!==caption){
     toggle.textContent=caption
     toggle.title=assembly?'暂停拆解动画':caption+'部件'
   }
   const names=graph.groups.map(c=>c.name)
   const signature=names.join('|')
   if(signature!==options){
     options=signature
     picker.replaceChildren(new Option('全部部件',''),...names.map(n=>new Option(n,n)))
     if(chosen&&!names.includes(chosen)){chosen='';solo=false;home()}
   }
   soloButton.hidden=!chosen
   if(chosen){
     soloButton.setAttribute('aria-pressed',solo)
     soloButton.title=solo?'显示周围部件':'只看所选部件'
     if(soloButton.textContent!==(solo?'还原':'单看'))soloButton.textContent=solo?'还原':'单看'
     for(const obj of root.children){
       const same=obj.userData.component?.name===chosen
       if(!same&&(solo||obj.isSprite||obj.isLine))obj.visible=false
     }
   }
   if(picker.value!==chosen)picker.value=chosen
   if(picker.title!==(chosen||'选择部件查看用途'))picker.title=chosen||'选择部件查看用途'
 }
 function choose(name){
   stopAssembly();chosen=name;if(!chosen)solo=false
   set({})
   home(pose<0?0:pose,true)
 }
 soloButton.onclick=()=>{
   solo=!solo
   choose(chosen)
 }
 picker.onchange=()=>choose(picker.value)
 function cycle(delta){
   const i=(picker.selectedIndex+delta+picker.length)%picker.length
   choose(picker.options[i].value)
 }
 prev.onclick=()=>cycle(-1);next.onclick=()=>cycle(1)
 function stopAssembly(){cancelAnimationFrame(assembly);assembly=0}
 function direction(){return open<=0?1:open>=1?0:targetOpen}
 function sweep(to){
   stopAssembly()
   const from=open,start=performance.now(),duration=250+850*Math.abs(to-from)
   targetOpen=to
   function move(now){
     const t=reduced.matches?1:clamp((now-start)/duration,0,1)
     open=t===1?to:from+(to-from)*t*t*(3-2*t)
     assembly=t<1?requestAnimationFrame(move):0
     paint(state)
   }
   move(start)
 }
 function wide(){
   if(chosen){chosen='';solo=false;home(0,true);set({})}
 }
 slider.oninput=()=>{
   stopAssembly()
   open=slider.valueAsNumber/100;targetOpen=1
   wide();paint(state)
 }
 toggle.onclick=()=>{
   if(assembly){stopAssembly();paint(state);return}
   wide();sweep(direction())
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pause=document.createElement('button')
 pause.className='freeze';pause.hidden=true
 const modes=document.createElement('div')
 modes.className='modes';modes.append(anatomy,pause)
 wrap.append(canvas,selector,modes);el.append(wrap)
 const center=new T.Vector3(),ray=new T.Raycaster()
 const events=new AbortController()
 const listen=(type,fn,opts={})=>canvas.addEventListener(type,fn,{...opts,signal:events.signal})
 let pitch,yaw,zoom=1,units,drag,visible=false,w=0,h=0,frame=0,seconds=0,last=0,hidden=false,dead=false
 let state,pose=-1
 function draw(){
   if(!visible||!w||!h||dead||native())return
   const half=Math.max((current().span||10)*h/w,current().height||5.5)*.545/zoom
   cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right
   units=2*half/h
   cam.position.setFromSphericalCoords(45,Math.PI/2-pitch,yaw).add(center)
   cam.lookAt(center)
   cam.updateProjectionMatrix()
   // Sprites normally scale in world units. Set a readable floor for compact
   // screens and cap the apparent letter size for macro inspection.
   if(detail){
     for(const o of root.children){
       if(!o.visible||!o.isSprite)continue
       const {typeHeight,aspect}=o.userData
       const height=clamp(typeHeight/units,10,22)*units*88/57
       o.scale.set(height*aspect,height,1)
     }
   }
   graphics.render(scene,cam)
 }
 function resize(){
   if(!visible||dead)return
   const W=wrap.clientWidth,H=wrap.clientHeight
   if(W<=0||H<=0)return
   const dpr=Math.min(Math.max(1.4,window.devicePixelRatio||1),2,Math.sqrt(2200000/(W*H)))
   if(w===W&&h===H&&graphics.getPixelRatio()===dpr)return
   w=W;h=H
   graphics.setDrawingBufferSize(w,h,dpr)
   draw()
 }
 const obs=new ResizeObserver(resize);obs.observe(wrap)
 function select(i){
   if(i!==pose){
     pose=i
     for(const b of selector.children)b.setAttribute('aria-pressed',Number(b.dataset.pose)===i)
   }
 }
 function stopCamera(){cancelAnimationFrame(transition);transition=0}
 function home(i=0,smooth=false){
   stopCamera()
   const from={target:center.clone(),yaw,pitch,zoom}
   center.fromArray(current().center||[0,2.5,0]);zoom=1
   yaw=(i?0:current().yaw??-12)*rad
   pitch=(i===2?89.99:i===1?0:current().pitch??12)*rad
   const component=detail&&chosen&&graph.groups.find(c=>c.name===chosen)
   if(component){
     const bounds=new T.Box3()
     for(const o of component.objects)if(o.visible&&o.isMesh&&o.material.isMeshStandardMaterial)bounds.expandByObject(o)
     if(!bounds.isEmpty()){
       bounds.getCenter(center)
       const span=bounds.getSize(new T.Vector3())
       const ratio=w/Math.max(1,h),height=Math.max((current().span||10)/ratio,current().height||5.5)
     const width=Math.abs(Math.cos(yaw))*span.x+Math.abs(Math.sin(yaw))*span.z
     const depth=Math.abs(Math.sin(yaw))*span.x+Math.abs(Math.cos(yaw))*span.z
     const projected=Math.cos(pitch)*span.y+Math.abs(Math.sin(pitch))*depth
     zoom=clamp(Math.min(height*ratio/width,height/projected)*.77,1,solo?3:1.87)
     }
   }
   const goalZoom=zoom
   select(i)
   if(!smooth||reduced.matches||!visible){draw();return}
   const t0=performance.now(),target=center.clone(),delta=Math.atan2(Math.sin(yaw-from.yaw),Math.cos(yaw-from.yaw)),slope=pitch-from.pitch
   const step=now=>{
     const t=clamp((now-t0)/330,0,1),f=t*t*(3-2*t)
     center.copy(from.target).lerp(target,f)
     yaw=from.yaw+delta*f;pitch=from.pitch+slope*f
     zoom=from.zoom+(goalZoom-from.zoom)*f
     draw()
     transition=t<1?requestAnimationFrame(step):0
   }
   step(t0)
 }
 selector.onclick=e=>{if(e.target.tagName==='BUTTON')home(+e.target.dataset.pose,true)}
 function modeLabels(){
   wrap.classList.toggle('native',native())
   explorer.hidden=!visible||!detail
   anatomy.textContent=detail?'返回整机':rig.detail||''
   anatomy.setAttribute('aria-pressed',detail)
   pause.textContent=paused?'继续演示':'暂停演示'
   pause.setAttribute('aria-pressed',paused)
 }
 anatomy.onclick=()=>{
   if(rig.viewer){
     if(!viewer)viewer=rig.viewer(get(),()=>{viewer=null;anatomy.focus({preventScroll:true})})
     return
   }
   stopAssembly()
   detail=!detail;seconds=last=0;paused=reduced.matches;chosen='';solo=false;open=detail?0:1
   modeLabels();home()
   const s=get()
   const clock=detail&&s.play&&task.controls(s).find(c=>c.duration>0)
   if(clock)clock.action(s,set)
   else set(detail&&s.play?{play:false}:{})
   if(detail)sweep(1)
 }
 pause.onclick=()=>{paused=!paused;last=0;modeLabels();paint(state)}
 paused=reduced.matches
 modeLabels();home()
 function shift(x,y,scale){
   const v=new T.Vector3(x,y,0).applyQuaternion(cam.quaternion)
   center.addScaledVector(v,scale)
   const base=current().center||[0,2.5,0]
   center.x=clamp(center.x,base[0]-9,base[0]+9)
   center.y=clamp(center.y,base[1]-9,base[1]+9)
   center.z=clamp(center.z,base[2]-9,base[2]+9)
 }
 function scale(f,e){
   stopCamera()
   const next=clamp(zoom*f,.6,5)
   if(e){
     const r=canvas.getBoundingClientRect()
     shift(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY,units*(1-zoom/next))
   }
   zoom=next;draw()
 }
 function pick(e){
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
   const action=ray.intersectObjects(graph.touch,false).find(hit=>hit.object.visible)?.object.userData.action
   if(action||!detail)return action
   const piece=ray.intersectObjects(graph.parts,false).find(({object:o})=>o.visible&&o.isMesh&&o.material.isMeshStandardMaterial)?.object.userData.component
   if(piece)return {cursor:'pointer',piece:piece.name}
 }
 const cancel=()=>{drag=null;canvas.style.cursor='grab'}
 // Bind pinch to the disposable wrapper, not the reusable renderer canvas.
 enablePinch(wrap,cancel,f=>scale(f))
 listen('contextmenu',e=>e.preventDefault())
 listen('wheel',e=>{
   e.preventDefault()
   scale(Math.exp(-clamp(e.deltaY*(e.deltaMode?22:1),-120,120)*(e.ctrlKey?.012:.002)),e)
 },{passive:false})
 listen('dblclick',e=>{if(!pick(e)){if(zoom>1.5)home();else scale(2.2,e)}})
 listen('pointerdown',e=>{
   if(drag)return
   stopCamera()
   const pan=e.button!==0||e.shiftKey,hit=!pan&&pick(e)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan,hit,s:{...get()},yaw,pitch,center:center.clone(),moved:false}
   canvas.setPointerCapture(e.pointerId)
   canvas.style.cursor=pan?'move':'grabbing'
 })
 listen('pointermove',e=>{
   if(!drag){canvas.style.cursor=pick(e)?.cursor||'grab';return}
   if(e.pointerId!==drag.id)return
   const dx=e.clientX-drag.x,dy=drag.y-e.clientY
   if(!drag.moved&&Math.hypot(dx,dy)<3)return
   drag.moved=true
   if(drag.pan){center.copy(drag.center);shift(dx,dy,-units);draw()}
   else if(drag.hit?.fn){
     const patch=drag.hit.fn(drag.s,dx*units,dy*units,false)
     if(patch)set(patch)
   }else{
     yaw=drag.yaw-dx*.008
     pitch=clamp(drag.pitch-dy*.008,-1.55,1.569)
     select(-1);draw()
   }
 })
 listen('pointerup',e=>{
   if(drag?.id!==e.pointerId)return
   if(!drag.moved&&drag.hit?.piece)choose(chosen===drag.hit.piece?'':drag.hit.piece)
   else if(!drag.moved&&drag.hit){
     const patch=drag.hit.fn(drag.s,0,0,true)
     if(patch)set(patch)
   }
   cancel()
 })
 for(const type of ['lostpointercapture','pointercancel'])listen(type,cancel)
 listen('keydown',e=>{
   stopCamera()
   if(e.key==='Home'){select(0);choose('')}
   else if(e.key==='+'||e.key==='-')scale(e.key==='+'?1.2:1/1.2)
   else if(e.key.startsWith('Arrow')){
     yaw+=({ArrowLeft:-.13,ArrowRight:.13}[e.key]||0)
     pitch=clamp(pitch+({ArrowDown:-.13,ArrowUp:.13}[e.key]||0),-1.55,1.569)
     select(-1);draw()
   }else return
   e.preventDefault()
 })
 const automatic=()=>{
   const fx=(detail?detailed:rig).animate
   return typeof fx==='function'?fx(state):fx
 }
 const moving=()=>visible&&!native()&&!paused&&!state.play&&automatic()
 function animate(){
   frame=0
   if(!dead&&moving())paint(state)
 }
 function paint(s){
   state=s
   const now=performance.now()
   if(moving()||s.play)seconds+=Math.min(.08,(now-(last||now))*.001)
   last=now
   pause.hidden=!automatic()||task.id==='4.2.10'
   ground.visible=!/^(M07|E01|E08|A05)$/.test(task.id)
   graph.paint(current(),s,seconds,hidden,open,chosen)
   if(detail)sync()
   graphics.shadowMap.needsUpdate=true
   draw()
   if(!assembly&&moving()&&!frame)frame=requestAnimationFrame(animate)
 }
 return {
   show(active,hide){
     hidden=hide
     if(active===visible)return
     visible=active;wrap.hidden=!visible;modeLabels()
     if(visible){last=0;resize()}else{stopAssembly();stopCamera();cancel();cancelAnimationFrame(frame);frame=0}
   },
   paint,
   inspect(){if(!detail&&(rig.drawDetail||rig.viewer))anatomy.click()},
   get detail(){return detail},
   get note(){return chosen&&graph.groups.find(c=>c.name===chosen)?.note},
   camera(action){if(action==='home'){select(0);choose('')}else scale(action==='in'?1.23:1/1.23)},
   reset(){viewer?.destroy();stopAssembly();seconds=last=0;detail=false;open=1;chosen='';solo=false;paused=reduced.matches;modeLabels();home()},
   destroy(){
     viewer?.destroy();dead=true;stopAssembly();stopCamera();obs.disconnect();cancelAnimationFrame(frame);events.abort()
     explorer.remove();ground.material.dispose();ground.geometry.dispose();light.shadow.dispose()
     graph.dispose();graphics.renderLists.dispose()
     wrap.remove();canvas.remove()
   }
 }
}
export function inStudio(task,rig){
 if(!rig||typeof WebGL2RenderingContext==='undefined')return task
 const name='三维实物',legacy=!rig.draw
 return {...task,views:legacy?task.views:[name,...task.views],
   hint(s,v){
     if(legacy||v!==name)return task.hint?.(s,v)
     return '拖动空白处旋转 · '+(typeof rig.hint==='function'?rig.hint(s):rig.hint)
   },
   mount(el,set,get){
     const holder=document.createElement('div')
     holder.className='bench';el.append(holder)
     const flat=task.mount(holder,set,get)
     let stage
     try{stage=createStage(el,task,rig,get,set)}
     catch(error){console.warn('当前设备使用二维演示',error);return {...flat,fallback:true}}
     return {
       inspect:stage.inspect,
       camera(op){if(legacy&&!stage.detail)flat.camera?.(op);else stage.camera(op)},
       setRate:flat.setRate,
       get fallback(){return flat.fallback},
       hint(v){
         if(v===name&&stage.detail)return stage.note||rig.detailHint||'拖动旋转查看各部件 · 滚轮或双指缩放 · 点击返回整机继续实验'
       },
       update(s,v,context){
         const active=v===name
         holder.hidden=active&&(!legacy||stage.detail)
         stage.show(active,context?.hidden)
         if(legacy){
           const inspect=active&&stage.detail
           if(flat.project){
             flat.project(inspect?stage.paint:null)
             flat.update(s,inspect?task.views[1]:v,context)
           }else if(inspect)stage.paint(s)
           else flat.update(s,v,context)
           return
         }
         // A single experiment clock drives either projection. Switching views
         // while in flight never restarts a trajectory or runs duplicate timers.
         if(flat.project)flat.project(active?stage.paint:null)
         if(active&&!flat.project){
           if(task.id==='4.2.10')flat.update({...s,paused:true},task.views[0],context)
           stage.paint(s)
         }else flat.update(s,active?task.views[0]:v,context)
       },
       reset(){flat.reset?.();stage.reset()},
       destroy(){flat.destroy();stage.destroy();holder.remove()}
     }
   }
 }
}
