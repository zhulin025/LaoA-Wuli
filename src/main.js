import {createActivities} from './activity.js'
import { Play, Pause, StepBack, StepForward, BookOpen, NotebookPen, Maximize, Minimize, ChevronDown, PanelLeft, Search, Star, X, Box, Orbit, Eye, EyeOff, Check, SlidersHorizontal, RotateCcw, ZoomIn, ZoomOut, Scan, Mouse, Plus, Trash2, ArrowLeft, ArrowRight, Download, Lightbulb, Focus, Layers, ChartNoAxesCombined, MoveHorizontal, CircleHelp, ChevronRight, FlaskConical, BookMarked, PenLine, Undo2, Copy, ListFilter, Scale, Zap, Magnet, Thermometer, Waves, Ruler, Move3d, GlassWater, Triangle, RectangleHorizontal, Sun, Aperture, Atom, AlignLeft } from 'lucide'
import {imageFor} from './optics.js'
import {course,tasks,lessons,seniorLessons,levelOf,byLesson,requiredHS,gradeNames as grades,related as lessonTasks,topicOf} from './catalog.js'
import {examples,loadExample} from './examples.js'
import thumbnails from './thumbnails.json' with {type:'json'}
import rigs from './rigs.js'
const $=(selector,from=document)=>from.querySelector(selector)
const $$=(selector,from=document)=>Array.from(from.querySelectorAll(selector))
const icons={Play,Pause,StepBack,StepForward,BookOpen,NotebookPen,Maximize,Minimize,ChevronDown,PanelLeft,Search,Star,X,Box,Orbit,Eye,EyeOff,Check,SlidersHorizontal,RotateCcw,ZoomIn,ZoomOut,Scan,Mouse,Plus,Trash2,ArrowLeft,ArrowRight,Download,Lightbulb,Focus,Layers,ChartNoAxesCombined,MoveHorizontal,CircleHelp,ChevronRight,FlaskConical,BookMarked,PenLine,Undo2,Copy,ListFilter,Scale,Zap,Magnet,Thermometer,Waves,Ruler,Move3d,GlassWater,Triangle,RectangleHorizontal,Sun,Aperture,Atom,AlignLeft}
const icon=(name,size=19)=>`<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${(icons[name]||FlaskConical).map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const labIcon=['Aperture','GlassWater','Zap','Ruler','Thermometer','Sun','Scale','MoveHorizontal','Waves','Triangle','Magnet','Move3d']
const chapter=n=>n?'第'+['','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','二十一','二十二'][n]+'章':'导入'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const save=(key,value)=>{try{localStorage.setItem('wllab-v1-'+key,JSON.stringify(value));return true}catch{return false}}
const load=(key,def)=>{try{return JSON.parse(localStorage.getItem('wllab-v1-'+key))??def}catch{return def}}
const favorites=new Set(load('favorites',[])),records=load('records',{})
const markup=(id,ico,title)=>`<button id="${id}" aria-label="${title}" title="${title}" class="round">${icon(ico)}</button>`
$('#app').innerHTML=`
<header class="nav">
  <div class="nav-group"><div class="brand"><img src="/atom.svg" alt="" width="37" height="37"/>物理实验室</div><i class="vline"></i>
    <button class="nav-btn catalog" id="catalog">${icon('PanelLeft')}<span>课程目录</span>${icon('ChevronDown',15)}</button><div id="quick-stage"></div></div>
  <nav class="nav-group">
    <button class="nav-btn" id="activities" title="实验活动" aria-label="实验活动">${icon('BookMarked')}<span>实验活动</span></button>
    <button class="nav-btn" id="library" title="模型库" aria-label="模型库">${icon('Box')}<span>模型库</span></button>
    <button class="nav-btn" id="guide" title="实验指导" aria-label="实验指导">${icon('BookOpen')}<span>实验指导</span></button>
    <button class="nav-btn" id="log" title="实验记录" aria-label="实验记录">${icon('NotebookPen')}<span>实验记录</span><b id="count"></b></button>
    <i class="vline"></i>${markup('full','Maximize','全屏')}
  </nav>
