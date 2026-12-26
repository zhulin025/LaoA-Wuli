import {ArrowLeft,Layers,Box,Scan,Plus,Minus,Play,Pause,RotateCcw,Activity,Move3d,Eye,EyeOff,Maximize,Minimize} from 'lucide'
import {components} from './ticker-detail.js'
import {clamp,duration,transport} from './ticker-motion.js'
import {tickerStage} from './ticker-stage.js'

const presets={hero:'整机',coil:'线圈内部',close:'打点特写',top:'俯视纸带',clamp:'夹具安装'}
const kinds={steady:'匀速',fast:'匀加速',slow:'匀减速'}
const explanations={steady:'相邻两点间距相等',fast:'沿打点先后，点距逐渐变大',slow:'沿打点先后，点距逐渐变小'}
const num=i=>String(i).padStart(2,'0')
const svg=(icon,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon.map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const btn=(name,ico,title)=>`<button class="tk-${name}" aria-label="${title}" title="${title}">${svg(ico)}</button>`
const tabs=(key,list)=>Object.entries(list).map(([id,label])=>`<button data-${key}="${id}">${label}</button>`).join('')
const wave=Array.from({length:161},(_,i)=>[i*1.5,26+18*Math.cos(i*Math.PI/40)].join(',')).join(' ')
const template=()=>`
<div class="tk-head">
  <button class="tk-back" aria-label="返回实验台">${svg(ArrowLeft,19)}<span>物理实验室</span></button>
  <i></i><h1 id="tk-title">电磁打点计时器</h1>
  ${btn('expand',Maximize,'专注演示')}
  <button class="tk-split"></button>
</div>
<div class="tk-layout">
 <div class="tk-stage">
  <canvas class="tk-gl" aria-label="三维电磁打点计时器，可拖动旋转，滚轮或双指缩放"></canvas>
  <div class="tk-labels">${components.map(c=>`<div hidden><i></i><button data-piece="${c.id}"><b>${num(c.n)}</b><span>${c.name}</span></button></div>`).join('')}</div>
  <div class="tk-cameras">${tabs('cam',presets)}</div>
  <div class="tk-tools">${btn('reset',Scan,'恢复视角')}${btn('in',Plus,'放大')}${btn('out',Minus,'缩小')}</div>
  <div class="tk-status"></div>
  <div class="tk-dock">
    <div class="tk-caption"><span></span><small>${svg(Move3d,15)} 拖动旋转 · 滚动缩放</small></div>
    <div class="tk-controls">
      ${btn('play',Pause,'暂停') }${btn('again',RotateCcw,'从头播放')}
      <div class="tk-seek">
        <div class="tk-dots"></div><i></i>
        <input type="range" aria-label="演示时间" min="0" max="10000" step="1">
      </div>
      <output class="tk-time"></output>
      <select class="tk-speed" aria-label="慢放倍数"><option value="10">慢放 10 倍</option><option value="20" selected>慢放 20 倍</option><option value="40">慢放 40 倍</option></select>
    </div>
  </div>
 </div>
 <div class="tk-panel">
  <div class="tk-sim">
   <h2>${svg(Activity,19)}走纸演示</h2>
   <div class="tk-tabs">${tabs('kind',kinds)}</div>
   <div class="tk-freq"><span>打点频率</span><div class="tk-tabs"><button data-hz="25">25 Hz</button><button data-hz="50">50 Hz</button></div></div>
   <div class="tk-scope">
    <div><span>振针位移</span><strong></strong></div>
    <svg viewBox="0 0 240 52" preserveAspectRatio="none" aria-label="振针的周期性位移">
     <path d="M0 26H240M60 0V52M120 0V52M180 0V52" stroke="#cbdbe9" stroke-dasharray="3 3"/>
     <polyline points="${wave}" stroke="#1879ee" stroke-width="1.8" fill="none"/>
     <path class="tk-cursor" d="M0 0V52" stroke="#3987fa" stroke-opacity=".5"/>
     <circle r="4.2" fill="#1073ed" stroke="#fff" stroke-width="1.8"/>
    </svg>
    <div class="tk-values"><span>打点间隔 <b></b></span><span>已打 <b></b> 点</span></div>
   </div>
  </div>
  <div class="tk-structure">
   <h2>${svg(Box,19)}部件<span>${components.length}</span><button class="tk-all">查看全部</button></h2>
   <div class="tk-items">${components.map(c=>`<button data-piece="${c.id}"><b>${num(c.n)}</b>${c.name}</button>`).join('')}</div>
   <div class="tk-description"><div><strong></strong><button class="tk-only"></button></div><p></p></div>
  </div>
 </div>
</div>`

function annotations(host){
 const labels=components.map((item,i)=>({item,wrap:host.children[i],line:host.children[i].firstChild,tag:host.children[i].lastChild}))
 return (stage,s)=>{
   const w=host.clientWidth,h=host.clientHeight,tiny=w<680
   const placed=[]
   for(const {item,wrap,tag,line} of labels){
     const chosen=s.selected===item.id
     wrap.hidden=!!s.solo||s.animating||(s.open<.98&&!chosen)
     if(wrap.hidden)continue
     const p=stage.project(item),x=(p.x+1)*w/2,y=(1-p.y)*h/2
     if(p.z>1||x<0||x>w||y<0||y>h){wrap.hidden=true;continue}
     const [dx,dy]=item.offset
     const tw=tag.offsetWidth,th=tag.offsetHeight
     const left=clamp(x+dx*(tiny?.54:1)-tw/2,5,w-tw-5)
     let top
     for(const delta of [0,-1,1,-2,2,-3,3,-4,4]){
       top=clamp(y+dy*(tiny?.65:1)-th/2+delta*(th+4),tiny?49:68,h-(tiny?86:110)-th)
       if(!placed.some(([l,t,width])=>left<l+width+4&&left+tw+4>l&&Math.abs(top-t)<th+3))break
     }
     placed.push([left,top,tw])
     const a=left+tw/2-x,b=top+th/2-y
     tag.style.left=left+'px';tag.style.top=top+'px'
     line.style.cssText=`left:${x}px;top:${y}px;width:${Math.hypot(a,b)}px;transform:rotate(${Math.atan2(b,a)}rad)`
   }
 }
}

export function openTicker(state,onClose){
 const view=document.createElement('section'),app=document.querySelector('#app'),footer=app.querySelector('footer')
 const title=document.title
 view.className='ticker-viewer';view.role='dialog'
 view.setAttribute('aria-modal','true');view.setAttribute('aria-labelledby','tk-title')
 view.innerHTML=template()
 document.body.append(view)
 const $=sel=>view.querySelector(sel),el=name=>$('.tk-'+name)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const query=new URLSearchParams(location.search),shot=query.get('shot')
 const split=shot==='explode',cam=Object.hasOwn(presets,shot)?shot:'hero'
 const s={cam,run:null,kind:state.a?'fast':'steady',hz:50,selected:'',solo:'',time:.08,
   cut:cam==='coil'?1:0,open:+split,split,animating:false,direction:1,playing:!reduced&&!split}
 let prev=0,raf=0,dead=false,lastIndex=-1,resume=!reduced
 function wake(){if(!raf&&!dead)raf=requestAnimationFrame(tick)}
 const stage=tickerStage(el('gl'),select,wake)
 const label=annotations(el('labels'))
 document.body.classList.add('ticker-open');document.title='电磁打点计时器 · 物理实验室'
 app.inert=true
 if(footer)view.append(footer)
 const play=el('play'),range=el('seek').querySelector('input'),speed=el('speed')
 const dots=el('dots'),status=el('status'),time=el('time')
 const info=el('description'),solo=el('only'),splitBtn=el('split')
 const osc=$('.tk-scope circle'),cursor=el('cursor'),count=$('.tk-values span:last-child b')
 const buttons=[...view.querySelectorAll('[data-kind],[data-hz],[data-piece],[data-cam]')]
 function run(){
   s.run=transport(s.kind,s.hz,state)
   dots.innerHTML=s.run.marks.map(x=>`<b style="left:${100*x/s.run.end}%"></b>`).join('')
   $('.tk-values b').textContent=(1/s.hz).toFixed(3)+' s'
   lastIndex=-1
 }
 function sync(){
   for(const b of buttons){
     const {kind,hz,piece,cam}=b.dataset
     b.setAttribute('aria-pressed',kind?s.kind===kind:hz?s.hz===+hz:piece?s.selected===piece:!s.split&&!s.solo&&s.cam===cam)
   }
   const item=components.find(c=>c.id===s.selected)
   el('all').disabled=!item
   solo.hidden=!item
   solo.innerHTML=s.solo?svg(EyeOff,14)+'退出单看':svg(Eye,14)+'单独查看'
   const subject=s.split?null:({coil:'coil',close:'magnet',top:'tape',clamp:'clamp'})[s.cam]
   const detail=item||components.find(c=>c.id===subject)
   info.querySelector('strong').textContent=detail?detail.name:s.split?'装配关系':'振针怎样留下点迹？'
   info.querySelector('p').textContent=detail?detail.note:s.split?'拖动下方滑块分步查看。选择部件可了解用途，也可以单独旋转查看。':'振片带动针尖压下复写纸，纸带上留下一个点。纸带走得越快，相邻两点就离得越远。'
   const active=s.split?s.animating:s.playing
   play.innerHTML=svg(active?Pause:Play,17)
   play.setAttribute('aria-label',play.title=active?'暂停':s.split&&s.open===1?'回放拆解':'播放')
   const restore=s.split&&s.direction>0
   splitBtn.innerHTML=svg(restore?Box:Layers,18)+(restore?'一键还原':'一键拆解')
   view.classList.toggle('tk-separated',s.split)
   speed.hidden=s.split
   range.setAttribute('aria-label',s.split?'拆解进度':'演示时间')
   const caption={close:'黄色箭头表示磁场方向，磁场由 N 极指向 S 极',coil:'绝缘纸下是漆包铜线，振片穿过叠片铁芯',clamp:'夹具从桌面下方顶紧，固定计时器'}
   $('.tk-caption span').textContent=s.solo?item.name:s.split?s.direction<0?'正在还原':'拆解进度':caption[s.cam]||explanations[s.kind]
   $('.tk-scope strong').textContent=s.split?'暂停走纸':s.hz===25?'低频示意':'交流 50 Hz'
   wake()
 }
 function focus(snap=false){stage.frame(s.split?'explode':s.cam,s.solo,snap)}
 function select(id){
   if(s.animating){s.animating=false;s.direction=1;focus()}
   const refocus=!!s.solo
   s.selected=s.selected===id?'':id;s.solo=''
   if(refocus)focus()
   sync()
 }
 function returnView(){
   // Hold a wide shot until the reed is back in its slot, then travel
   // into the requested macro shot as the last hardware seats.
   stage.frame(s.open>.32?'explode':s.cam)
 }
 function separate(open){
   if(open&&!s.split)resume=s.playing
   s.solo=s.selected=''
   s.split=true;s.playing=false;s.direction=open?1:-1
   s.animating=true;s.cam='hero'
   if(reduced)s.open=+open
   if(open)focus()
   else returnView()
   sync()
 }
 function switchCamera(preset){
   s.cam=preset;s.selected=s.solo=''
   if(s.split){s.direction=-1;s.animating=true;if(reduced)s.open=0}
   if(s.split)returnView()
   else stage.frame(preset)
   sync()
 }
 function playback(){
   if(s.solo){s.solo=s.selected='';focus()}
   if(s.split){
     if(!s.animating&&s.open>=1){s.open=0;s.direction=1}
     s.animating=!s.animating
   }else{
     if(s.time>=duration)s.time=0
     s.playing=!s.playing
   }
   sync()
 }
 function updateDot(q,index){
   const phase=q%2,x=phase*120
   osc.setAttribute('cx',x);osc.setAttribute('cy',26+18*Math.cos(q*2*Math.PI))
   cursor.setAttribute('transform','translate('+x+' 0)')
   if(index===lastIndex)return
   count.textContent=index+1
   for(let i=0;i<dots.children.length;i++)dots.children[i].classList.toggle('recorded',i<=index)
   lastIndex=index
 }
 function tick(now){
   raf=0
   const dt=prev?Math.min(.08,(now-prev)/1000):1/60
   prev=now
   const target=(!s.split&&s.cam==='coil')||s.solo==='coil'?1:0
   s.cut=reduced?target:s.cut+clamp(target-s.cut,-dt*2.11,dt*2.11)
   if(s.animating){
     const previous=s.open
     s.open=clamp(s.open+s.direction*dt/2.68)
     if(s.direction<0&&previous>.32&&s.open<=.32)stage.frame(s.cam)
     if(s.open===(s.direction===1?1:0)){
       s.animating=false;s.split=s.open===1
       if(!s.split)s.playing=resume
       sync()
     }
   }else if(s.playing&&!s.split){
     s.time+=dt/Number(speed.value)
     if(s.time>duration+.56/Number(speed.value))s.time=0
   }
   const {motion,moving}=stage.render(s,dt)
   const progress=s.split?s.open:motion.travel/s.run.end
   range.value=Math.round(progress*10000)
   range.setAttribute('aria-valuetext',s.split?Math.round(progress*100)+'%':motion.instant.toFixed(3)+' 秒')
   el('seek').style.setProperty('--progress',progress*100+'%')
   time.textContent=s.split?Math.round(progress*100)+'%':motion.instant.toFixed(3)+' s'
   updateDot(motion.q,motion.index)
   const steps=s.direction<0?['固定夹具','装回线圈','放回振片','收拢部件']:['释放夹具','抽出线圈','分离振片','展开部件']
   const step=s.open===1?'拆解完成':steps[s.open<.17?0:s.open<.47?1:s.open<.76?2:3]
   const hint=s.solo?'单独查看':s.split?step:motion.rise<.016?'落针打点':'振针抬起'
   if(status.textContent!==hint){status.textContent=hint;status.classList.toggle('impact',hint==='落针打点')}
   label(stage,s)
   if(query.has('debug'))el('gl').dataset.stats=JSON.stringify({...stage.stats(),interval:dt,open:s.open,cut:s.cut,moving})
   if(s.animating||s.playing||moving||s.cut!==target)wake()
   else prev=0
 }

 splitBtn.onclick=()=>separate(!s.split||s.direction===-1)
 el('reset').onclick=()=>{s.solo=s.selected='';focus();sync()}
 el('in').onclick=()=>stage.zoomBy(1.26)
 el('out').onclick=()=>stage.zoomBy(1/1.26)
 el('again').onclick=()=>{
   if(s.split){s.open=0;separate(true)}
   else{s.time=0;s.playing=true;sync()}
 }
 play.onclick=playback
 range.oninput=()=>{
   if(s.solo){s.solo=s.selected='';focus()}
   if(s.split){
     if(s.direction===-1)focus()
     s.open=+range.value/10000;s.animating=false;s.direction=1
   }else{
     // The progress bar is the full paper record, so the playhead travels
     // in distance, not time. Invert x = v0*t + a*t²/2, also valid at a=0.
     const x=s.run.end*range.value/10000,{v0,a}=s.run
     s.time=2*x/(v0+Math.sqrt(v0*v0+2*a*x))
     s.playing=false
   }
   sync()
 }
 for(const button of buttons)button.onclick=()=>{
   const {kind,hz,piece,cam}=button.dataset
   if(piece)return select(piece)
   if(cam)return switchCamera(cam)
   if(kind)s.kind=kind
   if(hz)s.hz=+hz
   run()
   if(s.split||s.solo)switchCamera('hero')
   s.time=0;s.playing=resume=true;sync()
 }
 solo.onclick=()=>{
   if(!s.selected)return
   s.solo=s.solo?'':s.selected
   if(s.solo&&view.scrollTop>0)view.scrollTo({top:0,behavior:reduced?'instant':'smooth'})
   focus();sync()
 }
 el('all').onclick=()=>select('')
 el('expand').onclick=()=>{
   const large=view.classList.toggle('tk-wide')
   el('expand').innerHTML=svg(large?Minimize:Maximize)
   el('expand').setAttribute('aria-label',el('expand').title=large?'显示面板':'专注演示')
 }
 function keyboard(e){
   if(e.key==='Escape'){
     e.stopImmediatePropagation()
     if(s.solo){s.solo='';focus();sync()}
     else if(view.classList.contains('tk-wide'))el('expand').click()
     else destroy()
   }else if(e.code==='Space'&&e.target===el('gl')){e.preventDefault();playback()}
 }
 function destroy(){
   if(dead)return
   dead=true;cancelAnimationFrame(raf)
   window.removeEventListener('keydown',keyboard,true)
   if(footer)app.insertBefore(footer,app.querySelector('dialog'))
   app.inert=false;document.body.classList.remove('ticker-open')
   document.title=title
   view.remove();stage.destroy();onClose()
 }
 window.addEventListener('keydown',keyboard,true)
 el('back').onclick=destroy
 run();sync();focus(true)
 el('gl').tabIndex=0;el('gl').focus({preventScroll:true})
 return {destroy}
}