</header>
<main>
 <section id="lab" aria-label="实验台">
  <div class="heading"><button class="crumb" id="chapter"></button>
    <div class="head-row"><h1></h1>${markup('star','Star','收藏实验')}</div>
  </div>
  <div id="model"></div>
  <div id="transport" class="glass" hidden role="group" aria-label="演示回放">
   ${markup('prev-frame','StepBack','后退一步')}${markup('transport-play','Play','播放演示')}${markup('next-frame','StepForward','前进一步')}
   <input id="timeline" type="range" min="0" max="10000" step="1" aria-label="演示进度">
   <output id="timecode" for="timeline"></output>
   <select id="rate" title="相对于演示速度" aria-label="演示速度"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option selected value="1">1×</option><option value="2">2×</option></select>
  </div>
  <div class="stage-foot">
   <div id="hint"></div>
   <div class="tools">
    <div id="views" class="glass" aria-label="观察视角"></div>
    <div id="camera" class="glass">${markup('minus','ZoomOut','缩小')}${markup('plus','ZoomIn','放大')}<i class="vline"></i>${markup('home','Scan','恢复视角')}</div>
   </div>
  </div>
 </section>
 <aside id="panel" class="glass">
  <div class="panel-head"><h2>${icon('SlidersHorizontal',20)}实验参数</h2><button id="reset">${icon('RotateCcw',16)}重置</button></div>
  <div id="assignment" hidden></div>
  <div id="controls"></div>
  <section id="results"><div class="result-head"><h3></h3>${markup('hide','Eye','隐藏结果')}</div><div id="readouts"></div></section>
  <button id="record" class="primary">${icon('Plus',20)}记录数据</button>
 </aside>
</main>
<footer>我是老A<a aria-label="X" href="https://x.com/zhulin014" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M18.9 2H22l-7.1 8.1L23.2 22h-6.6l-5.2-7.4L5 22H1.9l7.9-9L1.9 2h6.8l4.7 6.6L18.9 2Zm-1.1 18h1.8L7.7 3.9H5.8z"/></svg></a>
<a aria-label="小红书" href="https://www.xiaohongshu.com/user/profile/5ca0cb8a00000000160214f5" target="_blank" rel="noopener noreferrer"><svg width="24" height="16" viewBox="0 0 32 21"><rect width="32" height="21" rx="6" fill="currentColor"/><text x="16" y="14.3" font-weight="800" font-size="9.2" text-anchor="middle" fill="white">小红书</text></svg></a></footer>
<dialog id="sheet"></dialog><div role="status" id="snack"></div>`

const modal=$('#sheet')
let task,model,state,view,hidden=false,signature='',timer,feedbackTimer,activeCfg,closeTimer
const roster=()=>records[task.id]??=[]
const storeRecords=()=>save('records',records)
const feedback=(text,action)=>{
 const el=$('#snack')
 el.textContent=text
 if(action){const b=document.createElement('button');b.textContent='撤销';b.onclick=()=>{action();el.classList.remove('shown')};el.append(b)}
 el.classList.add('shown');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('shown'),action?5200:2100)
}
const updateStar=()=>{
 const liked=favorites.has(task.id),btn=$('#star')
 btn.setAttribute('aria-pressed',liked);btn.setAttribute('aria-label',btn.title=liked?'取消收藏':'收藏实验')
}
$('#star').onclick=()=>{
 if(favorites.has(task.id)) favorites.delete(task.id);else favorites.add(task.id)
 save('favorites',[...favorites]); updateStar()
 feedback(favorites.has(task.id)?'已添加到课程目录中的收藏':'已取消收藏')
}
function updateCount(){
 $('#count').textContent=roster().length||''
}
const activity=createActivities({icon,esc,save,load,showSheet,getState:()=>state,set,launch(row){
  switchTask(row.task)
  history.pushState(null,'','#'+row.key)
  activity.begin(row.key)
  if(modal.open)closeSheet()
}})
function switchTask(next,keep=false){
 activity.stop()
 clearTimeout(feedbackTimer)
 $('#record').innerHTML=icon('Plus',20)+'记录数据'
 model?.destroy();model=null
 $('#rate').value='1'
 task=next;view=task.views[0];state=structuredClone(task.initial);hidden=false;signature=''
 if(keep)history.pushState(null,'','#'+task.id)
 document.title=task.title+' · 物理实验室'
 const lesson=byLesson(task.lesson)
 const level=levelOf(task.lesson)
 $('#app').dataset.level=level
 $('#quick-stage').innerHTML=levelSwitch(level)
 $$('[data-stage]',$('#quick-stage')).forEach(btn=>btn.onclick=()=>{
    const target=btn.dataset.stage
    if(target!==level)switchTask(lastOf(target),true)
    else catalog()
 })
 $('#chapter').innerHTML=`<span>${level} · ${grades[lesson.book]}</span>${icon('ChevronRight',14)}${chapter(lesson.chapter)}　${lesson.chapterTitle}`
 $('h1').textContent=task.title
 $('#model').replaceChildren(); $('#app').dataset.lab=task.lab
 $('#results h3').textContent=task.lab==='T01'?'成像结果':'实验读数'
 $('#views').innerHTML=task.views.map((v,i)=>`<button data-view="${i}">${icon(i===0?'Box':/图|原理/.test(v)?'ChartNoAxesCombined':/观察/.test(v)?'Eye':'Layers',18)}${v}</button>`).join('')
 $('#views').hidden=task.views.length===1
 $('#camera').hidden=true
 $('#hide').innerHTML=icon('Eye',17);$('#hide').setAttribute('aria-label',$('#hide').title='隐藏结果')
 updateStar();updateCount()
 model=task.mount($('#model'),set,()=>state)
 chooseView(0);$('#panel').scrollTop=0;$('main').scrollTop=0
 save('recent',[task.id,...load('recent',[]).filter(id=>id!==task.id)].slice(0,16))
}
function chooseView(index){
 view=task.views[index]
 $$('#views button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 set({})
 $('#camera').hidden=index!==0||!model?.camera
 if(model?.fallback && task.lab==='T02')$('#views button').innerHTML=icon('Layers',18)+'实验装置'
 else if(model?.fallback && task.views[0]==='三维实物'){
   $('#views button').hidden=true
   if(!index)chooseView(1)
 }
}
$('#views').onclick=e=>{const b=e.target.closest('button'); if(b)chooseView(Number(b.dataset.view))}
for(const [id,action] of [['plus','in'],['minus','out'],['home','home']])$('#'+id).onclick=()=>model?.camera?.(action)
function set(patch){
 const proposed={...state,...patch}
 state=task.normalize?.(proposed,patch)??proposed
 updateControls();updateResult();updateTimeline();activity.clearMessage();activity.sync()
 model?.update(state,view,{records:roster().map(r=>r.s),hidden})
 const hint=model?.fallback&&task.lab==='T02'&&view===task.views[0]?'二维装置示意 · 上下拖动圆柱可改变浸入深度':model?.hint?.(view)||task.hint?.(state,view)||task.question
 if($('#hint').dataset.value!==hint){
   const body=esc(hint).replace(/^拖动空白处旋转 · /,'<span class="orbit-hint">拖动空白处旋转 · </span>')
   $('#hint').innerHTML=icon('Mouse',16)+'<span>'+body+'</span>';$('#hint').dataset.value=hint
 }
}
$('#reset').onclick=()=>{
 state=structuredClone(task.initial);$('#rate').value='1';model?.setRate?.(1);model?.reset?.();chooseView(0)
 feedback(roster().length?'已重置器材，保留实验记录':'已重置实验')
}
$('#hide').onclick=()=>{
 hidden=!hidden;$('#hide').innerHTML=icon(hidden?'EyeOff':'Eye',17);$('#hide').setAttribute('aria-label',$('#hide').title=hidden?'显示结果':'隐藏结果');set({})
}
// The replay button owns the experiment's physical end time. A normalised
// slider also handles microsecond oscillations, orbital periods and half-lives.
let playback
function timeText(t){
 switch(task.id){
   case 'A02':case 'A03':return (t*(task.id==='A03'?100:1)).toFixed(1)+'%'
   case 'W10':return t.toFixed(2)+' T½'
   case 'M07':return (t/3600).toFixed(2)+' h'
   case 'E08':return t.toFixed(1)+' ns'
   case 'E12':return t.toFixed(3)+' ms'
   case 'M09':return (1000*t).toFixed(2)+' ms'
   case '4.1.4':case 'W02':return t.toFixed(2)+' s'
   default:return t.toFixed(activeCfg.find(c=>c.key==='t')?.digits??(playback.duration>10?1:3))+' s'
 }
}
function updateTimeline(){
 playback=activeCfg.find(c=>c.duration>0)
 const bar=$('#transport')
 bar.hidden=!playback||view!=='三维实物'
 if(bar.hidden)return
 const toggle=$('#transport-play'),scrub=$('#timeline')
 const label=state.play?'暂停演示':state.t>=playback.duration?'重新播放':'播放演示'
 if(toggle.title!==label){
   toggle.setAttribute('aria-label',toggle.title=label)
   toggle.innerHTML=icon(state.play?'Pause':'Play',16)
 }
 const part=clamp01(state.t/playback.duration)
 scrub.value=Math.round(10000*part)
 scrub.style.setProperty('--fill',part*100+'%')
 const text=timeText(state.t)
 $('#timecode').value=text
 scrub.setAttribute('aria-valuetext',text)
 $('#prev-frame').disabled=part===0
 $('#next-frame').disabled=part>=1
}
function seek(t){
 if(!playback)return
 if(task.id==='M08')t=Math.round(t/.02)*.02
 set({t:Math.min(playback.duration,Math.max(0,t)),play:false})
}
$('#transport-play').onclick=()=>playback.action(state,set)
$('#rate').onchange=e=>model?.setRate?.(+e.target.value)
$('#timeline').oninput=e=>seek(playback.duration*(+e.target.value/10000))
for(const [id,dir] of [['prev-frame',-1],['next-frame',1]]){
 $('#'+id).onclick=()=>seek(state.t+dir*(task.id==='M08'?.02:playback.duration/100))
}
function updateResult(){
 const el=$('#readouts')
 let html
 if(hidden)html='<div class="blind">先观察现象，再揭晓结果</div>'
 else if(task.lab==='T01'){
  const a=imageFor(state)
  const distance=a.infinite?'∞':Math.abs(a.v).toFixed(1)+' cm'
  html=`<div class="outcome"><span class="spark">${icon('Lightbulb',20)}</span><b>${a.kind}</b></div>
    <div class="distance">${a.virtual?'虚像到透镜的距离':'像距 v'}<strong>${distance}</strong></div>
    <div class="focus-line"><span class="${a.focused?'good':''}">${a.focused?icon('Check',15):''}${a.status}</span>${!a.infinite&&!a.virtual&&!a.outside&&!a.focused?'<button id="focus">'+icon('Focus',15)+'自动对焦</button>':''}</div>`
 }else html='<div class="values">'+task.readouts(state).map(([k,v])=>`<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')+'</div>'
 if(el.innerHTML!==html)el.innerHTML=html
}
$('#readouts').onclick=e=>{if(e.target.closest('#focus'))set({d:imageFor(state).v})}
function updateControls(){
 const cs=activeCfg=task.controls(state)
 const sig=cs.map(c=>[c.type,c.key,JSON.stringify(c.options)].join('-')).join('|')
 const body=$('#controls')
 if(sig!==signature){
  signature=sig
  body.innerHTML=cs.map((c,i)=>{
   const label=`<span class="ctl-name">${esc(c.label)}${c.symbol?' <i>'+c.symbol+'</i>':''}</span>`
   const id='f'+i,attrs='id="'+id+'" data-index="'+i+'" aria-label="'+esc(c.label)+'"'
   let html
   if(c.type==='range')html=`<div class="ctl-title"><label for="${id}">${label}</label><span class="number">${c.format?'<output></output>':'<input type="number" aria-label="'+esc(c.label)+'数值" inputmode="decimal" data-num="'+i+'">'}<small>${c.unit||''}</small></span></div><input type="range" ${attrs}>`
   if(c.type==='select')html=`<label for="${id}">${label}</label><div class="select-wrap"><select ${attrs}>${c.options.map(([,t],n)=>'<option value="'+n+'">'+esc(t)+'</option>').join('')}</select>${icon('ChevronDown',15)}</div>`
   if(c.type==='toggle')html=`<label class="switch">${label}<input type="checkbox" role="switch" ${attrs}></label>`
   if(c.type==='button')html=`<button class="secondary" ${attrs}>${esc(c.label)}</button>`
   return '<div class="ctl ctl-'+c.type+'">'+html+'</div>'
  }).join('')
 }
 cs.forEach((c,i)=>{
   const el=$('#f'+i),s=state[c.key]
   el.disabled=!!c.disabled
   if(c.type==='button'){el.textContent=c.label;return}
   $('.ctl-name',el.closest('.ctl')).firstChild.textContent=c.label
   if(c.type==='range'){
     if(c.key==='t'){
         const timing=view==='三维实物'&&c.unit==='s'&&task.id!=='M08'
         el.parentElement.classList.toggle('time-entry',timing)
         if(timing)$('.ctl-name',el.parentElement).firstChild.textContent='指定时刻'
       }
       const val=$('.number',el.parentElement).firstElementChild
     for(const x of ['min','max','step'])if(c[x]!==undefined&&el[x]!==String(c[x]))el[x]=c[x]
     if(c.format)val.value=c.format(s)
     else{
       val.min=c.min;val.max=c.max;val.step=c.step||1;val.disabled=!!c.disabled
       if(document.activeElement!==val)val.value=Number(s).toFixed(c.digits??(String(c.step||1).split('.')[1]?.length||0))
     }
     if(+el.value!==+s)el.value=s
     el.style.setProperty('--fill',100*clamp01((s-c.min)/(c.max-c.min||1))+'%')
     $('.number small',el.parentElement).textContent=c.unit||''
   }else if(c.type==='toggle')el.checked=!!s
   else if(c.type==='select')el.selectedIndex=c.options.findIndex(([v])=>v===s)
 })
}
const clamp01=n=>Math.max(0,Math.min(1,n))
$('#controls').oninput=e=>{
 const el=e.target,c=activeCfg[el.dataset.index]
 if(!c)return
 set({[c.key]:c.type==='range'?+el.value:c.type==='select'?c.options[+el.value][0]:el.checked})
}
$('#controls').onchange=e=>{
 const el=e.target,c=activeCfg[el.dataset.num]
 if(!c)return
 if(el.value!==''){
  const v=c.min+Math.round((Number(el.value)-c.min)/(c.step||1))*(c.step||1)
  set({[c.key]:+Math.max(c.min,Math.min(c.max,v)).toFixed(7)})
 }
 el.value=state[c.key]
}
$('#controls').addEventListener('focusout',e=>{if(e.target.type==='number')requestAnimationFrame(updateControls)})
$('#controls').onkeydown=e=>{if(e.target.type==='number'&&e.key==='Enter')e.target.blur()}
$('#controls').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 activeCfg[+b.dataset.index].action(state,set)
}
function showSheet(kind,title,body){
 clearTimeout(closeTimer);modal.className='sheet-'+kind;modal.dataset.kind=kind
 modal.innerHTML=`<div class="sheet-head"><h2>${title}</h2>${markup('close','X','关闭')}</div>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 requestAnimationFrame(()=>modal.classList.add('shown'))
 $('#close').onclick=closeSheet
}
function closeSheet(){
 modal.classList.remove('shown');clearTimeout(closeTimer)
 closeTimer=setTimeout(()=>modal.close(),matchMedia('(prefers-reduced-motion:reduce)').matches?0:160)
}
modal.addEventListener('cancel',e=>{e.preventDefault();closeSheet()})
modal.addEventListener('click',e=>{if(e.target===modal&&(e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))closeSheet()})
function bookTitle(l){
 return l.book==='S'?l.chapterTitle:grades[l.book]+' · '+chapter(l.chapter)+' '+l.chapterTitle
}
const no=l=>l.chapter?l.chapter+'.'+l.section:'导入'
const levelSwitch=level=>'<div class="stages" role="group" aria-label="选择学段">'+['初中','高中'].map(v=>'<button data-stage="'+v+'" aria-pressed="'+(level===v)+'">'+v+'</button>').join('')+'</div>'
const schoolBooks=level=>Object.keys(grades).filter(v=>level==='初中'?['八上','八下','九全'].includes(v):!['八上','八下','九全'].includes(v))
const lastOf=level=>load('recent',[]).map(id=>tasks.find(t=>t.id===id)).find(t=>t&&levelOf(t.lesson)===level)||tasks.find(t=>t.id===(level==='高中'?'M05':'4.2.8'))
function catalog(page='labs',q='',filter='全部',level=levelOf(task.lesson),onlyCore=false,priorScroll=0){
 const high=level==='高中'
 const gallery=page==='models'
 const books=schoolBooks(level).filter(k=>page==='books'||k!=='S')
 if(!books.includes(filter))filter='全部'
 const segments=levelSwitch(level)
 showSheet('catalog',(gallery?'模型库':'课程目录')+segments,`
 <div class="catalog-head">
 <label class="search">${icon('Search')}<input placeholder="${high?'搜索高中实验、章节或知识点':'搜索初中实验、知识点或课标编号'}" id="search" type="search" value="${esc(q)}"></label>
 <div class="pages">${[['labs','实验台'],['models','模型库'],['books','教材目录'],['stars','收藏'],['recent','最近']].map(([v,t])=>'<button data-page="'+v+'" aria-pressed="'+(v===page)+'">'+t+'</button>').join('')}</div>
 <div class="filters">${high?`<div class="select-wrap"><select id="volume" aria-label="选择分册">${['全部',...books].map(g=>'<option value="'+g+'" '+(filter===g?'selected':'')+'>'+(grades[g]||'全部分册')+'</option>').join('')}</select>${icon('ChevronDown',15)}</div>${page==='books'?'<small>人教版 · 含选修拓展</small>':'<button id="core" aria-pressed="'+onlyCore+'">'+icon('Check',15)+'只看必做</button>'}`:['全部',...books].map(g=>'<button data-book="'+g+'" aria-pressed="'+(g===filter)+'">'+(grades[g]||g)+'</button>').join('')}</div>
 </div><div class="scroll-area" id="list"></div>`)
 const area=$('#list')
 modal.classList.toggle('gallery',gallery)
 if(gallery){
   $('#search').placeholder='搜索仪器、部件或知识点'
   const topics=new Set(tasks.filter(t=>levelOf(t.lesson)===level).map(topicOf))
   $('.filters',modal).insertAdjacentHTML('beforeend','<div class="select-wrap topic"><select id="topic" aria-label="选择主题"><option value="">全部主题</option>'+[...topics].map(topic=>'<option>'+topic+'</option>').join('')+'</select>'+icon('ChevronDown',15)+'</div><output id="matched"></output>')
   $('#topic').onchange=()=>paint()
 }
 const paint=()=>{
   const tidy=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·、，。]/g,'').replaceAll('第一册','一').replaceAll('第二册','二').replaceAll('第三册','三').replaceAll('选择性必修','选必')
   const key=tidy(q)
   const hit=l=>levelOf(l.id)===level&&(filter==='全部'||filter===l.book)
   const match=a=>a.some(x=>tidy(String(x??'')).includes(key))
   const lessonInfo=l=>[l.title,l.chapterTitle,l.id,grades[l.book],...l.points,...(l.standardIds||[]),l.task,l.question,l.answer,bookTitle(l),...(l.activities||[]).map(a=>'第'+a+'项'+course.activities[a-1].title)]
   const scope=page==='recent'?load('recent',[]).map(id=>tasks.find(t=>t.id===id)).filter(Boolean):tasks
   const found=scope.filter(t=>{
     if(page==='stars'&&!favorites.has(t.id))return false
     if(high&&onlyCore&&!requiredHS.has(t.id))return false
     const l=byLesson(t.lesson)
     if(!hit(l)||gallery&&$('#topic').value&&$('#topic').value!==topicOf(t))return false
     if(!key)return true
     return match([t.title,t.id,t.lab,t.question,t.principle,rigs[t.id]?.detail,t.steps.join(' '),t.views.join(' '),t.views.includes('三维实物')?'3D':'',course.labs.find(x=>x.id===t.lab)?.name,...lessonInfo(l),...course.activities.filter(a=>a.required===t.id).map(a=>'第'+a.number+'项'+a.title),...(t.id==='4.2.11'?['P16.2']:[])])
   })
   const bookLessons=lessons.filter(l=>hit(l)&&match(lessonInfo(l)))
   let html=''
   if(gallery)$('#matched').textContent=found.length+' 项实验'
   if(gallery&&found.length){
     const featured=high?['EM21','ME01','EM24','SO06','M01','JO21','JM20','JM12']:['OP01','TH01','EM01','SO02','ME08','TH02','KT03','JT19']
     const picks=filter==='全部'&&!onlyCore&&!q&&!$('#topic').value?featured.map(id=>found.find(t=>t.id===id)).filter(Boolean):[]
     const rest=found.filter(t=>!picks.includes(t))
     const blocks=[['精选模型',picks],...[...new Set(rest.map(topicOf))].map(topic=>[topic,rest.filter(t=>topicOf(t)===topic)])]
     for(const [name,items] of blocks){
       if(!items.length)continue
       html+='<h3>'+name+'<small>'+items.length+' 项</small></h3><div class="model-grid">'
       for(const t of items){
         const l=byLesson(t.lesson)
         const photo=thumbnails[t.id]?'<img loading="lazy" alt="" src="'+thumbnails[t.id]+'">':icon(t.icon||'Box',36)
         html+='<button class="model-tile" data-task="'+t.id+'" aria-current="'+(t===task)+'"><div>'+photo+(favorites.has(t.id)?icon('Star',17):'')+'</div><strong>'+esc(t.title)+'</strong><small>'+grades[l.book]+' · '+esc(rigs[t.id].detail)+'</small></button>'
       }
       html+='</div>'
     }
   }else if(page!=='books'){
    let current=''
    for(const t of found){
      const l=byLesson(t.lesson)
      if(high&&page==='labs'&&filter==='全部'&&current!==l.book){
        html+='<h3>'+grades[l.book]+'</h3>'
        current=l.book
      }
      const badge=high&&requiredHS.has(t.id)?'<em class="core-badge">必做</em>':t.views.includes('三维实物')?'<em>3D</em>':''
      html+='<button class="lab-item '+(t===task?'current':'')+'" data-task="'+t.id+'"><i>'+icon(t.icon||labIcon[Number(t.lab.slice(1))-1]||'FlaskConical',23)+'</i><div><strong>'+esc(t.title)+'</strong><small>'+grades[l.book]+' · '+l.chapterTitle+'</small></div>'+badge+(favorites.has(t.id)?icon('Star',16):'')+icon(t===task?'Check':'ChevronRight',17)+'</button>'
    }
   }
   if(page==='books'||(key&&page==='labs'&&!(high&&onlyCore))){
    let prev=''
    for(const l of bookLessons){
     const h=bookTitle(l)
     if(prev!==h){html+='<h3>'+h+'</h3>';prev=h}
     html+='<button class="lesson-item" data-lesson="'+l.id+'"><span>'+no(l)+'</span>'+l.title+(lessonTasks(l).length?'<em>实验</em>':'')+icon('ChevronRight',16)+'</button>'
    }
   }
   const msg=page==='stars'&&!key?'点按实验标题旁的星标收藏'+level+'实验':page==='recent'&&!key?'还没有符合条件的'+level+'实验记录':'没有找到匹配的'+level+'内容'
   area.innerHTML=html||'<div class="empty">'+icon(page==='stars'?'Star':'Search',35)+'<p>'+msg+'</p></div>'
   area.scrollTop=0
 }
 $('#search').oninput=e=>{q=e.target.value;paint()}
 $$('[data-stage]',modal).forEach(b=>b.onclick=()=>{
    if(b.dataset.stage!==level)catalog(page,'','全部',b.dataset.stage)
 })
 $$('.pages button').forEach(b=>b.onclick=()=>catalog(b.dataset.page,q,filter,level,false))
 $$('[data-book]').forEach(b=>b.onclick=()=>{filter=b.dataset.book;$$('[data-book]').forEach(k=>k.setAttribute('aria-pressed',k===b));paint()})
 if($('#volume'))$('#volume').onchange=e=>{filter=e.target.value;paint()}
 if($('#core'))$('#core').onclick=e=>{onlyCore=!onlyCore;e.currentTarget.setAttribute('aria-pressed',onlyCore);paint()}
 area.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.task){openTask(b.dataset.task);return}
   const scroll=area.scrollTop
   lessonCard(byLesson(b.dataset.lesson),()=>catalog(page,q,filter,level,onlyCore,scroll))
 }
 paint()
 area.scrollTop=priorScroll
}
function openTask(id){
 const t=tasks.find(t=>t.id===id)
 if(!t)return
 if(t!==task)switchTask(t,true)
 closeSheet()
}
function highLesson(l,back,links){
 const i=seniorLessons.indexOf(l)
 const jump=(offset,label)=>'<button data-step="'+offset+'" '+(seniorLessons[i+offset]?'':'disabled')+'>'+label+'</button>'
 showSheet('lesson','高中物理',`<div class="scroll-area copy">
 <button class="back">${icon('ArrowLeft',16)}返回目录</button>
 <p class="meta">${bookTitle(l)}</p><h2>${no(l)}　${l.title}</h2>
 <div class="concepts">${l.points.map(x=>'<span>'+x+'</span>').join('')}</div>
 <h3>课堂思考</h3><div class="question">${esc(l.question)}</div>
 <details><summary>查看思路与解析 ${icon('ChevronDown',17)}</summary><p>${esc(l.answer)}</p></details>
 ${links.length?'<h3>关联实验</h3>'+links.map(t=>'<button class="secondary open-task" data-task="'+t.id+'">'+esc(t.title)+icon('ArrowRight',16)+'</button>').join(''):''}
 <div class="adjacent">${jump(-1,'上一节')}${jump(1,'下一节')}</div>
 </div>`)
 $('.back').onclick=back
 $$('.open-task').forEach(b=>b.onclick=()=>openTask(b.dataset.task))
 $$('[data-step]').forEach(b=>b.onclick=()=>lessonCard(seniorLessons[i+Number(b.dataset.step)],back))
}
function lessonCard(l,back){
 const links=lessonTasks(l)
 if(l.labs)return highLesson(l,back,links)
 showSheet('lesson','课前备课',`<div class="scroll-area copy">
 <button class="back">${icon('ArrowLeft',16)}返回目录</button>
 <p class="meta">${grades[l.book]}　${l.chapterTitle}　${l.id.slice(1)}</p><h2>${l.title}</h2>
 <div class="question">${l.question}</div>
 <h3>知识与方法</h3><p>${l.points.join('、')}</p>
 <h3>课堂任务</h3><p>${l.task}</p>
 ${l.activities.map(n=>{const a=course.activities[n-1];return '<h3>'+a.title+'</h3><p>'+a.task+'。<br>注意避免'+a.pitfall+'。</p>'}).join('')}
 <h3>关联学习目标</h3>${l.standardIds.map(id=>'<p class="target"><small>'+id+'</small>'+course.standards.find(a=>a.id===id).goal+'</p>').join('')}
 ${links.length?'<h3>可操作的相关实验</h3>'+links.map(t=>'<button class="secondary open-task" data-task="'+t.id+'">'+t.title+icon('ArrowRight')+'</button>').join(''):''}
 </div>`)
 $('.back').onclick=back
 $$('.open-task').forEach(b=>b.onclick=()=>openTask(b.dataset.task))
}
function guide(){
 showSheet('guide','实验指导',`<div class="scroll-area copy"><p class="meta">${task.title} · ${levelOf(task.lesson)==='高中'?(requiredHS.has(task.id)?'高中必做实验':'高中拓展实验'):task.extension?'初中拓展实验':'课标 '+task.id}</p>
 <div class="question">${task.question}</div>
 <button id="ac-here" class="secondary">查看本台实验活动</button><h3>选择演示场景</h3>
 <div class="scenarios">${examples[task.id].map(([name],i)=>'<button data-example="'+i+'">'+esc(name)+'</button>').join('')}</div>
 <h3>操作步骤</h3><ol>${task.steps.map(t=>'<li>'+t+'</li>').join('')}</ol>
 <details><summary>查看原理与易错点 ${icon('ChevronDown',17)}</summary><p>${task.principle}</p></details>
 <p class="fine">点按实验读数旁的眼睛可隐藏结果。记录模拟数据后，可以在实验记录中还原器材设置，与实测数据对照。</p>
 <button class="primary" id="start">返回实验台 ${icon('ArrowRight')}</button></div>`)
 $('#start').onclick=closeSheet
 $('#ac-here').onclick=()=>activity.browse(levelOf(task.lesson),task.id)
 $$('[data-example]').forEach(b=>b.onclick=()=>{
   state=loadExample(task,+b.dataset.example)
   model?.reset?.()
   chooseView(0)
   $('#panel').scrollTop=$('main').scrollTop=0
   closeSheet()
 })
}
$('#catalog').onclick=()=>catalog()
$('#activities').onclick=()=>activity.browse(levelOf(task.lesson))
$('#library').onclick=()=>catalog('models')
$('#chapter').onclick=()=>catalog('books','',byLesson(task.lesson).book)
$('#guide').onclick=guide
$('#record').onclick=()=>{
 const reason=task.block?.(state)
 if(reason){feedback(reason);return}
 const rows=roster()
 const snap=structuredClone(state)
 if('play' in snap)snap.play=false
 rows.push({s:snap,view,time:Date.now(),values:task.readouts(state)})
 const ok=storeRecords();updateCount();set({})
 clearTimeout(feedbackTimer)
 $('#record').innerHTML=icon('Check')+'已记录第 '+rows.length+' 组'
 feedbackTimer=setTimeout(()=>$('#record').innerHTML=icon('Plus',20)+'记录数据',1250)
 if(!ok)feedback('存储空间不足，记录仅本次打开有效，请导出数据')
}
function exportLog(){
 const matrix=[['实验','序号','记录时间','来源',...roster()[0].values.map(r=>r[0])],...roster().map((r,i)=>[task.title,i+1,new Date(r.time).toLocaleString('zh-CN'),'模拟',...r.values.map(v=>v[1])])]
 const data=matrix.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+data],{type:'text/csv;charset=utf-8'}));a.download=task.title+'-模拟数据.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function log(removed){
 const rows=roster()
 showSheet('log','实验记录',`<div class="scroll-area log-body"><div class="log-title"><strong>${task.title}</strong><span>${rows.length} 组模拟数据</span></div>
 ${removed?'<button id="undo">'+icon('Undo2',16)+' 撤销删除</button>':''}
 ${rows.length?`<div class="table-wrap"><table><thead><tr><th>组次</th>${rows[0].values.map(([k])=>'<th>'+esc(k)+'</th>').join('')}<th>操作</th></tr></thead><tbody>${rows.map((r,i)=>'<tr><td>'+(i+1)+'</td>'+r.values.map(([,v])=>'<td>'+esc(v)+'</td>').join('')+'<td><button data-restore="'+i+'">还原</button><button data-remove="'+i+'" aria-label="删除第'+(i+1)+'组">'+icon('Trash2',16)+'</button></td></tr>').join('')}</tbody></table></div>
 <div class="log-actions"><button id="clear">${icon('Trash2',17)}清空记录</button><button id="export" class="secondary">${icon('Download',17)}导出 CSV</button></div>`:`<div class="empty">${icon('NotebookPen',42)}<p>还没有记录数据</p><small>调整器材后，点按「记录数据」保存一组观察结果。</small></div>`}
 <p class="fine">每项实验单独记录在这台设备上。还原会恢复器材参数和观察视图。</p></div>`)
 function replace(next,prior){records[task.id]=next;storeRecords();set({});updateCount();log(prior)}
 if(removed)$('#undo').onclick=()=>replace(removed)
 if(!rows.length)return
 $('#clear').onclick=()=>replace([],rows)
 $('#export').onclick=exportLog
 $$('[data-remove]').forEach(b=>b.onclick=()=>replace(rows.filter((_,i)=>i!==+b.dataset.remove),rows))
 $$('[data-restore]').forEach(b=>b.onclick=()=>{
  const r=rows[+b.dataset.restore]
  state=structuredClone(r.s);chooseView(Math.max(0,task.views.indexOf(r.view)));closeSheet();feedback('已还原第 '+(+b.dataset.restore+1)+' 组器材设置')
 })
}
$('#log').onclick=()=>log()
function fullUi(){
 const f=!!document.fullscreenElement||document.body.classList.contains('focus')
 $('#full').innerHTML=icon(f?'Minimize':'Maximize')
 $('#full').setAttribute('aria-label',$('#full').title=f?'退出全屏':'全屏')
}
$('#full').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(document.body.classList.contains('focus'))document.body.classList.remove('focus')
 else try{await document.documentElement.requestFullscreen()}catch{document.body.classList.add('focus')}
 fullUi()
}
document.addEventListener('fullscreenchange',fullUi)
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open&&document.body.classList.contains('focus')){document.body.classList.remove('focus');fullUi()}
})
const fromHash=()=>tasks.find(t=>t.id===(location.hash.slice(1).split("~")[0]||document.body.dataset.instrument))||tasks[0]
// A lesson link may open at the exploded view, including in the offline file.
function openLesson(){
 if(modal.open)modal.close()
 if(task!==fromHash()||location.hash.includes('~'))switchTask(fromHash())
 activity.begin(location.hash.slice(1))
 const query=new URLSearchParams(location.search)
 if(query.get('detail')==='1'||(!location.hash&&document.body.dataset.instrument))model?.inspect?.()
 if(query.has('activities')&&!location.hash)activity.browse(query.get('activities')==='high'?'高中':'初中')
 if(query.has('models')&&!location.hash)catalog('models','','全部',query.get('models')==='high'?'高中':'初中')
}
window.addEventListener('popstate',openLesson)
openLesson()
